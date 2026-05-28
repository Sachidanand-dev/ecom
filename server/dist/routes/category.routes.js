"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const category_controller_1 = require("../controllers/category.controller");
const auth_1 = require("../middleware/auth");
const validate_1 = require("../middleware/validate");
const common_validator_1 = require("../validators/common.validator");
const router = (0, express_1.Router)();
// Public
router.get('/', category_controller_1.getAll);
router.get('/:slug', category_controller_1.getBySlug);
// Admin
router.post('/', auth_1.authenticate, auth_1.requireAdmin, (0, validate_1.validate)(common_validator_1.createCategorySchema), category_controller_1.create);
router.put('/:id', auth_1.authenticate, auth_1.requireAdmin, (0, validate_1.validate)(common_validator_1.updateCategorySchema), category_controller_1.update);
router.delete('/:id', auth_1.authenticate, auth_1.requireAdmin, category_controller_1.remove);
exports.default = router;
//# sourceMappingURL=category.routes.js.map