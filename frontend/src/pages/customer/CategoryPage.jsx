import { useMemo, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import { SAMPLE_CATEGORIES, SAMPLE_PRODUCTS } from '../../data/uiFoundationData';
import ProductGrid from '../../components/common/ProductGrid';
import Pagination from '../../components/ui/Pagination';
import { SelectInput } from '../../components/ui/FormInput';

export default function CategoryPage() {
  const { slug } = useParams();
  const [sortBy, setSortBy] = useState('featured');
  const [page, setPage] = useState(1);

  const activeCategory =
    SAMPLE_CATEGORIES.find((c) => c.slug === slug) || SAMPLE_CATEGORIES[0];

  const categoryProducts = useMemo(() => {
    const items = slug
      ? SAMPLE_PRODUCTS.filter((p) => p.categorySlug === activeCategory.slug)
      : SAMPLE_PRODUCTS;

    return [...items].sort((a, b) => {
      const pa = a.discountPrice ?? a.price;
      const pb = b.discountPrice ?? b.price;
      if (sortBy === 'price-asc') return pa - pb;
      if (sortBy === 'price-desc') return pb - pa;
      if (sortBy === 'rating') return b.rating - a.rating;
      return Number(b.featured) - Number(a.featured);
    });
  }, [slug, activeCategory.slug, sortBy]);

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="flex flex-wrap gap-2 border-b border-[#E4E4E7] pb-4">
        <Link
          to="/products"
          className="rounded-md border border-[#E4E4E7] bg-white px-3 py-1.5 text-xs font-medium text-[#52525B] hover:border-[#18181B] hover:text-[#18181B]"
        >
          All Categories
        </Link>
        {SAMPLE_CATEGORIES.map((cat) => (
          <Link
            key={cat.id}
            to={`/categories/${cat.slug}`}
            className={`rounded-md border px-3 py-1.5 text-xs font-medium transition-colors ${
              cat.slug === activeCategory.slug && slug
                ? 'border-[#18181B] bg-[#18181B] text-white'
                : 'border-[#E4E4E7] bg-white text-[#52525B] hover:border-[#18181B] hover:text-[#18181B]'
            }`}
          >
            {cat.name}
          </Link>
        ))}
      </div>

      <div className="mt-8 flex flex-wrap items-end justify-between gap-4">
        <div>
          <p className="text-xs font-medium uppercase tracking-widest text-[#0F766E]">Category</p>
          <h1 className="mt-1.5 text-2xl font-semibold tracking-tight text-[#18181B]">
            {slug ? activeCategory.name : 'All Categories'}
          </h1>
          <p className="mt-1.5 max-w-2xl text-sm text-[#71717A]">
            {slug ? activeCategory.description : 'Explore every category in the ShopSphere catalog.'}
          </p>
        </div>

        <div className="w-48">
          <SelectInput
            label="Sort"
            name="categorySort"
            value={sortBy}
            onChange={(e) => setSortBy(e.target.value)}
            options={[
              { value: 'featured', label: 'Featured' },
              { value: 'price-asc', label: 'Price: Low to high' },
              { value: 'price-desc', label: 'Price: High to low' },
              { value: 'rating', label: 'Highest rated' },
            ]}
          />
        </div>
      </div>

      <div className="mt-8 space-y-8">
        <ProductGrid products={categoryProducts} />
        <Pagination currentPage={page} totalPages={1} onPageChange={setPage} />
      </div>
    </div>
  );
}
