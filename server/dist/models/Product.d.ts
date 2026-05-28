import mongoose, { Document } from 'mongoose';
export interface IProductImage {
    url: string;
    alt: string;
    isPrimary: boolean;
}
export interface IProductVariant {
    name: string;
    value: string;
    price: number;
    stock: number;
    sku: string;
}
export interface IProduct extends Document {
    name: string;
    slug: string;
    description: string;
    shortDescription: string;
    price: number;
    compareAtPrice: number;
    costPrice: number;
    sku: string;
    barcode: string;
    category: mongoose.Types.ObjectId;
    tags: string[];
    images: IProductImage[];
    variants: IProductVariant[];
    stock: number;
    isActive: boolean;
    isFeatured: boolean;
    seo: {
        metaTitle: string;
        metaDescription: string;
    };
    rating: {
        average: number;
        count: number;
    };
    createdAt: Date;
    updatedAt: Date;
}
declare const Product: mongoose.Model<IProduct, {}, {}, {}, mongoose.Document<unknown, {}, IProduct, {}, {}> & IProduct & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default Product;
//# sourceMappingURL=Product.d.ts.map