
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';
import { useAuth } from '../context/AuthContext';

function CartPage() {
  const { isAuthenticated, loading: authLoading } = useAuth();

  const [cart, setCart] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [updating, setUpdating] = useState('');

  const fetchCart = async () => {
    try {
      setLoading(true);
      const response = await api.get('/cart');
      setCart(response.data.cart);
      setError('');
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to load your cart.'
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    if (authLoading) return;

    if (!isAuthenticated) {
      setCart(null);
      setError('');
      setLoading(false);
      return;
    }

    fetchCart();
  }, [authLoading, isAuthenticated]);

  const updateQuantity = async (itemId, quantity) => {
    if (quantity < 1 || quantity > 20) return;

    try {
      setUpdating(itemId);
      const response = await api.put(`/cart/items/${itemId}`, {
        quantity,
      });
      setCart(response.data.cart);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to update quantity.'
      );
    } finally {
      setUpdating('');
    }
  };

  const removeItem = async (itemId) => {
    try {
      setUpdating(itemId);
      const response = await api.delete(`/cart/items/${itemId}`);
      setCart(response.data.cart);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to remove item.'
      );
    } finally {
      setUpdating('');
    }
  };

  const clearCart = async () => {
    if (!window.confirm('Are you sure you want to clear your cart?')) {
      return;
    }

    try {
      setUpdating('all');
      const response = await api.delete('/cart');
      setCart(response.data.cart);
    } catch (err) {
      setError(
        err.response?.data?.message || 'Unable to clear cart.'
      );
    } finally {
      setUpdating('');
    }
  };

  const items = cart?.items || [];

  const subtotal = items.reduce(
    (total, item) => total + item.priceAtAdd * item.quantity,
    0
  );

  if (authLoading || loading) {
    return (
      <div className="min-h-screen flex items-center justify-center bg-orange-50">
        <p className="text-gray-600">Loading your cart...</p>
      </div>
    );
  }

  // Guest cart screen
  if (!isAuthenticated) {
    return (
      <div className="min-h-screen bg-orange-50 flex items-center justify-center px-4 py-16">
        <div className="bg-white rounded-2xl shadow-sm p-10 sm:p-14 text-center max-w-lg w-full">
          <div className="text-6xl mb-5">🛒</div>

          <h1 className="text-2xl sm:text-3xl font-bold text-gray-800 mb-3">
            Your Cart Awaits!
          </h1>

          <p className="text-gray-600 mb-8">
            Please sign in to access your cart and enjoy delicious
            homemade meals from MealMitra.
          </p>

          <Link
            to="/login"
            className="block w-full bg-orange-600 hover:bg-orange-700 text-white py-3 rounded-lg font-semibold transition"
          >
            Sign In to Continue
          </Link>

          <p className="text-gray-500 text-sm mt-5">
            New to MealMitra?{' '}
            <Link
              to="/register"
              className="text-orange-600 font-semibold hover:text-orange-800"
            >
              Create an Account
            </Link>
          </p>

          <Link
            to="/meals"
            className="inline-block text-orange-600 hover:text-orange-800 font-medium mt-6"
          >
            Explore Meals
          </Link>
        </div>
      </div>
    );
  }

  if (error && !cart) {
    return (
      <div className="max-w-4xl mx-auto p-8 text-center">
        <p className="text-red-600 mb-4">{error}</p>
        <button
          onClick={fetchCart}
          className="bg-orange-600 text-white px-5 py-2 rounded-lg"
        >
          Try Again
        </button>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-orange-50 py-10 px-4">
      <div className="max-w-5xl mx-auto">

        <div className="flex justify-between items-center mb-8">
          <div>
            <h1 className="text-3xl font-bold text-gray-800">
              My Cart
            </h1>
            <p className="text-gray-600 mt-1">
              Your homemade meals, ready to go!
            </p>
          </div>

          {items.length > 0 && (
            <button
              onClick={clearCart}
              disabled={updating !== ''}
              className="text-red-600 hover:text-red-800 font-medium"
            >
              Clear Cart
            </button>
          )}
        </div>

        {error && (
          <p className="bg-red-100 text-red-700 p-3 rounded-lg mb-4">
            {error}
          </p>
        )}

        {items.length === 0 ? (
          <div className="bg-white rounded-2xl shadow-sm p-12 text-center">
            <div className="text-6xl mb-4">🛒</div>

            <h2 className="text-2xl font-bold text-gray-800 mb-2">
              Your cart is empty
            </h2>

            <p className="text-gray-500 mb-6">
              Looks like you haven't added any delicious meals yet.
            </p>

            <Link
              to="/meals"
              className="inline-block bg-orange-600 hover:bg-orange-700 text-white px-6 py-3 rounded-lg font-semibold"
            >
              Explore Meals
            </Link>
          </div>
        ) : (
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">

            <div className="lg:col-span-2 space-y-4">
              {items.map((item) => {
                const meal = item.meal;

                if (!meal) return null;

                return (
                  <div
                    key={item._id}
                    className="bg-white rounded-xl shadow-sm p-4 flex flex-col sm:flex-row gap-4"
                  >
                    <img
                      src={
                        meal.images?.[0] ||
                        'https://placehold.co/300x200?text=Meal'
                      }
                      alt={meal.name}
                      className="w-full sm:w-36 h-36 object-cover rounded-lg"
                    />

                    <div className="flex-1">
                      <h3 className="text-lg font-bold text-gray-800">
                        {meal.name}
                      </h3>

                      <p className="text-sm text-gray-500 mt-1">
                        Chef: {meal.chef?.name || 'Home Chef'}
                      </p>

                      <p className="text-sm text-gray-600 mt-2">
                        Delivery Date:{' '}
                        {new Date(item.deliveryDate).toLocaleDateString()}
                      </p>

                      <p className="text-sm text-gray-600">
                        Slot: {item.deliverySlot}
                      </p>

                      <p className="font-semibold text-orange-700 mt-2">
                        ₹{item.priceAtAdd} × {item.quantity}
                        {' = '}₹{item.priceAtAdd * item.quantity}
                      </p>

                      <div className="flex items-center gap-3 mt-4">
                        <button
                          onClick={() =>
                            updateQuantity(item._id, item.quantity - 1)
                          }
                          disabled={updating !== '' || item.quantity <= 1}
                          className="w-8 h-8 rounded border hover:bg-gray-100 disabled:opacity-40"
                        >
                          −
                        </button>

                        <span className="font-semibold">
                          {item.quantity}
                        </span>

                        <button
                          onClick={() =>
                            updateQuantity(item._id, item.quantity + 1)
                          }
                          disabled={updating !== '' || item.quantity >= 20}
                          className="w-8 h-8 rounded border hover:bg-gray-100 disabled:opacity-40"
                        >
                          +
                        </button>

                        <button
                          onClick={() => removeItem(item._id)}
                          disabled={updating !== ''}
                          className="ml-auto text-red-600 hover:text-red-800 text-sm font-medium"
                        >
                          Remove
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })}
            </div>

            <div className="bg-white rounded-xl shadow-sm p-6 h-fit">
              <h2 className="text-xl font-bold text-gray-800 mb-5">
                Order Summary
              </h2>

              <div className="flex justify-between mb-3 text-gray-600">
                <span>Items ({items.length})</span>
                <span>₹{subtotal}</span>
              </div>

              <div className="flex justify-between mb-4 text-gray-600">
                <span>Delivery Fee</span>
                <span>₹0</span>
              </div>

              <hr className="mb-4" />

              <div className="flex justify-between text-lg font-bold text-gray-800">
                <span>Total</span>
                <span>₹{subtotal}</span>
              </div>

              <Link
                to="/checkout"
                className="block w-full text-center bg-orange-600 hover:bg-orange-700 text-white py-3 rounded-xl font-semibold mt-6 shadow-md hover:shadow-lg transition-all duration-200"
              >
                Proceed to Checkout →
              </Link>

              <Link
                to="/meals"
                className="block text-center text-orange-600 hover:text-orange-800 font-medium mt-4"
              >
                Continue Shopping
              </Link>
            </div>

          </div>
        )}
      </div>
    </div>
  );
}

export default CartPage;
