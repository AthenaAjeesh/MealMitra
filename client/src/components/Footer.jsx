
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
            <p className="text-sm leading-relaxed text-[#51463E]">
              Connecting students and working professionals with trusted local home chefs
              for affordable, hygienic, and comforting home-cooked meals every day.
            </p>
            <div className="inline-flex items-center gap-2 rounded-full bg-[#E9EFE7] px-3 py-1.5 text-xs font-medium text-[#3F563C]">
              <HeartHandshake className="h-3.5 w-3.5" />
              <span>Freshly cooked in neighbourhood home kitchens</span>
            </div>
          </div>

          {/* Quick Links */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#6F4E37]">
              Explore
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm font-medium text-[#51463E]">
              <li>
                <Link to="/meals" className="transition-colors hover:text-[#A0522D]">
                  Browse Homemade Meals
                </Link>
              </li>
              <li>
                <Link to="/plans" className="transition-colors hover:text-[#A0522D]">
                  Daily, Weekly & Monthly Plans
                </Link>
              </li>
              <li>
                <Link to="/meals?cuisine=South+Indian" className="transition-colors hover:text-[#A0522D]">
                  Taste of Home Cuisines
                </Link>
              </li>
              <li>
                <Link to="/register" className="transition-colors hover:text-[#A0522D]">
                  Become a Home Chef
                </Link>
              </li>
            </ul>
          </div>

          {/* Account */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#6F4E37]">
              Account
            </h3>
            <ul className="mt-4 space-y-2.5 text-sm font-medium text-[#51463E]">
              <li>
                <Link to="/login" className="transition-colors hover:text-[#A0522D]">
                  Customer & Chef Login
                </Link>
              </li>
              <li>
                <Link to="/register" className="transition-colors hover:text-[#A0522D]">
                  Create an Account
                </Link>
              </li>
              <li>
                <Link to="/cart" className="transition-colors hover:text-[#A0522D]">
                  Your Meal Cart
                </Link>
              </li>
            </ul>
          </div>

          {/* Contact */}
          <div>
            <h3 className="text-sm font-bold uppercase tracking-wider text-[#6F4E37]">
              Contact Us
            </h3>
            <ul className="mt-4 space-y-3 text-sm font-medium text-[#51463E]">
              <li className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[#607B59]" />
                <span>Basavanagudi, Bengaluru, Karnataka 560004</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Phone className="h-4 w-4 shrink-0 text-[#607B59]" />
                <span>+91 80 4123 8890</span>
              </li>
              <li className="flex items-center gap-2.5">
                <Mail className="h-4 w-4 shrink-0 text-[#607B59]" />
                <span>care@mealmitra.in</span>
              </li>
            </ul>
          </div>
        </div>

        {/* Copyright */}
        <div className="mt-10 flex flex-col items-center justify-between gap-4 border-t border-[#E8DFD1] pt-6 text-xs font-medium text-[#51463E] sm:flex-row">
          <p>© {CURRENT_YEAR} MealMitra. Homemade meals. A little taste of home.</p>
          <p>Built with care on the MERN Stack</p>
        </div>
      </div>
    </footer>
  );
}
