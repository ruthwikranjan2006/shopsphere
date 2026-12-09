import { useState } from 'react';
import { Download } from 'lucide-react';
import { SAMPLE_ORDERS, SAMPLE_PRODUCTS } from '../../data/uiFoundationData';
import { formatCurrency } from '../../utils/format';
import Button from '../../components/ui/Button';
import DataTable from '../../components/ui/DataTable';
import FormInput, { SelectInput } from '../../components/ui/FormInput';
import { useToast } from '../../context/ToastContext';

export default function AdminReportsPage() {
  const [reportType, setReportType] = useState('sales');
  const [startDate, setStartDate] = useState('2026-12-01');
  const [endDate, setEndDate] = useState('2026-12-09');
  const { showToast } = useToast();

  const handleExport = () => {
    showToast({
      title: 'CSV export ready',
      description: 'Live database CSV export connects in Phase 6.',
      variant: 'info',
    });
  };

  const productColumns = [
    { key: 'sku', header: 'SKU', cellClassName: 'font-mono text-xs' },
    { key: 'name', header: 'Product', cellClassName: 'font-medium' },
    { key: 'category', header: 'Category' },
    {
      key: 'price',
      header: 'Unit Price',
      cellClassName: 'tabular-nums',
      render: (row) => formatCurrency(row.discountPrice ?? row.price),
    },
    { key: 'stockQuantity', header: 'Remaining Stock', cellClassName: 'tabular-nums' },
  ];

  const orderColumns = [
    { key: 'orderNumber', header: 'Order #', cellClassName: 'font-mono text-xs font-semibold' },
    { key: 'customerName', header: 'Customer' },
    { key: 'orderStatus', header: 'Status' },
    {
      key: 'total',
      header: 'Revenue',
      cellClassName: 'tabular-nums font-medium',
      render: (row) => formatCurrency(row.total),
    },
  ];

  const lowStockRows = SAMPLE_PRODUCTS.filter((p) => p.stockQuantity <= 6);

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#18181B]">Sales Reports</h1>
          <p className="mt-1 text-xs text-[#71717A]">
            Analyze sales, order fulfillment, product performance, and low-stock summaries.
          </p>
        </div>

        <Button variant="secondary" size="sm" onClick={handleExport}>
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

      {reportType === 'sales' ? (
        <DataTable columns={orderColumns} rows={SAMPLE_ORDERS} />
      ) : reportType === 'low-stock' ? (
        <DataTable columns={productColumns} rows={lowStockRows} />
      ) : (
        <DataTable columns={productColumns} rows={SAMPLE_PRODUCTS} />
      )}
    </div>
  );
}
