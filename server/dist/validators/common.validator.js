"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createReviewSchema = exports.validateCouponSchema = exports.updateCouponSchema = exports.createCouponSchema = exports.updateOrderStatusSchema = exports.createOrderSchema = exports.addToCartSchema = exports.updateCartItemSchema = exports.updateProductSchema = exports.createProductSchema = exports.updateCategorySchema = exports.createCategorySchema = void 0;
const zod_1 = require("zod");
exports.createCategorySchema = zod_1.z.object({
    name: zod_1.z.string().min(2, 'Name must be at least 2 characters').max(100),
    description: zod_1.z.string().optional(),
    image: zod_1.z.string().optional(),
    parent: zod_1.z.string().optional(),
    isActive: zod_1.z.boolean().optional(),
});
exports.updateCategorySchema = zod_1.z.object({
    name: zod_1.z.string().min(2).max(100).optional(),
    description: zod_1.z.string().optional(),
    image: zod_1.z.string().optional(),
    parent: zod_1.z.string().nullable().optional(),
    isActive: zod_1.z.boolean().optional(),
});
exports.createProductSchema = zod_1.z.object({
    name: zod_1.z.string().min(2).max(200),
    description: zod_1.z.string().optional(),
    shortDescription: zod_1.z.string().max(500).optional(),
    price: zod_1.z.number().min(0),
    compareAtPrice: zod_1.z.number().min(0).optional(),
    costPrice: zod_1.z.number().min(0).optional(),
    sku: zod_1.z.string().min(1),
    barcode: zod_1.z.string().optional(),
    category: zod_1.z.string().min(1, 'Category is required'),
    tags: zod_1.z.array(zod_1.z.string()).optional(),
    images: zod_1.z
        .array(zod_1.z.object({
        url: zod_1.z.string(),
        alt: zod_1.z.string().optional(),
        isPrimary: zod_1.z.boolean().optional(),
    }))
        .optional(),
    variants: zod_1.z
        .array(zod_1.z.object({
        name: zod_1.z.string(),
        value: zod_1.z.string(),
        price: zod_1.z.number().optional(),
        stock: zod_1.z.number().min(0).optional(),
        sku: zod_1.z.string(),
    }))
        .optional(),
    stock: zod_1.z.number().min(0).optional(),
    isActive: zod_1.z.boolean().optional(),
    isFeatured: zod_1.z.boolean().optional(),
    seo: zod_1.z
        .object({
        metaTitle: zod_1.z.string().optional(),
        metaDescription: zod_1.z.string().optional(),
    })
        .optional(),
});
exports.updateProductSchema = exports.createProductSchema.partial();
exports.updateCartItemSchema = zod_1.z.object({
    quantity: zod_1.z.number().int().min(1),
});
exports.addToCartSchema = zod_1.z.object({
    productId: zod_1.z.string().min(1),
    variant: zod_1.z.string().optional(),
    quantity: zod_1.z.number().int().min(1).default(1),
});
exports.createOrderSchema = zod_1.z.object({
    shippingAddressId: zod_1.z.string().optional(),
    shippingAddress: zod_1.z
        .object({
        street: zod_1.z.string().min(1),
        city: zod_1.z.string().min(1),
        state: zod_1.z.string().min(1),
        zip: zod_1.z.string().min(1),
        country: zod_1.z.string().min(1),
    })
        .optional(),
    billingAddress: zod_1.z
        .object({
        street: zod_1.z.string().min(1),
        city: zod_1.z.string().min(1),
        state: zod_1.z.string().min(1),
        zip: zod_1.z.string().min(1),
        country: zod_1.z.string().min(1),
    })
        .optional(),
    paymentMethod: zod_1.z.enum(['card', 'cod', 'upi']),
    couponCode: zod_1.z.string().optional(),
    notes: zod_1.z.string().optional(),
});
exports.updateOrderStatusSchema = zod_1.z.object({
    status: zod_1.z.enum([
        'pending',
        'confirmed',
        'processing',
        'shipped',
        'delivered',
        'cancelled',
        'returned',
    ]),
    note: zod_1.z.string().optional(),
    tracking: zod_1.z
        .object({
        carrier: zod_1.z.string().optional(),
        trackingNumber: zod_1.z.string().optional(),
        estimatedDelivery: zod_1.z.string().optional(),
    })
        .optional(),
    paymentStatus: zod_1.z.enum(['pending', 'completed', 'failed', 'refunded']).optional(),
    transactionId: zod_1.z.string().optional(),
});
exports.createCouponSchema = zod_1.z.object({
    code: zod_1.z.string().min(3).max(20),
    description: zod_1.z.string().optional(),
    type: zod_1.z.enum(['percentage', 'fixed']),
    value: zod_1.z.number().min(0),
    minOrderAmount: zod_1.z.number().min(0).optional(),
    maxDiscount: zod_1.z.number().min(0).optional(),
    usageLimit: zod_1.z.number().int().min(0).optional(),
    isActive: zod_1.z.boolean().optional(),
    expiresAt: zod_1.z.string().min(1),
});
exports.updateCouponSchema = exports.createCouponSchema.partial();
exports.validateCouponSchema = zod_1.z.object({
    code: zod_1.z.string().min(1),
    orderTotal: zod_1.z.number().min(0),
});
exports.createReviewSchema = zod_1.z.object({
    productId: zod_1.z.string().min(1),
    orderId: zod_1.z.string().min(1),
    rating: zod_1.z.number().int().min(1).max(5),
    title: zod_1.z.string().min(2).max(200),
    comment: zod_1.z.string().min(5).max(2000),
});
//# sourceMappingURL=common.validator.js.map