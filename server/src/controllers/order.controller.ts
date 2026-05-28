import { Request, Response, NextFunction } from 'express';
import * as orderService from '../services/order.service';
import * as paymentService from '../services/payment.service';

export async function create(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const order = await orderService.createOrder(req.user!.userId, req.body);
    res.status(201).json({ success: true, data: { order } });
  } catch (error) {
    next(error);
  }
}

export async function getUserOrders(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const result = await orderService.getUserOrders(req.user!.userId, page, limit);
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

export async function getById(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const isAdmin = req.user?.role === 'admin';
    const order = await orderService.getOrderById(req.user!.userId, req.params.id as string, isAdmin);
    res.json({ success: true, data: { order } });
  } catch (error) {
    next(error);
  }
}

export async function getAllAdmin(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await orderService.getAllOrdersAdmin({
      page: parseInt(req.query.page as string) || undefined,
      limit: parseInt(req.query.limit as string) || undefined,
      status: req.query.status as string,
      search: req.query.search as string,
    });
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

export async function updateStatus(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const order = await orderService.updateOrderStatus(req.params.id as string, req.body);
    res.json({ success: true, data: { order } });
  } catch (error) {
    next(error);
  }
}

export async function processPayment(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await paymentService.processPayment(req.user!.userId, req.body.orderId);
    res.json({ success: result.success, data: result });
  } catch (error) {
    next(error);
  }
}

export async function cancelOrder(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const order = await orderService.cancelOrderCustomer(req.user!.userId, req.params.id as string);
    res.json({ success: true, data: { order } });
  } catch (error) {
    next(error);
  }
}