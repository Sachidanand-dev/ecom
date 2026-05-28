import mongoose, { Document } from 'mongoose';
export interface ICoupon extends Document {
    code: string;
    description: string;
    type: 'percentage' | 'fixed';
    value: number;
    minOrderAmount: number;
    maxDiscount: number;
    usageLimit: number;
    usedCount: number;
    isActive: boolean;
    expiresAt: Date;
    createdAt: Date;
}
declare const Coupon: mongoose.Model<ICoupon, {}, {}, {}, mongoose.Document<unknown, {}, ICoupon, {}, {}> & ICoupon & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default Coupon;
//# sourceMappingURL=Coupon.d.ts.map