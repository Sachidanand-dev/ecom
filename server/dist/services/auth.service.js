"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.registerUser = registerUser;
exports.loginUser = loginUser;
exports.getUserById = getUserById;
exports.updateUserProfile = updateUserProfile;
const User_1 = __importDefault(require("../models/User"));
const jwt_1 = require("../utils/jwt");
const env_1 = require("../config/env");
async function registerUser(body) {
    const { name, email, password, phone } = body;
    // Check if user already exists
    const existingUser = await User_1.default.findOne({ email });
    if (existingUser) {
        throw Object.assign(new Error('User already exists with this email'), {
            statusCode: 409,
            isOperational: true,
        });
    }
    // Create user
    const role = env_1.env.ADMIN_EMAILS.includes(email.trim().toLowerCase()) ? 'admin' : 'customer';
    const user = await User_1.default.create({ name, email, password, phone: phone || '', role });
    // Generate token
    const token = (0, jwt_1.signToken)({ userId: user._id.toString(), role: user.role });
    return { token, user };
}
async function loginUser(body) {
    const { email, password } = body;
    // Find user with password field included
    const user = await User_1.default.findOne({ email }).select('+password');
    if (!user) {
        throw Object.assign(new Error('Invalid email or password'), {
            statusCode: 401,
            isOperational: true,
        });
    }
    // Compare password
    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
        throw Object.assign(new Error('Invalid email or password'), {
            statusCode: 401,
            isOperational: true,
        });
    }
    // Auto assign admin if present in ADMIN_EMAILS list
    if (env_1.env.ADMIN_EMAILS.includes(email.trim().toLowerCase()) && user.role !== 'admin') {
        user.role = 'admin';
        await user.save();
    }
    // Generate token
    const token = (0, jwt_1.signToken)({ userId: user._id.toString(), role: user.role });
    // Return user without password
    const userObj = user.toJSON();
    return { token, user: userObj };
}
async function getUserById(userId) {
    const user = await User_1.default.findById(userId).populate('wishlist');
    if (!user) {
        throw Object.assign(new Error('User not found'), {
            statusCode: 404,
            isOperational: true,
        });
    }
    return user;
}
async function updateUserProfile(userId, data) {
    const user = await User_1.default.findById(userId);
    if (!user) {
        throw Object.assign(new Error('User not found'), {
            statusCode: 404,
            isOperational: true,
        });
    }
    if (data.name)
        user.name = data.name;
    if (data.phone !== undefined)
        user.phone = data.phone;
    // Handle addresses: if provided, replace all addresses
    if (data.addresses) {
        // If any address is marked as default, unset all others
        const hasDefault = data.addresses.some((a) => a.isDefault);
        if (hasDefault) {
            data.addresses = data.addresses.map((addr, index) => ({
                ...addr,
                isDefault: index === data.addresses.findIndex((a) => a.isDefault),
            }));
        }
        user.addresses = data.addresses;
    }
    await user.save();
    return user;
}
//# sourceMappingURL=auth.service.js.map