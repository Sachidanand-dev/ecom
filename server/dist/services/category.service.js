"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCategories = getCategories;
exports.getCategoryBySlug = getCategoryBySlug;
exports.createCategory = createCategory;
exports.updateCategory = updateCategory;
exports.deleteCategory = deleteCategory;
const Category_1 = __importDefault(require("../models/Category"));
const slugify_1 = require("../utils/slugify");
async function getCategories(options = {}) {
    const filter = {};
    if (!options.includeInactive)
        filter.isActive = true;
    const categories = await Category_1.default.find(filter)
        .populate('parent', 'name slug')
        .sort({ name: 1 });
    return categories;
}
async function getCategoryBySlug(slug) {
    const category = await Category_1.default.findOne({ slug, isActive: true }).populate('parent', 'name slug');
    if (!category) {
        throw Object.assign(new Error('Category not found'), {
            statusCode: 404,
            isOperational: true,
        });
    }
    return category;
}
async function createCategory(data) {
    const slug = (0, slugify_1.slugify)(data.name);
    const existing = await Category_1.default.findOne({ slug });
    if (existing) {
        throw Object.assign(new Error('Category with this name already exists'), {
            statusCode: 409,
            isOperational: true,
        });
    }
    const category = await Category_1.default.create({ ...data, slug });
    return category;
}
async function updateCategory(id, data) {
    const category = await Category_1.default.findById(id);
    if (!category) {
        throw Object.assign(new Error('Category not found'), {
            statusCode: 404,
            isOperational: true,
        });
    }
    // Only update slug if name actually changed
    if (data.name && data.name !== category.name) {
        category.slug = (0, slugify_1.slugify)(data.name);
    }
    delete data.slug; // prevent direct slug override
    Object.assign(category, data);
    await category.save();
    return category;
}
async function deleteCategory(id) {
    const category = await Category_1.default.findById(id);
    if (!category) {
        throw Object.assign(new Error('Category not found'), {
            statusCode: 404,
            isOperational: true,
        });
    }
    await category.deleteOne();
}
//# sourceMappingURL=category.service.js.map