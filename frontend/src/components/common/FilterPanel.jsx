import { FormInput, CheckboxInput, SelectInput } from '../ui/FormInput';
import Button from '../ui/Button';

export default function FilterPanel({
  categories = [],
  filters,
  onChange,
  onReset,
}) {
  return (
    <aside aria-label="Product filters" className="space-y-6">
      <div className="flex items-center justify-between border-b border-[#E4E4E7] pb-3">
        <h2 className="text-xs font-semibold uppercase tracking-wider text-[#18181B]">
          Filters
        </h2>
        <button
          type="button"
          onClick={onReset}
          className="text-xs font-medium text-[#71717A] hover:text-[#18181B]"
        >
          Reset
        </button>
      </div>

      <div className="space-y-2.5">
        <p className="text-xs font-medium text-[#18181B]">Category</p>
        <div className="space-y-1.5">
          <button
            type="button"
            onClick={() => onChange({ ...filters, category: 'all' })}
            className={`block w-full rounded px-2.5 py-1.5 text-left text-sm transition-colors ${
              filters.category === 'all'
                ? 'bg-[#18181B] font-medium text-white'
                : 'text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#18181B]'
            }`}
          >
            All Categories
          </button>
          {categories.map((cat) => (
            <button
              key={cat.id}
              type="button"
              onClick={() => onChange({ ...filters, category: cat.slug })}
              className={`flex w-full items-center justify-between rounded px-2.5 py-1.5 text-left text-sm transition-colors ${
                filters.category === cat.slug
                  ? 'bg-[#18181B] font-medium text-white'
                  : 'text-[#52525B] hover:bg-[#F4F4F5] hover:text-[#18181B]'
              }`}
            >
              <span>{cat.name}</span>
              <span className="text-xs opacity-70 tabular-nums">{cat.productCount}</span>
            </button>
          ))}
        </div>
      </div>

      <div className="space-y-3 border-t border-[#E4E4E7] pt-5">
        <p className="text-xs font-medium text-[#18181B]">Price Range</p>
        <div className="grid grid-cols-2 gap-2.5">
          <FormInput
            label="Min ($)"
            name="minPrice"
            type="number"
            min="0"
            placeholder="0"
            value={filters.minPrice}
            onChange={(e) => onChange({ ...filters, minPrice: e.target.value })}
          />
          <FormInput
            label="Max ($)"
            name="maxPrice"
            type="number"
            min="0"
            placeholder="500"
            value={filters.maxPrice}
            onChange={(e) => onChange({ ...filters, maxPrice: e.target.value })}
          />
        </div>
      </div>

      <div className="space-y-3 border-t border-[#E4E4E7] pt-5">
        <p className="text-xs font-medium text-[#18181B]">Availability</p>
        <CheckboxInput
          id="in-stock-only"
          label="In stock only"
          checked={filters.inStockOnly}
          onChange={(e) => onChange({ ...filters, inStockOnly: e.target.checked })}
        />
      </div>

      <div className="border-t border-[#E4E4E7] pt-5">
        <SelectInput
          label="Sort By"
          name="sortBy"
          value={filters.sortBy}
          onChange={(e) => onChange({ ...filters, sortBy: e.target.value })}
          options={[
            { value: 'featured', label: 'Featured' },
            { value: 'newest', label: 'Newest arrivals' },
            { value: 'price-asc', label: 'Price: Low to high' },
            { value: 'price-desc', label: 'Price: High to low' },
            { value: 'rating', label: 'Highest rated' },
          ]}
        />
      </div>

      <Button variant="secondary" fullWidth size="sm" onClick={onReset}>
        Clear All Filters
      </Button>
    </aside>
  );
}
