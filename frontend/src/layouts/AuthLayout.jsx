import { Link, Outlet } from 'react-router-dom';
import { ArrowLeft } from 'lucide-react';

export default function AuthLayout() {
  return (
    <div className="flex min-h-screen flex-col justify-between bg-[#FAFAF9] px-4 py-8 sm:px-6">
      <div className="mx-auto flex w-full max-w-md items-center justify-between">
        <Link to="/" className="text-lg font-semibold tracking-tight text-[#18181B]">
          ShopSphere
        </Link>
        <Link
          to="/products"
          className="inline-flex items-center gap-1.5 text-xs font-medium text-[#71717A] hover:text-[#18181B]"
        >
          <ArrowLeft className="h-3.5 w-3.5" />
          Storefront
        </Link>
      </div>

      <main className="mx-auto my-10 w-full max-w-md rounded-lg border border-[#E4E4E7] bg-white p-6 sm:p-8">
        <Outlet />
      </main>

      <p className="text-center text-xs text-[#71717A]">
        &copy; {new Date().getFullYear()} ShopSphere
      </p>
    </div>
  );
}
