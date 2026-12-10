'use client';

import { Suspense, useCallback, useEffect, useState } from 'react';
import dynamic from 'next/dynamic';
import { usePathname, useRouter, useSearchParams } from 'next/navigation';
import {
  ChevronLeft,
  ChevronRight,
  LayoutGrid,
  Map as MapIcon,
  Search,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import toast from 'react-hot-toast';
import api, { getErrorMessage } from '@/lib/api';
import ListingCard from '@/components/listings/ListingCard';
import FilterSidebar from '@/components/listings/FilterSidebar';
import SkeletonCard from '@/components/common/SkeletonCard';
import EmptyState from '@/components/common/EmptyState';

const ListingMap = dynamic(() => import('@/components/listings/ListingMap'), {
  ssr: false,
  loading: () => (
    <div className="flex h-[520px] items-center justify-center rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-[#0D2029]">
      <span className="text-sm font-semibold text-slate-500">Loading Indore Map...</span>
    </div>
  ),
});

function ExploreContent() {
  const router = useRouter();
  const pathname = usePathname();
  const searchParams = useSearchParams();

  const [viewMode, setViewMode] = useState('grid');
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);
  const [listings, setListings] = useState([]);
  const [pagination, setPagination] = useState({ total: 0, page: 1, totalPages: 1 });
  const [loading, setLoading] = useState(true);

  const [filters, setFilters] = useState(() => ({
    search: searchParams.get('search') || '',
    area: searchParams.get('area') || '',
    propertyType: searchParams.get('propertyType') || '',
    bhk: searchParams.get('bhk') || '',
    furnishing: searchParams.get('furnishing') || '',
    genderAllowed: searchParams.get('genderAllowed') || '',
    maxRent: Number(searchParams.get('maxRent')) || 30000,
    verified: searchParams.get('verified') === 'true',
    amenities: searchParams.get('amenities')
      ? searchParams.get('amenities').split(',').filter(Boolean)
      : [],
    sort: searchParams.get('sort') || 'newest',
    page: Number(searchParams.get('page')) || 1,
  }));

  const syncUrlAndFetch = useCallback(
    async (activeFilters) => {
      setLoading(true);
      const params = new URLSearchParams();
      if (activeFilters.search) params.set('search', activeFilters.search);
      if (activeFilters.area) params.set('area', activeFilters.area);
      if (activeFilters.propertyType) params.set('propertyType', activeFilters.propertyType);
      if (activeFilters.bhk) params.set('bhk', activeFilters.bhk);
      if (activeFilters.furnishing) params.set('furnishing', activeFilters.furnishing);
      if (activeFilters.genderAllowed) params.set('genderAllowed', activeFilters.genderAllowed);
      if (activeFilters.maxRent && activeFilters.maxRent < 30000) {
        params.set('maxRent', String(activeFilters.maxRent));
      }
      if (activeFilters.verified) params.set('verified', 'true');
      if (activeFilters.amenities?.length) {
        params.set('amenities', activeFilters.amenities.join(','));
      }
      if (activeFilters.sort && activeFilters.sort !== 'newest') {
        params.set('sort', activeFilters.sort);
      }
      if (activeFilters.page > 1) params.set('page', String(activeFilters.page));

      const queryString = params.toString();
      router.replace(queryString ? `${pathname}?${queryString}` : pathname, { scroll: false });

      try {
        const limit = viewMode === 'map' ? 50 : 12;
        const apiParams = new URLSearchParams(params);
        apiParams.set('limit', String(limit));
        const { data } = await api.get(`/listings?${apiParams.toString()}`);
        setListings(data.listings || []);
        setPagination(data.pagination || { total: 0, page: 1, totalPages: 1 });
      } catch (err) {
        toast.error(getErrorMessage(err, 'Failed to load listings'));
      } finally {
        setLoading(false);
      }
    },
    [pathname, router, viewMode]
  );

  useEffect(() => {
    const timer = setTimeout(() => {
      syncUrlAndFetch(filters);
    }, 180);
    return () => clearTimeout(timer);
  }, [filters, syncUrlAndFetch]);

  const handleFilterChange = (key, value) => {
    setFilters((prev) => ({
      ...prev,
      [key]: value,
      page: key === 'page' ? value : 1,
    }));
  };

  const resetFilters = () => {
    setFilters({
      search: '',
      area: '',
      propertyType: '',
      bhk: '',
      furnishing: '',
      genderAllowed: '',
      maxRent: 30000,
      verified: false,
      amenities: [],
      sort: 'newest',
      page: 1,
    });
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Header & Top Toolbar */}
      <div className="flex flex-col gap-4 md:flex-row md:items-end md:justify-between">
        <div>
          <h1 className="text-2xl font-extrabold text-[#0B2545] dark:text-white sm:text-3xl">
            Explore Rentals in Indore
          </h1>
          <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
            {loading
              ? 'Searching properties...'
              : `${pagination.total} zero-brokerage properties matched`}
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          {/* Search input */}
          <div className="relative flex-1 sm:w-64 sm:flex-none">
            <Search className="pointer-events-none absolute left-3 top-2.5 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={filters.search}
              onChange={(e) => handleFilterChange('search', e.target.value)}
              placeholder="Search SGSITS, Vijay Nagar..."
              className="w-full rounded-xl border border-slate-200 bg-white py-2 pl-9 pr-3 text-sm text-[#0B2545] focus:border-[#14B8A6] focus:outline-none dark:border-slate-700 dark:bg-[#0D2029] dark:text-white"
            />
          </div>

          {/* Sort dropdown */}
          <select
            aria-label="Sort listings"
            value={filters.sort}
            onChange={(e) => handleFilterChange('sort', e.target.value)}
            className="rounded-xl border border-slate-200 bg-white px-3 py-2 text-sm font-semibold text-[#0B2545] focus:border-[#14B8A6] focus:outline-none dark:border-slate-700 dark:bg-[#0D2029] dark:text-white"
          >
            <option value="newest">Sort: Newest</option>
            <option value="match">Sort: Smart Match Score</option>
            <option value="price_asc">Rent: Low to High</option>
            <option value="price_desc">Rent: High to Low</option>
            <option value="rating">Highest Rated</option>
          </select>

          {/* Grid / Map toggle */}
          <div className="inline-flex rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-700 dark:bg-[#0D2029]">
            <button
              type="button"
              onClick={() => setViewMode('grid')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                viewMode === 'grid'
                  ? 'bg-[#0F5257] text-white dark:bg-[#14B8A6] dark:text-[#07141A]'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <LayoutGrid className="h-3.5 w-3.5" />
              Grid
            </button>
            <button
              type="button"
              onClick={() => setViewMode('map')}
              className={`inline-flex items-center gap-1.5 rounded-lg px-3 py-1.5 text-xs font-bold transition ${
                viewMode === 'map'
                  ? 'bg-[#0F5257] text-white dark:bg-[#14B8A6] dark:text-[#07141A]'
                  : 'text-slate-600 dark:text-slate-300'
              }`}
            >
              <MapIcon className="h-3.5 w-3.5" />
              Map
            </button>
          </div>

          {/* Mobile filters button */}
          <button
            type="button"
            onClick={() => setMobileFiltersOpen(true)}
            className="inline-flex items-center gap-1.5 rounded-xl border border-slate-200 bg-white px-3 py-2 text-xs font-bold text-[#0B2545] lg:hidden dark:border-slate-700 dark:bg-[#0D2029] dark:text-white"
          >
            <SlidersHorizontal className="h-3.5 w-3.5" />
            Filters
          </button>
        </div>
      </div>

      {/* Main Content Layout */}
      <div className="mt-7 grid grid-cols-1 gap-7 lg:grid-cols-12">
        {/* Desktop Sidebar */}
        <div className="hidden lg:col-span-3 lg:block">
          <div className="sticky top-24">
            <FilterSidebar
              filters={filters}
              onChange={handleFilterChange}
              onReset={resetFilters}
            />
          </div>
        </div>

        {/* Results Panel */}
        <div className="lg:col-span-9">
          {viewMode === 'map' ? (
            <div className="space-y-4">
              <ListingMap listings={listings} height="560px" />
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Showing {listings.length} markers on OpenStreetMap. Click any teal pin to preview
                rent and open details.
              </p>
            </div>
          ) : loading ? (
            <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
              {Array.from({ length: 6 }).map((_, i) => (
                <SkeletonCard key={i} />
              ))}
            </div>
          ) : listings.length === 0 ? (
            <EmptyState
              title="No matching properties in Indore"
              description="Try expanding your budget slider, clearing amenity filters, or searching another locality."
              actionLabel="Reset All Filters"
              onAction={resetFilters}
            />
          ) : (
            <>
              <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 xl:grid-cols-3">
                {listings.map((listing, idx) => (
                  <ListingCard
                    key={listing._id}
                    listing={listing}
                    index={idx}
                    showMatchScore={filters.sort === 'match'}
                  />
                ))}
              </div>

              {/* Pagination */}
              {pagination.totalPages > 1 && (
                <div className="mt-10 flex items-center justify-center gap-2">
                  <button
                    type="button"
                    disabled={pagination.page <= 1}
                    onClick={() => handleFilterChange('page', pagination.page - 1)}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-[#0B2545] disabled:opacity-40 dark:border-slate-700 dark:bg-[#0D2029] dark:text-white"
                  >
                    <ChevronLeft className="h-4 w-4" />
                    Prev
                  </button>
                  <span className="px-3 text-xs font-bold text-slate-600 dark:text-slate-300">
                    Page {pagination.page} of {pagination.totalPages}
                  </span>
                  <button
                    type="button"
                    disabled={pagination.page >= pagination.totalPages}
                    onClick={() => handleFilterChange('page', pagination.page + 1)}
                    className="inline-flex items-center gap-1 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-xs font-bold text-[#0B2545] disabled:opacity-40 dark:border-slate-700 dark:bg-[#0D2029] dark:text-white"
                  >
                    Next
                    <ChevronRight className="h-4 w-4" />
                  </button>
                </div>
              )}
            </>
          )}
        </div>
      </div>

      {/* Mobile Filters Modal */}
      {mobileFiltersOpen && (
        <div className="fixed inset-0 z-50 flex justify-end bg-black/50 backdrop-blur-sm lg:hidden">
          <div className="h-full w-80 max-w-full overflow-y-auto bg-[#F4F9F9] p-4 dark:bg-[#07141A]">
            <div className="mb-3 flex items-center justify-between">
              <span className="text-sm font-extrabold">Filter Properties</span>
              <button
                type="button"
                onClick={() => setMobileFiltersOpen(false)}
                className="rounded-lg p-1.5 hover:bg-slate-200 dark:hover:bg-slate-800"
              >
                <X className="h-5 w-5" />
              </button>
            </div>
            <FilterSidebar
              filters={filters}
              onChange={handleFilterChange}
              onReset={resetFilters}
            />
          </div>
        </div>
      )}
    </div>
  );
}

export default function ListingsPage() {
  return (
    <Suspense
      fallback={
        <div className="mx-auto max-w-7xl px-4 py-10">
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {Array.from({ length: 6 }).map((_, i) => (
              <SkeletonCard key={i} />
            ))}
          </div>
        </div>
      }
    >
      <ExploreContent />
    </Suspense>
  );
}
