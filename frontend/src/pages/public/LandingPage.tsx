import { useEffect, useState } from 'react';
import { ArrowRight, Heart, PawPrint, PlayCircle, ShieldCheck, Sparkles } from 'lucide-react';
import { Link } from 'react-router-dom';
import { PetCard } from '@/components/pets/PetCard';
import { Button } from '@/components/ui/button';
import { Skeleton } from '@/components/ui/skeleton';
import { APP_ROUTES } from '@/constants';
import { petService } from '@/services/pet.service';
import type { Pet } from '@/types/pet.types';

export function LandingPage() {
  const [featuredPets, setFeaturedPets] = useState<Pet[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    petService
      .getPets({ status: 'AVAILABLE' })
      .then((pets) => setFeaturedPets(pets.slice(0, 4)))
      .finally(() => setLoading(false));
  }, []);

  return (
    <div>
      {/* Hero Section */}
      <section className="relative overflow-hidden border-b border-[#EAE4D8] bg-[#FAF7F2]">
        <div className="mx-auto grid max-w-7xl items-center gap-10 px-4 py-12 sm:px-6 lg:grid-cols-2 lg:px-8 lg:py-20">
          <div className="space-y-6">
            <span className="inline-flex items-center gap-2 rounded-full bg-[#E5EFE7] px-3.5 py-1.5 text-xs font-semibold text-[#24352C]">
              <PawPrint className="h-3.5 w-3.5 text-[#36745B]" />
              Pet Adoption &amp; Smart Matching
            </span>
            <h1 className="font-heading text-4xl font-bold leading-tight text-[#24352C] sm:text-5xl">
              Find the Perfect Pet Companion
            </h1>
            <p className="max-w-xl text-base text-[#586A60] sm:text-lg">
              Discover adoptable dogs and cats and get personalized recommendations based on your
              lifestyle, home environment, and care preferences.
            </p>
            <div className="flex flex-wrap gap-3">
              <Button size="lg" asChild>
                <Link to={APP_ROUTES.FIND_MY_PET}>
                  <Sparkles className="h-4 w-4" />
                  Find Your Match
                  <ArrowRight className="h-4 w-4" />
                </Link>
              </Button>
              <Button size="lg" variant="outline" asChild>
                <Link to={APP_ROUTES.HOW_IT_WORKS}>
                  <PlayCircle className="h-4 w-4 text-[#36745B]" />
                  How It Works
                </Link>
              </Button>
            </div>

            <div className="grid grid-cols-1 gap-3 pt-4 sm:grid-cols-3">
              <div className="flex items-center gap-2.5 text-sm font-medium text-[#24352C]">
                <Heart className="h-5 w-5 text-[#36745B]" />
                Adopt, Don&apos;t Shop
              </div>
              <div className="flex items-center gap-2.5 text-sm font-medium text-[#24352C]">
                <Sparkles className="h-5 w-5 text-[#36745B]" />
                Lifestyle Matching
              </div>
              <div className="flex items-center gap-2.5 text-sm font-medium text-[#24352C]">
                <ShieldCheck className="h-5 w-5 text-[#36745B]" />
                Verified Providers
              </div>
            </div>
          </div>

          <div className="relative">
            <div className="overflow-hidden rounded-3xl border border-[#EAE4D8] bg-[#E5EFE7] p-3 shadow-md">
              <img
                src="https://images.unsplash.com/photo-1450778869180-41d0601e046e?auto=format&fit=crop&w=1100&q=80"
                alt="Happy dog and cat waiting for adoption"
                className="aspect-[4/3] w-full rounded-2xl object-cover"
              />
            </div>
          </div>
        </div>
      </section>

      {/* Featured Pets */}
      <section className="mx-auto max-w-7xl px-4 py-14 sm:px-6 lg:px-8">
        <div className="mb-8 flex items-end justify-between gap-4">
          <div>
            <h2 className="font-heading text-2xl font-bold text-[#24352C] sm:text-3xl">
              Featured Pets Looking for a Home
            </h2>
            <p className="mt-1 text-sm text-[#586A60]">
              Meet some of our friendly dogs and cats ready for adoption.
            </p>
          </div>
          <Link
            to={APP_ROUTES.PETS}
            className="inline-flex items-center gap-1 text-sm font-semibold text-[#36745B] hover:underline"
          >
            View All Pets
            <ArrowRight className="h-4 w-4" />
          </Link>
        </div>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {Array.from({ length: 4 }).map((_, i) => (
              <Skeleton key={i} className="h-80 w-full rounded-2xl" />
            ))}
          </div>
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            {featuredPets.map((pet) => (
              <PetCard key={pet.petId} pet={pet} />
            ))}
          </div>
        )}
      </section>

      {/* How It Works Summary */}
      <section className="border-t border-[#EAE4D8] bg-white py-14">
        <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
          <div className="mb-10 text-center">
            <h2 className="font-heading text-2xl font-bold text-[#24352C] sm:text-3xl">
              Simple, Thoughtful Adoption Process
            </h2>
            <p className="mt-2 text-sm text-[#586A60]">
              Designed to help you find a companion that truly fits your everyday life.
            </p>
          </div>
          <div className="grid gap-6 md:grid-cols-3">
            {[
              {
                step: '01',
                title: 'Share Your Lifestyle',
                desc: 'Answer a quick questionnaire about your home, schedule, and experience.',
              },
              {
                step: '02',
                title: 'Explore Matched Pets',
                desc: 'Review transparent compatibility scores, care needs, and health details.',
              },
              {
                step: '03',
                title: 'Apply & Meet',
                desc: 'Submit your adoption application and coordinate a meet-and-greet with the provider.',
              },
            ].map((item) => (
              <div
                key={item.step}
                className="rounded-2xl border border-[#EAE4D8] bg-[#FAF7F2] p-6"
              >
                <span className="inline-flex h-10 w-10 items-center justify-center rounded-xl bg-[#36745B] font-heading text-sm font-bold text-white">
                  {item.step}
                </span>
                <h3 className="mt-4 font-heading text-lg font-semibold text-[#24352C]">
                  {item.title}
                </h3>
                <p className="mt-2 text-sm text-[#586A60]">{item.desc}</p>
              </div>
            ))}
          </div>
        </div>
      </section>
    </div>
  );
}
