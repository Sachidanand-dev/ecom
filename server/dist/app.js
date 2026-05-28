"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const helmet_1 = __importDefault(require("helmet"));
const express_rate_limit_1 = __importDefault(require("express-rate-limit"));
const path_1 = __importDefault(require("path"));
const fs_1 = __importDefault(require("fs"));
const env_1 = require("./config/env");
const db_1 = require("./config/db");
const errorHandler_1 = require("./middleware/errorHandler");
// Route imports
const auth_routes_1 = __importDefault(require("./routes/auth.routes"));
const category_routes_1 = __importDefault(require("./routes/category.routes"));
const product_routes_1 = __importDefault(require("./routes/product.routes"));
const cart_routes_1 = __importDefault(require("./routes/cart.routes"));
const order_routes_1 = __importDefault(require("./routes/order.routes"));
const payment_routes_1 = __importDefault(require("./routes/payment.routes"));
const coupon_routes_1 = __importDefault(require("./routes/coupon.routes"));
const review_routes_1 = __importDefault(require("./routes/review.routes"));
const upload_routes_1 = __importDefault(require("./routes/upload.routes"));
const admin_routes_1 = __importDefault(require("./routes/admin.routes"));
const wishlist_routes_1 = __importDefault(require("./routes/wishlist.routes"));
const app = (0, express_1.default)();
// ---------- Trust proxy (required for rate limiting behind reverse proxy) ----------
app.set('trust proxy', 1);
// ---------- Security & Parsing Middleware ----------
app.use((0, helmet_1.default)({ crossOriginResourcePolicy: { policy: 'cross-origin' } }));
app.use((0, cors_1.default)({ origin: env_1.env.CLIENT_URL, credentials: true }));
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: false }));
// ---------- Global Rate Limiter (generous) ----------
const globalLimiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 1000,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many requests, please try again later.' },
});
app.use(globalLimiter);
// ---------- Strict Rate Limiter for Auth routes ----------
const authLimiter = (0, express_rate_limit_1.default)({
    windowMs: 15 * 60 * 1000, // 15 minutes
    max: 20,
    standardHeaders: true,
    legacyHeaders: false,
    message: { success: false, message: 'Too many auth attempts, please try again later.' },
});
// ---------- Static Files (uploads) ----------
app.use('/uploads', express_1.default.static(path_1.default.join(__dirname, '..', 'uploads')));
// ---------- API Routes ----------
app.use('/api/auth', authLimiter, auth_routes_1.default);
app.use('/api/categories', category_routes_1.default);
app.use('/api/products', product_routes_1.default);
app.use('/api/cart', cart_routes_1.default);
app.use('/api/orders', order_routes_1.default);
app.use('/api/payment', payment_routes_1.default);
app.use('/api/coupons', coupon_routes_1.default);
app.use('/api/reviews', review_routes_1.default);
app.use('/api/uploads', upload_routes_1.default);
app.use('/api/admin', admin_routes_1.default);
app.use('/api/wishlist', wishlist_routes_1.default);
// ---------- Health Check ----------
app.get('/api/health', (_req, res) => {
    res.json({ success: true, message: 'Server is running', timestamp: new Date().toISOString() });
});
// ---------- Production: Serve Client Static Build ----------
if (env_1.env.NODE_ENV === 'production') {
    const clientDistPath = path_1.default.join(__dirname, '..', '..', 'client', 'dist');
    if (fs_1.default.existsSync(clientDistPath)) {
        console.log(`[Server] Serving client static files from ${clientDistPath}`);
        app.use(express_1.default.static(clientDistPath));
        // SPA fallback: serve index.html for any non-API route
        app.get('*', (_req, res) => {
            res.sendFile(path_1.default.join(clientDistPath, 'index.html'));
        });
    }
    else {
        console.warn(`[Server] Client dist not found at ${clientDistPath}. Run 'npm run build:client' first.`);
    }
}
// ---------- Error Handling ----------
app.use(errorHandler_1.notFound);
app.use(errorHandler_1.errorHandler);
// ---------- Start Server ----------
const start = async () => {
    await (0, db_1.connectDB)();
    app.listen(env_1.env.PORT, () => {
        console.log(`[Server] Running on port ${env_1.env.PORT} in ${env_1.env.NODE_ENV} mode`);
    });
};
start();
exports.default = app;
//# sourceMappingURL=app.js.map