import Order from '../models/Order';
import Cart from '../models/Cart';

export async function processPayment(
  userId: string,
  orderId: string
): Promise<{ success: boolean; transactionId: string; message: string }> {
  const order = await Order.findOne({ _id: orderId, user: userId });
  if (!order) {
    throw Object.assign(new Error('Order not found'), {
      statusCode: 404,
      isOperational: true,
    });
  }

  if (order.payment.status === 'completed') {
    return {
      success: true,
      transactionId: order.payment.transactionId,
      message: 'Payment already completed',
    };
  }

  // Simulate payment processing
  const transactionId = `TXN-${Date.now()}-${Math.random().toString(36).substring(2, 8).toUpperCase()}`;

  // 95% success rate simulation
  const isSuccess = Math.random() < 0.95;

  if (isSuccess) {
    order.payment.status = 'completed';
    order.payment.transactionId = transactionId;
    order.payment.paidAt = new Date();
    order.status = 'confirmed';
    order.statusHistory.push({
      status: 'confirmed',
      timestamp: new Date(),
      note: 'Payment confirmed',
    });

    await order.save();

    // Clear the user's cart after successful payment
    await Cart.findOneAndUpdate({ user: userId }, { items: [] });

    return { success: true, transactionId, message: 'Payment successful' };
  } else {
    order.payment.status = 'failed';
    order.payment.transactionId = transactionId;
    order.statusHistory.push({
      status: 'pending',
      timestamp: new Date(),
      note: 'Payment failed',
    });

    await order.save();

    return {
      success: false,
      transactionId,
      message: 'Payment failed. Please try again.',
    };
  }
}