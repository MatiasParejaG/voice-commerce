import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, ShoppingBag } from 'lucide-react';
import { useCart } from '../context/CartContext';
import { ordersApi } from '../api/orders';

export default function Checkout() {
  const { cart, fetchCart } = useCart();
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [order, setOrder] = useState(null);

  const handleCheckout = async () => {
    setLoading(true);
    try {
      const res = await ordersApi.checkout({ paymentMethod: 'simulated' });
      setOrder(res.data.data);
      setSuccess(true);
      fetchCart();
    } catch (err) {
      alert(err.response?.data?.message || 'Error al procesar el pedido');
    } finally {
      setLoading(false);
    }
  };

  if (success && order) {
    return (
      <div className="max-w-2xl mx-auto px-4 py-24 text-center">
        <div className="w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <Check className="w-8 h-8 text-green-600" />
        </div>
        <h1 className="text-2xl font-bold text-gray-900 mb-2">¡Pedido confirmado!</h1>
        <p className="text-gray-500 mb-2">
          Número: <span className="font-semibold text-gray-900">{order.orderNumber}</span>
        </p>
        <p className="text-gray-500 mb-6">
          Total: <span className="font-semibold text-gray-900">{order.totalAmount.toFixed(2)} €</span>
        </p>
        <div className="flex gap-3 justify-center">
          <button
            onClick={() => navigate('/profile')}
            className="px-6 py-3 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 transition-colors"
          >
            Ver mis pedidos
          </button>
          <button
            onClick={() => navigate('/')}
            className="px-6 py-3 border border-gray-300 text-gray-700 font-medium rounded-lg hover:bg-gray-50 transition-colors"
          >
            Seguir comprando
          </button>
        </div>
      </div>
    );
  }

  if (!cart || cart.items.length === 0) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center">
        <ShoppingBag className="w-16 h-16 text-gray-300 mx-auto mb-4" />
        <h2 className="text-xl font-semibold text-gray-900 mb-2">Tu carrito está vacío</h2>
        <p className="text-gray-500 mb-6">Añade productos para poder confirmar tu compra</p>
        <button
          onClick={() => navigate('/products')}
          className="px-6 py-3 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 transition-colors"
        >
          Ver productos
        </button>
      </div>
    );
  }

  return (
    <div className="max-w-2xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-6">Confirmar compra</h1>

      {/* Items */}
      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <h2 className="text-sm font-medium text-gray-500 uppercase tracking-wider mb-4">Resumen</h2>
        <div className="space-y-3">
          {cart.items.map((item) => (
            <div key={item._id} className="flex justify-between items-center">
              <div className="flex items-center gap-3">
                <div className="w-12 h-12 bg-gray-100 rounded-lg overflow-hidden flex items-center justify-center">
                  {item.product?.images?.[0] ? (
                    <img src={item.product.images[0]} alt={item.product.name} className="w-full h-full object-cover" />
                  ) : (
                    <span className="text-lg">📦</span>
                  )}
                </div>
                <div>
                  <p className="font-medium text-gray-900">{item.product?.name}</p>
                  <p className="text-sm text-gray-500">x {item.quantity}</p>
                </div>
              </div>
              <span className="font-medium text-gray-900">
                {(item.unitPrice * item.quantity).toFixed(2)} €
              </span>
            </div>
          ))}
        </div>
        <div className="border-t border-gray-200 mt-4 pt-4">
          <div className="flex justify-between text-lg font-bold text-gray-900">
            <span>Total</span>
            <span>{cart.totalAmount?.toFixed(2)} €</span>
          </div>
        </div>
      </div>

      {/* Nota prototipo */}
      <div className="bg-amber-50 border border-amber-200 rounded-xl p-4 mb-6">
        <p className="text-sm text-amber-800">
          <strong>Modo prototipo:</strong> No se requiere dirección de envío ni pago real. 
          El pedido se creará como simulado para demostración.
        </p>
      </div>

      <button
        onClick={handleCheckout}
        disabled={loading}
        className="w-full py-3 bg-primary-600 text-white font-medium rounded-lg hover:bg-primary-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors flex items-center justify-center gap-2"
      >
        {loading ? (
          <>
            <div className="w-5 h-5 border-2 border-white/30 border-t-white rounded-full animate-spin" />
            Procesando...
          </>
        ) : (
          <>
            <Check className="w-5 h-5" />
            Confirmar compra
          </>
        )}
      </button>
    </div>
  );
}
