"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getStats = getStats;
exports.getSalesReport = getSalesReport;
exports.getUsers = getUsers;
exports.updateUserRole = updateUserRole;
const Order_1 = __importDefault(require("../models/Order"));
const Product_1 = __importDefault(require("../models/Product"));
const User_1 = __importDefault(require("../models/User"));
async function getStats(_req, res, next) {
    try {
        const totalOrders = await Order_1.default.countDocuments();
        const totalUsers = await User_1.default.countDocuments({ role: 'customer' });
        const totalProducts = await Product_1.default.countDocuments({ isActive: true });
        const totalRevenue = await Order_1.default.aggregate([
            { $match: { 'payment.status': 'completed' } },
            { $group: { _id: null, total: { $sum: '$total' } } },
        ]);
        // Recent orders
        const recentOrders = await Order_1.default.find()
            .populate('user', 'name email')
            .sort({ createdAt: -1 })
            .limit(5);
        // Orders by status
        const ordersByStatus = await Order_1.default.aggregate([
            { $group: { _id: '$status', count: { $sum: 1 } } },
        ]);
        // Low stock products
        const lowStock = await Product_1.default.find({ stock: { $lte: 5 }, isActive: true })
            .select('name sku stock')
            .limit(10);
        res.json({
            success: true,
            data: {
                totalOrders,
                totalUsers,
                totalProducts,
                totalRevenue: totalRevenue[0]?.total || 0,
                recentOrders,
                ordersByStatus: ordersByStatus.reduce((acc, curr) => {
                    acc[curr._id] = curr.count;
                    return acc;
                }, {}),
                lowStock,
            },
        });
    }
    catch (error) {
        next(error);
    }
}
async function getSalesReport(req, res, next) {
    try {
        const { startDate, endDate } = req.query;
        const match = { 'payment.status': 'completed' };
        if (startDate || endDate) {
            match.createdAt = {};
            if (startDate)
                match.createdAt.$gte = new Date(startDate);
            if (endDate)
                match.createdAt.$lte = new Date(endDate);
        }
        const salesData = await Order_1.default.aggregate([
            { $match: match },
            {
                $group: {
                    _id: {
                        $dateToString: { format: '%Y-%m-%d', date: '$createdAt' },
                    },
                    revenue: { $sum: '$total' },
                    orders: { $sum: 1 },
                    avgOrderValue: { $avg: '$total' },
                },
            },
            { $sort: { _id: 1 } },
        ]);
        res.json({ success: true, data: { salesData } });
    }
    catch (error) {
        next(error);
    }
}
async function getUsers(req, res, next) {
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 20;
        const search = req.query.search;
        const filter = {};
        if (search) {
            filter.$or = [
                { name: { $regex: search, $options: 'i' } },
                { email: { $regex: search, $options: 'i' } },
            ];
        }
        const skip = (page - 1) * limit;
        const total = await User_1.default.countDocuments(filter);
        const users = await User_1.default.find(filter)
            .select('-password')
            .sort({ createdAt: -1 })
            .skip(skip)
            .limit(limit);
        res.json({
            success: true,
            data: {
                users,
                pagination: {
                    page,
                    limit,
                    total,
                    pages: Math.ceil(total / limit),
                },
            },
        });
    }
    catch (error) {
        next(error);
    }
}
async function updateUserRole(req, res, next) {
    try {
        const user = await User_1.default.findByIdAndUpdate(req.params.id, { role: req.body.role }, { new: true });
        if (!user) {
            res.status(404).json({ success: false, message: 'User not found' });
            return;
        }
        res.json({ success: true, data: { user } });
    }
    catch (error) {
        next(error);
    }
}
//# sourceMappingURL=admin.controller.js.map