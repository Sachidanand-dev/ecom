"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getWishlist = getWishlist;
exports.addToWishlist = addToWishlist;
exports.removeFromWishlist = removeFromWishlist;
const User_1 = __importDefault(require("../models/User"));
const Product_1 = __importDefault(require("../models/Product"));
// Get user's wishlist
async function getWishlist(req, res, next) {
    try {
        const user = await User_1.default.findById(req.user.userId).populate({
            path: 'wishlist',
            model: 'Product',
            populate: {
                path: 'category',
                model: 'Category'
            }
        });
        if (!user) {
            res.status(404).json({ success: false, message: 'User not found' });
            return;
        }
        // Format matches the frontend requirement
        const formattedWishlist = user.wishlist.map((item) => ({
            _id: item._id.toString() + '-wishlist',
            product: item,
            createdAt: new Date().toISOString()
        }));
        res.status(200).json({
            success: true,
            data: { wishlist: formattedWishlist },
        });
    }
    catch (error) {
        next(error);
    }
}
// Add item to user's wishlist
async function addToWishlist(req, res, next) {
    try {
        const { productId } = req.params;
        const user = await User_1.default.findById(req.user.userId);
        if (!user) {
            res.status(404).json({ success: false, message: 'User not found' });
            return;
        }
        // Check if product exists
        const product = await Product_1.default.findById(productId);
        if (!product) {
            res.status(404).json({ success: false, message: 'Product not found' });
            return;
        }
        // Add if not already present
        if (!user.wishlist.includes(product._id)) {
            user.wishlist.push(product._id);
            await user.save();
        }
        res.status(200).json({
            success: true,
            message: 'Product added to wishlist',
        });
    }
    catch (error) {
        next(error);
    }
}
// Remove item from user's wishlist
async function removeFromWishlist(req, res, next) {
    try {
        const { productId } = req.params;
        const user = await User_1.default.findById(req.user.userId);
        if (!user) {
            res.status(404).json({ success: false, message: 'User not found' });
            return;
        }
        user.wishlist = user.wishlist.filter((id) => id.toString() !== productId);
        await user.save();
        res.status(200).json({
            success: true,
            message: 'Product removed from wishlist',
        });
    }
    catch (error) {
        next(error);
    }
}
//# sourceMappingURL=wishlist.controller.js.map