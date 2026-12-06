import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

const statusStyles = {
  pending: 'bg-yellow-100 text-yellow-800',
  confirmed: 'bg-blue-100 text-blue-800',
  preparing: 'bg-orange-100 text-orange-800',
  out_for_delivery: 'bg-purple-100 text-purple-800',
  delivered: 'bg-green-100 text-green-800',
  cancelled: 'bg-red-100 text-red-800',
};

const statusLabels = {
  pending: 'Pending',
  confirmed: 'Confirmed',
  preparing: 'Preparing',
  out_for_delivery: 'Out for Delivery',
  delivered: 'Delivered',
  cancelled: 'Cancelled',
};

function MyOrdersPage() {
  const [orders, setOrders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [cancellingId, setCancellingId] = useState(null);
  const [activeTab, setActiveTab] = useState('active');
  const [reviewDrafts, setReviewDrafts] = useState({});
  const [submittingReviewId, setSubmittingReviewId] = useState(null);

  const fetchOrders = async () => {
    try {
      setError('');
      const response = await api.get('/orders/my-orders');
      setOrders(response.data.orders || []);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load your orders.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchOrders();
  }, []);

  const handleCancelOrder = async (orderId) => {
    const confirmed = window.confirm(
      'Are you sure you want to cancel this order?'
    );

    if (!confirmed) return;

    try {
      setCancellingId(orderId);
      setError('');
      setMessage('');

      const response = await api.patch(`/orders/${orderId}/cancel`, {
        reason: 'Cancelled by customer',
      });

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order._id === orderId ? response.data.order : order
        )
      );

      setActiveTab('cancelled');
      setMessage('Your order has been cancelled successfully.');
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to cancel this order.'
      );
    } finally {
      setCancellingId(null);
    }
  };

  const handleSubmitReview = async (orderId) => {
    const draft = reviewDrafts[orderId] || {
      rating: 5,
      comment: '',
    };

    try {
      setSubmittingReviewId(orderId);
      setError('');
      setMessage('');

      const response = await api.post(`/orders/${orderId}/review`, {
        rating: Number(draft.rating),
        comment: draft.comment,
      });

      setOrders((previousOrders) =>
        previousOrders.map((order) =>
          order._id === orderId ? response.data.order : order
        )
      );

      setMessage('Thank you! Your review has been submitted.');
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to submit your review.'
      );
    } finally {
      setSubmittingReviewId(null);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-orange-50 flex items-center justify-center">
        <p className="text-gray-600 text-lg">
          Loading your orders...
        </p>
      </div>
    );
  }

  const activeOrders = orders.filter((order) =>
    ['pending', 'confirmed', 'preparing', 'out_for_delivery'].includes(
      order.status
    )
  );

  const completedOrders = orders.filter(
    (order) => order.status === 'delivered'
  );

  const cancelledOrders = orders.filter(
    (order) => order.status === 'cancelled'
  );

  const currentOrders =
    activeTab === 'active'
      ? activeOrders
      : activeTab === 'completed'
      ? completedOrders
      : cancelledOrders;

  const renderOrderCard = (order) => (
    <div
      key={order._id}
      className={`bg-white rounded-2xl shadow-sm p-5 md:p-6 ${
        order.status === 'cancelled'
          ? 'border border-red-100'
          : ''
      }`}
    >
      {/* Order Header */}
      <div className="flex flex-wrap justify-between items-start gap-3 border-b pb-4 mb-4">
        <div>
          <p className="text-sm text-gray-500">
            Order Number
          </p>

          <h2 className="font-bold text-gray-800">
            {order.orderNumber}
          </h2>

          <p className="text-sm text-gray-500 mt-1">
            {new Date(order.createdAt).toLocaleDateString('en-IN')}
          </p>
        </div>

        <span
          className={`px-3 py-1 rounded-full text-sm font-semibold ${
            statusStyles[order.status] ||
            'bg-gray-100 text-gray-700'
          }`}
        >
          {statusLabels[order.status] || order.status}
        </span>
      </div>

      {/* Chef Details */}
      <p className="text-sm text-gray-600 mb-4">
        Prepared by:{' '}
        <span className="font-semibold text-gray-800">
          {order.chef?.name || 'MealMitra Chef'}
        </span>
      </p>

      {/* Ordered Meals */}
      <div className="space-y-4">
        {order.items?.map((item, index) => (
          <div
            key={item._id || index}
            className="flex gap-4 items-start"
          >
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
                Delivery:{' '}
                {new Date(item.deliveryDate).toLocaleDateString('en-IN')}
              </p>

              <p className="text-sm text-gray-500">
                Slot: {item.deliverySlot}
              </p>

              <p className="font-semibold text-orange-700 mt-1">
                ₹{item.unitPrice * item.quantity}
              </p>
            </div>
          </div>
        ))}
      </div>

      {/* Cancellation Details */}
      {order.status === 'cancelled' && (
        <div className="bg-red-50 border border-red-100 rounded-lg p-3 mt-5">
          <p className="text-sm font-semibold text-red-700">
            This order was cancelled.
          </p>

          {order.cancellationReason && (
            <p className="text-sm text-red-600 mt-1">
              Reason: {order.cancellationReason}
            </p>
          )}
        </div>
      )}

      {/* Order Total */}
      <div className="border-t mt-5 pt-4 flex justify-between items-center">
        <span className="font-semibold text-gray-700">
          Total Amount
        </span>

        <span className="text-xl font-bold text-orange-700">
          ₹{order.totalAmount}
        </span>
      </div>


      {/* Customer Review */}
      {order.status === 'delivered' && (
        <div className="mt-5 rounded-xl border border-orange-100 bg-orange-50 p-4">
          {order.review ? (
            <div>
              <h3 className="font-semibold text-gray-800">
                Your Review
              </h3>

              <p className="mt-2 text-amber-500">
                {'★'.repeat(order.review.rating)}
                {'☆'.repeat(5 - order.review.rating)}
              </p>

              <p className="mt-2 text-sm text-gray-700">
                {order.review.comment || 'You rated this order.'}
              </p>

              <p className="mt-2 text-xs text-gray-500">
                Reviewed on{' '}
                {new Date(order.review.reviewedAt).toLocaleDateString('en-IN')}
              </p>
            </div>
          ) : (
            <form
              onSubmit={(event) => {
                event.preventDefault();
                handleSubmitReview(order._id);
              }}
            >
              <h3 className="font-semibold text-gray-800">
                Rate Your Meal
              </h3>

              <p className="mt-1 text-sm text-gray-600">
                How was your experience with this order?
              </p>

              <label className="mt-3 block text-sm font-medium text-gray-700">
                Rating
              </label>

              <select
                value={reviewDrafts[order._id]?.rating ?? 5}
                onChange={(event) =>
                  setReviewDrafts((previous) => ({
                    ...previous,
                    [order._id]: {
                      ...previous[order._id],
                      rating: Number(event.target.value),
                    },
                  }))
                }
                className="mt-1 w-full rounded-lg border border-gray-300 bg-white p-3"
              >
                <option value={5}>5 - Excellent</option>
                <option value={4}>4 - Very Good</option>
                <option value={3}>3 - Good</option>
                <option value={2}>2 - Fair</option>
                <option value={1}>1 - Poor</option>
              </select>

              <label className="mt-3 block text-sm font-medium text-gray-700">
                Comment (optional)
              </label>

              <textarea
                value={reviewDrafts[order._id]?.comment ?? ''}
                onChange={(event) =>
                  setReviewDrafts((previous) => ({
                    ...previous,
                    [order._id]: {
                      ...previous[order._id],
                      comment: event.target.value,
                    },
                  }))
                }
                maxLength={500}
                rows={3}
                placeholder="Share what you liked about your meal..."
                className="mt-1 w-full rounded-lg border border-gray-300 bg-white p-3"
              />

              <button
                type="submit"
                disabled={submittingReviewId === order._id}
                className="mt-3 w-full rounded-lg bg-orange-600 py-3 font-semibold text-white hover:bg-orange-700 disabled:opacity-50"
              >
                {submittingReviewId === order._id
                  ? 'Submitting...'
                  : 'Submit Review'}
              </button>
            </form>
          )}
        </div>
      )}

      {/* Track Order */}
      {order.status !== 'cancelled' && (
        <Link
          to={`/track-order/${order._id}`}
          className="block w-full text-center mt-5 bg-orange-600 hover:bg-orange-700 text-white py-3 rounded-xl font-semibold shadow-md hover:shadow-lg transition-all duration-200"
        >
          {order.status === 'delivered'
            ? 'View Order Details →'
            : 'Track Order →'}
        </Link>
      )}

      {/* Cancel Order */}
      {['pending', 'confirmed'].includes(order.status) && (
        <button
          onClick={() => handleCancelOrder(order._id)}
          disabled={cancellingId === order._id}
          className="mt-3 w-full border border-red-500 text-red-600 hover:bg-red-50 px-5 py-2 rounded-lg font-semibold disabled:opacity-50"
        >
          {cancellingId === order._id
            ? 'Cancelling...'
            : 'Cancel Order'}
        </button>
      )}
    </div>
  );

  return (
    <div className="min-h-screen bg-orange-50 py-10 px-4">
      <div className="max-w-4xl mx-auto">

        {/* Page Header */}
        <div className="mb-8">
          <h1 className="text-3xl font-bold text-gray-800">
            My Orders
          </h1>

          <p className="text-gray-600 mt-2">
            View and track all your MealMitra orders.
          </p>
        </div>

        {/* Success Message */}
        {message && (
          <div className="bg-green-100 text-green-800 p-4 rounded-lg mb-5">
            {message}
          </div>
        )}

        {/* Error Message */}
        {error && (
          <div className="bg-red-100 text-red-700 p-4 rounded-lg mb-5">
            {error}
          </div>
        )}

        {/* No Orders */}
        {orders.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm p-10 text-center">
            <div className="text-6xl mb-4">🍱</div>

            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              No Orders Yet
            </h2>

            <p className="text-gray-600 mb-6">
              Your delicious home-style meals are waiting!
            </p>

            <Link
              to="/meals"
              className="inline-block bg-orange-600 hover:bg-orange-700 text-white px-6 py-3 rounded-lg font-semibold"
            >
              Explore Meals
            </Link>
          </div>
        ) : (
          <>
            {/* Switching Tabs */}
            <div className="grid grid-cols-3 gap-2 mb-6 bg-white p-2 rounded-xl shadow-sm">

              <button
                onClick={() => setActiveTab('active')}
                className={`py-3 px-2 rounded-lg font-semibold text-sm sm:text-base transition ${
                  activeTab === 'active'
                    ? 'bg-orange-600 text-white shadow'
                    : 'text-gray-600 hover:bg-orange-50'
                }`}
              >
                Active ({activeOrders.length})
              </button>

              <button
                onClick={() => setActiveTab('completed')}
                className={`py-3 px-2 rounded-lg font-semibold text-sm sm:text-base transition ${
                  activeTab === 'completed'
                    ? 'bg-orange-600 text-white shadow'
                    : 'text-gray-600 hover:bg-orange-50'
                }`}
              >
                Completed ({completedOrders.length})
              </button>

              <button
                onClick={() => setActiveTab('cancelled')}
                className={`py-3 px-2 rounded-lg font-semibold text-sm sm:text-base transition ${
                  activeTab === 'cancelled'
                    ? 'bg-orange-600 text-white shadow'
                    : 'text-gray-600 hover:bg-orange-50'
                }`}
              >
                Cancelled ({cancelledOrders.length})
              </button>

            </div>

            {/* Selected Tab Content */}
            <div className="space-y-5">

              {currentOrders.length > 0 ? (
                currentOrders.map(renderOrderCard)
              ) : (
                <div className="bg-white rounded-2xl shadow-sm p-10 text-center">
                  <div className="text-5xl mb-4">
                    {activeTab === 'active'
                      ? '🍱'
                      : activeTab === 'completed'
                      ? '🎉'
                      : '📦'}
                  </div>

                  <h2 className="text-xl font-bold text-gray-800 mb-2">
                    {activeTab === 'active'
                      ? 'No Active Orders'
                      : activeTab === 'completed'
                      ? 'No Completed Orders'
                      : 'No Cancelled Orders'}
                  </h2>

                  <p className="text-gray-500">
                    {activeTab === 'active'
                      ? 'Your active orders will appear here.'
                      : activeTab === 'completed'
                      ? 'Your delivered orders will appear here.'
                      : 'You have no cancelled orders.'}
                  </p>
                </div>
              )}

            </div>
          </>
        )}

      </div>
    </div>
  );
}

export default MyOrdersPage;