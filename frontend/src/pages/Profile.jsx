import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { Package, User, Mail, Calendar } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { ordersApi } from '../api/orders';

export default function Profile() {
  const { user } = useAuth();
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchOrders = async () => {
      try {
        const res = await ordersApi.getOrders();
        setOrders(res.data.data);
      } catch (err) {
        console.error('Error fetching orders:', err);
      } finally {
        setLoading(false);
      }
    };
    fetchOrders();
  }, []);

  const statusLabels = {
    pending: { text: 'Pendiente', color: 'bg-yellow-100 text-yellow-700' },
    paid: { text: 'Pagado', color: 'bg-blue-100 text-blue-700' },
    shipped: { text: 'Enviado', color: 'bg-purple-100 text-purple-700' },
    delivered: { text: 'Entregado', color: 'bg-green-100 text-green-700' },
    cancelled: { text: 'Cancelado', color: 'bg-red-100 text-red-700' },
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
      <h1 className="text-2xl font-bold text-gray-900 mb-8">Mi Perfil</h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* User Info */}
        <div className="md:col-span-1">
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-12 h-12 bg-primary-100 rounded-full flex items-center justify-center">
                <User className="w-6 h-6 text-primary-600" />
              </div>
              <div>
                <p className="font-semibold text-gray-900">{user?.firstName} {user?.lastName}</p>
                <p className="text-sm text-gray-500">Cliente</p>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center gap-3 text-sm text-gray-600">
                <Mail className="w-4 h-4" />
                {user?.email}
              </div>
              <div className="flex items-center gap-3 text-sm text-gray-600">
                <Calendar className="w-4 h-4" />
                Miembro desde {new Date(user?.createdAt).toLocaleDateString('es-ES')}
              </div>
            </div>
          </div>
        </div>

        {/* Orders */}
        <div className="md:col-span-2">
          <div className="bg-white rounded-xl border border-gray-200 p-6">
            <h2 className="text-lg font-semibold text-gray-900 mb-4 flex items-center gap-2">
              <Package className="w-5 h-5" />
              Mis pedidos
            </h2>

            {loading ? (
              <div className="flex justify-center py-8">
                <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-primary-600"></div>
              </div>
            ) : orders.length === 0 ? (
              <p className="text-gray-500 text-center py-8">No tienes pedidos aún</p>
            ) : (
              <div className="space-y-4">
                {orders.map((order) => {
                  const status = statusLabels[order.status] || statusLabels.pending;
                  return (
                    <Link
                      key={order._id}
                      to={`/orders/${order._id}`}
                      className="block p-4 border border-gray-200 rounded-lg hover:border-primary-300 hover:shadow-sm transition-all"
                    >
                      <div className="flex items-center justify-between mb-2">
                        <span className="font-semibold text-gray-900">{order.orderNumber}</span>
                        <span className={`text-xs font-medium px-2 py-1 rounded-full ${status.color}`}>
                          {status.text}
                        </span>
                      </div>
                      <div className="flex items-center justify-between text-sm text-gray-500">
                        <span>{order.items.length} artículos</span>
                        <span className="font-medium text-gray-900">{order.totalAmount.toFixed(2)} €</span>
                      </div>
                      <p className="text-xs text-gray-400 mt-1">
                        {new Date(order.createdAt).toLocaleDateString('es-ES')}
                      </p>
                    </Link>
                  );
                })}
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
