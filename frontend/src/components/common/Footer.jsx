import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="border-t border-[#E4E4E7] bg-white">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-4">
          <div>
            <Link to="/" className="text-base font-semibold tracking-tight text-[#18181B]">
              ShopSphere
            </Link>
            <p className="mt-3 max-w-xs text-xs leading-5 text-[#71717A]">
              Considered objects, architectural homeware, and everyday essentials designed for lasting utility.
            </p>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#18181B]">
              Catalog
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-[#71717A]">
              <li><Link to="/products" className="hover:text-[#18181B]">All Products</Link></li>
              <li><Link to="/categories/home-objects" className="hover:text-[#18181B]">Home &amp; Objects</Link></li>
              <li><Link to="/categories/audio-desk" className="hover:text-[#18181B]">Audio &amp; Desk</Link></li>
              <li><Link to="/categories/apparel" className="hover:text-[#18181B]">Apparel</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#18181B]">
              Account
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-[#71717A]">
              <li><Link to="/login" className="hover:text-[#18181B]">Sign In</Link></li>
              <li><Link to="/register" className="hover:text-[#18181B]">Create Account</Link></li>
              <li><Link to="/account/orders" className="hover:text-[#18181B]">Order History</Link></li>
              <li><Link to="/account/addresses" className="hover:text-[#18181B]">Saved Addresses</Link></li>
            </ul>
          </div>

          <div>
            <h3 className="text-xs font-semibold uppercase tracking-wider text-[#18181B]">
              Platform
            </h3>
            <ul className="mt-3 space-y-2 text-xs text-[#71717A]">
              <li><Link to="/cart" className="hover:text-[#18181B]">Shopping Cart</Link></li>
              <li><Link to="/wishlist" className="hover:text-[#18181B]">Wishlist</Link></li>
              <li><Link to="/checkout" className="hover:text-[#18181B]">Checkout</Link></li>
              <li><Link to="/admin" className="hover:text-[#18181B]">Admin Console</Link></li>
            </ul>
          </div>
        </div>

        <div className="mt-12 flex flex-col items-start justify-between gap-4 border-t border-[#E4E4E7] pt-6 text-xs text-[#71717A] sm:flex-row sm:items-center">
          <p>&copy; {new Date().getFullYear()} ShopSphere. All rights reserved.</p>
          <p>Cash on Delivery &bull; Transparent Inventory &bull; Minimalist Commerce</p>
        </div>
      </div>
    </footer>
  );
}
