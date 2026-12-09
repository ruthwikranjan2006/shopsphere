import * as reviewService from '../services/reviewService.js';
import { sendSuccess } from '../utils/apiResponse.js';

export async function listProductReviews(req, res, next) {
  try {
    const reviews = await reviewService.listApprovedProductReviews(
      req.validated.params.productId
    );
    return sendSuccess(res, { message: 'Product reviews retrieved.', data: { reviews } });
  } catch (error) {
    return next(error);
  }
}

export async function createReview(req, res, next) {
  try {
    const review = await reviewService.submitReview(req.user.id, req.validated.body);
    return sendSuccess(res, {
      statusCode: 201,
      message: 'Review submitted for moderation.',
      data: { review },
    });
  } catch (error) {
    return next(error);
  }
}

export async function listAllReviews(req, res, next) {
  try {
    const reviews = await reviewService.listReviewsAdmin(req.query.status);
    return sendSuccess(res, { message: 'All reviews retrieved.', data: { reviews } });
  } catch (error) {
    return next(error);
  }
}

export async function moderateReview(req, res, next) {
  try {
    const review = await reviewService.moderateReviewAdmin(
      req.validated.params.id,
      req.validated.body.status
    );
    return sendSuccess(res, { message: 'Review moderation status updated.', data: { review } });
  } catch (error) {
    return next(error);
  }
}
