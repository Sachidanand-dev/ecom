"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const order_controller_1 = require("../controllers/order.controller");
const auth_1 = require("../middleware/auth");
const validate_1 = require("../middleware/validate");
const common_validator_1 = require("../validators/common.validator");
const router = (0, express_1.Router)();
// Customer
router.post('/', auth_1.authenticate, (0, validate_1.validate)(common_validator_1.createOrderSchema), order_controller_1.create);
router.get('/', auth_1.authenticate, order_controller_1.getUserOrders);
router.get('/:id', auth_1.authenticate, order_controller_1.getById);
router.patch('/:id/status', auth_1.authenticate, order_controller_1.cancelOrder);
// Admin
router.get('/admin/all', auth_1.authenticate, auth_1.requireAdmin, order_controller_1.getAllAdmin);
router.put('/:id/status', auth_1.authenticate, auth_1.requireAdmin, (0, validate_1.validate)(common_validator_1.updateOrderStatusSchema), order_controller_1.updateStatus);
exports.default = router;
//# sourceMappingURL=order.routes.js.map