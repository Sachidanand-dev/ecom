"use strict";
var __createBinding = (this && this.__createBinding) || (Object.create ? (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    var desc = Object.getOwnPropertyDescriptor(m, k);
    if (!desc || ("get" in desc ? !m.__esModule : desc.writable || desc.configurable)) {
      desc = { enumerable: true, get: function() { return m[k]; } };
    }
    Object.defineProperty(o, k2, desc);
}) : (function(o, m, k, k2) {
    if (k2 === undefined) k2 = k;
    o[k2] = m[k];
}));
var __setModuleDefault = (this && this.__setModuleDefault) || (Object.create ? (function(o, v) {
    Object.defineProperty(o, "default", { enumerable: true, value: v });
}) : function(o, v) {
    o["default"] = v;
});
var __importStar = (this && this.__importStar) || (function () {
    var ownKeys = function(o) {
        ownKeys = Object.getOwnPropertyNames || function (o) {
            var ar = [];
            for (var k in o) if (Object.prototype.hasOwnProperty.call(o, k)) ar[ar.length] = k;
            return ar;
        };
        return ownKeys(o);
    };
    return function (mod) {
        if (mod && mod.__esModule) return mod;
        var result = {};
        if (mod != null) for (var k = ownKeys(mod), i = 0; i < k.length; i++) if (k[i] !== "default") __createBinding(result, mod, k[i]);
        __setModuleDefault(result, mod);
        return result;
    };
})();
Object.defineProperty(exports, "__esModule", { value: true });
exports.create = create;
exports.getUserOrders = getUserOrders;
exports.getById = getById;
exports.getAllAdmin = getAllAdmin;
exports.updateStatus = updateStatus;
exports.processPayment = processPayment;
exports.cancelOrder = cancelOrder;
const orderService = __importStar(require("../services/order.service"));
const paymentService = __importStar(require("../services/payment.service"));
async function create(req, res, next) {
    try {
        const order = await orderService.createOrder(req.user.userId, req.body);
        res.status(201).json({ success: true, data: { order } });
    }
    catch (error) {
        next(error);
    }
}
async function getUserOrders(req, res, next) {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const result = await orderService.getUserOrders(req.user.userId, page, limit);
        res.json({ success: true, data: result });
    }
    catch (error) {
        next(error);
    }
}
async function getById(req, res, next) {
    try {
        const isAdmin = req.user?.role === 'admin';
        const order = await orderService.getOrderById(req.user.userId, req.params.id, isAdmin);
        res.json({ success: true, data: { order } });
    }
    catch (error) {
        next(error);
    }
}
async function getAllAdmin(req, res, next) {
    try {
        const result = await orderService.getAllOrdersAdmin({
            page: parseInt(req.query.page) || undefined,
            limit: parseInt(req.query.limit) || undefined,
            status: req.query.status,
            search: req.query.search,
        });
        res.json({ success: true, data: result });
    }
    catch (error) {
        next(error);
    }
}
async function updateStatus(req, res, next) {
    try {
        const order = await orderService.updateOrderStatus(req.params.id, req.body);
        res.json({ success: true, data: { order } });
    }
    catch (error) {
        next(error);
    }
}
async function processPayment(req, res, next) {
    try {
        const result = await paymentService.processPayment(req.user.userId, req.body.orderId);
        res.json({ success: result.success, data: result });
    }
    catch (error) {
        next(error);
    }
}
async function cancelOrder(req, res, next) {
    try {
        const order = await orderService.cancelOrderCustomer(req.user.userId, req.params.id);
        res.json({ success: true, data: { order } });
    }
    catch (error) {
        next(error);
    }
}
//# sourceMappingURL=order.controller.js.map