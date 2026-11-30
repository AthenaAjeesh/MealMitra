import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X, ShoppingBag, CalendarHeart, ChefHat, LogIn } from 'lucide-react';
import MealMitraLogo from './MealMitraLogo';

const navLinks = [
  { to: '/', label: 'Home' },
  { to: '/meals', label: 'Explore Meals' },
  { to: '/plans', label: 'Meal Plans' },
];

export default function Navbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const linkClasses = ({ isActive }) =>
    `text-sm font-medium transition-colors duration-150 ${
      isActive
        ? 'text-[#6F4E37] font-semibold'
        : 'text-[#2F2924]/80 hover:text-[#6F4E37]'
    }`;

  return (
    <header className="sticky top-0 z-40 border-b border-[#E8DFD1] bg-[#FFFDF9]/95 backdrop-blur-md">
      <div className="mx-auto flex max-w-7xl items-center justify-between px-4 py-3.5 sm:px-6 lg:px-8">
        <MealMitraLogo />

        {/* Desktop navigation */}
        <nav className="hidden items-center gap-8 md:flex" aria-label="Main navigation">
          {navLinks.map((item) => (
            <NavLink key={item.to} to={item.to} className={linkClasses} end={item.to === '/'}>
              {item.label}
            </NavLink>
          ))}
        </nav>

        {/* Desktop actions */}
        <div className="hidden items-center gap-3 md:flex">
          <Link
            to="/cart"
            className="inline-flex items-center gap-2 rounded-full border border-[#E8DFD1] bg-[#F7F3EC] px-4 py-2 text-sm font-medium text-[#2F2924] transition hover:border-[#6F4E37]/40 hover:bg-[#EFE8DC]"
          >
            <ShoppingBag className="h-4 w-4 text-[#6F4E37]" />
            <span>Cart</span>
          </Link>

          <Link
            to="/login"
            className="inline-flex items-center gap-2 rounded-full px-4 py-2 text-sm font-medium text-[#6F4E37] transition hover:bg-[#F7F3EC]"
          >
            <LogIn className="h-4 w-4" />
            <span>Sign In</span>
          </Link>

          <Link
            to="/register"
            className="inline-flex items-center gap-2 rounded-full bg-[#6F4E37] px-5 py-2 text-sm font-semibold text-[#FFFDF9] shadow-sm transition hover:bg-[#583C29]"
          >
            <span>Get Started</span>
          </Link>
        </div>

        {/* Mobile menu toggle */}
        <button
          type="button"
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="inline-flex items-center justify-center rounded-xl border border-[#E8DFD1] bg-[#FFFDF9] p-2 text-[#2F2924] md:hidden"
          aria-label={mobileMenuOpen ? 'Close navigation menu' : 'Open navigation menu'}
          aria-expanded={mobileMenuOpen}
        >
          {mobileMenuOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
        </button>
      </div>

      {/* Mobile navigation drawer */}
      {mobileMenuOpen && (
        <div className="border-t border-[#E8DFD1] bg-[#FFFDF9] px-4 py-4 md:hidden">
          <nav className="flex flex-col gap-3" aria-label="Mobile navigation">
            {navLinks.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.to === '/'}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `rounded-xl px-3 py-2.5 text-sm font-medium ${
                    isActive
                      ? 'bg-[#F7F3EC] text-[#6F4E37] font-semibold'
                      : 'text-[#2F2924] hover:bg-[#F7F3EC]'
                  }`
                }
              >
                {item.label}
              </NavLink>
            ))}

            <div className="my-1 border-t border-[#E8DFD1]" />

            <Link
              to="/cart"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-[#2F2924] hover:bg-[#F7F3EC]"
            >
              <ShoppingBag className="h-4 w-4 text-[#6F4E37]" />
              <span>View Cart</span>
            </Link>
            <Link
              to="/plans"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-[#2F2924] hover:bg-[#F7F3EC]"
            >
              <CalendarHeart className="h-4 w-4 text-[#7A9275]" />
              <span>Meal Subscriptions</span>
            </Link>
            <Link
              to="/register"
              onClick={() => setMobileMenuOpen(false)}
              className="flex items-center gap-2.5 rounded-xl px-3 py-2.5 text-sm font-medium text-[#2F2924] hover:bg-[#F7F3EC]"
            >
              <ChefHat className="h-4 w-4 text-[#6F4E37]" />
              <span>Join as Customer or Home Chef</span>
            </Link>

            <div className="mt-2 grid grid-cols-2 gap-2.5">
              <Link
                to="/login"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl border border-[#6F4E37] py-2.5 text-center text-sm font-semibold text-[#6F4E37]"
              >
                Sign In
              </Link>
              <Link
                to="/register"
                onClick={() => setMobileMenuOpen(false)}
                className="rounded-xl bg-[#6F4E37] py-2.5 text-center text-sm font-semibold text-[#FFFDF9]"
              >
                Register
              </Link>
            </div>
          </nav>
        </div>
      )}
    </header>
  );
}
