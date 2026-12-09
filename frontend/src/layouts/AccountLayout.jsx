import { NavLink } from 'react-router-dom';
import { Heart, MapPin, Package, User } from 'lucide-react';

const ACCOUNT_LINKS = [
  { to: '/account/profile', label: 'Profile', icon: User },
  { to: '/account/addresses', label: 'Addresses', icon: MapPin },
  { to: '/account/orders', label: 'Order History', icon: Package },
  { to: '/wishlist', label: 'Wishlist', icon: Heart },
];

export default function AccountLayout({ title, description, children }) {
  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="border-b border-[#E4E4E7] pb-6">
        <h1 className="text-2xl font-semibold tracking-tight text-[#18181B]">{title}</h1>
        {description && <p className="mt-1.5 text-sm text-[#71717A]">{description}</p>}
      </div>

      <div className="mt-8 grid gap-8 lg:grid-cols-[220px_1fr]">
        <aside aria-label="Account navigation">
          <nav className="flex flex-row gap-1 overflow-x-auto pb-2 lg:flex-col lg:pb-0">
            {ACCOUNT_LINKS.map((item) => {
              const Icon = item.icon;
              return (
                <NavLink
                  key={item.to}
                  to={item.to}
                  className={({ isActive }) =>
                    `flex shrink-0 items-center gap-2.5 rounded-md px-3 py-2 text-sm transition-colors ${
                      isActive
                        ? 'bg-[#18181B] font-medium text-white'
                        : 'text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#18181B]'
                    }`
                  }
                >
                  <Icon className="h-4 w-4" strokeWidth={1.75} />
                  <span>{item.label}</span>
                </NavLink>
              );
            })}
          </nav>
        </aside>

        <section className="min-w-0">{children}</section>
      </div>
    </div>
  );
}
