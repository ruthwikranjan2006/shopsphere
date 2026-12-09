import * as reportService from '../services/reportService.js';
import { sendSuccess } from '../utils/apiResponse.js';

export async function getOverview(req, res, next) {
  try {
    const data = await reportService.getDashboardOverview();
    return sendSuccess(res, { message: 'Dashboard analytics retrieved.', data });
  } catch (error) {
    return next(error);
  }
}

export async function getSales(req, res, next) {
  try {
    const data = await reportService.getSalesReport(req.validated.query);
    return sendSuccess(res, { message: 'Sales report retrieved.', data });
  } catch (error) {
    return next(error);
  }
}

export async function getProductPerformance(req, res, next) {
  try {
    const products = await reportService.getProductPerformanceReport(req.validated.query);
    return sendSuccess(res, {
      message: 'Product performance report retrieved.',
      data: { products },
    });
  } catch (error) {
    return next(error);
  }
}

export async function getLowStock(req, res, next) {
  try {
    const threshold = Number.parseInt(req.validated.query.threshold, 10) || 5;
    const products = await reportService.getLowStockReport(threshold);
    return sendSuccess(res, {
      message: 'Low-stock report retrieved.',
      data: { products, threshold },
    });
  } catch (error) {
    return next(error);
  }
}

export async function exportCsv(req, res, next) {
  try {
    const report = req.validated.query.report || 'sales';
    const threshold = Number.parseInt(req.validated.query.threshold, 10) || 5;
    const csv = await reportService.exportReportCsv({
      report,
      startDate: req.validated.query.startDate,
      endDate: req.validated.query.endDate,
      threshold,
    });

    res.setHeader('Content-Type', 'text/csv; charset=utf-8');
    res.setHeader('Content-Disposition', `attachment; filename="shopsphere-${report}-report.csv"`);
    return res.status(200).send(csv);
  } catch (error) {
    return next(error);
  }
}
