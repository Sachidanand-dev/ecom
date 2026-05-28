import mongoose, { Document } from 'mongoose';
export interface IOrderItem {
    product: mongoose.Types.ObjectId;
    name: string;
    sku: string;
    price: number;
    quantity: number;
    total: number;
}
export interface IShippingAddress {
    street: string;
    city: string;
    state: string;
    zip: string;
    country: string;
}
export interface IPayment {
    method: 'card' | 'cod' | 'upi';
    status: 'pending' | 'completed' | 'failed' | 'refunded';
    transactionId: string;
    paidAt: Date;
}
export interface IStatusHistory {
    status: string;
    timestamp: Date;
    note: string;
}
export interface ITracking {
    carrier: string;
    trackingNumber: string;
    estimatedDelivery: Date;
}
export type OrderStatus = 'pending' | 'confirmed' | 'processing' | 'shipped' | 'delivered' | 'cancelled' | 'returned';
export interface IOrder extends Document {
    orderNumber: string;
    user: mongoose.Types.ObjectId;
    items: IOrderItem[];
    shippingAddress: IShippingAddress;
    billingAddress: IShippingAddress;
    payment: IPayment;
    subtotal: number;
    tax: number;
    shippingCost: number;
    discount: number;
    couponCode: string;
    total: number;
    status: OrderStatus;
    statusHistory: IStatusHistory[];
    tracking: ITracking;
    notes: string;
    createdAt: Date;
    updatedAt: Date;
}
declare const Order: mongoose.Model<IOrder, {}, {}, {}, mongoose.Document<unknown, {}, IOrder, {}, {}> & IOrder & Required<{
    _id: mongoose.Types.ObjectId;
}> & {
    __v: number;
}, any>;
export default Order;
//# sourceMappingURL=Order.d.ts.map