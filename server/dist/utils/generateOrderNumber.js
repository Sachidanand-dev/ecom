"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.generateOrderNumber = generateOrderNumber;
const crypto_1 = require("crypto");
function generateOrderNumber() {
    const date = new Date().toISOString().slice(0, 10).replace(/-/g, '');
    const random = (0, crypto_1.randomBytes)(3).toString('hex').toUpperCase();
    return `ORD-${date}-${random}`;
}
//# sourceMappingURL=generateOrderNumber.js.map