import { z } from 'zod';
export declare const registerSchema: z.ZodObject<{
    name: z.ZodString;
    email: z.ZodString;
    password: z.ZodString;
    phone: z.ZodOptional<z.ZodString>;
}, "strip", z.ZodTypeAny, {
    name: string;
    email: string;
    password: string;
    phone?: string | undefined;
}, {
    name: string;
    email: string;
    password: string;
    phone?: string | undefined;
}>;
export declare const loginSchema: z.ZodObject<{
    email: z.ZodString;
    password: z.ZodString;
}, "strip", z.ZodTypeAny, {
    email: string;
    password: string;
}, {
    email: string;
    password: string;
}>;
export declare const updateProfileSchema: z.ZodObject<{
    name: z.ZodOptional<z.ZodString>;
    phone: z.ZodOptional<z.ZodString>;
    addresses: z.ZodOptional<z.ZodArray<z.ZodObject<{
        label: z.ZodString;
        street: z.ZodString;
        city: z.ZodString;
        state: z.ZodString;
        zip: z.ZodString;
        country: z.ZodString;
        isDefault: z.ZodOptional<z.ZodBoolean>;
    }, "strip", z.ZodTypeAny, {
        label: string;
        street: string;
        city: string;
        state: string;
        zip: string;
        country: string;
        isDefault?: boolean | undefined;
    }, {
        label: string;
        street: string;
        city: string;
        state: string;
        zip: string;
        country: string;
        isDefault?: boolean | undefined;
    }>, "many">>;
}, "strip", z.ZodTypeAny, {
    name?: string | undefined;
    phone?: string | undefined;
    addresses?: {
        label: string;
        street: string;
        city: string;
        state: string;
        zip: string;
        country: string;
        isDefault?: boolean | undefined;
    }[] | undefined;
}, {
    name?: string | undefined;
    phone?: string | undefined;
    addresses?: {
        label: string;
        street: string;
        city: string;
        state: string;
        zip: string;
        country: string;
        isDefault?: boolean | undefined;
    }[] | undefined;
}>;
//# sourceMappingURL=auth.validator.d.ts.map