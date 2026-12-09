import * as productService from '../services/productService.js';
import { sendSuccess } from '../utils/apiResponse.js';

export async function listPublicProducts(req, res, next) {
  try {
    const data = await productService.listProducts(req.validated.query, { isAdmin: false });
    return sendSuccess(res, { message: 'Products retrieved.', data });
  } catch (error) {
    return next(error);
  }
}

export async function listAdminProducts(req, res, next) {
  try {
    const data = await productService.listProducts(req.validated.query, { isAdmin: true });
    return sendSuccess(res, { message: 'Admin products retrieved.', data });
  } catch (error) {
    return next(error);
  }
}

export async function getProduct(req, res, next) {
  try {
    const isAdmin = req.user?.role === 'ADMIN';
    const product = await productService.getProductById(req.validated.params.id, { isAdmin });
    return sendSuccess(res, { message: 'Product retrieved.', data: { product } });
  } catch (error) {
    return next(error);
  }
}

export async function createProduct(req, res, next) {
  try {
    const product = await productService.createProduct(req.validated.body);
    return sendSuccess(res, {
      statusCode: 201,
      message: 'Product created.',
      data: { product },
    });
  } catch (error) {
    return next(error);
  }
}

export async function updateProduct(req, res, next) {
  try {
    const product = await productService.updateProduct(
      req.validated.params.id,
      req.validated.body
    );
    return sendSuccess(res, { message: 'Product updated.', data: { product } });
  } catch (error) {
    return next(error);
  }
}

export async function updateProductStatus(req, res, next) {
  try {
    const product = await productService.updateProductStatus(
      req.validated.params.id,
      req.validated.body.status
    );
    return sendSuccess(res, { message: 'Product status updated.', data: { product } });
  } catch (error) {
    return next(error);
  }
}

export async function deleteProduct(req, res, next) {
  try {
    await productService.deleteProduct(req.validated.params.id);
    return sendSuccess(res, { message: 'Product deleted.', data: null });
  } catch (error) {
    return next(error);
  }
}
