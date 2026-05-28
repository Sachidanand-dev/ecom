import { Request, Response, NextFunction } from 'express';
import * as cartService from '../services/cart.service';

export async function getCart(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const cart = await cartService.getCart(req.user!.userId);
    res.json({ success: true, data: { cart } });
  } catch (error) {
    next(error);
  }
}

export async function addItem(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const cart = await cartService.addToCart(req.user!.userId, req.body);
    res.json({ success: true, data: { cart } });
  } catch (error) {
    next(error);
  }
}

export async function updateItem(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const cart = await cartService.updateCartItem(
      req.user!.userId,
      req.params.itemId as string,
      req.body.quantity
    );
    res.json({ success: true, data: { cart } });
  } catch (error) {
    next(error);
  }
}

export async function removeItem(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const cart = await cartService.removeCartItem(req.user!.userId, req.params.itemId as string);
    res.json({ success: true, data: { cart } });
  } catch (error) {
    next(error);
  }
}

export async function clearCart(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    await cartService.clearCart(req.user!.userId);
    res.json({ success: true, data: null });
  } catch (error) {
    next(error);
  }
}