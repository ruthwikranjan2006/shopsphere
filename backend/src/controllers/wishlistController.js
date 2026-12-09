import * as wishlistService from '../services/wishlistService.js';
import { sendSuccess } from '../utils/apiResponse.js';

export async function getMyWishlist(req, res, next) {
  try {
    const wishlist = await wishlistService.getWishlist(req.user.id);
    return sendSuccess(res, { message: 'Wishlist retrieved.', data: { wishlist } });
  } catch (error) {
    return next(error);
  }
}

export async function addItem(req, res, next) {
  try {
    const wishlist = await wishlistService.addWishlistItem(
      req.user.id,
      req.validated.body.productId
    );
    return sendSuccess(res, {
      statusCode: 201,
      message: 'Product saved to wishlist.',
      data: { wishlist },
    });
  } catch (error) {
    return next(error);
  }
}

export async function removeItem(req, res, next) {
  try {
    const wishlist = await wishlistService.removeWishlistItem(
      req.user.id,
      req.validated.params.productId
    );
    return sendSuccess(res, { message: 'Item removed from wishlist.', data: { wishlist } });
  } catch (error) {
    return next(error);
  }
}

export async function moveToCart(req, res, next) {
  try {
    const data = await wishlistService.moveWishlistItemToCart(
      req.user.id,
      req.validated.params.productId
    );
    return sendSuccess(res, { message: 'Item moved to cart.', data });
  } catch (error) {
    return next(error);
  }
}
