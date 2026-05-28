import { Request, Response, NextFunction } from 'express';
import Review from '../models/Review';
import Product from '../models/Product';
import Order from '../models/Order';

export async function getProductReviews(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const reviews = await Review.find({
      product: req.params.productId,
      isApproved: true,
    })
      .populate('user', 'name')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: { reviews } });
  } catch (error) {
    next(error);
  }
}

export async function create(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { productId, orderId, rating, title, comment } = req.body;

    // Verify order belongs to user and is delivered
    const order = await Order.findOne({
      _id: orderId,
      user: req.user!.userId,
      status: 'delivered',
    });
    if (!order) {
      res.status(400).json({
        success: false,
        message: 'You can only review delivered orders',
      });
      return;
    }

    // Check if already reviewed
    const existing = await Review.findOne({
      user: req.user!.userId,
      product: productId,
    });
    if (existing) {
      res.status(409).json({
        success: false,
        message: 'You have already reviewed this product',
      });
      return;
    }

    const review = await Review.create({
      user: req.user!.userId,
      product: productId,
      order: orderId,
      rating,
      title,
      comment,
    });

    // Update product rating average
    const allReviews = await Review.find({
      product: productId,
      isApproved: true,
    });
    const avg =
      allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;

    await Product.findByIdAndUpdate(productId, {
      'rating.average': Math.round(avg * 10) / 10,
      'rating.count': allReviews.length,
    });

    res.status(201).json({ success: true, data: { review } });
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
    const filter: any = {};
    if (req.query.isApproved !== undefined) {
      filter.isApproved = req.query.isApproved === 'true';
    }

    const reviews = await Review.find(filter)
      .populate('user', 'name email')
      .populate('product', 'name slug')
      .sort({ createdAt: -1 });

    res.json({ success: true, data: { reviews } });
  } catch (error) {
    next(error);
  }
}

export async function approve(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const review = await Review.findByIdAndUpdate(
      req.params.id,
      { isApproved: true },
      { new: true }
    );

    if (!review) {
      res.status(404).json({ success: false, message: 'Review not found' });
      return;
    }

    // Recalculate product rating
    const allReviews = await Review.find({
      product: review.product,
      isApproved: true,
    });
    const avg =
      allReviews.reduce((sum, r) => sum + r.rating, 0) / allReviews.length;

    await Product.findByIdAndUpdate(review.product, {
      'rating.average': Math.round(avg * 10) / 10,
      'rating.count': allReviews.length,
    });

    res.json({ success: true, data: { review } });
  } catch (error) {
    next(error);
  }
}

export async function remove(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const review = await Review.findByIdAndDelete(req.params.id);
    if (!review) {
      res.status(404).json({ success: false, message: 'Review not found' });
      return;
    }
    res.json({ success: true, data: null });
  } catch (error) {
    next(error);
  }
}