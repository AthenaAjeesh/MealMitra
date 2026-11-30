import { UtensilsCrossed } from 'lucide-react';
import { Link } from 'react-router-dom';

export default function MealMitraLogo({ size = 'md' }) {
  const iconBox =
    size === 'sm' ? 'h-8 w-8 rounded-lg' : 'h-10 w-10 rounded-xl';
  const textSize = size === 'sm' ? 'text-lg' : 'text-xl';

  return (
    <Link to="/" className="inline-flex items-center gap-2.5 group">
      <span
        className={`${iconBox} bg-[#6F4E37] text-[#FFFDF9] flex items-center justify-center shadow-sm transition-transform duration-200 group-hover:scale-105`}
      >
        <UtensilsCrossed className="h-5 w-5" />
      </span>
      <div className="flex flex-col leading-none">
        <span
          className={`${textSize} font-bold tracking-tight text-[#2F2924] font-serif`}
        >
          MealMitra
        </span>
        <span className="text-[11px] font-medium text-[#7A9275] tracking-wide">
          A little taste of home
        </span>
      </div>
    </Link>
  );
}
