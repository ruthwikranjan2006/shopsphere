import * as categoryService from '../services/categoryService.js';
import { sendSuccess } from '../utils/apiResponse.js';

export async function listCategories(req, res, next) {
  try {
    const includeAllCounts = req.user?.role === 'ADMIN';
    const categories = await categoryService.listCategories({ includeAllCounts });
    return sendSuccess(res, { message: 'Categories retrieved.', data: { categories } });
  } catch (error) {
    return next(error);
  }
}

export async function getCategory(req, res, next) {
  try {
    const category = await categoryService.getCategoryByIdOrSlug(req.params.idOrSlug);
    return sendSuccess(res, { message: 'Category retrieved.', data: { category } });
  } catch (error) {
    return next(error);
  }
}

export async function createCategory(req, res, next) {
  try {
    const category = await categoryService.createCategory(req.validated.body);
    return sendSuccess(res, {
      statusCode: 201,
      message: 'Category created.',
      data: { category },
    });
  } catch (error) {
    return next(error);
  }
}

export async function updateCategory(req, res, next) {
  try {
    const category = await categoryService.updateCategory(
      req.validated.params.id,
      req.validated.body
    );
    return sendSuccess(res, { message: 'Category updated.', data: { category } });
  } catch (error) {
    return next(error);
  }
}

export async function deleteCategory(req, res, next) {
  try {
    await categoryService.deleteCategory(req.validated.params.id);
    return sendSuccess(res, { message: 'Category deleted.', data: null });
  } catch (error) {
    return next(error);
  }
}
