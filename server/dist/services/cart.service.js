"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.getCart = getCart;
exports.addToCart = addToCart;
exports.updateCartItem = updateCartItem;
exports.removeCartItem = removeCartItem;
exports.clearCart = clearCart;
const Cart_1 = __importDefault(require("../models/Cart"));
const Product_1 = __importDefault(require("../models/Product"));
async function getCart(userId) {
    let cart = await Cart_1.default.findOne({ user: userId }).populate({
        path: 'items.product',
        select: 'name slug price images stock isActive',
    });
    if (!cart) {
        cart = await Cart_1.default.create({ user: userId, items: [] });
    }
    return cart;
}
async function addToCart(userId, data) {
    const { productId, variant, quantity } = data;
    // Validate product exists and is active
    const product = await Product_1.default.findById(productId);
    if (!product || !product.isActive) {
        throw Object.assign(new Error('Product not found or inactive'), {
            statusCode: 404,
            isOperational: true,
        });
    }
    // Determine price
    let price = product.price;
    if (variant && product.variants.length > 0) {
        const variantObj = product.variants.find((v) => `${v.name}:${v.value}` === variant);
        if (variantObj) {
            price += variantObj.price;
        }
    }
    let cart = await Cart_1.default.findOne({ user: userId });
    if (!cart) {
        cart = await Cart_1.default.create({ user: userId, items: [] });
    }
    // Check if item already in cart
    const existingItem = cart.items.find((item) => item.product.toString() === productId &&
        (item.variant || '') === (variant || ''));
    if (existingItem) {
        existingItem.quantity += quantity;
        existingItem.price = price; // update to latest price
    }
    else {
        cart.items.push({ product: productId, variant: variant || '', quantity, price });
    }
    await cart.save();
    // Return populated cart
    const populatedCart = await Cart_1.default.findById(cart._id).populate({
        path: 'items.product',
        select: 'name slug price images stock isActive',
    });
    return populatedCart;
}
async function updateCartItem(userId, itemId, quantity) {
    const cart = await Cart_1.default.findOne({ user: userId });
    if (!cart) {
        throw Object.assign(new Error('Cart not found'), {
            statusCode: 404,
            isOperational: true,
        });
    }
    const item = cart.items.id(itemId);
    if (!item) {
        throw Object.assign(new Error('Cart item not found'), {
            statusCode: 404,
            isOperational: true,
        });
    }
    item.quantity = quantity;
    await cart.save();
    const populatedCart = await Cart_1.default.findById(cart._id).populate({
        path: 'items.product',
        select: 'name slug price images stock isActive',
    });
    return populatedCart;
}
async function removeCartItem(userId, itemId) {
    const cart = await Cart_1.default.findOne({ user: userId });
    if (!cart) {
        throw Object.assign(new Error('Cart not found'), {
            statusCode: 404,
            isOperational: true,
        });
    }
    cart.items = cart.items.filter((item) => item._id.toString() !== itemId);
    await cart.save();
    const populatedCart = await Cart_1.default.findById(cart._id).populate({
        path: 'items.product',
        select: 'name slug price images stock isActive',
    });
    return populatedCart;
}
async function clearCart(userId) {
    const cart = await Cart_1.default.findOne({ user: userId });
    if (cart) {
        cart.items = [];
        await cart.save();
    }
}
//# sourceMappingURL=cart.service.js.map