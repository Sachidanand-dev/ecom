export interface JwtPayload {
    userId: string;
    role: 'customer' | 'admin';
}
export declare function signToken(payload: JwtPayload): string;
export declare function verifyToken(token: string): JwtPayload;
//# sourceMappingURL=jwt.d.ts.map