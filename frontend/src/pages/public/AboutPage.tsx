import { PawPrint, ShieldCheck, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { APP_ROUTES } from '@/constants';

export function AboutPage() {
  return (
    <div className="mx-auto max-w-4xl px-4 py-12 sm:px-6 lg:px-8">
      <div className="rounded-3xl border border-[#EAE4D8] bg-white p-8 shadow-sm sm:p-10">
        <span className="inline-flex items-center gap-1.5 rounded-full bg-[#E5EFE7] px-3 py-1 text-xs font-semibold text-[#36745B]">
          <PawPrint className="h-3.5 w-3.5" />
          About PetConnect
        </span>
        <h1 className="mt-4 font-heading text-3xl font-bold text-[#24352C]">
          Connecting Loving Homes with Rescued Dogs &amp; Cats
        </h1>
        <p className="mt-4 text-sm leading-relaxed text-[#586A60] sm:text-base">
          PetConnect is an intelligent pet adoption platform designed to reduce adoption mismatches
          by pairing transparent animal profiles with lifestyle-based recommendations.
        </p>

        <div className="mt-8 grid gap-5 sm:grid-cols-2">
          <div className="rounded-2xl bg-[#FAF7F2] p-5">
            <Sparkles className="h-5 w-5 text-[#36745B]" />
            <h2 className="mt-3 font-heading text-base font-semibold text-[#24352C]">
              Advisory Smart Matching
            </h2>
            <p className="mt-1.5 text-sm text-[#586A60]">
              Compatibility scores highlight pets that align with your home and routine—always
              paired with human shelter review.
            </p>
          </div>
          <div className="rounded-2xl bg-[#FAF7F2] p-5">
            <ShieldCheck className="h-5 w-5 text-[#36745B]" />
            <h2 className="mt-3 font-heading text-base font-semibold text-[#24352C]">
              Honest Pet Profiles
            </h2>
            <p className="mt-1.5 text-sm text-[#586A60]">
              When health or compatibility history is unknown, we state it clearly so adopters can
              make informed decisions.
            </p>
          </div>
        </div>

        <div className="mt-8">
          <Button asChild>
            <Link to={APP_ROUTES.PETS}>Explore Adoptable Pets</Link>
          </Button>
        </div>
      </div>
    </div>
  );
}
