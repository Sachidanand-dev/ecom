"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getAll = getAll;
exports.create = create;
exports.update = update;
exports.remove = remove;
exports.validate = validate;
const Coupon_1 = __importDefault(require("../models/Coupon"));
async function getAll(_req, res, next) {
    try {
        const coupons = await Coupon_1.default.find().sort({ createdAt: -1 });
        res.json({ success: true, data: { coupons } });
    }
    catch (error) {
        next(error);
    }
}
async function create(req, res, next) {
    try {
        const coupon = await Coupon_1.default.create(req.body);
        res.status(201).json({ success: true, data: { coupon } });
    }
    catch (error) {
        if (error.code === 11000) {
            res.status(409).json({ success: false, message: 'Coupon code already exists' });
            return;
        }
        next(error);
    }
}
async function update(req, res, next) {
    try {
        const coupon = await Coupon_1.default.findByIdAndUpdate(req.params.id, req.body, {
            new: true,
            runValidators: true,
        });
        if (!coupon) {
            res.status(404).json({ success: false, message: 'Coupon not found' });
            return;
        }
        res.json({ success: true, data: { coupon } });
    }
    catch (error) {
        next(error);
    }
}
async function remove(req, res, next) {
    try {
        const coupon = await Coupon_1.default.findByIdAndDelete(req.params.id);
        if (!coupon) {
            res.status(404).json({ success: false, message: 'Coupon not found' });
            return;
        }
        res.json({ success: true, data: null });
    }
    catch (error) {
        next(error);
    }
}
async function validate(req, res, next) {
    try {
        const { code, orderTotal } = req.body;
        const coupon = await Coupon_1.default.findOne({ code: code.toUpperCase(), isActive: true });
        if (!coupon) {
            res.json({ success: false, message: 'Invalid or expired coupon code' });
            return;
        }
        if (new Date() > coupon.expiresAt) {
            res.json({ success: false, message: 'Coupon has expired' });
            return;
        }
        if (coupon.usageLimit > 0 && coupon.usedCount >= coupon.usageLimit) {
            res.json({ success: false, message: 'Coupon usage limit reached' });
            return;
        }
        if (orderTotal < coupon.minOrderAmount) {
            res.json({
                success: false,
                message: `Minimum order amount of ₹${coupon.minOrderAmount} required`,
            });
            return;
        }
        let discount = 0;
        if (coupon.type === 'percentage') {
            discount = Math.round((orderTotal * coupon.value) / 100 * 100) / 100;
            if (coupon.maxDiscount > 0 && discount > coupon.maxDiscount) {
                discount = coupon.maxDiscount;
            }
        }
        else {
            discount = coupon.value;
        }
        res.json({
            success: true,
            data: {
                coupon: {
                    code: coupon.code,
                    type: coupon.type,
                    value: coupon.value,
                    description: coupon.description,
                },
                discount,
            },
        });
    }
    catch (error) {
        next(error);
    }
}
//# sourceMappingURL=coupon.controller.js.map