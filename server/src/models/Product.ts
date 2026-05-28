import mongoose, { Document, Schema } from 'mongoose';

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

const productSchema = new Schema<IProduct>(
  {
    name: {
      type: String,
      required: [true, 'Product name is required'],
      trim: true,
      maxlength: 200,
    },
    slug: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
    },
    description: { type: String, default: '' },
    shortDescription: { type: String, default: '', maxlength: 500 },
    price: { type: Number, required: [true, 'Price is required'], min: 0 },
    compareAtPrice: { type: Number, default: 0, min: 0 },
    costPrice: { type: Number, default: 0, min: 0 },
    sku: { type: String, required: true, unique: true },
    barcode: { type: String, default: '' },
    category: {
      type: Schema.Types.ObjectId,
      ref: 'Category',
      required: [true, 'Category is required'],
    },
    tags: [{ type: String }],
    images: [
      {
        url: { type: String, required: true },
        alt: { type: String, default: '' },
        isPrimary: { type: Boolean, default: false },
      },
    ],
    variants: [
      {
        name: { type: String, required: true },
        value: { type: String, required: true },
        price: { type: Number, default: 0 },
        stock: { type: Number, default: 0, min: 0 },
        sku: { type: String, required: true },
      },
    ],
    stock: { type: Number, default: 0, min: 0 },
    isActive: { type: Boolean, default: true },
    isFeatured: { type: Boolean, default: false },
    seo: {
      metaTitle: { type: String, default: '' },
      metaDescription: { type: String, default: '' },
    },
    rating: {
      average: { type: Number, default: 0, min: 0, max: 5 },
      count: { type: Number, default: 0 },
    },
  },
  { timestamps: true }
);

productSchema.index({ category: 1 });
productSchema.index({ isActive: 1 });
productSchema.index({ price: 1 });
productSchema.index({ tags: 1 });
productSchema.index({ name: 'text', description: 'text', shortDescription: 'text' });

const Product = mongoose.model<IProduct>('Product', productSchema);
export default Product;