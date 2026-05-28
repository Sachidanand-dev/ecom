import Product from '../models/Product';
import { slugify } from '../utils/slugify';
import Category from '../models/Category';
import mongoose from 'mongoose';

interface ProductQuery {
  page?: number;
  limit?: number;
  category?: string;
  search?: string;
  minPrice?: number;
  maxPrice?: number;
  tags?: string;
  sort?: string;
  isActive?: boolean;
  isFeatured?: boolean;
}

export async function getProducts(query: ProductQuery) {
  const {
    page = 1,
    limit = 12,
    category,
    search,
    minPrice,
    maxPrice,
    tags,
    sort = '-createdAt',
    isActive: active,
    isFeatured: featured,
  } = query;

  const filter: any = {};

  // Public consumers only see active products unless admin specifies
  if (active !== undefined) {
    filter.isActive = active;
  } else {
    filter.isActive = true;
  }

  if (featured) filter.isFeatured = true;
  if (category) {
    if (mongoose.Types.ObjectId.isValid(category)) {
      filter.category = category;
    } else {
      const foundCategory = await Category.findOne({ slug: category });
      if (foundCategory) {
        filter.category = foundCategory._id;
      } else {
        // If not found, use a non-existent ObjectId to ensure empty result
        filter.category = new mongoose.Types.ObjectId();
      }
    }
  }
  if (tags) filter.tags = { $in: tags.split(',') };
  if (minPrice !== undefined || maxPrice !== undefined) {
    filter.price = {};
    if (minPrice !== undefined) filter.price.$gte = minPrice;
    if (maxPrice !== undefined) filter.price.$lte = maxPrice;
  }
  if (search) {
    filter.$text = { $search: search };
  }

  const skip = (page - 1) * limit;
  const total = await Product.countDocuments(filter);

  const products = await Product.find(filter)
    .populate('category', 'name slug')
    .sort(sort)
    .skip(skip)
    .limit(limit);

  return {
    products,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
      hasMore: page * limit < total,
    },
  };
}

export async function getProductBySlug(slug: string) {
  const product = await Product.findOne({ slug }).populate('category', 'name slug');
  if (!product) {
    throw Object.assign(new Error('Product not found'), {
      statusCode: 404,
      isOperational: true,
    });
  }
  return product;
}

export async function getProductByIdForAdmin(id: string) {
  const product = await Product.findById(id).populate('category', 'name slug');
  if (!product) {
    throw Object.assign(new Error('Product not found'), {
      statusCode: 404,
      isOperational: true,
    });
  }
  return product;
}

export async function createProduct(data: any) {
  const slug = slugify(data.name);
  const existing = await Product.findOne({ slug });
  if (existing) {
    throw Object.assign(new Error('Product with this name already exists'), {
      statusCode: 409,
      isOperational: true,
    });
  }

  const product = await Product.create({ ...data, slug });
  return product;
}

export async function updateProduct(id: string, data: any) {
  const product = await Product.findById(id);
  if (!product) {
    throw Object.assign(new Error('Product not found'), {
      statusCode: 404,
      isOperational: true,
    });
  }

  if (data.name) {
    data.slug = slugify(data.name);
  }

  Object.assign(product, data);
  await product.save();
  return product;
}

export async function deleteProduct(id: string) {
  const product = await Product.findById(id);
  if (!product) {
    throw Object.assign(new Error('Product not found'), {
      statusCode: 404,
      isOperational: true,
    });
  }
  product.isActive = false;
  await product.save();
  return product;
}