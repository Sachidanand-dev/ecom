"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const cart_controller_1 = require("../controllers/cart.controller");
const auth_1 = require("../middleware/auth");
const validate_1 = require("../middleware/validate");
const common_validator_1 = require("../validators/common.validator");
const router = (0, express_1.Router)();
router.use(auth_1.authenticate);
router.get('/', cart_controller_1.getCart);
router.post('/', (0, validate_1.validate)(common_validator_1.addToCartSchema), cart_controller_1.addItem);
router.post('/items', (0, validate_1.validate)(common_validator_1.addToCartSchema), cart_controller_1.addItem);
router.put('/:itemId', (0, validate_1.validate)(common_validator_1.updateCartItemSchema), cart_controller_1.updateItem);
router.put('/items/:itemId', (0, validate_1.validate)(common_validator_1.updateCartItemSchema), cart_controller_1.updateItem);
router.delete('/clear', cart_controller_1.clearCart);
router.delete('/items/:itemId', cart_controller_1.removeItem);
router.delete('/:itemId', cart_controller_1.removeItem);
exports.default = router;
//# sourceMappingURL=cart.routes.js.map