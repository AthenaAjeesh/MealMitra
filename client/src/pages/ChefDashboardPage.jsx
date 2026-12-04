
import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import api from '../services/api';

export default function ChefDashboardPage() {
  const { user, loading, isAuthenticated } = useAuth();

    const [meals, setMeals] = useState([]);
    const [mealsLoading, setMealsLoading] = useState(true);
    const [error, setError] = useState('');
    const [showForm, setShowForm] = useState(false);
    const [editingMealId, setEditingMealId] = useState(null);
    const [selectedImage, setSelectedImage] = useState(null);
    const [success, setSuccess] = useState('');

    const [formData, setFormData] = useState({
    name: '',
    description: '',
    cuisine: 'South Indian',
    category: 'Lunch Thalis',
    dietType: 'veg',
    price: '',
    discountedPrice: '',
    });

    const handleChange = (e) => {
    setFormData({
        ...formData,
        [e.target.name]: e.target.value,
    });
    };

    const handleSubmit = async (e) => {
    e.preventDefault();
    setError('');
    setSuccess('');

    try {
        let imageUrl = '';

        if (selectedImage) {
        const imageData = new FormData();
        imageData.append('image', selectedImage);

        const uploadResponse = await api.post('/upload', imageData);
        imageUrl = uploadResponse.data.imageUrl;
        }

        const mealData = {
        ...formData,
        ...(imageUrl ? { images: [imageUrl] } : {}),
        price: Number(formData.price),
        discountedPrice: formData.discountedPrice
            ? Number(formData.discountedPrice)
            : undefined,
        };

        if (editingMealId) {
        await api.put(`/meals/${editingMealId}`, mealData);
        setSuccess('Meal updated successfully!');
        } else {
        await api.post('/meals', mealData);
        setSuccess('Meal added successfully!');
        }

        setFormData({
        name: '',
        description: '',
        cuisine: 'South Indian',
        category: 'Lunch Thalis',
        dietType: 'veg',
        price: '',
        discountedPrice: '',
        });
        setSelectedImage(null);
        setEditingMealId(null);

        const response = await api.get('/meals/chef/my-meals');
        setMeals(response.data.meals);
        setShowForm(false);
    } catch (err) {
        setError(err.response?.data?.message || 'Could not add meal.');
    }
    };

    const handleToggleAvailability = async (meal) => {
    try {
        await api.patch(`/meals/${meal._id}/availability`, {
        isAvailable: !meal.isAvailable,
        });

        const response = await api.get('/meals/chef/my-meals');
        setMeals(response.data.meals);
    } catch (err) {
        setError('Could not update meal availability.');
    }
    };

    const handleDeleteMeal = async (mealId) => {
    const confirmed = window.confirm(
        'Are you sure you want to delete this dish?'
    );

    if (!confirmed) return;

    try {
        await api.delete(`/meals/${mealId}`);

        setMeals(meals.filter((meal) => meal._id !== mealId));
        setSuccess('Meal deleted successfully!');
    } catch (err) {
        setError('Could not delete meal.');
    }
    };

  useEffect(() => {
    const fetchMeals = async () => {
      try {
        const response = await api.get('/meals/chef/my-meals');
        setMeals(response.data.meals);
      } catch (err) {
        setError('Could not load your meals.');
      } finally {
        setMealsLoading(false);
      }
    };

    if (isAuthenticated && user?.role === 'chef') {
      fetchMeals();
    }
  }, [isAuthenticated, user]);

  if (loading) {
    return <p className="text-center py-12">Loading...</p>;
  }

  if (!isAuthenticated) {
    return <Navigate to="/login" replace />;
  }

  if (user.role !== 'chef') {
    return <Navigate to="/" replace />;
  }

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <h1 className="text-3xl font-bold">
        Chef Dashboard
      </h1>

      <p className="text-gray-600 mt-2">
        Welcome, {user.name}!
      </p>

      <div className="bg-white rounded-xl shadow-md border p-6 mt-8">
        <h2 className="text-xl font-semibold">
          Manage Your Meals
        </h2>

        <button
        onClick={() => setShowForm(!showForm)}
        className="mt-4 bg-[#6F4E37] text-white px-5 py-2 rounded-lg hover:bg-[#583C29]"
        >
        {showForm ? 'Close Form' : '+ Add New Dish'}
        </button>

        {showForm && (
        <form onSubmit={handleSubmit} className="mt-6 space-y-4">

            <div>
            <label className="block font-medium mb-1">Dish Name</label>
            <input
                type="text"
                name="name"
                value={formData.name}
                onChange={handleChange}
                required
                minLength={3}
                className="w-full border rounded-lg p-3"
                placeholder="Enter dish name"
            />
            </div>

            <div>
            <label className="block font-medium mb-1">Description</label>
            <textarea
                name="description"
                value={formData.description}
                onChange={handleChange}
                className="w-full border rounded-lg p-3"
                placeholder="Describe your dish"
            />
            </div>

            <div>
            <label className="block font-medium mb-1">Dish Image</label>
            <input
                type="file"
                accept="image/jpeg,image/png,image/webp"
                onChange={(e) => setSelectedImage(e.target.files[0])}
                className="w-full border rounded-lg p-3"
            />
            <p className="text-sm text-gray-500 mt-1">
                Upload JPG, PNG or WEBP (maximum 5 MB).
            </p>
            </div>

            <div>
            <label className="block font-medium mb-1">Cuisine</label>
            <select
                name="cuisine"
                value={formData.cuisine}
                onChange={handleChange}
                className="w-full border rounded-lg p-3"
            >
                {['South Indian', 'North Indian', 'Maharashtrian',
                'Bengali', 'Gujarati', 'Punjabi', 'Rajasthani',
                'Kerala', 'Goan', 'Hyderabadi', 'Continental',
                'Chinese', 'Other'].map((item) => (
                <option key={item} value={item}>{item}</option>
                ))}
            </select>
            </div>

            <div>
            <label className="block font-medium mb-1">Category</label>
            <select
                name="category"
                value={formData.category}
                onChange={handleChange}
                className="w-full border rounded-lg p-3"
            >
                {['Lunch Thalis', 'Dinner Combos', 'Healthy Millet Bowls',
                'Breakfast Tiffins', 'High-Protein Home Meals',
                'Festive Specials', 'Snacks', 'Desserts'].map((item) => (
                <option key={item} value={item}>{item}</option>
                ))}
            </select>
            </div>

            <div>
            <label className="block font-medium mb-1">Diet Type</label>
            <select
                name="dietType"
                value={formData.dietType}
                onChange={handleChange}
                className="w-full border rounded-lg p-3"
            >
                <option value="veg">Vegetarian</option>
                <option value="non-veg">Non-Vegetarian</option>
                <option value="vegan">Vegan</option>
                <option value="jain">Jain</option>
            </select>
            </div>

            <div>
            <label className="block font-medium mb-1">Price (₹)</label>
            <input
                type="number"
                name="price"
                value={formData.price}
                onChange={handleChange}
                required
                min="1"
                className="w-full border rounded-lg p-3"
                placeholder="Enter price"
            />
            </div>

            <div>
            <label className="block font-medium mb-1">
                Discounted Price (Optional)
            </label>
            <input
                type="number"
                name="discountedPrice"
                value={formData.discountedPrice}
                onChange={handleChange}
                min="0"
                className="w-full border rounded-lg p-3"
                placeholder="Enter discounted price"
            />
            </div>

            <button
            type="submit"
            className="bg-[#6F4E37] text-white px-6 py-3 rounded-lg hover:bg-[#583C29]"
            >
            {editingMealId ? 'Save Changes' : 'Add Dish'}
            </button>

        </form>
        )}


        <p className="text-gray-600 mt-2">
          Add new dishes and manage your homemade meal menu.
        </p>

        {success && (
            <p className="text-green-600 mt-3">{success}</p>
        )}

        {error && (
            <p className="text-red-600 mt-3">{error}</p>
        )}

        {mealsLoading ? (
          <p className="mt-6">Loading your meals...</p>
        ) : error ? (
          <p className="mt-6 text-red-600">{error}</p>
        ) : meals.length === 0 ? (
          <p className="mt-6 text-gray-500">
            You haven't added any meals yet.
          </p>
        ) : (
          <div className="mt-6 space-y-4">
            {meals.map((meal) => (
              <div key={meal._id} className="border rounded-lg p-4">
                <h3 className="font-semibold">{meal.name}</h3>
                    <button
                    onClick={() => {
                        setEditingMealId(meal._id);
                        setFormData({
                        name: meal.name,
                        description: meal.description || '',
                        cuisine: meal.cuisine,
                        category: meal.category,
                        dietType: meal.dietType,
                        price: meal.price,
                        discountedPrice: meal.discountedPrice || '',
                        });

                        setShowForm(true);
                    }}
                    className="mt-3 text-sm text-[#6F4E37] font-medium hover:underline"
                    >
                    Edit
                    </button>

                    <button
                    onClick={() => handleToggleAvailability(meal)}
                    className="mt-3 ml-4 text-sm text-blue-600 font-medium hover:underline"
                    >
                    {meal.isAvailable ? 'Mark Unavailable' : 'Mark Available'}
                    </button>

                    <button
                    onClick={() => handleDeleteMeal(meal._id)}
                    className="mt-3 ml-4 text-sm text-red-600 font-medium hover:underline"
                    >
                    Delete
                    </button>

                <p className="text-gray-600">₹{meal.price}</p>
                <p className="text-sm text-gray-500">
                  {meal.isAvailable ? 'Available' : 'Unavailable'}
                </p>
              </div>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}
