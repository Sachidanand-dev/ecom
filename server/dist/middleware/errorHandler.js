"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.errorHandler = errorHandler;
exports.notFound = notFound;
function errorHandler(err, _req, res, _next) {
    const statusCode = err.statusCode || 500;
    const message = err.isOperational ? err.message : 'Internal Server Error';
    const isDev = process.env.NODE_ENV === 'development';
    if (statusCode === 500) {
        console.error('[ERROR]', err);
    }
    res.status(statusCode).json({
        success: false,
        message,
        ...(isDev && statusCode === 500 ? { stack: err.stack } : {}),
    });
}
function notFound(_req, res) {
    res.status(404).json({ success: false, message: 'Route not found' });
}
//# sourceMappingURL=errorHandler.js.map