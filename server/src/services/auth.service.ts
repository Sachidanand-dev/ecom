import { Request } from 'express';
import User, { IAddress } from '../models/User';
import { signToken } from '../utils/jwt';
import { env } from '../config/env';

export async function registerUser(body: {
  name: string;
  email: string;
  password: string;
  phone?: string;
}) {
  const { name, email, password, phone } = body;

  // Check if user already exists
  const existingUser = await User.findOne({ email });
  if (existingUser) {
    throw Object.assign(new Error('User already exists with this email'), {
      statusCode: 409,
      isOperational: true,
    });
  }

  // Create user
  const role = env.ADMIN_EMAILS.includes(email.trim().toLowerCase()) ? 'admin' : 'customer';
  const user = await User.create({ name, email, password, phone: phone || '', role });

  // Generate token
  const token = signToken({ userId: user._id.toString(), role: user.role });

  return { token, user };
}

export async function loginUser(body: { email: string; password: string }) {
  const { email, password } = body;

  // Find user with password field included
  const user = await User.findOne({ email }).select('+password');
  if (!user) {
    throw Object.assign(new Error('Invalid email or password'), {
      statusCode: 401,
      isOperational: true,
    });
  }

  // Compare password
  const isMatch = await user.comparePassword(password);
  if (!isMatch) {
    throw Object.assign(new Error('Invalid email or password'), {
      statusCode: 401,
      isOperational: true,
    });
  }

  // Auto assign admin if present in ADMIN_EMAILS list
  if (env.ADMIN_EMAILS.includes(email.trim().toLowerCase()) && user.role !== 'admin') {
    user.role = 'admin';
    await user.save();
  }

  // Generate token
  const token = signToken({ userId: user._id.toString(), role: user.role });

  // Return user without password
  const userObj = user.toJSON();

  return { token, user: userObj };
}

export async function getUserById(userId: string) {
  const user = await User.findById(userId).populate('wishlist');
  if (!user) {
    throw Object.assign(new Error('User not found'), {
      statusCode: 404,
      isOperational: true,
    });
  }
  return user;
}

export async function updateUserProfile(
  userId: string,
  data: {
    name?: string;
    phone?: string;
    addresses?: IAddress[];
  }
) {
  const user = await User.findById(userId);
  if (!user) {
    throw Object.assign(new Error('User not found'), {
      statusCode: 404,
      isOperational: true,
    });
  }

  if (data.name) user.name = data.name;
  if (data.phone !== undefined) user.phone = data.phone;

  // Handle addresses: if provided, replace all addresses
  if (data.addresses) {
    // If any address is marked as default, unset all others
    const hasDefault = data.addresses.some((a) => a.isDefault);
    if (hasDefault) {
      data.addresses = data.addresses.map((addr, index) => ({
        ...addr,
        isDefault: index === data.addresses!.findIndex((a) => a.isDefault),
      }));
    }
    user.addresses = data.addresses as any;
  }

  await user.save();
  return user;
}