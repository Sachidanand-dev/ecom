"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAll = getAll;
exports.getBySlug = getBySlug;
exports.create = create;
exports.update = update;
exports.remove = remove;
exports.getById = getById;
const productService = __importStar(require("../services/product.service"));
function mapSort(sortParam) {
    if (!sortParam)
        return '-createdAt';
    switch (sortParam) {
        case 'price_asc': return 'price';
        case 'price_desc': return '-price';
        case 'newest': return '-createdAt';
        case 'rating': return '-rating.average';
        default: return '-createdAt';
    }
}
async function getAll(req, res, next) {
    try {
        const result = await productService.getProducts({
            page: parseInt(req.query.page) || undefined,
            limit: parseInt(req.query.limit) || undefined,
            category: req.query.category,
            search: req.query.search,
            minPrice: req.query.minPrice ? parseFloat(req.query.minPrice) : undefined,
            maxPrice: req.query.maxPrice ? parseFloat(req.query.maxPrice) : undefined,
            tags: req.query.tags,
            sort: mapSort(req.query.sort),
            isActive: req.query.isActive !== undefined ? req.query.isActive === 'true' : undefined,
            isFeatured: req.query.isFeatured === 'true' || undefined,
        });
        res.json({ success: true, data: result });
    }
    catch (error) {
        next(error);
    }
}
async function getBySlug(req, res, next) {
    try {
        const product = await productService.getProductBySlug(req.params.slug);
        res.json({ success: true, data: { product } });
    }
    catch (error) {
        next(error);
    }
}
async function create(req, res, next) {
    try {
        const product = await productService.createProduct(req.body);
        res.status(201).json({ success: true, data: { product } });
    }
    catch (error) {
        next(error);
    }
}
async function update(req, res, next) {
    try {
        const product = await productService.updateProduct(req.params.id, req.body);
        res.json({ success: true, data: { product } });
    }
    catch (error) {
        next(error);
    }
}
async function remove(req, res, next) {
    try {
        const product = await productService.deleteProduct(req.params.id);
        res.json({ success: true, data: { product } });
    }
    catch (error) {
        next(error);
    }
}
async function getById(req, res, next) {
    try {
        const product = await productService.getProductByIdForAdmin(req.params.id);
        res.json({ success: true, data: { product } });
    }
    catch (error) {
        next(error);
    }
}
//# sourceMappingURL=product.controller.js.map