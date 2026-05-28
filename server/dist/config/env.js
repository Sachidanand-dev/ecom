"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.env = void 0;
const dotenv_1 = __importDefault(require("dotenv"));
dotenv_1.default.config();
const NODE_ENV = process.env.NODE_ENV || 'development';
function requireEnv(key, defaultValue) {
    const value = process.env[key] || defaultValue;
    if (!value) {
        throw new Error(`[Config] Missing required environment variable: ${key}`);
    }
    return value;
}
function validateEnv() {
    const errors = [];
    if (!process.env.MONGODB_URI && NODE_ENV === 'production') {
        errors.push('MONGODB_URI is required in production');
    }
    const jwtSecret = process.env.JWT_SECRET;
    if (!jwtSecret || jwtSecret === 'fallback_secret_change_me' || jwtSecret === 'your_super_secret_jwt_key_change_in_production') {
        if (NODE_ENV === 'production') {
            errors.push('JWT_SECRET must be set to a strong, unique value in production');
        }
        else {
            console.warn('[Config] WARNING: Using default/weak JWT_SECRET. Change this before deploying to production.');
        }
    }
    if (errors.length > 0) {
        throw new Error(`[Config] Environment validation failed:\n  - ${errors.join('\n  - ')}`);
    }
}
validateEnv();
exports.env = {
    PORT: parseInt(process.env.PORT || '5000', 10),
    NODE_ENV,
    MONGODB_URI: requireEnv('MONGODB_URI', 'mongodb://localhost:27017/ecom_store'),
    JWT_SECRET: process.env.JWT_SECRET || 'fallback_secret_change_me',
    JWT_EXPIRE: process.env.JWT_EXPIRE || '7d',
    CLIENT_URL: process.env.CLIENT_URL || 'http://localhost:5173',
    UPLOAD_PATH: process.env.UPLOAD_PATH || 'uploads',
    MAX_FILE_SIZE: parseInt(process.env.MAX_FILE_SIZE || '5242880', 10),
    ADMIN_EMAILS: (process.env.ADMIN_EMAILS || '')
        .split(',')
        .map(email => email.trim().toLowerCase())
        .filter(Boolean),
};
//# sourceMappingURL=env.js.map