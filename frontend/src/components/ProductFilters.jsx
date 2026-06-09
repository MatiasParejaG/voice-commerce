import { useState, useEffect } from 'react';
import { ChevronDown, ChevronUp } from 'lucide-react';
import { productsApi } from '../api/products';

export default function ProductFilters({ filters, onChange }) {
  const [brands, setBrands] = useState([]);
  const [categories, setCategories] = useState([]);
  const [expanded, setExpanded] = useState({ brand: true, price: true, category: true });

  useEffect(() => {
    const fetchFilters = async () => {
      try {
        const [productsRes, catsRes] = await Promise.all([
          productsApi.getAll({ limit: 1000 }),
          productsApi.getCategories(),
        ]);
        const allProducts = productsRes.data.data;
        const uniqueBrands = [...new Set(allProducts.map((p) => p.brand))].sort();
        setBrands(uniqueBrands);
        setCategories(catsRes.data.data);
      } catch (err) {
        console.error('Error fetching filters:', err);
      }
    };
    fetchFilters();
  }, []);

  const toggleSection = (section) => {
    setExpanded((prev) => ({ ...prev, [section]: !prev[section] }));
  };

  return (
    <div className="bg-white rounded-xl border border-gray-200 p-4 space-y-4">
      <h3 className="font-semibold text-gray-900">Filtros</h3>

      {/* Category */}
      <div>
        <button
          onClick={() => toggleSection('category')}
          className="flex items-center justify-between w-full text-sm font-medium text-gray-700 mb-2"
        >
          Categoría
          {expanded.category ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {expanded.category && (
          <div className="space-y-2">
            <label className="flex items-center gap-2 text-sm">
              <input
                type="radio"
                name="category"
                checked={!filters.category}
                onChange={() => onChange({ category: '' })}
                className="text-primary-600 focus:ring-primary-500"
              />
              Todas
            </label>
            {categories.map((cat) => (
              <label key={cat._id} className="flex items-center gap-2 text-sm">
                <input
                  type="radio"
                  name="category"
                  checked={filters.category === cat._id}
                  onChange={() => onChange({ category: cat._id })}
                  className="text-primary-600 focus:ring-primary-500"
                />
                {cat.name}
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Brand */}
      <div>
        <button
          onClick={() => toggleSection('brand')}
          className="flex items-center justify-between w-full text-sm font-medium text-gray-700 mb-2"
        >
          Marca
          {expanded.brand ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {expanded.brand && (
          <div className="space-y-2 max-h-48 overflow-y-auto">
            {brands.map((brand) => (
              <label key={brand} className="flex items-center gap-2 text-sm">
                <input
                  type="checkbox"
                  checked={filters.brand === brand}
                  onChange={(e) => onChange({ brand: e.target.checked ? brand : '' })}
                  className="rounded text-primary-600 focus:ring-primary-500"
                />
                {brand}
              </label>
            ))}
          </div>
        )}
      </div>

      {/* Price */}
      <div>
        <button
          onClick={() => toggleSection('price')}
          className="flex items-center justify-between w-full text-sm font-medium text-gray-700 mb-2"
        >
          Precio
          {expanded.price ? <ChevronUp className="w-4 h-4" /> : <ChevronDown className="w-4 h-4" />}
        </button>
        {expanded.price && (
          <div className="space-y-3">
            <div className="flex gap-2">
              <input
                type="number"
                placeholder="Min"
                value={filters.minPrice}
                onChange={(e) => onChange({ minPrice: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
              <input
                type="number"
                placeholder="Max"
                value={filters.maxPrice}
                onChange={(e) => onChange({ maxPrice: e.target.value })}
                className="w-full px-3 py-2 border border-gray-300 rounded-lg text-sm focus:outline-none focus:ring-2 focus:ring-primary-500"
              />
            </div>
          </div>
        )}
      </div>

      <button
        onClick={() => onChange({ brand: '', category: '', minPrice: '', maxPrice: '' })}
        className="w-full py-2 text-sm text-primary-600 hover:bg-primary-50 rounded-lg transition-colors"
      >
        Limpiar filtros
      </button>
    </div>
  );
}
