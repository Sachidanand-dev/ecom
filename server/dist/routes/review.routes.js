"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const review_controller_1 = require("../controllers/review.controller");
const auth_1 = require("../middleware/auth");
const validate_1 = require("../middleware/validate");
const common_validator_1 = require("../validators/common.validator");
const router = (0, express_1.Router)();
// Public
router.get('/product/:productId', review_controller_1.getProductReviews);
// Customer
router.post('/', auth_1.authenticate, (0, validate_1.validate)(common_validator_1.createReviewSchema), review_controller_1.create);
// Admin
router.get('/admin/all', auth_1.authenticate, auth_1.requireAdmin, review_controller_1.getAllAdmin);
router.put('/:id/approve', auth_1.authenticate, auth_1.requireAdmin, review_controller_1.approve);
router.delete('/:id', auth_1.authenticate, auth_1.requireAdmin, review_controller_1.remove);
exports.default = router;
//# sourceMappingURL=review.routes.js.map