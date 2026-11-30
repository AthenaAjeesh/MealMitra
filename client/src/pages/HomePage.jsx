import { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import api from '../services/api';
import {
  Search,
  Sparkles,
  Utensils,
  CalendarCheck2,
  Truck,
  ShieldCheck,
  Leaf,
  Clock,
  Wallet,
  ArrowRight,
  Star,
  MapPin,
} from 'lucide-react';

const REGIONAL_CUISINES = [
  {
    name: 'South Indian',
    subtitle: 'Sambar, rasam, curd rice & crisp dosas',
    tag: 'Comfort Staples',
  },
  {
    name: 'North Indian',
    subtitle: 'Phulkas, dal tadka, rajma chawal & paneer',
    tag: 'Everyday Thalis',
  },
  {
    name: 'Maharashtrian',
    subtitle: 'Puran poli, varan bhaat, pithla & bhakri',
    tag: 'Homestyle Classics',
  },
  {
    name: 'Bengali',
    subtitle: 'Shukto, alu posto, kosha & steamed rice',
    tag: 'Regional Specials',
  },
];

const POPULAR_CATEGORIES = [
  'Lunch Thalis',
  'Dinner Combos',
  'Healthy Millet Bowls',
  'Breakfast Tiffins',
  'High-Protein Home Meals',
  'Festive Specials',
];

const HOW_IT_WORKS = [
  {
    step: '01',
    icon: Utensils,
    title: 'Discover Home Kitchens',
    description:
      'Browse daily menus prepared by verified neighbourhood home chefs using fresh, everyday ingredients.',
  },
  {
    step: '02',
    icon: CalendarCheck2,
    title: 'Order Once or Subscribe',
    description:
      'Place a single meal order or choose a flexible Daily, Weekly, or Monthly meal plan with pause control.',
  },
  {
    step: '03',
    icon: Truck,
    title: 'Delivered Warm on Time',
    description:
      'Pick your preferred delivery date and time slot, and track your meal from kitchen prep to your doorstep.',
  },
];

const WHY_CHOOSE_US = [
  {
    icon: Leaf,
    title: 'Zero Restaurant Excess',
    description: 'Lighter oil, balanced spices, and mindful home-style cooking suitable for everyday eating.',
  },
  {
    icon: Wallet,
    title: 'Student & Pro Friendly',
    description: 'Transparent pricing and subscription savings designed for hostels, PGs, and busy workweeks.',
  },
  {
    icon: Clock,
    title: 'Flexible Pause & Resume',
    description: 'Travelling home for the weekend? Pause your active meal plan anytime with a single tap.',
  },
  {
    icon: ShieldCheck,
    title: 'Verified Home Chefs',
    description: 'Every home kitchen is reviewed for cleanliness, hygiene standards, and consistent taste.',
  },
];

const PLAN_HIGHLIGHTS = [
  {
    name: 'Daily Meal Plan',
    duration: '1 Day Trial',
    meals: '2 Meals (Lunch + Dinner)',
    price: '₹199',
    badge: 'Flexible Start',
    benefits: ['Choose veg or non-veg', 'Same-day slot selection', 'Ideal for busy days'],
  },
  {
    name: 'Weekly Meal Plan',
    duration: '7 Days',
    meals: '14 Home-Cooked Meals',
    price: '₹1,299',
    badge: 'Most Popular',
    benefits: ['Save 12% vs single orders', 'Pause any day effortlessly', 'Priority lunch & dinner slots'],
  },
  {
    name: 'Monthly Meal Plan',
    duration: '30 Days',
    meals: '60 Home-Cooked Meals',
    price: '₹4,799',
    badge: 'Best Value',
    benefits: ['Maximum monthly savings', 'Rotate regional cuisines', 'Dedicated delivery schedule'],
  },
];

const TESTIMONIALS = [
  {
    name: 'Ananya Kulkarni',
    role: 'Engineering Student, Bengaluru',
    quote:
      'Living in a PG made me miss simple varan bhaat and phulkas. MealMitra feels like having a warm tiffin straight from home.',
  },
  {
    name: 'Rohan Deshmukh',
    role: 'Software Engineer, Koramangala',
    quote:
      'The weekly subscription saves me from ordering greasy takeout every night. Pausing meals when I travel is super convenient.',
  },
  {
    name: 'Meenakshi Iyer',
    role: 'Home Chef Partner',
    quote:
      'MealMitra lets me share my traditional South Indian home cooking with students nearby and manage daily orders cleanly.',
  },
];

// Possible values: 'checking' | 'connected' | 'error'
const BACKEND_STATUS_CONFIG = {
  checking: {
    dot: 'bg-amber-400 animate-pulse',
    text: 'text-amber-700',
    badge: 'border-amber-200 bg-amber-50',
    label: 'Connecting to backend…',
  },
  connected: {
    dot: 'bg-[#7A9275]',
    text: 'text-[#4F654B]',
    badge: 'border-[#D1DFCe] bg-[#E9EFE7]',
    label: 'Backend & DB connected',
  },
  error: {
    dot: 'bg-red-400',
    text: 'text-red-700',
    badge: 'border-red-200 bg-red-50',
    label: 'Backend unreachable',
  },
};

function BackendStatusBadge() {
  const [status, setStatus] = useState('checking');
  const [dbName, setDbName] = useState(null);

  useEffect(() => {
    let cancelled = false;
    api
      .get('/health')
      .then((res) => {
        if (cancelled) return;
        const isOk = res.data?.success && res.data?.database?.status === 'connected';
        setStatus(isOk ? 'connected' : 'error');
        setDbName(res.data?.database?.name ?? null);
      })
      .catch(() => {
        if (!cancelled) setStatus('error');
      });
    return () => {
      cancelled = true;
    };
  }, []);

  const cfg = BACKEND_STATUS_CONFIG[status];

  return (
    <span
      className={`inline-flex items-center gap-2 rounded-full border px-3.5 py-1.5 text-xs font-semibold ${cfg.badge} ${cfg.text}`}
      title={status === 'connected' && dbName ? `MongoDB: ${dbName}` : undefined}
    >
      <span className={`h-2 w-2 rounded-full ${cfg.dot}`} />
      {cfg.label}
      {status === 'connected' && dbName && (
        <span className="opacity-60">· {dbName}</span>
      )}
    </span>
  );
}

export default function HomePage() {
  const [searchQuery, setSearchQuery] = useState('');
  const navigate = useNavigate();

  const handleSearch = (event) => {
    event.preventDefault();
    const trimmed = searchQuery.trim();
    navigate(trimmed ? `/meals?search=${encodeURIComponent(trimmed)}` : '/meals');
  };

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-[#E8DFD1] bg-[#FFFDF9]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-14 sm:px-6 md:py-20 lg:grid-cols-12 lg:px-8">
          <div className="space-y-6 lg:col-span-7">
            <div className="flex flex-wrap items-center gap-2">
              <div className="inline-flex items-center gap-2 rounded-full border border-[#E8DFD1] bg-[#F7F3EC] px-3.5 py-1.5 text-xs font-semibold text-[#6F4E37]">
                <Sparkles className="h-3.5 w-3.5 text-[#7A9275]" />
                <span>Freshly prepared by verified local home chefs</span>
              </div>
              <BackendStatusBadge />
            </div>

            <h1 className="font-serif text-4xl font-bold leading-tight tracking-tight text-[#2F2924] sm:text-5xl lg:text-6xl">
              Missing the taste of home?
            </h1>

            <p className="max-w-xl text-base leading-relaxed text-[#6E6259] sm:text-lg">
              Discover freshly prepared homemade meals from local home chefs. Eat better,
              feel closer to home.
            </p>

            {/* Search Bar */}
            <form
              onSubmit={handleSearch}
              className="flex max-w-xl flex-col gap-2.5 rounded-2xl border border-[#E8DFD1] bg-[#F7F3EC] p-2 sm:flex-row sm:items-center"
            >
              <div className="flex flex-1 items-center gap-2.5 px-3">
                <Search className="h-5 w-5 shrink-0 text-[#6F4E37]" />
                <input
                  type="text"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  placeholder="Search homestyle thali, rajma chawal, dosa..."
                  className="w-full bg-transparent py-2 text-sm text-[#2F2924] placeholder:text-[#6E6259]/70 focus:outline-none"
                  aria-label="Search homemade meals"
                />
              </div>
              <button
                type="submit"
                className="rounded-xl bg-[#6F4E37] px-5 py-2.5 text-sm font-semibold text-[#FFFDF9] transition hover:bg-[#583C29]"
              >
                Find Meals
              </button>
            </form>

            {/* Primary & Secondary CTA */}
            <div className="flex flex-wrap items-center gap-3.5 pt-1">
              <Link
                to="/meals"
                className="inline-flex items-center gap-2 rounded-full bg-[#6F4E37] px-6 py-3 text-sm font-semibold text-[#FFFDF9] shadow-sm transition hover:bg-[#583C29]"
              >
                <span>Explore Meals</span>
                <ArrowRight className="h-4 w-4" />
              </Link>
              <Link
                to="/plans"
                className="inline-flex items-center gap-2 rounded-full border border-[#6F4E37]/30 bg-[#FFFDF9] px-6 py-3 text-sm font-semibold text-[#6F4E37] transition hover:border-[#6F4E37] hover:bg-[#F7F3EC]"
              >
                <span>View Meal Plans</span>
              </Link>
            </div>
          </div>

          {/* Warm Editorial Showcase Card */}
          <div className="lg:col-span-5">
            <div className="relative rounded-3xl border border-[#E8DFD1] bg-[#F7F3EC] p-4 shadow-sm">
              <img
                src="https://images.unsplash.com/photo-1585937421612-70a008356fbe?auto=format&fit=crop&w=900&q=80"
                alt="Traditional homemade Indian thali served fresh"
                className="h-72 w-full rounded-2xl object-cover sm:h-80"
              />
              <div className="mt-4 flex items-center justify-between rounded-2xl bg-[#FFFDF9] px-4 py-3 border border-[#E8DFD1]">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wider text-[#7A9275]">
                    Daily Tiffin Promise
                  </p>
                  <p className="mt-0.5 text-sm font-semibold text-[#2F2924]">
                    Cooked fresh 2 hours before delivery
                  </p>
                </div>
                <span className="inline-flex items-center gap-1 rounded-full bg-[#E9EFE7] px-3 py-1 text-xs font-semibold text-[#4F654B]">
                  <MapPin className="h-3.5 w-3.5" />
                  Local Chefs
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Popular Categories */}
      <section className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#7A9275]">
              Curated For Everyday Cravings
            </p>
            <h2 className="mt-1 font-serif text-2xl font-bold text-[#2F2924] sm:text-3xl">
              Popular Meal Categories
            </h2>
          </div>
          <Link
            to="/meals"
            className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6F4E37] hover:underline"
          >
            <span>See full menu</span>
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        <div className="mt-6 flex flex-wrap gap-3">
          {POPULAR_CATEGORIES.map((category) => (
            <Link
              key={category}
              to={`/meals?category=${encodeURIComponent(category)}`}
              className="rounded-full border border-[#E8DFD1] bg-[#FFFDF9] px-5 py-2.5 text-sm font-medium text-[#2F2924] shadow-xs transition hover:-translate-y-0.5 hover:border-[#6F4E37] hover:text-[#6F4E37]"
            >
              {category}
            </Link>
          ))}
        </div>
      </section>

      {/* Taste of Home — Regional Cuisine Explorer */}
      <section className="border-y border-[#E8DFD1] bg-[#FFFDF9] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#7A9275]">
              Taste of Home
            </p>
            <h2 className="mt-1 font-serif text-2xl font-bold text-[#2F2924] sm:text-3xl">
              Explore regional kitchens from across India
            </h2>
            <p className="mt-2 text-sm text-[#6E6259] sm:text-base">
              Pick the flavours you grew up with—prepared authentically by home chefs from each region.
            </p>
          </div>

          <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
            {REGIONAL_CUISINES.map((cuisine) => (
              <Link
                key={cuisine.name}
                to={`/meals?cuisine=${encodeURIComponent(cuisine.name)}`}
                className="group flex flex-col justify-between rounded-2xl border border-[#E8DFD1] bg-[#F7F3EC] p-5 transition hover:-translate-y-1 hover:border-[#6F4E37]/50 hover:shadow-md"
              >
                <div>
                  <span className="inline-block rounded-full bg-[#E9EFE7] px-3 py-1 text-xs font-semibold text-[#4F654B]">
                    {cuisine.tag}
                  </span>
                  <h3 className="mt-4 font-serif text-xl font-bold text-[#2F2924] group-hover:text-[#6F4E37]">
                    {cuisine.name}
                  </h3>
                  <p className="mt-1.5 text-sm text-[#6E6259]">{cuisine.subtitle}</p>
                </div>
                <span className="mt-5 inline-flex items-center gap-1.5 text-xs font-semibold text-[#6F4E37]">
                  Browse {cuisine.name}
                  <ArrowRight className="h-3.5 w-3.5 transition-transform group-hover:translate-x-1" />
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* How MealMitra Works */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="text-center">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#7A9275]">
            Simple & Reliable
          </p>
          <h2 className="mt-1 font-serif text-2xl font-bold text-[#2F2924] sm:text-3xl">
            How MealMitra Works
          </h2>
        </div>

        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {HOW_IT_WORKS.map((item) => {
            const Icon = item.icon;
            return (
              <div
                key={item.step}
                className="rounded-2xl border border-[#E8DFD1] bg-[#FFFDF9] p-6 shadow-xs"
              >
                <div className="flex items-center justify-between">
                  <span className="inline-flex h-11 w-11 items-center justify-center rounded-xl bg-[#F7F3EC] text-[#6F4E37]">
                    <Icon className="h-5 w-5" />
                  </span>
                  <span className="font-serif text-2xl font-bold text-[#E8DFD1]">
                    {item.step}
                  </span>
                </div>
                <h3 className="mt-5 font-serif text-lg font-bold text-[#2F2924]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm leading-relaxed text-[#6E6259]">
                  {item.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Subscription Highlights */}
      <section className="border-y border-[#E8DFD1] bg-[#FFFDF9] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#7A9275]">
                Stress-Free Daily Dining
              </p>
              <h2 className="mt-1 font-serif text-2xl font-bold text-[#2F2924] sm:text-3xl">
                Flexible Meal Subscription Plans
              </h2>
            </div>
            <Link
              to="/plans"
              className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#6F4E37] hover:underline"
            >
              <span>Compare all plans</span>
              <ArrowRight className="h-4 w-4" />
            </Link>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {PLAN_HIGHLIGHTS.map((plan) => (
              <div
                key={plan.name}
                className="flex flex-col justify-between rounded-2xl border border-[#E8DFD1] bg-[#F7F3EC] p-6"
              >
                <div>
                  <span className="inline-block rounded-full bg-[#E9EFE7] px-3 py-1 text-xs font-semibold text-[#4F654B]">
                    {plan.badge}
                  </span>
                  <h3 className="mt-4 font-serif text-xl font-bold text-[#2F2924]">
                    {plan.name}
                  </h3>
                  <p className="mt-1 text-xs font-medium text-[#6E6259]">
                    {plan.duration} • {plan.meals}
                  </p>
                  <p className="mt-4 font-serif text-3xl font-bold text-[#6F4E37]">
                    {plan.price}
                  </p>

                  <ul className="mt-5 space-y-2 text-sm text-[#2F2924]/85">
                    {plan.benefits.map((benefit) => (
                      <li key={benefit} className="flex items-center gap-2">
                        <span className="h-1.5 w-1.5 rounded-full bg-[#7A9275]" />
                        <span>{benefit}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <Link
                  to="/plans"
                  className="mt-6 block rounded-xl bg-[#6F4E37] py-2.5 text-center text-sm font-semibold text-[#FFFDF9] transition hover:bg-[#583C29]"
                >
                  Choose {plan.name.split(' ')[0]} Plan
                </Link>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Why Choose MealMitra */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="max-w-2xl">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#7A9275]">
            Built For Everyday Health
          </p>
          <h2 className="mt-1 font-serif text-2xl font-bold text-[#2F2924] sm:text-3xl">
            Why Choose MealMitra?
          </h2>
        </div>

        <div className="mt-8 grid gap-5 sm:grid-cols-2 lg:grid-cols-4">
          {WHY_CHOOSE_US.map((feature) => {
            const Icon = feature.icon;
            return (
              <div
                key={feature.title}
                className="rounded-2xl border border-[#E8DFD1] bg-[#FFFDF9] p-5"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#E9EFE7] text-[#4F654B]">
                  <Icon className="h-5 w-5" />
                </span>
                <h3 className="mt-4 font-serif text-base font-bold text-[#2F2924]">
                  {feature.title}
                </h3>
                <p className="mt-1.5 text-sm leading-relaxed text-[#6E6259]">
                  {feature.description}
                </p>
              </div>
            );
          })}
        </div>
      </section>

      {/* Testimonials */}
      <section className="border-t border-[#E8DFD1] bg-[#FFFDF9] py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="text-center">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#7A9275]">
              Community Stories
            </p>
            <h2 className="mt-1 font-serif text-2xl font-bold text-[#2F2924] sm:text-3xl">
              Loved by Students, Professionals & Home Chefs
            </h2>
          </div>

          <div className="mt-8 grid gap-6 md:grid-cols-3">
            {TESTIMONIALS.map((item) => (
              <div
                key={item.name}
                className="flex flex-col justify-between rounded-2xl border border-[#E8DFD1] bg-[#F7F3EC] p-6"
              >
                <div>
                  <div className="flex gap-1 text-[#6F4E37]">
                    {[...Array(5)].map((_, idx) => (
                      <Star key={idx} className="h-4 w-4 fill-current" />
                    ))}
                  </div>
                  <p className="mt-4 text-sm leading-relaxed text-[#2F2924]/90">
                    &ldquo;{item.quote}&rdquo;
                  </p>
                </div>
                <div className="mt-5 border-t border-[#E8DFD1] pt-3">
                  <p className="text-sm font-semibold text-[#2F2924]">{item.name}</p>
                  <p className="text-xs text-[#6E6259]">{item.role}</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
