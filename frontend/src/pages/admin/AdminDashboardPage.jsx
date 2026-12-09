import { Link } from 'react-router-dom';
import { SAMPLE_ORDERS, SAMPLE_PRODUCTS } from '../../data/uiFoundationData';
import { formatCurrency, formatDate } from '../../utils/format';
import Badge from '../../components/ui/Badge';
import DataTable from '../../components/ui/DataTable';

const METRICS = [
  { label: 'Total Revenue', value: '$24,890.00', meta: 'Last 30 days' },
  { label: 'Total Orders', value: '142', meta: '8 pending fulfillment' },
  { label: 'Total Customers', value: '86', meta: '12 joined this month' },
  { label: 'Total Products', value: '65', meta: '2 low-stock alerts' },
];

const DAILY_REVENUE = [
  { day: 'Mon', revenue: 1850, orders: 7 },
  { day: 'Tue', revenue: 2420, orders: 11 },
  { day: 'Wed', revenue: 1640, orders: 6 },
  { day: 'Thu', revenue: 3190, orders: 14 },
  { day: 'Fri', revenue: 2890, orders: 12 },
  { day: 'Sat', revenue: 3640, orders: 16 },
  { day: 'Sun', revenue: 2210, orders: 9 },
];

export default function AdminDashboardPage() {
  const maxRevenue = Math.max(...DAILY_REVENUE.map((d) => d.revenue));
  const lowStockProducts = SAMPLE_PRODUCTS.filter((p) => p.stockQuantity <= 6);
  const bestSellers = SAMPLE_PRODUCTS.filter((p) => p.isBestSeller).slice(0, 4);

  const orderColumns = [
    {
      key: 'orderNumber',
      header: 'Order',
      render: (row) => <span className="font-mono text-xs font-semibold">{row.orderNumber}</span>,
    },
    { key: 'customerName', header: 'Customer' },
    {
      key: 'createdAt',
      header: 'Date',
      render: (row) => <span className="text-xs text-[#71717A]">{formatDate(row.createdAt)}</span>,
    },
    {
      key: 'orderStatus',
      header: 'Status',
      render: (row) => (
        <Badge tone={row.orderStatus === 'Delivered' ? 'success' : 'warning'}>
          {row.orderStatus}
        </Badge>
      ),
    },
    {
      key: 'total',
      header: 'Total',
      cellClassName: 'tabular-nums font-medium',
      render: (row) => formatCurrency(row.total),
    },
  ];

  return (
    <div className="space-y-8">
      <div className="flex flex-wrap items-end justify-between gap-4 border-b border-[#E4E4E7] pb-5">
        <div>
          <h1 className="text-2xl font-semibold tracking-tight text-[#18181B]">
            Dashboard Overview
          </h1>
          <p className="mt-1 text-xs text-[#71717A]">
            Compact operational metrics and inventory status (Phase 2 UI foundation preview).
          </p>
        </div>
        <Link
          to="/admin/reports"
          className="text-xs font-medium text-[#0F766E] hover:underline"
        >
          View full reports &rarr;
        </Link>
      </div>

      {/* Compact Metric Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {METRICS.map((m) => (
          <div key={m.label} className="rounded-lg border border-[#E4E4E7] bg-white p-4">
            <p className="text-xs font-medium text-[#71717A]">{m.label}</p>
            <p className="mt-2 text-2xl font-semibold tracking-tight text-[#18181B] tabular-nums">
              {m.value}
            </p>
            <p className="mt-1 text-[11px] text-[#71717A]">{m.meta}</p>
          </div>
        ))}
      </div>

      {/* Restrained Sales & Orders Chart + Low Stock Alerts */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-lg border border-[#E4E4E7] bg-white p-5 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-[#E4E4E7] pb-3">
            <h2 className="text-sm font-semibold text-[#18181B]">Weekly Revenue &amp; Orders</h2>
            <span className="text-xs text-[#71717A]">Last 7 days</span>
          </div>

          <div className="mt-6 grid h-48 grid-cols-7 items-end gap-3">
            {DAILY_REVENUE.map((d) => {
              const heightPct = Math.round((d.revenue / maxRevenue) * 100);
              return (
                <div key={d.day} className="flex h-full flex-col items-center justify-end gap-2">
                  <span className="text-[11px] text-[#71717A] tabular-nums">{d.orders}</span>
                  <div className="flex w-full flex-1 items-end">
                    <div
                      style={{ height: `${heightPct}%` }}
                      title={`${d.day}: ${formatCurrency(d.revenue)} (${d.orders} orders)`}
                      className="w-full rounded-t bg-[#18181B] transition-opacity hover:opacity-80"
                    />
                  </div>
                  <span className="text-xs font-medium text-[#52525B]">{d.day}</span>
                </div>
              );
            })}
          </div>
        </section>

        <section className="rounded-lg border border-[#E4E4E7] bg-white p-5 lg:col-span-5">
          <div className="flex items-center justify-between border-b border-[#E4E4E7] pb-3">
            <h2 className="text-sm font-semibold text-[#18181B]">Low-Stock Alerts</h2>
            <Link to="/admin/inventory" className="text-xs font-medium text-[#0F766E] hover:underline">
              Manage stock
            </Link>
          </div>

          <ul className="mt-3 divide-y divide-[#E4E4E7]">
            {lowStockProducts.map((p) => (
              <li key={p.id} className="flex items-center justify-between py-3 text-xs">
                <div>
                  <p className="font-medium text-[#18181B]">{p.name}</p>
                  <p className="font-mono text-[11px] text-[#71717A]">{p.sku}</p>
                </div>
                <Badge tone={p.stockQuantity === 0 ? 'danger' : 'warning'}>
                  {p.stockQuantity === 0 ? 'Out of stock' : `${p.stockQuantity} left`}
                </Badge>
              </li>
            ))}
          </ul>
        </section>
      </div>

      {/* Recent Orders + Best Sellers */}
      <div className="grid gap-6 lg:grid-cols-12">
        <div className="space-y-3 lg:col-span-8">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-[#18181B]">Recent Orders</h2>
            <Link to="/admin/orders" className="text-xs font-medium text-[#0F766E] hover:underline">
              All orders
            </Link>
          </div>
          <DataTable columns={orderColumns} rows={SAMPLE_ORDERS} />
        </div>

        <div className="space-y-3 lg:col-span-4">
          <h2 className="text-sm font-semibold text-[#18181B]">Best-Selling Products</h2>
          <div className="rounded-lg border border-[#E4E4E7] bg-white p-4">
            <ul className="divide-y divide-[#E4E4E7]">
              {bestSellers.map((p) => (
                <li key={p.id} className="flex items-center justify-between py-2.5 text-xs">
                  <span className="font-medium text-[#18181B]">{p.name}</span>
                  <span className="text-[#52525B] tabular-nums">
                    {formatCurrency(p.discountPrice ?? p.price)}
                  </span>
                </li>
              ))}
            </ul>
          </div>
        </div>
      </div>
    </div>
  );
}
