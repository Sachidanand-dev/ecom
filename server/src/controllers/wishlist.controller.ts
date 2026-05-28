import { Request, Response, NextFunction } from 'express';
import User from '../models/User';
import Product from '../models/Product';

// Get user's wishlist
export async function getWishlist(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const user = await User.findById(req.user!.userId).populate({
      path: 'wishlist',
      model: 'Product',
      populate: {
        path: 'category',
        model: 'Category'
      }
    });

    if (!user) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }

    // Format matches the frontend requirement
    const formattedWishlist = user.wishlist.map((item: any) => ({
      _id: item._id.toString() + '-wishlist',
      product: item,
      createdAt: new Date().toISOString()
    }));

    res.status(200).json({
      success: true,
      data: { wishlist: formattedWishlist },
    });
  } catch (error) {
    next(error);
  }
}

// Add item to user's wishlist
export async function addToWishlist(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { productId } = req.params;
    const user = await User.findById(req.user!.userId);

    if (!user) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }

    // Check if product exists
    const product = await Product.findById(productId);
    if (!product) {
      res.status(404).json({ success: false, message: 'Product not found' });
      return;
    }

    // Add if not already present
    if (!user.wishlist.includes(product._id as any)) {
      user.wishlist.push(product._id as any);
      await user.save();
    }

    res.status(200).json({
      success: true,
      message: 'Product added to wishlist',
    });
  } catch (error) {
    next(error);
  }
}

// Remove item from user's wishlist
export async function removeFromWishlist(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const { productId } = req.params;
    const user = await User.findById(req.user!.userId);

    if (!user) {
      res.status(404).json({ success: false, message: 'User not found' });
      return;
    }

    user.wishlist = user.wishlist.filter(
      (id) => id.toString() !== productId
    );
    await user.save();

    res.status(200).json({
      success: true,
      message: 'Product removed from wishlist',
    });
  } catch (error) {
    next(error);
  }
}
