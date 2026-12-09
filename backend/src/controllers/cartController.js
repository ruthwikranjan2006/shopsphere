import * as cartService from '../services/cartService.js';
import { sendSuccess } from '../utils/apiResponse.js';

export async function getMyCart(req, res, next) {
  try {
    const cart = await cartService.getCart(req.user.id);
    return sendSuccess(res, { message: 'Cart retrieved.', data: { cart } });
  } catch (error) {
    return next(error);
  }
}

export async function addItem(req, res, next) {
  try {
    const cart = await cartService.addCartItem(req.user.id, req.validated.body);
    return sendSuccess(res, { statusCode: 201, message: 'Item added to cart.', data: { cart } });
  } catch (error) {
    return next(error);
  }
}

export async function updateItem(req, res, next) {
  try {
    const cart = await cartService.updateCartItemQuantity(
      req.user.id,
      req.validated.params.productId,
      req.validated.body.quantity
    );
    return sendSuccess(res, { message: 'Cart item updated.', data: { cart } });
  } catch (error) {
    return next(error);
  }
}

export async function removeItem(req, res, next) {
  try {
    const cart = await cartService.removeCartItem(req.user.id, req.validated.params.productId);
    return sendSuccess(res, { message: 'Cart item removed.', data: { cart } });
  } catch (error) {
    return next(error);
  }
}

export async function clearMyCart(req, res, next) {
  try {
    const cart = await cartService.clearCart(req.user.id);
    return sendSuccess(res, { message: 'Cart cleared.', data: { cart } });
  } catch (error) {
    return next(error);
  }
}
