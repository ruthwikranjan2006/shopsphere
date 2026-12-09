import * as addressService from '../services/addressService.js';
import { sendSuccess } from '../utils/apiResponse.js';

export async function listAddresses(req, res, next) {
  try {
    const addresses = await addressService.listUserAddresses(req.user.id);
    return sendSuccess(res, { message: 'Addresses retrieved.', data: { addresses } });
  } catch (error) {
    return next(error);
  }
}

export async function createAddress(req, res, next) {
  try {
    const address = await addressService.createUserAddress(req.user.id, req.validated.body);
    return sendSuccess(res, {
      statusCode: 201,
      message: 'Address created.',
      data: { address },
    });
  } catch (error) {
    return next(error);
  }
}

export async function updateAddress(req, res, next) {
  try {
    const address = await addressService.updateUserAddress(
      req.user.id,
      req.validated.params.id,
      req.validated.body
    );
    return sendSuccess(res, { message: 'Address updated.', data: { address } });
  } catch (error) {
    return next(error);
  }
}

export async function deleteAddress(req, res, next) {
  try {
    await addressService.deleteUserAddress(req.user.id, req.validated.params.id);
    return sendSuccess(res, { message: 'Address deleted.', data: null });
  } catch (error) {
    return next(error);
  }
}
