import { Link } from 'react-router-dom';
import { ArrowRight } from 'lucide-react';
import { SAMPLE_CATEGORIES, SAMPLE_PRODUCTS } from '../../data/uiFoundationData';
import ProductGrid from '../../components/common/ProductGrid';
import Button from '../../components/ui/Button';
import { useToast } from '../../context/ToastContext';

export default function HomePage() {
  const { showToast } = useToast();

  const featuredProducts = SAMPLE_PRODUCTS.filter((p) => p.featured).slice(0, 4);
  const newArrivals = SAMPLE_PRODUCTS.filter((p) => p.isNew).slice(0, 4);
  const bestSellers = SAMPLE_PRODUCTS.filter((p) => p.isBestSeller).slice(0, 4);

  const handleWishlistPreview = (product) => {
    showToast({
      title: `${product.name}`,
      description: 'Wishlist persistence will connect to the API in Phase 5.',
      variant: 'info',
    });
  };

  return (
    <div>
      {/* Editorial Hero */}
      <section className="border-b border-[#E4E4E7] bg-white">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 lg:grid-cols-12 lg:px-8 lg:py-20">
          <div className="lg:col-span-6">
            <p className="text-xs font-medium uppercase tracking-widest text-[#0F766E]">
              Winter Collection 2026
            </p>
            <h1 className="mt-4 text-3xl font-semibold tracking-tight text-[#18181B] sm:text-4xl lg:text-[42px] lg:leading-[1.15]">
              Quiet essentials for home, desk, and daily carry.
            </h1>
            <p className="mt-4 max-w-lg text-sm leading-6 text-[#52525B] sm:text-base">
              Thoughtfully proportioned objects crafted from stoneware, anodized aluminum, and natural textiles—built to age cleanly with everyday use.
            </p>
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <Link to="/products">
                <Button size="lg">
                  Explore Catalog
                  <ArrowRight className="h-4 w-4" />
                </Button>
              </Link>
              <Link to="/categories/home-objects">
                <Button variant="secondary" size="lg">
                  Home &amp; Objects
                </Button>
              </Link>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="grid grid-cols-2 gap-4">
              <Link
                to="/products/prod-1"
                className="aspect-[4/5] overflow-hidden rounded-md border border-[#E4E4E7] bg-[#F4F4F5]"
              >
                <img
                  src="/images/products/ceramic-vessel.svg"
                  alt="Stoneware Architectural Vessel"
                  className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                />
              </Link>
              <Link
                to="/products/prod-2"
                className="aspect-[4/5] overflow-hidden rounded-md border border-[#E4E4E7] bg-[#F4F4F5]"
              >
                <img
                  src="/images/products/studio-headphones.svg"
                  alt="Reference Studio Headphones"
                  className="h-full w-full object-cover transition-transform duration-300 hover:scale-[1.02]"
                />
              </Link>
            </div>
          </div>
        </div>
      </section>

      {/* Featured Categories */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between border-b border-[#E4E4E7] pb-4">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-[#18181B]">
              Browse by Category
            </h2>
            <p className="mt-1 text-xs text-[#71717A]">
              Four focused collections across living, workspace, and wardrobe.
            </p>
          </div>
          <Link
            to="/products"
            className="text-xs font-medium text-[#18181B] hover:underline underline-offset-4"
          >
            View all products
          </Link>
        </div>

        <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {SAMPLE_CATEGORIES.map((category) => (
            <Link
              key={category.id}
              to={`/categories/${category.slug}`}
              className="group rounded-md border border-[#E4E4E7] bg-white p-5 transition-colors hover:border-[#18181B]"
            >
              <div className="flex items-center justify-between">
                <h3 className="text-sm font-semibold text-[#18181B]">{category.name}</h3>
                <ArrowRight className="h-4 w-4 text-[#71717A] transition-transform group-hover:translate-x-0.5 group-hover:text-[#18181B]" />
              </div>
              <p className="mt-2 text-xs leading-5 text-[#71717A]">{category.description}</p>
              <p className="mt-4 text-[11px] font-medium uppercase tracking-wider text-[#0F766E] tabular-nums">
                {category.productCount} products
              </p>
            </Link>
          ))}
        </div>
      </section>

      {/* Curated Collection */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between border-b border-[#E4E4E7] pb-4">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-[#18181B]">
              Curated Collection
            </h2>
            <p className="mt-1 text-xs text-[#71717A]">
              Signature pieces selected for balance of material and form.
            </p>
          </div>
          <Link
            to="/products"
            className="text-xs font-medium text-[#18181B] hover:underline underline-offset-4"
          >
            Shop all
          </Link>
        </div>
        <div className="mt-6">
          <ProductGrid products={featuredProducts} onWishlistToggle={handleWishlistPreview} />
        </div>
      </section>

      {/* New Arrivals */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between border-b border-[#E4E4E7] pb-4">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-[#18181B]">New Arrivals</h2>
            <p className="mt-1 text-xs text-[#71717A]">Latest releases across our seasonal edit.</p>
          </div>
          <Link
            to="/products?sort=newest"
            className="text-xs font-medium text-[#18181B] hover:underline underline-offset-4"
          >
            View newest
          </Link>
        </div>
        <div className="mt-6">
          <ProductGrid products={newArrivals} onWishlistToggle={handleWishlistPreview} />
        </div>
      </section>

      {/* Editorial Promo Band */}
      <section className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-6 rounded-lg border border-[#E4E4E7] bg-white p-8 sm:flex-row sm:items-center">
          <div className="max-w-xl">
            <p className="text-xs font-medium uppercase tracking-widest text-[#0F766E]">
              Seasonal Offer
            </p>
            <h2 className="mt-2 text-xl font-semibold tracking-tight text-[#18181B]">
              Save 15% on orders above $150 with code WINTER15
            </h2>
            <p className="mt-1.5 text-sm text-[#52525B]">
              Complimentary shipping on qualifying orders with reliable Cash on Delivery checkout.
            </p>
          </div>
          <Link to="/products" className="shrink-0">
            <Button variant="primary">Browse Eligible Items</Button>
          </Link>
        </div>
      </section>

      {/* Best Sellers */}
      <section className="mx-auto max-w-7xl px-4 py-10 pb-16 sm:px-6 lg:px-8">
        <div className="flex items-end justify-between border-b border-[#E4E4E7] pb-4">
          <div>
            <h2 className="text-lg font-semibold tracking-tight text-[#18181B]">Best Sellers</h2>
            <p className="mt-1 text-xs text-[#71717A]">Most requested designs from our catalog.</p>
          </div>
          <Link
            to="/products?sort=rating"
            className="text-xs font-medium text-[#18181B] hover:underline underline-offset-4"
          >
            Top rated
          </Link>
        </div>
        <div className="mt-6">
          <ProductGrid products={bestSellers} onWishlistToggle={handleWishlistPreview} />
        </div>
      </section>
    </div>
  );
}
