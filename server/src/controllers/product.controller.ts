import { Request, Response, NextFunction } from 'express';
import * as productService from '../services/product.service';

function mapSort(sortParam: string | undefined): string {
  if (!sortParam) return '-createdAt';
  switch (sortParam) {
    case 'price_asc': return 'price';
    case 'price_desc': return '-price';
    case 'newest': return '-createdAt';
    case 'rating': return '-rating.average';
    default: return '-createdAt';
  }
}

export async function getAll(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const result = await productService.getProducts({
      page: parseInt(req.query.page as string) || undefined,
      limit: parseInt(req.query.limit as string) || undefined,
      category: req.query.category as string,
      search: req.query.search as string,
      minPrice: req.query.minPrice ? parseFloat(req.query.minPrice as string) : undefined,
      maxPrice: req.query.maxPrice ? parseFloat(req.query.maxPrice as string) : undefined,
      tags: req.query.tags as string,
      sort: mapSort(req.query.sort as string),
      isActive: req.query.isActive !== undefined ? req.query.isActive === 'true' : undefined,
      isFeatured: req.query.isFeatured === 'true' || undefined,
    });
    res.json({ success: true, data: result });
  } catch (error) {
    next(error);
  }
}

export async function getBySlug(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const product = await productService.getProductBySlug(req.params.slug as string);
    res.json({ success: true, data: { product } });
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
    const product = await productService.createProduct(req.body);
    res.status(201).json({ success: true, data: { product } });
  } catch (error) {
    next(error);
  }
}

export async function update(
  req: Request,
  res: Response,
  next: NextFunction
): Promise<void> {
  try {
    const product = await productService.updateProduct(req.params.id as string, req.body);
    res.json({ success: true, data: { product } });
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
    const product = await productService.deleteProduct(req.params.id as string);
    res.json({ success: true, data: { product } });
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
    const product = await productService.getProductByIdForAdmin(req.params.id as string);
    res.json({ success: true, data: { product } });
  } catch (error) {
    next(error);
  }
}