import { Link } from 'react-router-dom';
import { ArrowLeft, Layers } from 'lucide-react';

export default function StageRoadmapPage({ title, stageLabel, description }) {
  return (
    <section className="mx-auto max-w-3xl px-4 py-16 sm:px-6">
      <div className="rounded-3xl border border-[#E8DFD1] bg-[#FFFDF9] p-8 text-center shadow-xs sm:p-10">
        <div className="mx-auto inline-flex h-12 w-12 items-center justify-center rounded-2xl bg-[#E9EFE7] text-[#4F654B]">
          <Layers className="h-6 w-6" />
        </div>
        <p className="mt-4 text-xs font-semibold uppercase tracking-wider text-[#7A9275]">
          {stageLabel}
        </p>
        <h1 className="mt-2 font-serif text-3xl font-bold text-[#2F2924]">{title}</h1>
        <p className="mx-auto mt-3 max-w-lg text-sm leading-relaxed text-[#6E6259] sm:text-base">
          {description}
        </p>
        <div className="mt-7">
          <Link
            to="/"
            className="inline-flex items-center gap-2 rounded-full bg-[#6F4E37] px-6 py-2.5 text-sm font-semibold text-[#FFFDF9] transition hover:bg-[#583C29]"
          >
            <ArrowLeft className="h-4 w-4" />
            <span>Back to Home</span>
          </Link>
        </div>
      </div>
    </section>
  );
}
