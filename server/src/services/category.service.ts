import Category from '../models/Category';
import { slugify } from '../utils/slugify';

export async function getCategories(options: { includeInactive?: boolean } = {}) {
  const filter: any = {};
  if (!options.includeInactive) filter.isActive = true;

  const categories = await Category.find(filter)
    .populate('parent', 'name slug')
    .sort({ name: 1 });

  return categories;
}

export async function getCategoryBySlug(slug: string) {
  const category = await Category.findOne({ slug, isActive: true }).populate(
    'parent',
    'name slug'
  );
  if (!category) {
    throw Object.assign(new Error('Category not found'), {
      statusCode: 404,
      isOperational: true,
    });
  }
  return category;
}

export async function createCategory(data: {
  name: string;
  description?: string;
  image?: string;
  parent?: string;
  isActive?: boolean;
}) {
  const slug = slugify(data.name);
  const existing = await Category.findOne({ slug });
  if (existing) {
    throw Object.assign(new Error('Category with this name already exists'), {
      statusCode: 409,
      isOperational: true,
    });
  }

  const category = await Category.create({ ...data, slug });
  return category;
}

export async function updateCategory(
  id: string,
  data: {
    name?: string;
    description?: string;
    image?: string;
    parent?: string | null;
    isActive?: boolean;
  }
) {
  const category = await Category.findById(id);
  if (!category) {
    throw Object.assign(new Error('Category not found'), {
      statusCode: 404,
      isOperational: true,
    });
  }

  // Only update slug if name actually changed
  if (data.name && data.name !== category.name) {
    (category as any).slug = slugify(data.name);
  }

  delete (data as any).slug; // prevent direct slug override
  Object.assign(category, data);
  await category.save();
  return category;
}

export async function deleteCategory(id: string) {
  const category = await Category.findById(id);
  if (!category) {
    throw Object.assign(new Error('Category not found'), {
      statusCode: 404,
      isOperational: true,
    });
  }
  await category.deleteOne();
}