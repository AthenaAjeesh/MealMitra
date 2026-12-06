
import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';
import api from '../services/api';

const orderSteps = [
  { status: 'pending', label: 'Order Placed', emoji: '📝', description: 'Your order has been received!' },
  { status: 'confirmed', label: 'Confirmed', emoji: '✅', description: 'Your chef has accepted the order.' },
  { status: 'preparing', label: 'Preparing', emoji: '👨‍🍳', description: 'Fresh home-style food is being prepared.' },
  { status: 'out_for_delivery', label: 'Out for Delivery', emoji: '🛵', description: 'Your delicious meal is on its way!' },
  { status: 'delivered', label: 'Delivered', emoji: '🎉', description: 'Enjoy your homemade meal!' },
];

const deliveredConfetti = Array.from({ length: 45 }, (_, index) => {
  const angle = index * 137.5 * (Math.PI / 180);
  const distance = 90 + (index % 5) * 25;

  return {
    id: index,
    x: `${Math.cos(angle) * distance}px`,
    y: `${Math.sin(angle) * distance}px`,
    delay: `${(index % 8) * 0.04}s`,
    rotation: `${index * 47}deg`,
    color: ['#ff6b35', '#f7c948', '#38bdf8', '#a78bfa', '#fb7185', '#34d399'][index % 6],
  };
});

const paymentLabels = {
  cod: 'Cash on Delivery',
  upi: 'UPI',
  card: 'Card',
  netbanking: 'Net Banking',
  wallet: 'Wallet',
};

