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
export declare function getProducts(query: ProductQuery): Promise<{
    products: (mongoose.Document<unknown, {}, import("../models/Product").IProduct, {}, {}> & import("../models/Product").IProduct & Required<{
        _id: mongoose.Types.ObjectId;
    }> & {
        __v: number;
    })[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        pages: number;
        hasMore: boolean;
    };
}>;
export declare function getProductBySlug(slug: string): Promise<mongoose.Document<unknown, {}, import("../models/Product").IProduct, {}, {}> & import("../models/Product").IProduct & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}>;
export declare function getProductByIdForAdmin(id: string): Promise<mongoose.Document<unknown, {}, import("../models/Product").IProduct, {}, {}> & import("../models/Product").IProduct & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}>;
export declare function createProduct(data: any): Promise<mongoose.Document<unknown, {}, import("../models/Product").IProduct, {}, {}> & import("../models/Product").IProduct & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}>;
export declare function updateProduct(id: string, data: any): Promise<mongoose.Document<unknown, {}, import("../models/Product").IProduct, {}, {}> & import("../models/Product").IProduct & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}>;
export declare function deleteProduct(id: string): Promise<mongoose.Document<unknown, {}, import("../models/Product").IProduct, {}, {}> & import("../models/Product").IProduct & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}>;
export {};
//# sourceMappingURL=product.service.d.ts.map