"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const order_controller_1 = require("../controllers/order.controller");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.post('/process', auth_1.authenticate, order_controller_1.processPayment);
exports.default = router;
//# sourceMappingURL=payment.routes.js.map