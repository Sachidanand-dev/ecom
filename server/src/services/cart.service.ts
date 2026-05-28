import Cart from '../models/Cart';
import Product from '../models/Product';

export async function getCart(userId: string) {
  let cart = await Cart.findOne({ user: userId }).populate({
    path: 'items.product',
    select: 'name slug price images stock isActive',
  });

  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }

  return cart;
}

export async function addToCart(
  userId: string,
  data: { productId: string; variant?: string; quantity: number }
) {
  const { productId, variant, quantity } = data;

  // Validate product exists and is active
  const product = await Product.findById(productId);
  if (!product || !product.isActive) {
    throw Object.assign(new Error('Product not found or inactive'), {
      statusCode: 404,
      isOperational: true,
    });
  }

  // Determine price
  let price = product.price;
  if (variant && product.variants.length > 0) {
    const variantObj = product.variants.find(
      (v) => `${v.name}:${v.value}` === variant
    );
    if (variantObj) {
      price += variantObj.price;
    }
  }

  let cart = await Cart.findOne({ user: userId });
  if (!cart) {
    cart = await Cart.create({ user: userId, items: [] });
  }

  // Check if item already in cart
  const existingItem = cart.items.find(
    (item) =>
      item.product.toString() === productId &&
      (item.variant || '') === (variant || '')
  );

  if (existingItem) {
    existingItem.quantity += quantity;
    existingItem.price = price; // update to latest price
  } else {
    cart.items.push({ product: productId as any, variant: variant || '', quantity, price });
  }

  await cart.save();

  // Return populated cart
  const populatedCart = await Cart.findById(cart._id).populate({
    path: 'items.product',
    select: 'name slug price images stock isActive',
  });

  return populatedCart;
}

export async function updateCartItem(
  userId: string,
  itemId: string,
  quantity: number
) {
  const cart = await Cart.findOne({ user: userId });
  if (!cart) {
    throw Object.assign(new Error('Cart not found'), {
      statusCode: 404,
      isOperational: true,
    });
  }

  const item = (cart.items as any).id(itemId);
  if (!item) {
    throw Object.assign(new Error('Cart item not found'), {
      statusCode: 404,
      isOperational: true,
    });
  }

  item.quantity = quantity;
  await cart.save();

  const populatedCart = await Cart.findById(cart._id).populate({
    path: 'items.product',
    select: 'name slug price images stock isActive',
  });

  return populatedCart;
}

export async function removeCartItem(userId: string, itemId: string) {
  const cart = await Cart.findOne({ user: userId });
  if (!cart) {
    throw Object.assign(new Error('Cart not found'), {
      statusCode: 404,
      isOperational: true,
    });
  }

  cart.items = cart.items.filter((item) => item._id!.toString() !== itemId);
  await cart.save();

  const populatedCart = await Cart.findById(cart._id).populate({
    path: 'items.product',
    select: 'name slug price images stock isActive',
  });

  return populatedCart;
}

export async function clearCart(userId: string) {
  const cart = await Cart.findOne({ user: userId });
  if (cart) {
    cart.items = [];
    await cart.save();
  }
}