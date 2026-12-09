import { Link, NavLink } from 'react-router-dom';
import {
  ArrowLeft,
  BarChart3,
  Bell,
  Boxes,
  FolderTree,
  LayoutDashboard,
  MessageSquare,
  Package,
  ShoppingCart,
  TicketPercent,
  Users,
  X,
} from 'lucide-react';

const ADMIN_GROUPS = [
  {
    label: 'Overview',
    items: [
      { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
      { to: '/admin/reports', label: 'Sales Reports', icon: BarChart3 },
      { to: '/admin/notifications', label: 'Notifications', icon: Bell },
    ],
  },
  {
    label: 'Catalog',
    items: [
      { to: '/admin/products', label: 'Products', icon: Package },
      { to: '/admin/categories', label: 'Categories', icon: FolderTree },
      { to: '/admin/inventory', label: 'Inventory', icon: Boxes },
    ],
  },
  {
    label: 'Operations',
    items: [
      { to: '/admin/orders', label: 'Orders', icon: ShoppingCart },
      { to: '/admin/customers', label: 'Customers', icon: Users },
      { to: '/admin/coupons', label: 'Coupons', icon: TicketPercent },
      { to: '/admin/reviews', label: 'Reviews', icon: MessageSquare },
    ],
  },
];

export default function Sidebar({ mobileOpen = false, onClose }) {
  const navContent = (
    <div className="flex h-full flex-col justify-between bg-white">
      <div>
        <div className="flex h-16 items-center justify-between border-b border-[#E4E4E7] px-5">
          <Link to="/admin" className="flex items-center gap-2">
            <span className="text-base font-semibold tracking-tight text-[#18181B]">
              ShopSphere
            </span>
            <span className="rounded border border-[#E4E4E7] bg-[#FAFAF9] px-1.5 py-0.5 text-[10px] font-medium uppercase tracking-wider text-[#71717A]">
              Admin
            </span>
          </Link>
          {onClose && (
            <button
              type="button"
              onClick={onClose}
              aria-label="Close sidebar"
              className="rounded p-1 text-[#71717A] hover:bg-[#F4F4F5] lg:hidden"
            >
              <X className="h-4 w-4" />
            </button>
          )}
        </div>

        <nav aria-label="Admin navigation" className="space-y-6 px-3 py-5">
          {ADMIN_GROUPS.map((group) => (
            <div key={group.label}>
              <p className="px-3 text-[11px] font-medium uppercase tracking-wider text-[#71717A]">
                {group.label}
              </p>
              <ul className="mt-2 space-y-0.5">
                {group.items.map((item) => {
                  const Icon = item.icon;
                  return (
                    <li key={item.to}>
                      <NavLink
                        to={item.to}
                        end={item.end}
                        onClick={onClose}
                        className={({ isActive }) =>
                          `flex items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors ${
                            isActive
                              ? 'bg-[#18181B] font-medium text-white'
                              : 'text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#18181B]'
                          }`
                        }
                      >
                        <Icon className="h-4 w-4 shrink-0" strokeWidth={1.75} />
                        <span>{item.label}</span>
                      </NavLink>
                    </li>
                  );
                })}
              </ul>
            </div>
          ))}
        </nav>
      </div>

      <div className="border-t border-[#E4E4E7] p-3">
        <Link
          to="/"
          className="flex items-center gap-2 rounded-md px-3 py-2 text-xs font-medium text-[#52525B] transition-colors hover:bg-[#F4F4F5] hover:text-[#18181B]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Back to Storefront
        </Link>
      </div>
    </div>
  );

  return (
    <>
      <aside className="hidden w-64 shrink-0 border-r border-[#E4E4E7] lg:block">
        <div className="sticky top-0 h-screen overflow-y-auto">{navContent}</div>
      </aside>

      {mobileOpen && (
        <div className="fixed inset-0 z-50 flex lg:hidden">
          <div className="fixed inset-0 bg-black/40" onClick={onClose} />
          <div className="relative z-10 w-64 border-r border-[#E4E4E7] bg-white">
            {navContent}
          </div>
        </div>
      )}
    </>
  );
}
