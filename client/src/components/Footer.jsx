import { Link } from 'react-router-dom';
import { Mail, MapPin, Phone, HeartHandshake } from 'lucide-react';
import MealMitraLogo from './MealMitraLogo';

const CURRENT_YEAR = new Date().getFullYear();

export default function Footer() {
  return (
    <footer className="border-t border-[#E8DFD1] bg-[#FFFDF9] text-[#2F2924]">
      <div className="mx-auto max-w-7xl px-4 py-12 sm:px-6 lg:px-8">
        <div className="grid gap-10 md:grid-cols-2 lg:grid-cols-4">
          {/* Brand Summary */}
          <div className="space-y-4">
            <MealMitraLogo />
            <p className="text-sm leading-relaxed text-[#6E6259]">
              Connecting students and working professionals with trusted local home chefs
              for affordable, hygienic, and comforting home-cooked meals every day.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#E9EFE7] px-3 py-1.5 text-xs font-medium text-[#4F654B]">
              <HeartHandshake className="h-3.5 w-3.5" />
              <span>Freshly cooked in neighbourhood home kitchens</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#6F4E37]">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#6E6259]">
              <li>
                <Link to="/meals" className="transition hover:text-[#6F4E37]">
                  Browse Homemade Meals
                </Link>
              </li>
              <li>
                <Link to="/plans" className="transition hover:text-[#6F4E37]">
                  Daily, Weekly & Monthly Plans
                </Link>
              </li>
              <li>
                <Link to="/meals?cuisine=South+Indian" className="transition hover:text-[#6F4E37]">
                  Taste of Home Cuisines
                </Link>
              </li>
              <li>
                <Link to="/register" className="transition hover:text-[#6F4E37]">
                  Become a Home Chef
                </Link>
              </li>
            </ul>
          </div>

          {/* Customer Support */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#6F4E37]">
              Account
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm text-[#6E6259]">
              <li>
                <Link to="/login" className="transition hover:text-[#6F4E37]">
                  Customer & Chef Login
                </Link>
              </li>
              <li>
                <Link to="/register" className="transition hover:text-[#6F4E37]">
                  Create an Account
                </Link>
              </li>
              <li>
                <Link to="/cart" className="transition hover:text-[#6F4E37]">
                  Your Meal Cart
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-semibold uppercase tracking-wider text-[#6F4E37]">
              Contact Us
            </h3>
            <ul className="mt-4 space-y-3 text-sm text-[#6E6259]">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#7A9275]" />
                <span>Basavanagudi, Bengaluru, Karnataka 560004</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#7A9275]" />
                <span>+91 80 4123 8890</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#7A9275]" />
                <span>care@mealmitra.in</span>
              </li>
            </ul>
          </div>
        </div>

        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-[#E8DFD1] pt-6 text-xs text-[#6E6259] sm:flex-row">
          <p>© {CURRENT_YEAR} MealMitra. Homemade meals. A little taste of home.</p>
          <p>Built with care on the MERN Stack</p>
        </div>
      </div>
    </footer>
  );
}
