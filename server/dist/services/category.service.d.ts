export declare function getCategories(options?: {
    includeInactive?: boolean;
}): Promise<(import("mongoose").Document<unknown, {}, import("../models/Category").ICategory, {}, {}> & import("../models/Category").ICategory & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
})[]>;
export declare function getCategoryBySlug(slug: string): Promise<import("mongoose").Document<unknown, {}, import("../models/Category").ICategory, {}, {}> & import("../models/Category").ICategory & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}>;
export declare function createCategory(data: {
    name: string;
    description?: string;
    image?: string;
    parent?: string;
    isActive?: boolean;
}): Promise<import("mongoose").Document<unknown, {}, import("../models/Category").ICategory, {}, {}> & import("../models/Category").ICategory & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}>;
export declare function updateCategory(id: string, data: {
    name?: string;
    description?: string;
    image?: string;
    parent?: string | null;
    isActive?: boolean;
}): Promise<import("mongoose").Document<unknown, {}, import("../models/Category").ICategory, {}, {}> & import("../models/Category").ICategory & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}>;
export declare function deleteCategory(id: string): Promise<void>;
//# sourceMappingURL=category.service.d.ts.map