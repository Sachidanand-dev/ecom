"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getProductReviews = getProductReviews;
exports.create = create;
exports.getAllAdmin = getAllAdmin;
exports.approve = approve;
exports.remove = remove;
const Review_1 = __importDefault(require("../models/Review"));
const Product_1 = __importDefault(require("../models/Product"));
const Order_1 = __importDefault(require("../models/Order"));
async function getProductReviews(req, res, next) {
    try {
        const reviews = await Review_1.default.find({
            product: req.params.productId,
            isApproved: true,
        })
            .populate('user', 'name')
            .sort({ createdAt: -1 });
        res.json({ success: true, data: { reviews } });
    }
    catch (error) {
        next(error);
    }
}
async function create(req, res, next) {
    try {
        const { productId, orderId, rating, title, comment } = req.body;
        // Verify order belongs to user and is delivered
        const order = await Order_1.default.findOne({
            _id: orderId,
            user: req.user.userId,
            status: 'delivered',
        });
        if (!order) {
            res.status(400).json({
                success: false,
                message: 'You can only review delivered orders',
            });
            return;
        }
        // Check if already reviewed
        const existing = await Review_1.default.findOne({
            user: req.user.userId,
            product: productId,
        });
        if (existing) {
            res.status(409).json({
                success: false,
                message: 'You have already reviewed this product',
            });
            return;
        }
        const review = await Review_1.default.create({
            user: req.user.userId,
            product: productId,
            order: orderId,
            rating,
            title,
            comment,
        });
        // Update product rating average
        const allReviews = await Review_1.default.find({
            product: productId,
            isApproved: true,
        });
        const avg = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;
        await Product_1.default.findByIdAndUpdate(productId, {
            'rating.average': Math.round(avg * 10) / 10,
            'rating.count': allReviews.length,
        });
        res.status(201).json({ success: true, data: { review } });
    }
    catch (error) {
        next(error);
    }
}
async function getAllAdmin(req, res, next) {
    try {
        const filter = {};
        if (req.query.isApproved !== undefined) {
            filter.isApproved = req.query.isApproved === 'true';
        }
        const reviews = await Review_1.default.find(filter)
            .populate('user', 'name email')
            .populate('product', 'name slug')
            .sort({ createdAt: -1 });
        res.json({ success: true, data: { reviews } });
    }
    catch (error) {
        next(error);
    }
}
async function approve(req, res, next) {
    try {
        const review = await Review_1.default.findByIdAndUpdate(req.params.id, { isApproved: true }, { new: true });
        if (!review) {
            res.status(404).json({ success: false, message: 'Review not found' });
            return;
        }
        // Recalculate product rating
        const allReviews = await Review_1.default.find({
            product: review.product,
            isApproved: true,
        });
        const avg = allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;
        await Product_1.default.findByIdAndUpdate(review.product, {
            'rating.average': Math.round(avg * 10) / 10,
            'rating.count': allReviews.length,
        });
        res.json({ success: true, data: { review } });
    }
    catch (error) {
        next(error);
    }
}
async function remove(req, res, next) {
    try {
        const review = await Review_1.default.findByIdAndDelete(req.params.id);
        if (!review) {
            res.status(404).json({ success: false, message: 'Review not found' });
            return;
        }
        res.json({ success: true, data: null });
    }
    catch (error) {
        next(error);
    }
}
//# sourceMappingURL=review.controller.js.map