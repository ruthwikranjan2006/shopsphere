import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search } from 'lucide-react';

export default function SearchBar({ initialQuery = '', placeholder = 'Search products, SKUs, categories...', onSearch, className = '' }) {
  const [query, setQuery] = useState(initialQuery);
  const navigate = useNavigate();

  const handleSubmit = (e) => {
    e.preventDefault();
    const trimmed = query.trim();
    if (onSearch) {
      onSearch(trimmed);
      return;
    }
    navigate(trimmed ? `/search?q=${encodeURIComponent(trimmed)}` : '/products');
  };

  return (
    <form onSubmit={handleSubmit} role="search" className={`relative ${className}`}>
      <Search
        className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[#71717A]"
        aria-hidden="true"
      />
      <input
        type="search"
        value={query}
        onChange={(e) => setQuery(e.target.value)}
        placeholder={placeholder}
        aria-label="Search products"
        className="h-10 w-full rounded-md border border-[#E4E4E7] bg-white pl-9 pr-3 text-sm text-[#18181B] placeholder:text-[#A1A1AA] transition-colors focus:border-[#18181B] focus:outline-none focus:ring-2 focus:ring-[#18181B]/10"
      />
    </form>
  );
}
