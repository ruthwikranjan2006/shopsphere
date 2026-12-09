import AppError from '../utils/appError.js';

/**
 * Validates req.body, req.query, and req.params using Zod schemas.
 * Stores parsed values under req.validated.
 */
export function validate(schemas = {}) {
  return (req, res, next) => {
    const errors = [];
    req.validated = {};

    for (const part of ['params', 'query', 'body']) {
      if (!schemas[part]) continue;
      const result = schemas[part].safeParse(req[part]);
      if (!result.success) {
        for (const issue of result.error.issues) {
          errors.push({
            location: part,
            field: issue.path.join('.') || part,
            message: issue.message,
          });
        }
      } else {
        req.validated[part] = result.data;
      }
    }

    if (errors.length > 0) {
      return next(new AppError('Validation failed.', 400, errors));
    }

    return next();
  };
}
