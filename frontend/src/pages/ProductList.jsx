import { useEffect, useState, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import { productsApi } from '../api/products';
import ProductCard from '../components/ProductCard';
import ProductFilters from '../components/ProductFilters';
import { SlidersHorizontal } from 'lucide-react';

export default function ProductList() {
  const [searchParams, setSearchParams] = useSearchParams();
  const [products, setProducts] = useState([]);
  const [meta, setMeta] = useState(null);
  const [loading, setLoading] = useState(true);
  const [mobileFiltersOpen, setMobileFiltersOpen] = useState(false);

  const [filters, setFilters] = useState({
    brand: searchParams.get('brand') || '',
    category: searchParams.get('category') || '',
    minPrice: searchParams.get('minPrice') || '',
    maxPrice: searchParams.get('maxPrice') || '',
    q: searchParams.get('q') || '',
  });

  const fetchProducts = useCallback(async () => {
    setLoading(true);
    try {
      const params = {};
      if (filters.q) params.q = filters.q;
      if (filters.brand) params.brand = filters.brand;
      if (filters.category) params.category = filters.category;
      if (filters.minPrice) params.minPrice = filters.minPrice;
      if (filters.maxPrice) params.maxPrice = filters.maxPrice;

      let res;
      if (filters.q) {
        res = await productsApi.search(filters.q);
      } else {
        res = await productsApi.getAll(params);
      }
      setProducts(res.data.data);
      setMeta(res.data.meta);
    } catch (err) {
      console.error('Error fetching products:', err);
    } finally {
      setLoading(false);
    }
  }, [filters]);

  useEffect(() => {
    fetchProducts();
  }, [fetchProducts]);

  const handleFilterChange = (newFilters) => {
    const updated = { ...filters, ...newFilters };
    setFilters(updated);

    const params = new URLSearchParams();
    if (updated.q) params.set('q', updated.q);
    if (updated.brand) params.set('brand', updated.brand);
    if (updated.category) params.set('category', updated.category);
    if (updated.minPrice) params.set('minPrice', updated.minPrice);
    if (updated.maxPrice) params.set('maxPrice', updated.maxPrice);
    setSearchParams(params);
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      {/* Breadcrumb & Results count */}
      <div className="mb-6">
        <p className="text-sm text-gray-500 mb-1">
          Home / Productos
        </p>
        <h1 className="text-2xl font-bold text-gray-900">
          {filters.q ? `Resultados para "${filters.q}"` : 'Todos los productos'}
          {meta && (
            <span className="text-base font-normal text-gray-500 ml-2">
              ({meta.total} resultados)
            </span>
          )}
        </h1>
      </div>

      <div className="flex gap-8">
        {/* Desktop Filters */}
        <aside className="hidden lg:block w-64 shrink-0">
          <ProductFilters filters={filters} onChange={handleFilterChange} />
        </aside>

        {/* Mobile Filters Toggle */}
        <div className="lg:hidden mb-4">
          <button
            onClick={() => setMobileFiltersOpen(!mobileFiltersOpen)}
            className="flex items-center gap-2 px-4 py-2 border border-gray-300 rounded-lg text-sm font-medium"
          >
            <SlidersHorizontal className="w-4 h-4" />
            Filtros
          </button>
          {mobileFiltersOpen && (
            <div className="mt-4">
              <ProductFilters filters={filters} onChange={handleFilterChange} />
            </div>
          )}
        </div>

        {/* Product Grid */}
        <div className="flex-1">
          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
          ) : products.length === 0 ? (
            <div className="text-center py-12">
              <p className="text-gray-500 text-lg">No se encontraron productos</p>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-6">
              {products.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
