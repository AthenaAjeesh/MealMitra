
import { Link, useLocation } from 'react-router-dom';

const colors = ['#ff6b35', '#f7c948', '#38bdf8', '#a78bfa', '#fb7185', '#34d399'];

const confettiPieces = Array.from({ length: 60 }, (_, index) => {
  const angle = index * 137.5 * (Math.PI / 180);
  const distance = 120 + (index % 6) * 35;

  return {
    id: index,
    x: `${Math.cos(angle) * distance}px`,
    y: `${Math.sin(angle) * distance}px`,
    delay: `${(index % 8) * 0.04}s`,
    rotation: `${index * 47}deg`,
    color: colors[index % colors.length],
  };
});

function OrderSuccessPage() {
  const location = useLocation();

  const orders = location.state?.orders ||
    (location.state?.order ? [location.state.order] : []);

  const totalAmount = orders.reduce(
    (total, order) => total + order.totalAmount,
    0
  );

  if (orders.length === 0) {
    return (
      <div className="min-h-screen bg-orange-50 flex items-center justify-center p-4">
        <div className="bg-white rounded-2xl shadow-sm p-8 text-center max-w-md">
          <h1 className="text-2xl font-bold text-gray-800 mb-3">
            No Order Details Found
          </h1>
          <p className="text-gray-600 mb-6">
            Please place an order first.
          </p>
          <Link to="/meals" className="bg-orange-600 text-white px-6 py-3 rounded-lg inline-block">
            Explore Meals
          </Link>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-orange-50 flex items-center justify-center p-4 relative overflow-hidden">

      {/* Burst Celebration */}
      <div className="pointer-events-none absolute inset-0 z-20 overflow-hidden" aria-hidden="true">
        {confettiPieces.map((piece) => (
          <span
            key={piece.id}
            className="confetti-piece"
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

      {/* Order Confirmation Card */}
      <div className="bg-white rounded-2xl shadow-sm p-8 max-w-lg w-full text-center relative z-10">

        <div className="text-6xl mb-4 animate-bounce">🎉</div>

        <h1 className="text-3xl font-bold text-green-700 mb-3">
          Order Placed Successfully!
        </h1>

        <p className="text-gray-600 mb-6">
          Thank you for choosing MealMitra. Your home-style meals are on their way!
        </p>

        <div className="space-y-4 mb-6">
          {orders.map((order, index) => (
            <div
              key={order._id || index}
              className="bg-orange-50 rounded-xl p-5 text-left space-y-3"
            >
              <h2 className="font-bold text-gray-800">
                Delivery {index + 1}
              </h2>

              <div className="flex justify-between gap-3">
                <span className="text-gray-600">Order Number</span>
                <span className="font-bold text-gray-800">
                  {order.orderNumber}
                </span>
              </div>

              <div className="flex justify-between gap-3">
                <span className="text-gray-600">Delivery Date</span>
                <span className="font-semibold text-gray-800">
                  {order.items?.[0]?.deliveryDate
                    ? new Date(order.items[0].deliveryDate).toLocaleDateString('en-IN')
                    : 'Not available'}
                </span>
              </div>

              <div className="flex justify-between gap-3">
                <span className="text-gray-600">Order Status</span>
                <span className="font-semibold text-orange-700 capitalize">
                  {order.status}
                </span>
              </div>

              <div className="flex justify-between gap-3">
                <span className="text-gray-600">Payment Method</span>
                <span className="font-semibold uppercase">
                  {order.payment?.method}
                </span>
              </div>

              <hr />

              <div className="flex justify-between gap-3 text-lg">
                <span className="font-bold">Order Amount</span>
                <span className="font-bold text-orange-700">
                  ₹{order.totalAmount}
                </span>
              </div>
            </div>
          ))}
        </div>

        <div className="bg-green-50 rounded-xl p-4 mb-6 flex justify-between text-lg">
          <span className="font-bold text-gray-800">
            Grand Total
          </span>
          <span className="font-bold text-green-700">
            ₹{totalAmount}
          </span>
        </div>

        <p className="text-sm text-gray-500 mb-6">
          Your orders have been sent to the chef for confirmation.
        </p>

        <Link
          to="/meals"
          className="block w-full bg-orange-600 hover:bg-orange-700 text-white py-3 rounded-lg font-semibold"
        >
          Continue Exploring Meals
        </Link>
      </div>
    </div>
  );
}

export default OrderSuccessPage;
