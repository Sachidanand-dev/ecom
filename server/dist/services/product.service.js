"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getProducts = getProducts;
exports.getProductBySlug = getProductBySlug;
exports.getProductByIdForAdmin = getProductByIdForAdmin;
exports.createProduct = createProduct;
exports.updateProduct = updateProduct;
exports.deleteProduct = deleteProduct;
const Product_1 = __importDefault(require("../models/Product"));
const slugify_1 = require("../utils/slugify");
const Category_1 = __importDefault(require("../models/Category"));
const mongoose_1 = __importDefault(require("mongoose"));
async function getProducts(query) {
    const { page = 1, limit = 12, category, search, minPrice, maxPrice, tags, sort = '-createdAt', isActive: active, isFeatured: featured, } = query;
    const filter = {};
    // Public consumers only see active products unless admin specifies
    if (active !== undefined) {
        filter.isActive = active;
    }
    else {
        filter.isActive = true;
    }
    if (featured)
        filter.isFeatured = true;
    if (category) {
        if (mongoose_1.default.Types.ObjectId.isValid(category)) {
            filter.category = category;
        }
        else {
            const foundCategory = await Category_1.default.findOne({ slug: category });
            if (foundCategory) {
                filter.category = foundCategory._id;
            }
            else {
                // If not found, use a non-existent ObjectId to ensure empty result
                filter.category = new mongoose_1.default.Types.ObjectId();
            }
        }
    }
    if (tags)
        filter.tags = { $in: tags.split(',') };
    if (minPrice !== undefined || maxPrice !== undefined) {
        filter.price = {};
        if (minPrice !== undefined)
            filter.price.$gte = minPrice;
        if (maxPrice !== undefined)
            filter.price.$lte = maxPrice;
    }
    if (search) {
        filter.$text = { $search: search };
    }
    const skip = (page - 1) * limit;
    const total = await Product_1.default.countDocuments(filter);
    const products = await Product_1.default.find(filter)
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
async function getProductBySlug(slug) {
    const product = await Product_1.default.findOne({ slug }).populate('category', 'name slug');
    if (!product) {
        throw Object.assign(new Error('Product not found'), {
            statusCode: 404,
            isOperational: true,
        });
    }
    return product;
}
async function getProductByIdForAdmin(id) {
    const product = await Product_1.default.findById(id).populate('category', 'name slug');
    if (!product) {
        throw Object.assign(new Error('Product not found'), {
            statusCode: 404,
            isOperational: true,
        });
    }
    return product;
}
async function createProduct(data) {
    const slug = (0, slugify_1.slugify)(data.name);
    const existing = await Product_1.default.findOne({ slug });
    if (existing) {
        throw Object.assign(new Error('Product with this name already exists'), {
            statusCode: 409,
            isOperational: true,
        });
    }
    const product = await Product_1.default.create({ ...data, slug });
    return product;
}
async function updateProduct(id, data) {
    const product = await Product_1.default.findById(id);
    if (!product) {
        throw Object.assign(new Error('Product not found'), {
            statusCode: 404,
            isOperational: true,
        });
    }
    if (data.name) {
        data.slug = (0, slugify_1.slugify)(data.name);
    }
    Object.assign(product, data);
    await product.save();
    return product;
}
async function deleteProduct(id) {
    const product = await Product_1.default.findById(id);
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
//# sourceMappingURL=product.service.js.map