function TrackOrderPage() {
  const { id } = useParams();
  const [order, setOrder] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const fetchOrder = async () => {
      try {
        const response = await api.get(`/orders/${id}`);
        setOrder(response.data.order);
      } catch (err) {
        setError(
          err.response?.data?.message || 'Unable to load order details.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchOrder();
  }, [id]);

  if (loading) {
    return (
      <div className="min-h-screen bg-orange-50 flex items-center justify-center">
        <p className="text-gray-600 text-lg">Loading order tracking...</p>
      </div>
    );
  }

  if (error || !order) {
    return (
      <div className="min-h-screen bg-orange-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl p-8 text-center max-w-md w-full">
          <div className="text-5xl mb-4">😕</div>
          <h2 className="text-xl font-bold text-gray-800 mb-2">
            Order Not Found
          </h2>
          <p className="text-gray-600 mb-5">
            {error || 'We could not find this order.'}
          </p>
          <Link
            to="/my-orders"
            className="inline-block bg-orange-600 text-white px-6 py-3 rounded-lg font-semibold"
          >
            Back to My Orders
          </Link>
        </div>
      </div>
    );
  }

  const currentIndex = orderSteps.findIndex(
    (step) => step.status === order.status
  );

  const progress = order.status === 'cancelled'
    ? 0
    : Math.max(0, currentIndex) / (orderSteps.length - 1) * 100;

  const address = order.deliveryAddress || {};
  const payment = order.payment || {};

  return (
    <div className="min-h-screen bg-orange-50 py-10 px-4">
      <div className="max-w-3xl mx-auto">

        {/* Page Header */}
        <div className="mb-7">
          <Link
            to="/my-orders"
            className="text-orange-700 hover:text-orange-800 font-semibold text-sm"
          >
            ← Back to My Orders
          </Link>

          <h1 className="text-3xl font-bold text-gray-800 mt-4">
            Track Your Order
          </h1>

          <p className="text-gray-600 mt-2">
            Order #{order.orderNumber}
          </p>
        </div>

        {/* Tracking Status */}
        <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
          {order.status === 'cancelled' ? (
            <div className="bg-red-50 rounded-xl p-5 text-center">
              <div className="text-5xl mb-3">❌</div>
              <h2 className="text-xl font-bold text-red-700">
                Order Cancelled
              </h2>
              <p className="text-red-600 mt-2">
                This order has been cancelled.
              </p>
              {order.cancellationReason && (
                <p className="text-sm text-gray-600 mt-2">
                  Reason: {order.cancellationReason}
                </p>
              )}
            </div>
          ) : (
            <>
              <div className="flex justify-between items-center gap-3 mb-6">
                <div>
                  <p className="text-sm text-gray-500">Current Status</p>
                  <h2 className="text-xl font-bold text-orange-700 mt-1">
                    {orderSteps[Math.max(0, currentIndex)].label}
                  </h2>
                </div>

                <span className="text-4xl animate-bounce">
                  {orderSteps[Math.max(0, currentIndex)].emoji}
                </span>
              </div>

              <div className="h-2 bg-gray-200 rounded-full overflow-hidden mb-7">
                <div
                  className="h-full bg-orange-600 rounded-full transition-all duration-1000 ease-out"
                  style={{ width: `${progress}%` }}
                />
              </div>

              <div className="space-y-6">
                {orderSteps.map((step, index) => {
                  const completed = index <= currentIndex;
                  const current = index === currentIndex;

                  return (
                    <div key={step.status} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div
                        className={`w-11 h-11 rounded-full flex items-center justify-center text-lg transition-all duration-500 ${
                            completed
                            ? 'bg-green-100 ring-2 ring-green-500'
                            : 'bg-gray-100'
                        } ${
                            current && step.status === 'pending' ? 'animate-pulse' : ''
                        } ${
                            current && step.status === 'confirmed' ? 'confirmed-pop' : ''
                        } ${
                            current && step.status === 'preparing' ? 'chef-cooking' : ''
                        } ${
                            current && step.status === 'out_for_delivery' ? 'scooter-move' : ''
                        } ${
                            current && step.status === 'delivered' ? 'delivered-pop' : ''
                        }`}
                        >
                        {step.emoji}
                        </div>

                        {index !== orderSteps.length - 1 && (
                          <div
                            className={`w-1 h-9 rounded-full ${
                              index < currentIndex
                                ? 'bg-green-500'
                                : 'bg-gray-200'
                            }`}
                          />
                        )}
                      </div>

                      <div className="flex-1 pt-1">
                        <div className="flex justify-between items-center gap-2">
                          <h3
                            className={`font-semibold ${
                              completed ? 'text-gray-800' : 'text-gray-400'
                            }`}
                          >
                            {step.label}
                          </h3>

                          {current && (
                            <span className="text-xs font-bold text-orange-600">
                              CURRENT
                            </span>
                          )}

                          {index < currentIndex && (
                            <span className="text-xs text-green-600 font-semibold">
                              COMPLETED
                            </span>
                          )}
                        </div>

                        <p className="text-sm text-gray-500 mt-1">
                          {step.description}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {/* Delivered Celebration */}
              {order.status === 'delivered' && (
                <div className="relative overflow-hidden mt-8 rounded-2xl bg-orange-50 p-8 text-center">
                  <div className="delivered-confetti" aria-hidden="true">
                    {deliveredConfetti.map((piece) => (
                      <span
                        key={piece.id}
                        className="confetti-burst-piece"
                        style={{
                          '--x': piece.x,
                          '--y': piece.y,
                          '--delay': piece.delay,
                          '--rotation': piece.rotation,
                          '--confetti-color': piece.color,
                        }}
                      />
                    ))}
                  </div>

                  <div className="relative z-10">
                    <div className="text-6xl mb-3 delivered-pop">
                      🎉
                    </div>
                    <h2 className="text-2xl font-bold text-orange-700">
                      Your Meal Has Arrived!
                    </h2>
                    <p className="text-gray-600 mt-2">
                      Thank you for choosing MealMitra. Enjoy your homemade meal!
                    </p>
                    <p className="text-3xl mt-4">🍱 ❤️</p>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Ordered Items */}
        <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-5">
            🍱 Order Summary
          </h2>

          <div className="space-y-5">
            {order.items?.map((item, index) => (
              <div key={item._id || index} className="flex gap-4">
                <img
                  src={
                    item.mealImage ||
                    'https://placehold.co/100x100?text=Meal'
                  }
                  alt={item.mealName}
                  className="w-20 h-20 rounded-xl object-cover bg-orange-50"
                />

                <div className="flex-1">
                  <h3 className="font-semibold text-gray-800">
                    {item.mealName}
                  </h3>
                  <p className="text-sm text-gray-500">
                    Quantity: {item.quantity}
                  </p>
                  <p className="text-sm text-gray-500">
                    Delivery: {new Date(item.deliveryDate).toLocaleDateString('en-IN')}
                  </p>
                  <p className="text-sm text-gray-500">
                    Slot: {item.deliverySlot}
                  </p>
                </div>

                <p className="font-bold text-orange-700">
                  ₹{item.unitPrice * item.quantity}
                </p>
              </div>
            ))}
          </div>

          <div className="border-t mt-5 pt-4 space-y-3">
            <div className="flex justify-between text-gray-600">
              <span>Subtotal</span>
              <span>₹{order.subtotal ?? order.totalAmount}</span>
            </div>

            <div className="flex justify-between text-gray-600">
              <span>Delivery Fee</span>
              <span>₹{order.deliveryFee ?? 0}</span>
            </div>

            <div className="flex justify-between text-gray-600">
              <span>Discount</span>
              <span>₹{order.discount ?? 0}</span>
            </div>

            <div className="border-t pt-3 flex justify-between font-bold text-lg">
              <span>Total Amount</span>
              <span className="text-orange-700">
                ₹{order.totalAmount}
              </span>
            </div>
          </div>
        </div>

        {/* Delivery Address */}
        <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            📍 Delivery Address
          </h2>

          <p className="font-semibold text-gray-800">
            {address.fullName}
          </p>
          <p className="text-gray-600 mt-1">{address.phone}</p>
          <p className="text-gray-600 mt-1">
            {address.line1}
            {address.line2 ? `, ${address.line2}` : ''}
          </p>
          {address.landmark && (
            <p className="text-gray-600">{address.landmark}</p>
          )}
          <p className="text-gray-600">
            {address.city}, {address.state} - {address.pincode}
          </p>
        </div>

        {/* Payment Details */}
        <div className="bg-white rounded-2xl shadow-sm p-6 mb-6">
          <h2 className="text-xl font-bold text-gray-800 mb-4">
            💳 Payment Details
          </h2>

          <div className="flex justify-between gap-3 mb-3">
            <span className="text-gray-600">Payment Method</span>
            <span className="font-semibold text-gray-800">
              {paymentLabels[payment.method] || payment.method || 'Not available'}
            </span>
          </div>

          <div className="flex justify-between gap-3">
            <span className="text-gray-600">Payment Status</span>
            <span className="font-semibold text-gray-800 capitalize">
              {payment.status || 'Pending'}
            </span>
          </div>
        </div>

        {/* Chef Details */}
        <div className="bg-white rounded-2xl shadow-sm p-6">
          <h2 className="text-xl font-bold text-gray-800 mb-3">
            👨‍🍳 Prepared By
          </h2>
          <p className="font-semibold text-gray-800">
            {order.chef?.name || 'MealMitra Chef'}
          </p>
        </div>

      </div>
    </div>
  );
}

export default TrackOrderPage;
