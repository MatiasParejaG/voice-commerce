import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { ArrowRight, Mic, Headphones, Laptop, Smartphone, Camera, Tablet, Monitor, Keyboard, Tv } from 'lucide-react';
import { productsApi } from '../api/products';
import ProductCard from '../components/ProductCard';
import { useVoice } from '../context/VoiceContext';

const categoryIcons = {
  Smartphones: Smartphone,
  Portátiles: Laptop,
  Auriculares: Headphones,
  Tablets: Tablet,
  Monitores: Monitor,
  Periféricos: Keyboard,
  Televisores: Tv,
  Cámaras: Camera,
};

export default function Home() {
  const [featuredProducts, setFeaturedProducts] = useState([]);
  const [categories, setCategories] = useState([]);
  const [loading, setLoading] = useState(true);
  const { startListening } = useVoice();

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [productsRes, categoriesRes] = await Promise.all([
          productsApi.getAll({ limit: 6 }),
          productsApi.getCategories(),
        ]);
        setFeaturedProducts(productsRes.data.data);
        setCategories(categoriesRes.data.data);
      } catch (err) {
        console.error('Error fetching home data:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchData();
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section
        className="relative text-white bg-cover bg-center"
        style={{
          backgroundImage:
            'url(https://images.unsplash.com/photo-1518770660439-4636190af475?w=1600&h=900&fit=crop&q=80)',
        }}
      >
        <div className="absolute inset-0 bg-slate-900/70" />
        <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 md:py-24">
          <div className="max-w-2xl">
            <h1 className="text-4xl md:text-5xl font-bold mb-4">
              Tecnología que habla contigo
            </h1>
            <p className="text-lg text-slate-200 mb-8">
              Descubre nuestro catálogo de productos electrónicos y experimenta el futuro de las compras con voz.
            </p>
            <div className="flex flex-wrap gap-4">
              <Link
                to="/products"
                className="inline-flex items-center gap-2 px-6 py-3 bg-primary-500 hover:bg-primary-600 text-white font-medium rounded-lg transition-colors"
              >
                Ver productos
                <ArrowRight className="w-4 h-4" />
              </Link>
              <button
                onClick={startListening}
                className="inline-flex items-center gap-2 px-6 py-3 bg-white/10 hover:bg-white/20 text-white font-medium rounded-lg transition-colors backdrop-blur"
              >
                <Mic className="w-4 h-4" />
                Buscar por voz
              </button>
            </div>
          </div>
        </div>
      </section>

      {/* Categories */}
      <section className="py-12 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-bold text-gray-900 mb-6">Categorías</h2>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {categories.map((cat) => {
              const Icon = categoryIcons[cat.name] || Smartphone;
              return (
                <Link
                  key={cat._id}
                  to={`/products?category=${cat._id}`}
                  className="flex flex-col items-center gap-3 p-6 rounded-xl border border-gray-200 hover:border-primary-300 hover:shadow-md transition-all bg-gray-50"
                >
                  <Icon className="w-8 h-8 text-primary-600" />
                  <span className="font-medium text-gray-700">{cat.name}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </section>

      {/* Featured Products */}
      <section className="py-12">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold text-gray-900">Productos destacados</h2>
            <Link
              to="/products"
              className="text-primary-600 hover:text-primary-700 font-medium flex items-center gap-1"
            >
              Ver todos <ArrowRight className="w-4 h-4" />
            </Link>
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
              {featuredProducts.map((product) => (
                <ProductCard key={product._id} product={product} />
              ))}
            </div>
          )}
        </div>
      </section>
    </div>
  );
}
