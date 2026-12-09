import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { fetchAdminOverview, fetchSalesReport } from '../../services/adminService';
import { formatCurrency, formatDate } from '../../utils/format';
import Badge from '../../components/ui/Badge';
import DataTable from '../../components/ui/DataTable';
import LoadingSpinner from '../../components/ui/LoadingState';
import ErrorState from '../../components/ui/ErrorState';

function buildLast7DaysSeries(orders = []) {
  const days = [];
  const now = new Date();
  for (let i = 6; i >= 0; i -= 1) {
    const d = new Date(now);
    d.setDate(now.getDate() - i);
    const key = d.toISOString().slice(0, 10);
    const label = d.toLocaleDateString('en-US', { weekday: 'short' });
    days.push({ key, label, revenue: 0, orders: 0 });
  }

  const map = Object.fromEntries(days.map((d) => [d.key, d]));
  for (const ord of orders) {
    if (ord.orderStatus === 'CANCELLED') continue;
    const key = new Date(ord.createdAt).toISOString().slice(0, 10);
    if (map[key]) {
      map[key].revenue += Number(ord.total || 0);
      map[key].orders += 1;
    }
  }
  return days;
}

export default function AdminDashboardPage() {
  const [overview, setOverview] = useState(null);
  const [dailySeries, setDailySeries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const loadDashboard = useCallback(async () => {
    setLoading(true);
    setError('');
    try {
      const start = new Date();
      start.setDate(start.getDate() - 6);
      const [ov, sales] = await Promise.all([
        fetchAdminOverview(),
        fetchSalesReport({ startDate: start.toISOString().slice(0, 10) }),
      ]);
      setOverview(ov);
      setDailySeries(buildLast7DaysSeries(sales.orders));
    } catch (err) {
      setError(err.message || 'Unable to load dashboard analytics.');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => {
    loadDashboard();
  }, [loadDashboard]);

  if (loading) {
    return <LoadingSpinner label="Loading dashboard metrics..." />;
  }

  if (error || !overview) {
    return <ErrorState description={error} onRetry={loadDashboard} />;
  }

  const { metrics, recentOrders, lowStockProducts, bestSellers } = overview;
  const maxRevenue = Math.max(1, ...dailySeries.map((d) => d.revenue));

  const metricCards = [
    { label: 'Total Revenue', value: formatCurrency(metrics.totalRevenue), meta: 'Excludes cancelled orders' },
    { label: 'Total Orders', value: String(metrics.totalOrders), meta: `${metrics.pendingOrders} pending fulfillment` },
    { label: 'Total Customers', value: String(metrics.totalCustomers), meta: 'Registered accounts' },
    { label: 'Total Products', value: String(metrics.totalProducts), meta: `${lowStockProducts.length} low-stock alerts` },
  ];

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
        <Badge
          plain
          tone={
            row.orderStatus === 'DELIVERED'
              ? 'success'
              : row.orderStatus === 'CANCELLED'
              ? 'danger'
              : 'warning'
          }
        >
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
            Live revenue, order pipeline, and inventory status from PostgreSQL.
          </p>
        </div>
        <Link to="/admin/reports" className="text-xs font-medium text-[#0F766E] hover:underline">
          View full reports &rarr;
        </Link>
      </div>

      {/* Compact Metric Row */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        {metricCards.map((m) => (
          <div key={m.label} className="rounded-lg border border-[#E4E4E7] bg-white p-4">
            <p className="text-xs font-medium text-[#71717A]">{m.label}</p>
            <p className="mt-2 text-2xl font-semibold tracking-tight text-[#18181B] tabular-nums">
              {m.value}
            </p>
            <p className="mt-1 text-[11px] text-[#71717A]">{m.meta}</p>
          </div>
        ))}
      </div>

      {/* 7-Day Sales & Orders Chart + Low Stock Alerts */}
      <div className="grid gap-6 lg:grid-cols-12">
        <section className="rounded-lg border border-[#E4E4E7] bg-white p-5 lg:col-span-7">
          <div className="flex items-center justify-between border-b border-[#E4E4E7] pb-3">
            <h2 className="text-sm font-semibold text-[#18181B]">7-Day Revenue &amp; Orders</h2>
            <span className="text-xs text-[#71717A]">Orders count shown above bars</span>
          </div>

          <div className="mt-6 grid h-48 grid-cols-7 items-end gap-3">
            {dailySeries.map((d) => {
              const heightPct = d.revenue > 0 ? Math.max(8, Math.round((d.revenue / maxRevenue) * 100)) : 2;
              return (
                <div key={d.key} className="flex h-full flex-col items-center justify-end gap-2">
                  <span className="text-[11px] text-[#71717A] tabular-nums">{d.orders}</span>
                  <div className="flex w-full flex-1 items-end">
                    <div
                      style={{ height: `${heightPct}%` }}
                      title={`${d.key}: ${formatCurrency(d.revenue)} (${d.orders} orders)`}
                      className={`w-full rounded-t transition-opacity hover:opacity-80 ${
                        d.revenue > 0 ? 'bg-[#18181B]' : 'bg-[#E4E4E7]'
                      }`}
                    />
                  </div>
                  <span className="text-xs font-medium text-[#52525B]">{d.label}</span>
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

          {lowStockProducts.length === 0 ? (
            <p className="py-8 text-center text-xs text-[#71717A]">
              All products are above low-stock thresholds.
            </p>
          ) : (
            <ul className="mt-3 divide-y divide-[#E4E4E7]">
              {lowStockProducts.map((p) => (
                <li key={p.id} className="flex items-center justify-between py-3 text-xs">
                  <div>
                    <p className="font-medium text-[#18181B]">{p.name}</p>
                    <p className="font-mono text-[11px] text-[#71717A]">{p.sku}</p>
                  </div>
                  <Badge plain tone={p.stockQuantity === 0 ? 'danger' : 'warning'}>
                    {p.stockQuantity === 0 ? 'Out of stock' : `${p.stockQuantity} left`}
                  </Badge>
                </li>
              ))}
            </ul>
          )}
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
          <DataTable columns={orderColumns} rows={recentOrders} />
        </div>

        <div className="space-y-3 lg:col-span-4">
          <h2 className="text-sm font-semibold text-[#18181B]">Best-Selling Products</h2>
          <div className="rounded-lg border border-[#E4E4E7] bg-white p-4">
            {bestSellers.length === 0 ? (
              <p className="py-6 text-center text-xs text-[#71717A]">No sales recorded yet.</p>
            ) : (
              <ul className="divide-y divide-[#E4E4E7]">
                {bestSellers.map((p) => (
                  <li key={p.productId} className="flex items-center justify-between py-2.5 text-xs">
                    <div>
                      <p className="font-medium text-[#18181B]">{p.productName}</p>
                      <p className="text-[11px] text-[#71717A] tabular-nums">{p.unitsSold} sold</p>
                    </div>
                    <span className="font-medium text-[#18181B] tabular-nums">
                      {formatCurrency(p.revenue)}
                    </span>
                  </li>
                ))}
              </ul>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
