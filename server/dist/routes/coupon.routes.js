"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const coupon_controller_1 = require("../controllers/coupon.controller");
const auth_1 = require("../middleware/auth");
const validate_1 = require("../middleware/validate");
const common_validator_1 = require("../validators/common.validator");
const router = (0, express_1.Router)();
// Public (validate)
router.post('/validate', auth_1.optionalAuth, (0, validate_1.validate)(common_validator_1.validateCouponSchema), coupon_controller_1.validate);
// Admin
router.get('/', auth_1.authenticate, auth_1.requireAdmin, coupon_controller_1.getAll);
router.post('/', auth_1.authenticate, auth_1.requireAdmin, (0, validate_1.validate)(common_validator_1.createCouponSchema), coupon_controller_1.create);
router.put('/:id', auth_1.authenticate, auth_1.requireAdmin, (0, validate_1.validate)(common_validator_1.updateCouponSchema), coupon_controller_1.update);
router.delete('/:id', auth_1.authenticate, auth_1.requireAdmin, coupon_controller_1.remove);
exports.default = router;
//# sourceMappingURL=coupon.routes.js.map