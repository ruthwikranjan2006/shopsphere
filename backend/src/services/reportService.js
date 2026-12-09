import prisma from '../config/database.js';

function buildDateRangeFilter(startDate, endDate) {
  if (!startDate && !endDate) return undefined;
  const filter = {};
  if (startDate) filter.gte = new Date(startDate);
  if (endDate) {
    const end = new Date(endDate);
    end.setHours(23, 59, 59, 999);
    filter.lte = end;
  }
  return filter;
}

function escapeCsvCell(value) {
  const str = String(value ?? '');
  const sanitized = /^[=+\-@]/.test(str) ? `'${str}` : str;
  if (/[",\n\r]/.test(sanitized)) {
    return `"${sanitized.replace(/"/g, '""')}"`;
  }
  return sanitized;
}

export async function getDashboardOverview() {
  const [
    totalOrders,
    pendingOrders,
    totalCustomers,
    totalProducts,
    revenueAggregate,
    recentOrders,
    lowStockProducts,
    topItems,
  ] = await Promise.all([
    prisma.order.count(),
    prisma.order.count({ where: { orderStatus: 'PENDING' } }),
    prisma.user.count({ where: { role: 'CUSTOMER' } }),
    prisma.product.count(),
    prisma.order.aggregate({
      where: { orderStatus: { not: 'CANCELLED' } },
      _sum: { total: true },
    }),
    prisma.order.findMany({
      take: 5,
      orderBy: { createdAt: 'desc' },
      include: { user: { select: { id: true, name: true } } },
    }),
    prisma.product.findMany({
      where: { stockQuantity: { lte: 5 } },
      orderBy: { stockQuantity: 'asc' },
      take: 6,
      select: { id: true, sku: true, name: true, stockQuantity: true },
    }),
    prisma.orderItem.groupBy({
      by: ['productId', 'productName', 'sku'],
      _sum: { quantity: true, lineTotal: true },
      orderBy: { _sum: { quantity: 'desc' } },
      take: 5,
    }),
  ]);

  return {
    metrics: {
      totalRevenue: Number(revenueAggregate._sum.total || 0),
      totalOrders,
      pendingOrders,
      totalCustomers,
      totalProducts,
    },
    recentOrders: recentOrders.map((o) => ({
      id: o.id,
      orderNumber: o.orderNumber,
      customerName: o.user.name,
      orderStatus: o.orderStatus,
      paymentStatus: o.paymentStatus,
      total: Number(o.total),
      createdAt: o.createdAt,
    })),
    lowStockProducts,
    bestSellers: topItems.map((item) => ({
      productId: item.productId,
      productName: item.productName,
      sku: item.sku,
      unitsSold: item._sum.quantity || 0,
      revenue: Number(item._sum.lineTotal || 0),
    })),
  };
}

export async function getSalesReport({ startDate, endDate }) {
  const createdAt = buildDateRangeFilter(startDate, endDate);
  const where = createdAt ? { createdAt } : {};

  const orders = await prisma.order.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    include: { user: { select: { name: true, email: true } } },
  });

  const summary = orders.reduce(
    (acc, o) => {
      if (o.orderStatus !== 'CANCELLED') {
        acc.grossRevenue = Number((acc.grossRevenue + Number(o.total)).toFixed(2));
        acc.activeOrders += 1;
      } else {
        acc.cancelledOrders += 1;
      }
      return acc;
    },
    { totalOrders: orders.length, activeOrders: 0, cancelledOrders: 0, grossRevenue: 0 }
  );

  return {
    summary,
    orders: orders.map((o) => ({
      id: o.id,
      orderNumber: o.orderNumber,
      customerName: o.user.name,
      customerEmail: o.user.email,
      orderStatus: o.orderStatus,
      paymentStatus: o.paymentStatus,
      subtotal: Number(o.subtotal),
      discount: Number(o.discount),
      shippingCost: Number(o.shippingCost),
      total: Number(o.total),
      createdAt: o.createdAt,
    })),
  };
}

export async function getProductPerformanceReport({ startDate, endDate }) {
  const createdAt = buildDateRangeFilter(startDate, endDate);
  const items = await prisma.orderItem.groupBy({
    by: ['productId', 'productName', 'sku'],
    where: {
      order: {
        orderStatus: { not: 'CANCELLED' },
        ...(createdAt ? { createdAt } : {}),
      },
    },
    _sum: { quantity: true, lineTotal: true },
    orderBy: { _sum: { lineTotal: 'desc' } },
  });

  return items.map((item) => ({
    productId: item.productId,
    productName: item.productName,
    sku: item.sku,
    unitsSold: item._sum.quantity || 0,
    revenue: Number(item._sum.lineTotal || 0),
  }));
}

export async function getLowStockReport(threshold = 5) {
  return prisma.product.findMany({
    where: { stockQuantity: { lte: threshold } },
    orderBy: { stockQuantity: 'asc' },
    select: {
      id: true,
      sku: true,
      name: true,
      stockQuantity: true,
      status: true,
      category: { select: { name: true } },
    },
  });
}

export async function exportReportCsv({ report = 'sales', startDate, endDate, threshold = 5 }) {
  if (report === 'low-stock') {
    const rows = await getLowStockReport(threshold);
    const lines = [
      ['SKU', 'Product', 'Category', 'Stock Quantity', 'Status'].join(','),
      ...rows.map((r) =>
        [
          escapeCsvCell(r.sku),
          escapeCsvCell(r.name),
          escapeCsvCell(r.category?.name || ''),
          escapeCsvCell(r.stockQuantity),
          escapeCsvCell(r.status),
        ].join(',')
      ),
    ];
    return lines.join('\n');
  }

  if (report === 'products') {
    const rows = await getProductPerformanceReport({ startDate, endDate });
    const lines = [
      ['SKU', 'Product', 'Units Sold', 'Revenue'].join(','),
      ...rows.map((r) =>
        [
          escapeCsvCell(r.sku),
          escapeCsvCell(r.productName),
          escapeCsvCell(r.unitsSold),
          escapeCsvCell(r.revenue.toFixed(2)),
        ].join(',')
      ),
    ];
    return lines.join('\n');
  }

  const { orders } = await getSalesReport({ startDate, endDate });
  const lines = [
    ['Order Number', 'Customer', 'Order Status', 'Payment Status', 'Total', 'Created At'].join(','),
    ...orders.map((o) =>
      [
        escapeCsvCell(o.orderNumber),
        escapeCsvCell(o.customerName),
        escapeCsvCell(o.orderStatus),
        escapeCsvCell(o.paymentStatus),
        escapeCsvCell(o.total.toFixed(2)),
        escapeCsvCell(o.createdAt.toISOString()),
      ].join(',')
    ),
  ];
  return lines.join('\n');
}
