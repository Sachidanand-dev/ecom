"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.uploadSingle = uploadSingle;
exports.uploadMultiple = uploadMultiple;
const multer_1 = __importDefault(require("multer"));
const upload_1 = require("../middleware/upload");
async function uploadSingle(req, res, next) {
    const singleUpload = upload_1.upload.single('image');
    singleUpload(req, res, (err) => {
        if (err instanceof multer_1.default.MulterError) {
            res.status(400).json({ success: false, message: err.message });
            return;
        }
        if (err) {
            res.status(400).json({ success: false, message: err.message });
            return;
        }
        if (!req.file) {
            res.status(400).json({ success: false, message: 'No file uploaded' });
            return;
        }
        const filePath = req.file.path.replace(/\\/g, '/');
        res.json({
            success: true,
            data: { url: `/${filePath}`, filename: req.file.filename },
        });
    });
}
async function uploadMultiple(req, res, next) {
    const multiUpload = upload_1.upload.array('images', 10);
    multiUpload(req, res, (err) => {
        if (err instanceof multer_1.default.MulterError) {
            res.status(400).json({ success: false, message: err.message });
            return;
        }
        if (err) {
            res.status(400).json({ success: false, message: err.message });
            return;
        }
        if (!req.files || req.files.length === 0) {
            res.status(400).json({ success: false, message: 'No files uploaded' });
            return;
        }
        const files = req.files.map((f) => ({
            url: `/${f.path.replace(/\\/g, '/')}`,
            filename: f.filename,
        }));
        res.json({ success: true, data: { files } });
    });
}
//# sourceMappingURL=upload.controller.js.map