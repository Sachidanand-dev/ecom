import { IAddress } from '../models/User';
export declare function registerUser(body: {
    name: string;
    email: string;
    password: string;
    phone?: string;
}): Promise<{
    token: string;
    user: import("mongoose").Document<unknown, {}, import("../models/User").IUser, {}, {}> & import("../models/User").IUser & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    };
}>;
export declare function loginUser(body: {
    email: string;
    password: string;
}): Promise<{
    token: string;
    user: import("mongoose").FlattenMaps<import("../models/User").IUser> & Required<{
        _id: import("mongoose").Types.ObjectId;
    }> & {
        __v: number;
    };
}>;
export declare function getUserById(userId: string): Promise<import("mongoose").Document<unknown, {}, import("../models/User").IUser, {}, {}> & import("../models/User").IUser & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}>;
export declare function updateUserProfile(userId: string, data: {
    name?: string;
    phone?: string;
    addresses?: IAddress[];
}): Promise<import("mongoose").Document<unknown, {}, import("../models/User").IUser, {}, {}> & import("../models/User").IUser & Required<{
    _id: import("mongoose").Types.ObjectId;
}> & {
    __v: number;
}>;
//# sourceMappingURL=auth.service.d.ts.map