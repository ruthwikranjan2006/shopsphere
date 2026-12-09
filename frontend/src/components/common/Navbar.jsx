import { useState } from 'react';
import { Link, NavLink, useNavigate } from 'react-router-dom';
import { Heart, LogOut, Menu, Search, ShoppingBag, User, X } from 'lucide-react';
import SearchBar from './SearchBar';
import { useAuth } from '../../context/AuthContext';
import { useCart } from '../../context/CartContext';
import { useToast } from '../../context/ToastContext';

const BASE_NAV_LINKS = [
  { to: '/products', label: 'Catalog' },
  { to: '/categories/home-objects', label: 'Home & Objects' },
  { to: '/categories/audio-desk', label: 'Audio & Desk' },
  { to: '/categories/apparel', label: 'Apparel' },
];

export default function Navbar() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const { user, isAuthenticated, isAdmin, logout } = useAuth();
  const { itemCount } = useCart();
  const { showToast } = useToast();
  const navigate = useNavigate();

  const navLinks = isAdmin
    ? [...BASE_NAV_LINKS, { to: '/admin', label: 'Admin' }]
    : BASE_NAV_LINKS;

  const handleLogout = async () => {
    await logout();
    setMobileOpen(false);
    showToast({ title: 'Signed out', variant: 'info' });
    navigate('/');
  };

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
          {navLinks.map((item) => (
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

          {isAuthenticated ? (
            <>
              <Link
                to="/account/profile"
                aria-label="Account"
                className="hidden items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium text-[#18181B] hover:bg-[#F4F4F5] sm:inline-flex"
              >
                <User className="h-4 w-4 text-[#52525B]" strokeWidth={1.75} />
                <span className="max-w-28 truncate">{user.name}</span>
              </Link>
              <button
                type="button"
                onClick={handleLogout}
                aria-label="Sign out"
                className="hidden h-9 w-9 items-center justify-center rounded-md text-[#52525B] transition-colors hover:bg-[#F4F4F5] hover:text-[#18181B] sm:flex"
              >
                <LogOut className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </>
          ) : (
            <Link
              to="/login"
              className="hidden rounded-md px-3 py-1.5 text-xs font-medium text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#18181B] sm:inline-block"
            >
              Sign in
            </Link>
          )}

          <Link
            to="/cart"
            aria-label="Shopping cart"
            className="inline-flex h-9 items-center gap-2 rounded-md border border-[#E4E4E7] bg-white px-3 text-xs font-medium text-[#18181B] transition-colors hover:bg-[#F4F4F5]"
          >
            <ShoppingBag className="h-4 w-4" strokeWidth={1.75} />
            <span className="hidden sm:inline">Cart</span>
            {itemCount > 0 && (
              <span className="rounded bg-[#18181B] px-1.5 py-0.5 text-[10px] font-semibold text-white tabular-nums">
                {itemCount}
              </span>
            )}
          </Link>
        </div>
      </div>

      {searchOpen && (
        <div className="border-t border-[#E4E4E7] bg-[#FAFAF9] px-4 py-3 sm:px-6 lg:px-8">
          <div className="mx-auto max-w-2xl">
            <SearchBar
              onSearch={(q) => {
                setSearchOpen(false);
                navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/products');
              }}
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
            <SearchBar
              onSearch={(q) => {
                setMobileOpen(false);
                navigate(q ? `/search?q=${encodeURIComponent(q)}` : '/products');
              }}
            />
          </div>
          <div className="space-y-1">
            {navLinks.map((item) => (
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
            {isAuthenticated ? (
              <>
                <Link
                  to="/account/profile"
                  onClick={() => setMobileOpen(false)}
                  className="block rounded-md px-3 py-2 text-sm text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#18181B]"
                >
                  Account ({user.name})
                </Link>
                <button
                  type="button"
                  onClick={handleLogout}
                  className="block w-full rounded-md px-3 py-2 text-left text-sm text-[#B91C1C] hover:bg-[#FEF2F2]"
                >
                  Sign Out
                </button>
              </>
            ) : (
              <Link
                to="/login"
                onClick={() => setMobileOpen(false)}
                className="block rounded-md px-3 py-2 text-sm text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#18181B]"
              >
                Sign In
              </Link>
            )}
          </div>
        </nav>
      )}
    </header>
  );
}
