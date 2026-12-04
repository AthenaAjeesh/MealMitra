
import { useEffect, useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import api from '../services/api';

export default function MealsPage() {
  const [searchParams, setSearchParams] = useSearchParams();

  const [meals, setMeals] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  const [search, setSearch] = useState(
    searchParams.get('search') || ''
  );

  const cuisine = searchParams.get('cuisine') || '';
  const category = searchParams.get('category') || '';
  const dietType = searchParams.get('dietType') || '';

  useEffect(() => {
    setSearch(searchParams.get('search') || '');
  }, [searchParams]);

  useEffect(() => {
    const fetchMeals = async () => {
      try {
        setLoading(true);
        setError('');

        const params = {};

        if (searchParams.get('search')) {
          params.search = searchParams.get('search');
        }

        if (cuisine) params.cuisine = cuisine;
        if (category) params.category = category;
        if (dietType) params.dietType = dietType;

        const response = await api.get('/meals', { params });
        setMeals(response.data.meals);
      } catch (err) {
        setError(
          err.response?.data?.message || 'Failed to load meals.'
        );
      } finally {
        setLoading(false);
      }
    };

    fetchMeals();
  }, [searchParams, cuisine, category, dietType]);

  const handleSearch = (event) => {
    event.preventDefault();

    const newParams = new URLSearchParams(searchParams);

    if (search.trim()) {
      newParams.set('search', search.trim());
    } else {
      newParams.delete('search');
    }

    setSearchParams(newParams);
  };

  const handleFilter = (name, value) => {
    const newParams = new URLSearchParams(searchParams);

    if (value) {
      newParams.set(name, value);
    } else {
      newParams.delete(name);
    }

    setSearchParams(newParams);
  };

  const clearFilters = () => {
    setSearch('');
    setSearchParams({});
  };

  return (
    <div className="max-w-7xl mx-auto px-6 py-12">
      <h1 className="text-3xl font-bold mb-2">
        Explore Homemade Meals
      </h1>

      <p className="text-gray-600 mb-8">
        Fresh, delicious meals prepared by home chefs.
      </p>

      <form
        onSubmit={handleSearch}
        className="flex flex-col sm:flex-row gap-3 mb-5"
      >
        <input
          type="text"
          value={search}
          onChange={(event) => setSearch(event.target.value)}
          placeholder="Search for meals..."
          className="flex-1 border rounded-lg px-4 py-3"
        />

        <button
          type="submit"
          className="bg-amber-800 text-white px-6 py-3 rounded-lg"
        >
          Search
        </button>
      </form>

      <div className="flex flex-wrap gap-3 mb-8">
        <select
          value={cuisine}
          onChange={(event) =>
            handleFilter('cuisine', event.target.value)
          }
          className="border rounded-lg px-4 py-2"
        >
          <option value="">All Cuisines</option>
          <option value="South Indian">South Indian</option>
          <option value="North Indian">North Indian</option>
          <option value="Kerala">Kerala</option>
          <option value="Punjabi">Punjabi</option>
        </select>

        <select
          value={category}
          onChange={(event) =>
            handleFilter('category', event.target.value)
          }
          className="border rounded-lg px-4 py-2"
        >
          <option value="">All Categories</option>
          <option value="Lunch Thalis">Lunch Thalis</option>
          <option value="Dinner Combos">Dinner Combos</option>
          <option value="Breakfast Tiffins">Breakfast Tiffins</option>
          <option value="Healthy Millet Bowls">Healthy Millet Bowls</option>
        </select>

        <select
          value={dietType}
          onChange={(event) =>
            handleFilter('dietType', event.target.value)
          }
          className="border rounded-lg px-4 py-2"
        >
          <option value="">All Food Types</option>
          <option value="veg">Vegetarian</option>
          <option value="non-veg">Non-Vegetarian</option>
          <option value="vegan">Vegan</option>
        </select>

        <button
          type="button"
          onClick={clearFilters}
          className="text-amber-800 underline px-2"
        >
          Clear Filters
        </button>
      </div>

      {loading ? (
        <p className="text-center py-12">Loading meals...</p>
      ) : error ? (
        <p className="text-center py-12 text-red-600">{error}</p>
      ) : meals.length === 0 ? (
        <p className="text-center py-12">
          No meals found. Try changing your search or filters.
        </p>
      ) : (
        <>
          <p className="text-gray-500 mb-5">
            Showing {meals.length} meals
          </p>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {meals.map((meal) => (
              <div
                key={meal._id}
                className="bg-white rounded-xl shadow-md overflow-hidden border"
              >
                {meal.images?.[0] ? (
                  <img
                    src={meal.images[0]}
                    alt={meal.name}
                    className="w-full h-48 object-cover"
                  />
                ) : (
                  <div className="w-full h-48 bg-gray-100 flex items-center justify-center text-gray-400">
                    No image available
                  </div>
                )}

                <div className="p-5">
                  <h2 className="text-xl font-semibold">
                    {meal.name}
                  </h2>

                  <p className="text-gray-500 text-sm mt-1">
                    {meal.cuisine} · {meal.category}
                  </p>

                  <p className="text-gray-600 mt-3">
                    {meal.description}
                  </p>

                  <p className="font-bold text-lg mt-4">
                    ₹{meal.discountedPrice || meal.price}
                  </p>

                  <p className="text-sm text-gray-500 mt-1">
                    Prepared by {meal.chef?.name || 'Home Chef'}
                  </p>

                  <span className="inline-block mt-3 px-3 py-1 bg-green-100 text-green-700 rounded-full text-sm">
                    {meal.dietType}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </>
      )}
    </div>
  );
}
