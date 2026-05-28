"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const admin_controller_1 = require("../controllers/admin.controller");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.use(auth_1.authenticate, auth_1.requireAdmin);
router.get('/stats', admin_controller_1.getStats);
router.get('/sales', admin_controller_1.getSalesReport);
router.get('/users', admin_controller_1.getUsers);
router.put('/users/:id/role', admin_controller_1.updateUserRole);
exports.default = router;
//# sourceMappingURL=admin.routes.js.map