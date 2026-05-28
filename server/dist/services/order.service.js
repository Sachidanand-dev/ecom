"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.createOrder = createOrder;
exports.getUserOrders = getUserOrders;
exports.getOrderById = getOrderById;
exports.getAllOrdersAdmin = getAllOrdersAdmin;
exports.updateOrderStatus = updateOrderStatus;
exports.cancelOrderCustomer = cancelOrderCustomer;
const Order_1 = __importDefault(require("../models/Order"));
const Cart_1 = __importDefault(require("../models/Cart"));
const User_1 = __importDefault(require("../models/User"));
const generateOrderNumber_1 = require("../utils/generateOrderNumber");
async function createOrder(userId, data) {
    // Get cart
    const cart = await Cart_1.default.findOne({ user: userId }).populate('items.product');
    if (!cart || cart.items.length === 0) {
        throw Object.assign(new Error('Cart is empty'), {
            statusCode: 400,
            isOperational: true,
        });
    }
    // Get user for address
    const user = await User_1.default.findById(userId);
    if (!user) {
        throw Object.assign(new Error('User not found'), {
            statusCode: 404,
            isOperational: true,
        });
    }
    // Resolve shipping address
    let shippingAddress = data.shippingAddress;
    if (!shippingAddress && data.shippingAddressId) {
        const addr = user.addresses.id(data.shippingAddressId);
        if (!addr) {
            throw Object.assign(new Error('Shipping address not found'), {
                statusCode: 404,
                isOperational: true,
            });
        }
        shippingAddress = addr.toObject();
    }
    if (!shippingAddress) {
        const defaultAddr = user.addresses.find((a) => a.isDefault);
        if (!defaultAddr) {
            throw Object.assign(new Error('No shipping address provided and no default address found'), { statusCode: 400, isOperational: true });
        }
        shippingAddress = defaultAddr.toObject();
    }
    const billingAddress = data.billingAddress || shippingAddress;
    // Build order items with price snapshots
    const orderItems = cart.items.map((item) => {
        const product = item.product;
        return {
            product: product._id,
            name: product.name,
            sku: product.sku,
            price: item.price,
            quantity: item.quantity,
            total: item.price * item.quantity,
        };
    });
    const subtotal = orderItems.reduce((sum, item) => sum + item.total, 0);
    const tax = Math.round(subtotal * 0.18 * 100) / 100; // 18% tax
    const shippingCost = subtotal > 500 ? 0 : 50; // Free shipping over 500
    const discount = 0; // Will be calculated if coupon applied
    const orderNumber = (0, generateOrderNumber_1.generateOrderNumber)();
    const order = await Order_1.default.create({
        orderNumber,
        user: userId,
        items: orderItems,
        shippingAddress,
        billingAddress,
        payment: {
            method: data.paymentMethod,
            status: 'pending',
            transactionId: '',
        },
        subtotal,
        tax,
        shippingCost,
        discount,
        couponCode: data.couponCode || '',
        total: subtotal + tax + shippingCost - discount,
        status: 'pending',
        statusHistory: [
            {
                status: 'pending',
                timestamp: new Date(),
                note: 'Order placed',
            },
        ],
        notes: data.notes || '',
    });
    return order;
}
async function getUserOrders(userId, page = 1, limit = 10) {
    const skip = (page - 1) * limit;
    const total = await Order_1.default.countDocuments({ user: userId });
    const orders = await Order_1.default.find({ user: userId })
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);
    return {
        orders,
        pagination: {
            page,
            limit,
            total,
            pages: Math.ceil(total / limit),
            hasMore: page * limit < total,
        },
    };
}
async function getOrderById(userId, orderId, isAdmin = false) {
    const query = isAdmin ? { _id: orderId } : { _id: orderId, user: userId };
    const order = await Order_1.default.findOne(query)
        .populate('items.product', 'name slug images price')
        .populate('user', 'name email');
    if (!order) {
        throw Object.assign(new Error('Order not found'), {
            statusCode: 404,
            isOperational: true,
        });
    }
    return order;
}
async function getAllOrdersAdmin(query = {}) {
    const { page = 1, limit = 20, status, search } = query;
    const filter = {};
    if (status)
        filter.status = status;
    if (search) {
        filter.$or = [
            { orderNumber: { $regex: search, $options: 'i' } },
        ];
    }
    const skip = (page - 1) * limit;
    const total = await Order_1.default.countDocuments(filter);
    const orders = await Order_1.default.find(filter)
        .populate('user', 'name email')
        .sort({ createdAt: -1 })
        .skip(skip)
        .limit(limit);
    return {
        orders,
        pagination: { page, limit, total, pages: Math.ceil(total / limit) },
    };
}
async function updateOrderStatus(orderId, data) {
    const order = await Order_1.default.findById(orderId);
    if (!order) {
        throw Object.assign(new Error('Order not found'), {
            statusCode: 404,
            isOperational: true,
        });
    }
    order.status = data.status;
    order.statusHistory.push({
        status: data.status,
        timestamp: new Date(),
        note: data.note || '',
    });
    if (data.tracking) {
        Object.assign(order.tracking, data.tracking);
    }
    if (data.paymentStatus) {
        order.payment.status = data.paymentStatus;
        if (data.paymentStatus === 'completed' && !order.payment.paidAt) {
            order.payment.paidAt = new Date();
        }
    }
    if (data.transactionId !== undefined) {
        order.payment.transactionId = data.transactionId;
    }
    await order.save();
    return order;
}
async function cancelOrderCustomer(userId, orderId) {
    const order = await Order_1.default.findOne({ _id: orderId, user: userId });
    if (!order) {
        throw Object.assign(new Error('Order not found'), {
            statusCode: 404,
            isOperational: true,
        });
    }
    if (!['pending', 'confirmed'].includes(order.status)) {
        throw Object.assign(new Error('Order cannot be cancelled as it is already being processed or shipped'), {
            statusCode: 400,
            isOperational: true,
        });
    }
    order.status = 'cancelled';
    order.statusHistory.push({
        status: 'cancelled',
        timestamp: new Date(),
        note: 'Cancelled by customer',
    });
    if (order.payment.status === 'completed') {
        order.payment.status = 'refunded';
    }
    await order.save();
    return order;
}
//# sourceMappingURL=order.service.js.map