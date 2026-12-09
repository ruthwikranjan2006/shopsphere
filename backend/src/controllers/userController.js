import * as userService from '../services/userService.js';
import { sendSuccess } from '../utils/apiResponse.js';

export async function getMyProfile(req, res, next) {
  try {
    const user = await userService.getUserProfile(req.user.id);
    return sendSuccess(res, { message: 'Profile retrieved.', data: { user } });
  } catch (error) {
    return next(error);
  }
}

export async function updateMyProfile(req, res, next) {
  try {
    const user = await userService.updateUserProfile(req.user.id, req.validated.body);
    return sendSuccess(res, { message: 'Profile updated.', data: { user } });
  } catch (error) {
    return next(error);
  }
}

export async function changeMyPassword(req, res, next) {
  try {
    await userService.changeUserPassword(req.user.id, req.validated.body);
    return sendSuccess(res, { message: 'Password updated successfully.', data: null });
  } catch (error) {
    return next(error);
  }
}

export async function listCustomers(req, res, next) {
  try {
    const data = await userService.listCustomersAdmin(req.validated.query);
    return sendSuccess(res, { message: 'Customers retrieved.', data });
  } catch (error) {
    return next(error);
  }
}

export async function getCustomerDetail(req, res, next) {
  try {
    const customer = await userService.getCustomerDetailAdmin(req.validated.params.id);
    return sendSuccess(res, { message: 'Customer detail retrieved.', data: { customer } });
  } catch (error) {
    return next(error);
  }
}

export async function updateCustomerStatus(req, res, next) {
  try {
    const user = await userService.updateCustomerStatusAdmin(
      req.user.id,
      req.validated.params.id,
      req.validated.body.accountStatus
    );
    return sendSuccess(res, { message: 'Customer account status updated.', data: { user } });
  } catch (error) {
    return next(error);
  }
}
