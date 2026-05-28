import { z } from 'zod';
export declare const createCategorySchema: z.ZodObject<{
    name: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    image: z.ZodOptional<z.ZodString>;
    parent: z.ZodOptional<z.ZodString>;
    isActive: z.ZodOptional<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    name: string;
    description?: string | undefined;
    parent?: string | undefined;
    image?: string | undefined;
    isActive?: boolean | undefined;
}, {
    name: string;
    description?: string | undefined;
    parent?: string | undefined;
    image?: string | undefined;
    isActive?: boolean | undefined;
}>;
export declare const updateCategorySchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodString>;
    image: z.ZodOptional<z.ZodString>;
    parent: z.ZodOptional<z.ZodNullable<z.ZodString>>;
    isActive: z.ZodOptional<z.ZodBoolean>;
}, "strip", z.ZodTypeAny, {
    name?: string | undefined;
    description?: string | undefined;
    parent?: string | null | undefined;
    image?: string | undefined;
    isActive?: boolean | undefined;
}, {
    name?: string | undefined;
    description?: string | undefined;
    parent?: string | null | undefined;
    image?: string | undefined;
    isActive?: boolean | undefined;
}>;
export declare const createProductSchema: z.ZodObject<{
    name: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    shortDescription: z.ZodOptional<z.ZodString>;
    price: z.ZodNumber;
    compareAtPrice: z.ZodOptional<z.ZodNumber>;
    costPrice: z.ZodOptional<z.ZodNumber>;
    sku: z.ZodString;
    barcode: z.ZodOptional<z.ZodString>;
    category: z.ZodString;
    tags: z.ZodOptional<z.ZodArray<z.ZodString, "many">>;
    images: z.ZodOptional<z.ZodArray<z.ZodObject<{
        url: z.ZodString;
        alt: z.ZodOptional<z.ZodString>;
        isPrimary: z.ZodOptional<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        url: string;
        alt?: string | undefined;
        isPrimary?: boolean | undefined;
    }, {
        url: string;
        alt?: string | undefined;
        isPrimary?: boolean | undefined;
    }>, "many">>;
    variants: z.ZodOptional<z.ZodArray<z.ZodObject<{
        name: z.ZodString;
        value: z.ZodString;
        price: z.ZodOptional<z.ZodNumber>;
        stock: z.ZodOptional<z.ZodNumber>;
        sku: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        name: string;
        value: string;
        sku: string;
        price?: number | undefined;
        stock?: number | undefined;
    }, {
        name: string;
        value: string;
        sku: string;
        price?: number | undefined;
        stock?: number | undefined;
    }>, "many">>;
    stock: z.ZodOptional<z.ZodNumber>;
    isActive: z.ZodOptional<z.ZodBoolean>;
    isFeatured: z.ZodOptional<z.ZodBoolean>;
    seo: z.ZodOptional<z.ZodObject<{
        metaTitle: z.ZodOptional<z.ZodString>;
        metaDescription: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        metaTitle?: string | undefined;
        metaDescription?: string | undefined;
    }, {
        metaTitle?: string | undefined;
        metaDescription?: string | undefined;
    }>>;
}, "strip", z.ZodTypeAny, {
    name: string;
    price: number;
    sku: string;
    category: string;
    description?: string | undefined;
    isActive?: boolean | undefined;
    shortDescription?: string | undefined;
    compareAtPrice?: number | undefined;
    costPrice?: number | undefined;
    barcode?: string | undefined;
    tags?: string[] | undefined;
    images?: {
        url: string;
        alt?: string | undefined;
        isPrimary?: boolean | undefined;
    }[] | undefined;
    stock?: number | undefined;
    variants?: {
        name: string;
        value: string;
        sku: string;
        price?: number | undefined;
        stock?: number | undefined;
    }[] | undefined;
    isFeatured?: boolean | undefined;
    seo?: {
        metaTitle?: string | undefined;
        metaDescription?: string | undefined;
    } | undefined;
}, {
    name: string;
    price: number;
    sku: string;
    category: string;
    description?: string | undefined;
    isActive?: boolean | undefined;
    shortDescription?: string | undefined;
    compareAtPrice?: number | undefined;
    costPrice?: number | undefined;
    barcode?: string | undefined;
    tags?: string[] | undefined;
    images?: {
        url: string;
        alt?: string | undefined;
        isPrimary?: boolean | undefined;
    }[] | undefined;
    stock?: number | undefined;
    variants?: {
        name: string;
        value: string;
        sku: string;
        price?: number | undefined;
        stock?: number | undefined;
    }[] | undefined;
    isFeatured?: boolean | undefined;
    seo?: {
        metaTitle?: string | undefined;
        metaDescription?: string | undefined;
    } | undefined;
}>;
export declare const updateProductSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodOptional<z.ZodString>>;
    shortDescription: z.ZodOptional<z.ZodOptional<z.ZodString>>;
    price: z.ZodOptional<z.ZodNumber>;
    compareAtPrice: z.ZodOptional<z.ZodOptional<z.ZodNumber>>;
    costPrice: z.ZodOptional<z.ZodOptional<z.ZodNumber>>;
    sku: z.ZodOptional<z.ZodString>;
    barcode: z.ZodOptional<z.ZodOptional<z.ZodString>>;
    category: z.ZodOptional<z.ZodString>;
    tags: z.ZodOptional<z.ZodOptional<z.ZodArray<z.ZodString, "many">>>;
    images: z.ZodOptional<z.ZodOptional<z.ZodArray<z.ZodObject<{
        url: z.ZodString;
        alt: z.ZodOptional<z.ZodString>;
        isPrimary: z.ZodOptional<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        url: string;
        alt?: string | undefined;
        isPrimary?: boolean | undefined;
    }, {
        url: string;
        alt?: string | undefined;
        isPrimary?: boolean | undefined;
    }>, "many">>>;
    variants: z.ZodOptional<z.ZodOptional<z.ZodArray<z.ZodObject<{
        name: z.ZodString;
        value: z.ZodString;
        price: z.ZodOptional<z.ZodNumber>;
        stock: z.ZodOptional<z.ZodNumber>;
        sku: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        name: string;
        value: string;
        sku: string;
        price?: number | undefined;
        stock?: number | undefined;
    }, {
        name: string;
        value: string;
        sku: string;
        price?: number | undefined;
        stock?: number | undefined;
    }>, "many">>>;
    stock: z.ZodOptional<z.ZodOptional<z.ZodNumber>>;
    isActive: z.ZodOptional<z.ZodOptional<z.ZodBoolean>>;
    isFeatured: z.ZodOptional<z.ZodOptional<z.ZodBoolean>>;
    seo: z.ZodOptional<z.ZodOptional<z.ZodObject<{
        metaTitle: z.ZodOptional<z.ZodString>;
        metaDescription: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        metaTitle?: string | undefined;
        metaDescription?: string | undefined;
    }, {
        metaTitle?: string | undefined;
        metaDescription?: string | undefined;
    }>>>;
}, "strip", z.ZodTypeAny, {
    name?: string | undefined;
    description?: string | undefined;
    isActive?: boolean | undefined;
    shortDescription?: string | undefined;
    price?: number | undefined;
    compareAtPrice?: number | undefined;
    costPrice?: number | undefined;
    sku?: string | undefined;
    barcode?: string | undefined;
    category?: string | undefined;
    tags?: string[] | undefined;
    images?: {
        url: string;
        alt?: string | undefined;
        isPrimary?: boolean | undefined;
    }[] | undefined;
    stock?: number | undefined;
    variants?: {
        name: string;
        value: string;
        sku: string;
        price?: number | undefined;
        stock?: number | undefined;
    }[] | undefined;
    isFeatured?: boolean | undefined;
    seo?: {
        metaTitle?: string | undefined;
        metaDescription?: string | undefined;
    } | undefined;
}, {
    name?: string | undefined;
    description?: string | undefined;
    isActive?: boolean | undefined;
    shortDescription?: string | undefined;
    price?: number | undefined;
    compareAtPrice?: number | undefined;
    costPrice?: number | undefined;
    sku?: string | undefined;
    barcode?: string | undefined;
    category?: string | undefined;
    tags?: string[] | undefined;
    images?: {
        url: string;
        alt?: string | undefined;
        isPrimary?: boolean | undefined;
    }[] | undefined;
    stock?: number | undefined;
    variants?: {
        name: string;
        value: string;
        sku: string;
        price?: number | undefined;
        stock?: number | undefined;
    }[] | undefined;
    isFeatured?: boolean | undefined;
    seo?: {
        metaTitle?: string | undefined;
        metaDescription?: string | undefined;
    } | undefined;
}>;
export declare const updateCartItemSchema: z.ZodObject<{
    quantity: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    quantity: number;
}, {
    quantity: number;
}>;
export declare const addToCartSchema: z.ZodObject<{
    productId: z.ZodString;
    variant: z.ZodOptional<z.ZodString>;
    quantity: z.ZodDefault<z.ZodNumber>;
}, "strip", z.ZodTypeAny, {
    quantity: number;
    productId: string;
    variant?: string | undefined;
}, {
    productId: string;
    quantity?: number | undefined;
    variant?: string | undefined;
}>;
export declare const createOrderSchema: z.ZodObject<{
    shippingAddressId: z.ZodOptional<z.ZodString>;
    shippingAddress: z.ZodOptional<z.ZodObject<{
        street: z.ZodString;
        city: z.ZodString;
        state: z.ZodString;
        zip: z.ZodString;
        country: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        street: string;
        city: string;
        state: string;
        zip: string;
        country: string;
    }, {
        street: string;
        city: string;
        state: string;
        zip: string;
        country: string;
    }>>;
    billingAddress: z.ZodOptional<z.ZodObject<{
        street: z.ZodString;
        city: z.ZodString;
        state: z.ZodString;
        zip: z.ZodString;
        country: z.ZodString;
    }, "strip", z.ZodTypeAny, {
        street: string;
        city: string;
        state: string;
        zip: string;
        country: string;
    }, {
        street: string;
        city: string;
        state: string;
        zip: string;
        country: string;
    }>>;
    paymentMethod: z.ZodEnum<["card", "cod", "upi"]>;
    couponCode: z.ZodOptional<z.ZodString>;
    notes: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    paymentMethod: "card" | "cod" | "upi";
    shippingAddressId?: string | undefined;
    shippingAddress?: {
        street: string;
        city: string;
        state: string;
        zip: string;
        country: string;
    } | undefined;
    billingAddress?: {
        street: string;
        city: string;
        state: string;
        zip: string;
        country: string;
    } | undefined;
    couponCode?: string | undefined;
    notes?: string | undefined;
}, {
    paymentMethod: "card" | "cod" | "upi";
    shippingAddressId?: string | undefined;
    shippingAddress?: {
        street: string;
        city: string;
        state: string;
        zip: string;
        country: string;
    } | undefined;
    billingAddress?: {
        street: string;
        city: string;
        state: string;
        zip: string;
        country: string;
    } | undefined;
    couponCode?: string | undefined;
    notes?: string | undefined;
}>;
export declare const updateOrderStatusSchema: z.ZodObject<{
    status: z.ZodEnum<["pending", "confirmed", "processing", "shipped", "delivered", "cancelled", "returned"]>;
    note: z.ZodOptional<z.ZodString>;
    tracking: z.ZodOptional<z.ZodObject<{
        carrier: z.ZodOptional<z.ZodString>;
        trackingNumber: z.ZodOptional<z.ZodString>;
        estimatedDelivery: z.ZodOptional<z.ZodString>;
    }, "strip", z.ZodTypeAny, {
        carrier?: string | undefined;
        trackingNumber?: string | undefined;
        estimatedDelivery?: string | undefined;
    }, {
        carrier?: string | undefined;
        trackingNumber?: string | undefined;
        estimatedDelivery?: string | undefined;
    }>>;
    paymentStatus: z.ZodOptional<z.ZodEnum<["pending", "completed", "failed", "refunded"]>>;
    transactionId: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    status: "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled" | "returned";
    note?: string | undefined;
    tracking?: {
        carrier?: string | undefined;
        trackingNumber?: string | undefined;
        estimatedDelivery?: string | undefined;
    } | undefined;
    paymentStatus?: "pending" | "completed" | "failed" | "refunded" | undefined;
    transactionId?: string | undefined;
}, {
    status: "pending" | "confirmed" | "processing" | "shipped" | "delivered" | "cancelled" | "returned";
    note?: string | undefined;
    tracking?: {
        carrier?: string | undefined;
        trackingNumber?: string | undefined;
        estimatedDelivery?: string | undefined;
    } | undefined;
    paymentStatus?: "pending" | "completed" | "failed" | "refunded" | undefined;
    transactionId?: string | undefined;
}>;
export declare const createCouponSchema: z.ZodObject<{
    code: z.ZodString;
    description: z.ZodOptional<z.ZodString>;
    type: z.ZodEnum<["percentage", "fixed"]>;
    value: z.ZodNumber;
    minOrderAmount: z.ZodOptional<z.ZodNumber>;
    maxDiscount: z.ZodOptional<z.ZodNumber>;
    usageLimit: z.ZodOptional<z.ZodNumber>;
    isActive: z.ZodOptional<z.ZodBoolean>;
    expiresAt: z.ZodString;
}, "strip", z.ZodTypeAny, {
    type: "fixed" | "percentage";
    value: number;
    code: string;
    expiresAt: string;
    description?: string | undefined;
    isActive?: boolean | undefined;
    minOrderAmount?: number | undefined;
    maxDiscount?: number | undefined;
    usageLimit?: number | undefined;
}, {
    type: "fixed" | "percentage";
    value: number;
    code: string;
    expiresAt: string;
    description?: string | undefined;
    isActive?: boolean | undefined;
    minOrderAmount?: number | undefined;
    maxDiscount?: number | undefined;
    usageLimit?: number | undefined;
}>;
export declare const updateCouponSchema: z.ZodObject<{
    code: z.ZodOptional<z.ZodString>;
    description: z.ZodOptional<z.ZodOptional<z.ZodString>>;
    type: z.ZodOptional<z.ZodEnum<["percentage", "fixed"]>>;
    value: z.ZodOptional<z.ZodNumber>;
    minOrderAmount: z.ZodOptional<z.ZodOptional<z.ZodNumber>>;
    maxDiscount: z.ZodOptional<z.ZodOptional<z.ZodNumber>>;
    usageLimit: z.ZodOptional<z.ZodOptional<z.ZodNumber>>;
    isActive: z.ZodOptional<z.ZodOptional<z.ZodBoolean>>;
    expiresAt: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    type?: "fixed" | "percentage" | undefined;
    description?: string | undefined;
    value?: number | undefined;
    code?: string | undefined;
    isActive?: boolean | undefined;
    minOrderAmount?: number | undefined;
    maxDiscount?: number | undefined;
    usageLimit?: number | undefined;
    expiresAt?: string | undefined;
}, {
    type?: "fixed" | "percentage" | undefined;
    description?: string | undefined;
    value?: number | undefined;
    code?: string | undefined;
    isActive?: boolean | undefined;
    minOrderAmount?: number | undefined;
    maxDiscount?: number | undefined;
    usageLimit?: number | undefined;
    expiresAt?: string | undefined;
}>;
export declare const validateCouponSchema: z.ZodObject<{
    code: z.ZodString;
    orderTotal: z.ZodNumber;
}, "strip", z.ZodTypeAny, {
    code: string;
    orderTotal: number;
}, {
    code: string;
    orderTotal: number;
}>;
export declare const createReviewSchema: z.ZodObject<{
    productId: z.ZodString;
    orderId: z.ZodString;
    rating: z.ZodNumber;
    title: z.ZodString;
    comment: z.ZodString;
}, "strip", z.ZodTypeAny, {
    comment: string;
    productId: string;
    orderId: string;
    rating: number;
    title: string;
}, {
    comment: string;
    productId: string;
    orderId: string;
    rating: number;
    title: string;
}>;
//# sourceMappingURL=common.validator.d.ts.map