import { Request, Response, NextFunction } from 'express';
export declare function create(req: Request, res: Response, next: NextFunction): Promise<void>;
export declare function getUserOrders(req: Request, res: Response, next: NextFunction): Promise<void>;
export declare function getById(req: Request, res: Response, next: NextFunction): Promise<void>;
export declare function getAllAdmin(req: Request, res: Response, next: NextFunction): Promise<void>;
export declare function updateStatus(req: Request, res: Response, next: NextFunction): Promise<void>;
export declare function processPayment(req: Request, res: Response, next: NextFunction): Promise<void>;
export declare function cancelOrder(req: Request, res: Response, next: NextFunction): Promise<void>;
//# sourceMappingURL=order.controller.d.ts.map