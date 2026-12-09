import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Heart, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import SearchBar from './SearchBar';

const NAV_LINKS = [
  { to: '/products', label: 'Catalog' },
  { to: '/categories/home-objects', label: 'Home & Objects' },
  { to: '/categories/audio-desk', label: 'Audio & Desk' },
  { to: '/categories/apparel', label: 'Apparel' },
  { to: '/admin', label: 'Admin' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);

  return (
    <header className="sticky top-0 z-40 border-b border-[#E4E4E7] bg-white/95 backdrop-blur-sm">
      <div className="mx-auto flex h-16 max-w-7xl items-center justify-between gap-4 px-4 sm:px-6 lg:px-8">
        <div className="flex items-center gap-4">
          <button
            type="button"
            onClick={() => setMobileOpen((prev) => !prev)}
            aria-label={mobileOpen ? 'Close menu' : 'Open menu'}
            className="rounded-md p-2 text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#18181B] lg:hidden"
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>

          <Link to="/" className="text-lg font-semibold tracking-tight text-[#18181B]">
            ShopSphere
          </Link>
        </div>

        <nav aria-label="Primary navigation" className="hidden items-center gap-7 lg:flex">
          {NAV_LINKS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              className={({ isActive }) =>
                `text-sm transition-colors ${
                  isActive
                    ? 'font-medium text-[#18181B]'
                    : 'text-[#52525B] hover:text-[#18181B]'
                }`
              }
            >
              {item.label}
            </NavLink>
          ))}
        </nav>

        <div className="flex items-center gap-1 sm:gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen((prev) => !prev)}
            aria-label="Toggle search"
            className="flex h-9 w-9 items-center justify-center rounded-md text-[#52525B] transition-colors hover:bg-[#F4F4F5] hover:text-[#18181B]"
          >
            <Search className="h-[18px] w-[18px]" strokeWidth={1.75} />
          </button>

          <Link
            to="/wishlist"
            aria-label="Wishlist"
            className="flex h-9 w-9 items-center justify-center rounded-md text-[#52525B] transition-colors hover:bg-[#F4F4F5] hover:text-[#18181B]"
          >
            <Heart className="h-[18px] w-[18px]" strokeWidth={1.75} />
          </Link>

          <Link
            to="/account/profile"
            aria-label="Account"
            className="flex h-9 w-9 items-center justify-center rounded-md text-[#52525B] transition-colors hover:bg-[#F4F4F5] hover:text-[#18181B]"
          >
            <User className="h-[18px] w-[18px]" strokeWidth={1.75} />
          </Link>

          <Link
            to="/cart"
            aria-label="Shopping cart"
            className="inline-flex h-9 items-center gap-2 rounded-md border border-[#E4E4E7] bg-white px-3 text-xs font-medium text-[#18181B] transition-colors hover:bg-[#F4F4F5]"
          >
            <ShoppingBag className="h-4 w-4" strokeWidth={1.75} />
            <span className="hidden sm:inline">Cart</span>
          </Link>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-[#E4E4E7] bg-[#FAFAF9] px-4 py-3 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl">
            <SearchBar
              onSearch={undefined}
              placeholder="Search ShopSphere catalog..."
            />
          </div>
        </div>
      )}

      {mobileOpen && (
        <nav
          aria-label="Mobile navigation"
          className="border-t border-[#E4E4E7] bg-white px-4 py-4 lg:hidden"
        >
          <div className="mb-4">
            <SearchBar />
          </div>
          <div className="space-y-1">
            {NAV_LINKS.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                onClick={() => setMobileOpen(false)}
                className={({ isActive }) =>
                  `block rounded-md px-3 py-2 text-sm ${
                    isActive
                      ? 'bg-[#F4F4F5] font-medium text-[#18181B]'
                      : 'text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#18181B]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}
            <div className="my-2 border-t border-[#E4E4E7]" />
            <Link
              to="/login"
              onClick={() => setMobileOpen(false)}
              className="block rounded-md px-3 py-2 text-sm text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#18181B]"
            >
              Sign In
            </Link>
          </div>
        </nav>
      )}
    </header>
  );
}
