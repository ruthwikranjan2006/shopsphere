import { useCallback, useEffect, useState } from 'react';
import { Download } from 'lucide-react';
import {
  downloadReportCsv,
  fetchLowStockReport,
  fetchProductPerformanceReport,
  fetchSalesReport,
} from '../../services/adminService';
import { formatCurrency } from '../../utils/format';
import Button from '../../components/ui/Button';
import DataTable from '../../components/ui/DataTable';
import LoadingSpinner from '../../components/ui/LoadingState';
import ErrorState from '../../components/ui/ErrorState';
import FormInput, { SelectInput } from '../../components/ui/FormInput';
import { useToast } from '../../context/ToastContext';

export default function AdminReportsPage() {
  const [reportType, setReportType] = useState('sales');
  const [startDate, setStartDate] = useState('');
  const [endDate, setEndDate] = useState('');
  const [salesData, setSalesData] = useState({ summary: null, orders: [] });
  const [productRows, setProductRows] = useState([]);
  const [lowStockRows, setLowStockRows] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [exporting, setExporting] = useState(false);
  const { showToast } = useToast();

  const loadReport = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const dateParams = {};
      if (startDate) dateParams.startDate = startDate;
      if (endDate) dateParams.endDate = endDate;

      if (reportType === 'sales') {
        const res = await fetchSalesReport(dateParams);
        setSalesData(res);
      } else if (reportType === 'products') {
        const res = await fetchProductPerformanceReport(dateParams);
        setProductRows(res);
      } else {
        const res = await fetchLowStockReport(5);
        setLowStockRows(res);
      }
    } catch (err) {
      setError(err.message || 'Unable to load report.');
    } finally {
      setLoading(false);
    }
  }, [reportType, startDate, endDate]);

  useEffect(() => {
    loadReport();
  }, [loadReport]);

  const handleExport = async () => {
    setExporting(true);
    try {
      const blob = await downloadReportCsv({
        report: reportType,
        ...(startDate ? { startDate } : {}),
        ...(endDate ? { endDate } : {}),
      });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url;
      a.download = `shopsphere-${reportType}-report.csv`;
      document.body.appendChild(a);
      a.click();
      a.remove();
      URL.revokeObjectURL(url);
      showToast({ title: 'CSV report downloaded', variant: 'success' });
    } catch (err) {
      showToast({ title: err.message || 'CSV export failed', variant: 'error' });
    } finally {
      setExporting(false);
    }
  };

  const orderColumns = [
    { key: 'orderNumber', header: 'Order #', cellClassName: 'font-mono text-xs font-semibold' },
    { key: 'customerName', header: 'Customer' },
    { key: 'orderStatus', header: 'Order Status' },
    { key: 'paymentStatus', header: 'Payment Status' },
    {
      key: 'total',
      header: 'Revenue',
      cellClassName: 'tabular-nums font-medium',
      render: (row) => formatCurrency(row.total),
    },
  ];

  const performanceColumns = [
    { key: 'sku', header: 'SKU', cellClassName: 'font-mono text-xs' },
    { key: 'productName', header: 'Product', cellClassName: 'font-medium' },
    { key: 'unitsSold', header: 'Units Sold', cellClassName: 'tabular-nums' },
    {
      key: 'revenue',
      header: 'Revenue',
      cellClassName: 'tabular-nums font-medium',
      render: (row) => formatCurrency(row.revenue),
    },
  ];

  const lowStockColumns = [
    { key: 'sku', header: 'SKU', cellClassName: 'font-mono text-xs' },
    { key: 'name', header: 'Product', cellClassName: 'font-medium' },
    {
      key: 'category',
      header: 'Category',
      render: (row) => row.category?.name || '—',
    },
    { key: 'stockQuantity', header: 'Remaining Stock', cellClassName: 'tabular-nums' },
    { key: 'status', header: 'Status' },
  ];

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#18181B]">Sales Reports</h1>
          <p className="mt-1 text-xs text-[#71717A]">
            Analyze sales, product performance, and low-stock summaries with CSV export.
          </p>
        </div>

        <Button variant="secondary" size="sm" onClick={handleExport} loading={exporting}>
          <Download className="h-4 w-4" />
          Export CSV
        </Button>
      </div>

      <div className="grid gap-4 rounded-lg border border-[#E4E4E7] bg-white p-4 sm:grid-cols-3">
        <SelectInput
          label="Report type"
          name="reportType"
          value={reportType}
          onChange={(e) => setReportType(e.target.value)}
          options={[
            { value: 'sales', label: 'Sales & Order Report' },
            { value: 'products', label: 'Product Performance' },
            { value: 'low-stock', label: 'Low-Stock Report' },
          ]}
        />
        <FormInput
          label="Start date"
          name="startDate"
          type="date"
          value={startDate}
          onChange={(e) => setStartDate(e.target.value)}
        />
        <FormInput
          label="End date"
          name="endDate"
          type="date"
          value={endDate}
          onChange={(e) => setEndDate(e.target.value)}
        />
      </div>

      {reportType === 'sales' && salesData.summary && (
        <div className="grid gap-4 sm:grid-cols-4">
          <div className="rounded-lg border border-[#E4E4E7] bg-white p-4">
            <p className="text-xs text-[#71717A]">Gross Revenue</p>
            <p className="mt-1 text-lg font-semibold tabular-nums">
              {formatCurrency(salesData.summary.grossRevenue)}
            </p>
          </div>
          <div className="rounded-lg border border-[#E4E4E7] bg-white p-4">
            <p className="text-xs text-[#71717A]">Total Orders</p>
            <p className="mt-1 text-lg font-semibold tabular-nums">
              {salesData.summary.totalOrders}
            </p>
          </div>
          <div className="rounded-lg border border-[#E4E4E7] bg-white p-4">
            <p className="text-xs text-[#71717A]">Active Orders</p>
            <p className="mt-1 text-lg font-semibold tabular-nums">
              {salesData.summary.activeOrders}
            </p>
          </div>
          <div className="rounded-lg border border-[#E4E4E7] bg-white p-4">
            <p className="text-xs text-[#71717A]">Cancelled</p>
            <p className="mt-1 text-lg font-semibold tabular-nums">
              {salesData.summary.cancelledOrders}
            </p>
          </div>
        </div>
      )}

      {loading ? (
        <LoadingSpinner label="Generating report..." />
      ) : error ? (
        <ErrorState description={error} onRetry={loadReport} />
      ) : reportType === 'sales' ? (
        <DataTable columns={orderColumns} rows={salesData.orders} />
      ) : reportType === 'low-stock' ? (
        <DataTable columns={lowStockColumns} rows={lowStockRows} />
      ) : (
        <DataTable columns={performanceColumns} rows={productRows} keyField="productId" />
      )}
    </div>
  );
}
