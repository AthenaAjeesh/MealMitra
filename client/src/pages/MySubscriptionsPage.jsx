
import { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import api from '../services/api';

const statusStyles = {
  active: 'bg-green-100 text-green-800',
  paused: 'bg-yellow-100 text-yellow-800',
  cancelled: 'bg-red-100 text-red-800',
  expired: 'bg-gray-100 text-gray-700',
};

const dayNames = [
  'Sunday',
  'Monday',
  'Tuesday',
  'Wednesday',
  'Thursday',
  'Friday',
  'Saturday',
];

const slotNames = {
  'Breakfast (7am–10am)': 'Breakfast',
  'Lunch (12pm–2pm)': 'Lunch',
  'Evening Snack (4pm–6pm)': 'Evening Snack',
  'Dinner (7pm–9pm)': 'Dinner',
};

const tabs = [
  { id: 'active', label: 'Active' },
  { id: 'paused', label: 'Paused' },
  { id: 'cancelled', label: 'Cancelled' },
  { id: 'expired', label: 'Expired' },
];

export default function MySubscriptionsPage() {
  const [subscriptions, setSubscriptions] = useState([]);
  const [activeTab, setActiveTab] = useState('active');
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [actionLoading, setActionLoading] = useState('');

  const fetchSubscriptions = async () => {
    try {
      setLoading(true);
      setError('');

      const response = await api.get('/subscriptions/my-subscriptions');
      setSubscriptions(response.data.subscriptions || []);
    } catch (err) {
      setError(err.response?.data?.message || 'Unable to load subscriptions.');
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchSubscriptions();
  }, []);

  const handleAction = async (id, action, data = {}) => {
    try {
      setActionLoading(`${id}-${action}`);
      setError('');

      await api.patch(`/subscriptions/${id}/${action}`, data);
      await fetchSubscriptions();
    } catch (err) {
      setError(
        err.response?.data?.message || `Could not ${action} subscription.`
      );
    } finally {
      setActionLoading('');
    }
  };

  const handleSkip = async (subscription) => {
    const date = window.prompt(
      'Enter the delivery date to skip (YYYY-MM-DD):'
    );

    if (!date) return;

    if (!/^\d{4}-\d{2}-\d{2}$/.test(date)) {
      setError('Please enter the date in YYYY-MM-DD format.');
      return;
    }

    const [year, month, day] = date.split('-').map(Number);
    const parsedDate = new Date(year, month - 1, day);

    if (
      parsedDate.getFullYear() !== year ||
      parsedDate.getMonth() !== month - 1 ||
      parsedDate.getDate() !== day
    ) {
      setError('Please enter a valid date.');
      return;
    }

    await handleAction(subscription._id, 'skip', { date });
  };

  const handleCancel = async (subscription) => {
    const confirmed = window.confirm(
      'Are you sure you want to cancel this subscription?'
    );

    if (!confirmed) return;

    const reason = window.prompt('Enter a cancellation reason (optional):');

    if (reason === null) return;

    await handleAction(subscription._id, 'cancel', {
      reason: reason.trim(),
    });
  };

  const formatDate = (date) => {
    if (!date) return 'Not available';

    return new Date(date).toLocaleDateString('en-IN', {
      day: 'numeric',
      month: 'short',
      year: 'numeric',
    });
  };

  const formatDays = (days = []) => {
    if (!days.length) return 'Any available day';

    return days
      .map((day) => dayNames[day])
      .filter(Boolean)
      .join(', ');
  };

  const formatSlots = (slots = []) => {
    if (!slots.length) return 'Any available slot';

    return slots.map((slot) => slotNames[slot] || slot).join(', ');
  };

  const filteredSubscriptions = subscriptions.filter(
    (subscription) => subscription.status === activeTab
  );

  const getCount = (status) =>
    subscriptions.filter((subscription) => subscription.status === status)
      .length;

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        Loading your subscriptions...
      </div>
    );
  }

  return (
    <div className="max-w-6xl mx-auto px-4 py-10">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4 mb-8">
        <div>
          <h1 className="text-3xl font-bold text-gray-800">
            My Subscriptions
          </h1>
          <p className="text-gray-600 mt-2">
            Manage your flexible MealMitra meal plans.
          </p>
        </div>

        <Link
          to="/subscribe"
          className="bg-amber-800 hover:bg-amber-900 text-white px-5 py-3 rounded-lg font-semibold text-center"
        >
          Start a Subscription
        </Link>
      </div>

      {error && (
        <div className="bg-red-50 text-red-700 p-4 rounded-lg mb-6">
          {error}
        </div>
      )}

      {subscriptions.length === 0 ? (
        <div className="bg-white rounded-xl shadow-sm border p-10 text-center">
          <h2 className="text-xl font-bold text-gray-800">
            No subscriptions yet
          </h2>

          <p className="text-gray-600 mt-2">
            Enjoy convenient home-style meals with a flexible subscription.
          </p>

          <Link
            to="/subscribe"
            className="inline-block mt-5 bg-amber-800 hover:bg-amber-900 text-white px-6 py-3 rounded-lg"
          >
            Explore Subscription Plans
          </Link>
        </div>
      ) : (
        <>
          <div className="flex gap-2 overflow-x-auto pb-2 mb-6">
            {tabs.map((tab) => (
              <button
                key={tab.id}
                onClick={() => setActiveTab(tab.id)}
                className={`shrink-0 px-4 py-2 rounded-lg font-semibold text-sm transition ${
                  activeTab === tab.id
                    ? 'bg-amber-800 text-white'
                    : 'bg-white border text-gray-600 hover:bg-amber-50'
                }`}
              >
                {tab.label} ({getCount(tab.id)})
              </button>
            ))}
          </div>

          {filteredSubscriptions.length === 0 ? (
            <div className="bg-white rounded-xl border p-10 text-center">
              <h2 className="text-xl font-bold text-gray-800">
                No {activeTab} subscriptions
              </h2>
              <p className="text-gray-600 mt-2">
                Subscriptions with this status will appear here.
              </p>
            </div>
          ) : (
            <div className="space-y-6">
              {filteredSubscriptions.map((subscription) => (
                <div
                  key={subscription._id}
                  className="bg-white border rounded-2xl shadow-sm p-5 sm:p-6"
                >
                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div>
                      <h2 className="text-xl font-bold text-gray-800 capitalize">
                        {subscription.plan} Subscription
                      </h2>

                      <p className="text-sm text-gray-500 mt-1">
                        MealMitra Flexible Meal Service
                      </p>
                    </div>

                    <span
                      className={`px-3 py-1 rounded-full text-sm font-semibold capitalize ${
                        statusStyles[subscription.status] ||
                        'bg-gray-100 text-gray-700'
                      }`}
                    >
                      {subscription.status}
                    </span>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-6">
                    <div className="bg-amber-50 rounded-xl p-4">
                      <p className="text-sm text-gray-500">Food Preference</p>
                      <p className="font-semibold text-gray-800 capitalize mt-1">
                        {subscription.dietPreference === 'any'
                          ? 'No preference'
                          : subscription.dietPreference}
                      </p>
                    </div>

                    <div className="bg-amber-50 rounded-xl p-4">
                      <p className="text-sm text-gray-500">Budget per Meal</p>
                      <p className="font-semibold text-gray-800 mt-1">
                        {subscription.budgetPerMeal != null
                          ? `₹${subscription.budgetPerMeal}`
                          : 'No budget limit specified'}
                      </p>
                    </div>

                    <div className="bg-gray-50 rounded-xl p-4">
                      <p className="text-sm text-gray-500">
                        Preferred Delivery Slots
                      </p>
                      <p className="font-semibold text-gray-800 mt-1">
                        {formatSlots(subscription.preferredSlots)}
                      </p>
                    </div>

                    <div className="bg-gray-50 rounded-xl p-4">
                      <p className="text-sm text-gray-500">Preferred Days</p>
                      <p className="font-semibold text-gray-800 mt-1">
                        {formatDays(subscription.preferredDays)}
                      </p>
                    </div>
                  </div>

                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 mt-5 text-sm text-gray-700">
                    <p>
                      <span className="font-semibold">Start Date:</span>{' '}
                      {formatDate(subscription.startDate)}
                    </p>

                    <p>
                      <span className="font-semibold">End Date:</span>{' '}
                      {formatDate(subscription.endDate)}
                    </p>

                    <p>
                      <span className="font-semibold">Payment Method:</span>{' '}
                      {subscription.payment?.method?.toUpperCase() ||
                        'Not selected yet'}
                    </p>

                    <p>
                      <span className="font-semibold">Payment Status:</span>{' '}
                      <span className="capitalize">
                        {subscription.payment?.status || 'pending'}
                      </span>
                    </p>
                  </div>

                  {subscription.pausedDates?.length > 0 && (
                    <p className="text-sm text-gray-600 mt-4">
                      <span className="font-semibold">Skipped dates:</span>{' '}
                      {subscription.pausedDates.map(formatDate).join(', ')}
                    </p>
                  )}

                  {subscription.cancellationReason && (
                    <p className="text-sm text-red-600 mt-4">
                      <span className="font-semibold">
                        Cancellation reason:
                      </span>{' '}
                      {subscription.cancellationReason}
                    </p>
                  )}

                  <div className="flex flex-wrap gap-3 mt-6 pt-5 border-t">
                    {subscription.status === 'active' && (
                      <>
                        <button
                          onClick={() =>
                            handleAction(subscription._id, 'pause')
                          }
                          disabled={!!actionLoading}
                          className="bg-yellow-500 hover:bg-yellow-600 text-white px-4 py-2 rounded-lg disabled:opacity-50"
                        >
                          Pause
                        </button>

                        <button
                          onClick={() => handleSkip(subscription)}
                          disabled={!!actionLoading}
                          className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg disabled:opacity-50"
                        >
                          Skip Delivery
                        </button>
                      </>
                    )}

                    {subscription.status === 'paused' && (
                      <button
                        onClick={() =>
                          handleAction(subscription._id, 'resume')
                        }
                        disabled={!!actionLoading}
                        className="bg-green-600 hover:bg-green-700 text-white px-4 py-2 rounded-lg disabled:opacity-50"
                      >
                        Resume
                      </button>
                    )}

                    {['active', 'paused'].includes(subscription.status) && (
                      <button
                        onClick={() => handleCancel(subscription)}
                        disabled={!!actionLoading}
                        className="bg-red-600 hover:bg-red-700 text-white px-4 py-2 rounded-lg disabled:opacity-50"
                      >
                        Cancel Subscription
                      </button>
                    )}
                  </div>

                  {actionLoading.startsWith(`${subscription._id}-`) && (
                    <p className="text-sm text-gray-500 mt-3">
                      Updating subscription...
                    </p>
                  )}
                </div>
              ))}
            </div>
          )}
        </>
      )}

      <p className="text-sm text-gray-500 mt-8">
        Meal and chef assignments depend on availability. Your preferences help
        guide the meals arranged for your subscription.
      </p>
    </div>
  );
}
