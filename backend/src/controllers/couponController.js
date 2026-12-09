import * as couponService from '../services/couponService.js';
import { getCart } from '../services/cartService.js';
import { sendSuccess } from '../utils/apiResponse.js';

export async function validateCoupon(req, res, next) {
  try {
    let subtotal = req.validated.body.subtotal;
    if (subtotal === undefined) {
      const cart = await getCart(req.user.id);
      subtotal = cart.subtotal;
    }

    const { coupon, discountAmount } = await couponService.validateCouponForSubtotal(
      req.validated.body.code,
      subtotal
    );

    return sendSuccess(res, {
      message: 'Coupon is valid.',
      data: {
        coupon: {
          id: coupon.id,
          code: coupon.code,
          discountType: coupon.discountType,
          discountValue: Number(coupon.discountValue),
          minOrderValue: Number(coupon.minOrderValue),
        },
        discountAmount,
      },
    });
  } catch (error) {
    return next(error);
  }
}

export async function listCoupons(req, res, next) {
  try {
    const coupons = await couponService.listCouponsAdmin();
    return sendSuccess(res, { message: 'Coupons retrieved.', data: { coupons } });
  } catch (error) {
    return next(error);
  }
}

export async function createCoupon(req, res, next) {
  try {
    const coupon = await couponService.createCouponAdmin(req.validated.body);
    return sendSuccess(res, {
      statusCode: 201,
      message: 'Coupon created.',
      data: { coupon },
    });
  } catch (error) {
    return next(error);
  }
}

export async function updateCoupon(req, res, next) {
  try {
    const coupon = await couponService.updateCouponAdmin(
      req.validated.params.id,
      req.validated.body
    );
    return sendSuccess(res, { message: 'Coupon updated.', data: { coupon } });
  } catch (error) {
    return next(error);
  }
}

export async function deleteCoupon(req, res, next) {
  try {
    await couponService.deleteCouponAdmin(req.validated.params.id);
    return sendSuccess(res, { message: 'Coupon deleted.', data: null });
  } catch (error) {
    return next(error);
  }
}
