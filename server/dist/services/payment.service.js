"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.processPayment = processPayment;
const Order_1 = __importDefault(require("../models/Order"));
const Cart_1 = __importDefault(require("../models/Cart"));
async function processPayment(userId, orderId) {
    const order = await Order_1.default.findOne({ _id: orderId, user: userId });
    if (!order) {
        throw Object.assign(new Error('Order not found'), {
            statusCode: 404,
            isOperational: true,
        });
    }
    if (order.payment.status === 'completed') {
        return {
            success: true,
            transactionId: order.payment.transactionId,
            message: 'Payment already completed',
        };
    }
    // Simulate payment processing
    const transactionId = `TXN-${Date.now()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;
    // 95% success rate simulation
    const isSuccess = Math.random() < 0.95;
    if (isSuccess) {
        order.payment.status = 'completed';
        order.payment.transactionId = transactionId;
        order.payment.paidAt = new Date();
        order.status = 'confirmed';
        order.statusHistory.push({
            status: 'confirmed',
            timestamp: new Date(),
            note: 'Payment confirmed',
        });
        await order.save();
        // Clear the user's cart after successful payment
        await Cart_1.default.findOneAndUpdate({ user: userId }, { items: [] });
        return { success: true, transactionId, message: 'Payment successful' };
    }
    else {
        order.payment.status = 'failed';
        order.payment.transactionId = transactionId;
        order.statusHistory.push({
            status: 'pending',
            timestamp: new Date(),
            note: 'Payment failed',
        });
        await order.save();
        return {
            success: false,
            transactionId,
            message: 'Payment failed. Please try again.',
        };
    }
}
//# sourceMappingURL=payment.service.js.map