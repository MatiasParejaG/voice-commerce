import { useEffect, useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Package } from 'lucide-react';
import { ordersApi } from '../api/orders';

export default function OrderDetail() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const res = await ordersApi.getOrderById(id);
        setOrder(res.data.data);
      } catch (err) {
        console.error('Error fetching order:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrder();
  }, [id]);

  const statusLabels = {
    pending: { text: 'Pendiente', color: 'bg-yellow-100 text-yellow-700' },
    paid: { text: 'Pagado', color: 'bg-blue-100 text-blue-700' },
    shipped: { text: 'Enviado', color: 'bg-purple-100 text-purple-700' },
    delivered: { text: 'Entregado', color: 'bg-green-100 text-green-700' },
    cancelled: { text: 'Cancelado', color: 'bg-red-100 text-red-700' },
  };

  if (loading) {
    return (
      <div className="flex justify-center py-24">
        <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary-600"></div>
      </div>
    );
  }

  if (!order) {
    return (
      <div className="max-w-7xl mx-auto px-4 py-24 text-center">
        <p className="text-gray-500 text-lg">Pedido no encontrado</p>
      </div>
    );
  }

  const status = statusLabels[order.status] || statusLabels.pending;

  return (
    <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <Link to="/profile" className="flex items-center gap-2 text-gray-500 hover:text-gray-700 mb-6">
        <ArrowLeft className="w-4 h-4" />
        Volver a pedidos
      </Link>

      <div className="bg-white rounded-xl border border-gray-200 p-6 mb-6">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-3">
            <Package className="w-6 h-6 text-primary-600" />
            <h1 className="text-xl font-bold text-gray-900">{order.orderNumber}</h1>
          </div>
          <span className={`text-sm font-medium px-3 py-1 rounded-full ${status.color}`}>
            {status.text}
          </span>
        </div>

        <p className="text-sm text-gray-500 mb-6">
          Realizado el {new Date(order.createdAt).toLocaleDateString('es-ES', {
            year: 'numeric',
            month: 'long',
            day: 'numeric',
          })}
        </p>

        {/* Items */}
        <div className="space-y-4 mb-6">
          {order.items.map((item, idx) => (
            <div key={idx} className="flex justify-between items-center py-3 border-b border-gray-100 last:border-0">
              <div>
                <p className="font-medium text-gray-900">{item.productSnapshot.name}</p>
                <p className="text-sm text-gray-500">{item.productSnapshot.brand}</p>
              </div>
              <div className="text-right">
                <p className="font-medium text-gray-900">
                  {(item.productSnapshot.price * item.quantity).toFixed(2)} €
                </p>
                <p className="text-sm text-gray-500">{item.quantity} x {item.productSnapshot.price.toFixed(2)} €</p>
              </div>
            </div>
          ))}
        </div>

        {/* Totals */}
        <div className="border-t border-gray-200 pt-4">
          <div className="flex justify-between text-lg font-bold text-gray-900">
            <span>Total</span>
            <span>{order.totalAmount.toFixed(2)} €</span>
          </div>
        </div>
      </div>

      {/* Shipping Address */}
      <div className="bg-white rounded-xl border border-gray-200 p-6">
        <h2 className="text-lg font-semibold text-gray-900 mb-4">Dirección de envío</h2>
        <div className="text-sm text-gray-600 space-y-1">
          <p>{order.shippingAddress.street}</p>
          <p>{order.shippingAddress.zip} {order.shippingAddress.city}</p>
          <p>{order.shippingAddress.country}</p>
        </div>
      </div>
    </div>
  );
}
