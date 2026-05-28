export declare function getCart(userId: string): Promise<import("mongoose").Document<unknown, {}, import("../models/Cart").ICart, {}, {}> & import("../models/Cart").ICart & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}>;
export declare function addToCart(userId: string, data: {
    productId: string;
    variant?: string;
    quantity: number;
}): Promise<(import("mongoose").Document<unknown, {}, import("../models/Cart").ICart, {}, {}> & import("../models/Cart").ICart & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}) | null>;
export declare function updateCartItem(userId: string, itemId: string, quantity: number): Promise<(import("mongoose").Document<unknown, {}, import("../models/Cart").ICart, {}, {}> & import("../models/Cart").ICart & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}) | null>;
export declare function removeCartItem(userId: string, itemId: string): Promise<(import("mongoose").Document<unknown, {}, import("../models/Cart").ICart, {}, {}> & import("../models/Cart").ICart & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}) | null>;
export declare function clearCart(userId: string): Promise<void>;
//# sourceMappingURL=cart.service.d.ts.map