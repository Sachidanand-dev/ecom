"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const product_controller_1 = require("../controllers/product.controller");
const auth_1 = require("../middleware/auth");
const validate_1 = require("../middleware/validate");
const common_validator_1 = require("../validators/common.validator");
const router = (0, express_1.Router)();
// Admin (fixed routes must come BEFORE :slug wildcard)
router.get('/admin/:id', auth_1.authenticate, auth_1.requireAdmin, product_controller_1.getById);
// Public
router.get('/', product_controller_1.getAll);
router.get('/:slug', product_controller_1.getBySlug);
// Admin mutations
router.post('/', auth_1.authenticate, auth_1.requireAdmin, (0, validate_1.validate)(common_validator_1.createProductSchema), product_controller_1.create);
router.put('/:id', auth_1.authenticate, auth_1.requireAdmin, (0, validate_1.validate)(common_validator_1.updateProductSchema), product_controller_1.update);
router.delete('/:id', auth_1.authenticate, auth_1.requireAdmin, product_controller_1.remove);
exports.default = router;
//# sourceMappingURL=product.routes.js.map