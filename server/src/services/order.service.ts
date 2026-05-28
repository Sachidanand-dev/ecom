import Order from '../models/Order';
import Cart from '../models/Cart';
import Product from '../models/Product';
import User from '../models/User';
import { generateOrderNumber } from '../utils/generateOrderNumber';

export async function createOrder(
  userId: string,
  data: {
    shippingAddressId?: string;
    shippingAddress?: any;
    billingAddress?: any;
    paymentMethod: 'card' | 'cod' | 'upi';
    couponCode?: string;
    notes?: string;
  }
) {
  // Get cart
  const cart = await Cart.findOne({ user: userId }).populate('items.product');
  if (!cart || cart.items.length === 0) {
    throw Object.assign(new Error('Cart is empty'), {
      statusCode: 400,
      isOperational: true,
    });
  }

  // Get user for address
  const user = await User.findById(userId);
  if (!user) {
    throw Object.assign(new Error('User not found'), {
      statusCode: 404,
      isOperational: true,
    });
  }

  // Resolve shipping address
  let shippingAddress = data.shippingAddress;
  if (!shippingAddress && data.shippingAddressId) {
    const addr = (user.addresses as any).id(data.shippingAddressId);
    if (!addr) {
      throw Object.assign(new Error('Shipping address not found'), {
        statusCode: 404,
        isOperational: true,
      });
    }
    shippingAddress = addr.toObject();
  }
  if (!shippingAddress) {
    const defaultAddr = user.addresses.find((a) => a.isDefault);
    if (!defaultAddr) {
      throw Object.assign(
        new Error('No shipping address provided and no default address found'),
        { statusCode: 400, isOperational: true }
      );
    }
    shippingAddress = (defaultAddr as any).toObject();
  }

  const billingAddress = data.billingAddress || shippingAddress;

  // Build order items with price snapshots
  const orderItems = cart.items.map((item) => {
    const product = item.product as any;
    return {
      product: product._id,
      name: product.name,
      sku: product.sku,
      price: item.price,
      quantity: item.quantity,
      total: item.price * item.quantity,
    };
  });

  const subtotal = orderItems.reduce((sum, item) => sum + item.total, 0);
  const tax = Math.round(subtotal * 0.18 * 100) / 100; // 18% tax
  const shippingCost = subtotal > 500 ? 0 : 50; // Free shipping over 500
  const discount = 0; // Will be calculated if coupon applied

  const orderNumber = generateOrderNumber();

  const order = await Order.create({
    orderNumber,
    user: userId,
    items: orderItems,
    shippingAddress,
    billingAddress,
    payment: {
      method: data.paymentMethod,
      status: 'pending',
      transactionId: '',
    },
    subtotal,
    tax,
    shippingCost,
    discount,
    couponCode: data.couponCode || '',
    total: subtotal + tax + shippingCost - discount,
    status: 'pending',
    statusHistory: [
      {
        status: 'pending',
        timestamp: new Date(),
        note: 'Order placed',
      },
    ],
    notes: data.notes || '',
  });

  return order;
}

export async function getUserOrders(userId: string, page = 1, limit = 10) {
  const skip = (page - 1) * limit;
  const total = await Order.countDocuments({ user: userId });

  const orders = await Order.find({ user: userId })
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  return {
    orders,
    pagination: {
      page,
      limit,
      total,
      pages: Math.ceil(total / limit),
      hasMore: page * limit < total,
    },
  };
}

export async function getOrderById(userId: string, orderId: string, isAdmin = false) {
  const query = isAdmin ? { _id: orderId } : { _id: orderId, user: userId };
  const order = await Order.findOne(query)
    .populate('items.product', 'name slug images price')
    .populate('user', 'name email');
  if (!order) {
    throw Object.assign(new Error('Order not found'), {
      statusCode: 404,
      isOperational: true,
    });
  }
  return order;
}

export async function getAllOrdersAdmin(
  query: { page?: number; limit?: number; status?: string; search?: string } = {}
) {
  const { page = 1, limit = 20, status, search } = query;
  const filter: any = {};

  if (status) filter.status = status;
  if (search) {
    filter.$or = [
      { orderNumber: { $regex: search, $options: 'i' } },
    ];
  }

  const skip = (page - 1) * limit;
  const total = await Order.countDocuments(filter);

  const orders = await Order.find(filter)
    .populate('user', 'name email')
    .sort({ createdAt: -1 })
    .skip(skip)
    .limit(limit);

  return {
    orders,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) },
  };
}

export async function updateOrderStatus(
  orderId: string,
  data: { status: string; note?: string; tracking?: any; paymentStatus?: string; transactionId?: string }
) {
  const order = await Order.findById(orderId);
  if (!order) {
    throw Object.assign(new Error('Order not found'), {
      statusCode: 404,
      isOperational: true,
    });
  }

  order.status = data.status as any;
  order.statusHistory.push({
    status: data.status,
    timestamp: new Date(),
    note: data.note || '',
  });

  if (data.tracking) {
    Object.assign(order.tracking, data.tracking);
  }

  if (data.paymentStatus) {
    order.payment.status = data.paymentStatus as any;
    if (data.paymentStatus === 'completed' && !order.payment.paidAt) {
      order.payment.paidAt = new Date();
    }
  }

  if (data.transactionId !== undefined) {
    order.payment.transactionId = data.transactionId;
  }

  await order.save();
  return order;
}

export async function cancelOrderCustomer(userId: string, orderId: string) {
  const order = await Order.findOne({ _id: orderId, user: userId });
  if (!order) {
    throw Object.assign(new Error('Order not found'), {
      statusCode: 404,
      isOperational: true,
    });
  }

  if (!['pending', 'confirmed'].includes(order.status)) {
    throw Object.assign(new Error('Order cannot be cancelled as it is already being processed or shipped'), {
      statusCode: 400,
      isOperational: true,
    });
  }

  order.status = 'cancelled';
  order.statusHistory.push({
    status: 'cancelled',
    timestamp: new Date(),
    note: 'Cancelled by customer',
  });

  if (order.payment.status === 'completed') {
    order.payment.status = 'refunded';
  }

  await order.save();
  return order;
}