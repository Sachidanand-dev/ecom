"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = require("express");
const upload_controller_1 = require("../controllers/upload.controller");
const auth_1 = require("../middleware/auth");
const router = (0, express_1.Router)();
router.post('/single', auth_1.authenticate, auth_1.requireAdmin, upload_controller_1.uploadSingle);
router.post('/multiple', auth_1.authenticate, auth_1.requireAdmin, upload_controller_1.uploadMultiple);
exports.default = router;
//# sourceMappingURL=upload.routes.js.map