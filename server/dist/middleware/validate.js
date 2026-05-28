"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.validate = validate;
const zod_1 = require("zod");
function validate(schema, target = 'body') {
    return (req, res, next) => {
        try {
            const data = schema.parse(req[target]);
            // Replace with parsed (and transformed) data
            req[target] = data;
            next();
        }
        catch (error) {
            if (error instanceof zod_1.ZodError) {
                const errors = error.errors.map((e) => ({
                    field: e.path.join('.'),
                    message: e.message,
                }));
                res.status(400).json({ success: false, message: 'Validation failed', errors });
                return;
            }
            next(error);
        }
    };
}
//# sourceMappingURL=validate.js.map