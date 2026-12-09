import * as authService from '../services/authService.js';
import { sendSuccess } from '../utils/apiResponse.js';

export async function register(req, res, next) {
  try {
    const result = await authService.registerCustomer(req.validated.body);
    return sendSuccess(res, {
      statusCode: 201,
      message: 'Registration successful.',
      data: result,
    });
  } catch (error) {
    return next(error);
  }
}

export async function login(req, res, next) {
  try {
    const result = await authService.loginUser(req.validated.body);
    return sendSuccess(res, {
      message: 'Login successful.',
      data: result,
    });
  } catch (error) {
    return next(error);
  }
}

export async function logout(req, res) {
  return sendSuccess(res, {
    message: 'Logged out successfully.',
    data: null,
  });
}

export async function me(req, res) {
  return sendSuccess(res, {
    message: 'Authenticated user profile.',
    data: { user: req.user },
  });
}

export async function forgotPassword(req, res, next) {
  try {
    await authService.requestPasswordReset({
      ...req.validated.body,
      requestOrigin: req.headers.origin,
    });
    return sendSuccess(res, {
      message: 'If an account matches that email, password reset instructions have been issued.',
      data: null,
    });
  } catch (error) {
    return next(error);
  }
}

export async function resetPassword(req, res, next) {
  try {
    await authService.resetPassword(req.validated.body);
    return sendSuccess(res, {
      message: 'Password has been reset successfully.',
      data: null,
    });
  } catch (error) {
    return next(error);
  }
}
