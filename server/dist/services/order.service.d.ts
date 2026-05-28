export declare function createOrder(userId: string, data: {
    shippingAddressId?: string;
    shippingAddress?: any;
    billingAddress?: any;
    paymentMethod: 'card' | 'cod' | 'upi';
    couponCode?: string;
    notes?: string;
}): Promise<import("mongoose").Document<unknown, {}, import("../models/Order").IOrder, {}, {}> & import("../models/Order").IOrder & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}>;
export declare function getUserOrders(userId: string, page?: number, limit?: number): Promise<{
    orders: (import("mongoose").Document<unknown, {}, import("../models/Order").IOrder, {}, {}> & import("../models/Order").IOrder & Required<{
        _id: import("mongoose").Types.ObjectId;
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
export declare function getOrderById(userId: string, orderId: string, isAdmin?: boolean): Promise<import("mongoose").Document<unknown, {}, import("../models/Order").IOrder, {}, {}> & import("../models/Order").IOrder & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}>;
export declare function getAllOrdersAdmin(query?: {
    page?: number;
    limit?: number;
    status?: string;
    search?: string;
}): Promise<{
    orders: (import("mongoose").Document<unknown, {}, import("../models/Order").IOrder, {}, {}> & import("../models/Order").IOrder & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    })[];
    pagination: {
        page: number;
        limit: number;
        total: number;
        pages: number;
    };
}>;
export declare function updateOrderStatus(orderId: string, data: {
    status: string;
    note?: string;
    tracking?: any;
    paymentStatus?: string;
    transactionId?: string;
}): Promise<import("mongoose").Document<unknown, {}, import("../models/Order").IOrder, {}, {}> & import("../models/Order").IOrder & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}>;
export declare function cancelOrderCustomer(userId: string, orderId: string): Promise<import("mongoose").Document<unknown, {}, import("../models/Order").IOrder, {}, {}> & import("../models/Order").IOrder & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}>;
//# sourceMappingURL=order.service.d.ts.map