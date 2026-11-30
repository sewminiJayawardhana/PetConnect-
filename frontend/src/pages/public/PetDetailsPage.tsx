import { useEffect, useState } from 'react';
import {
  Activity,
  Calendar,
  CheckCircle2,
  ChevronRight,
  Clock,
  HeartHandshake,
  HelpCircle,
  Home,
  Mail,
  MapPin,
  MessageCircle,
  PawPrint,
  Phone,
  Ruler,
  Scale,
  Scissors,
  ShieldCheck,
  Tag,
  XCircle,
} from 'lucide-react';
import { Link, useParams } from 'react-router-dom';
import { AdoptionStatusBadge } from '@/components/common/StatusBadge';
import { PetGallery } from '@/components/pets/PetGallery';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Skeleton } from '@/components/ui/skeleton';
import {
  APP_ROUTES,
  COMPATIBILITY_LABELS,
  ENERGY_LEVEL_LABELS,
  GROOMING_LEVEL_LABELS,
  HEALTH_STATUS_LABELS,
  PET_SIZE_LABELS,
  PET_TYPE_LABELS,
} from '@/constants';
import { useFavorites } from '@/hooks/useFavorites';
import { petService } from '@/services/pet.service';
import type { CompatibilityFlag, Pet } from '@/types/pet.types';
import { formatAdoptionFee, formatPetAge } from '@/utils/formatters';

function CompatibilityRow({ flag, label }: { flag: CompatibilityFlag; label: string }) {
  return (
    <li className="flex items-center gap-2 text-sm text-[#24352C]">
      {flag === 'YES' ? (
        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#36745B]" />
      ) : flag === 'NO' ? (
        <XCircle className="h-4 w-4 shrink-0 text-red-500" />
      ) : (
        <HelpCircle className="h-4 w-4 shrink-0 text-amber-600" />
      )}
      <span>
        {label}: <strong className="font-medium">{COMPATIBILITY_LABELS[flag]}</strong>
      </span>
    </li>
  );
}

export function PetDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const [pet, setPet] = useState<Pet | undefined>();
  const [loading, setLoading] = useState(true);
  const [contactOpen, setContactOpen] = useState(false);
  const { isFavorite, toggleFavorite } = useFavorites();

  useEffect(() => {
    if (!id) return;
    setLoading(true);
    petService
      .getPetById(id)
      .then(setPet)
      .finally(() => setLoading(false));
  }, [id]);

  if (loading) {
    return (
      <div className="mx-auto max-w-7xl space-y-6 px-4 py-8 sm:px-6 lg:px-8">
        <Skeleton className="h-6 w-48" />
        <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
          <Skeleton className="h-[420px] rounded-2xl" />
          <Skeleton className="h-[300px] rounded-2xl" />
        </div>
      </div>
    );
  }

  if (!pet) {
    return (
      <div className="mx-auto max-w-3xl px-4 py-20 text-center">
        <h1 className="font-heading text-2xl font-bold text-[#24352C]">Pet Not Found</h1>
        <p className="mt-2 text-sm text-[#586A60]">
          This pet listing may have been removed or is no longer available.
        </p>
        <Button className="mt-5" asChild>
          <Link to={APP_ROUTES.PETS}>Browse Available Pets</Link>
        </Button>
      </div>
    );
  }

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Breadcrumb */}
      <nav className="mb-6 flex items-center gap-2 text-xs text-[#586A60]">
        <Link to={APP_ROUTES.HOME} className="hover:text-[#36745B]">
          Home
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <Link to={APP_ROUTES.PETS} className="hover:text-[#36745B]">
          Browse Pets
        </Link>
        <ChevronRight className="h-3.5 w-3.5" />
        <span className="font-medium text-[#24352C]">{pet.name}</span>
      </nav>

      <div className="grid gap-8 lg:grid-cols-[1fr_340px]">
        {/* Left Main Content */}
        <div className="space-y-6">
          <PetGallery
            images={pet.images}
            petName={pet.name}
            isFavorite={isFavorite(pet.petId)}
            onToggleFavorite={() => toggleFavorite(pet.petId, pet.name)}
          />

          <div>
            <div className="flex flex-wrap items-center gap-3">
              <h1 className="font-heading text-3xl font-bold text-[#24352C]">{pet.name}</h1>
              <AdoptionStatusBadge status={pet.adoptionStatus} />
            </div>
            <p className="mt-1 text-sm text-[#586A60]">
              {PET_TYPE_LABELS[pet.petType]} · {pet.breed} · {pet.color}
            </p>

            <div className="mt-3 flex flex-wrap gap-2">
              <Badge variant="warm">{PET_TYPE_LABELS[pet.petType]}</Badge>
              {pet.experienceRequired === 'BEGINNER' && (
                <Badge variant="soft">Beginner Friendly</Badge>
              )}
              {pet.apartmentFriendly === 'YES' && (
                <Badge variant="soft">Apartment Friendly</Badge>
              )}
              {pet.goodWithChildren === 'YES' && (
                <Badge variant="warm">Good With Children</Badge>
              )}
              {pet.temperament.map((trait) => (
                <Badge key={trait} variant="outline">
                  {trait}
                </Badge>
              ))}
            </div>
          </div>

          {/* Quick Specs */}
          <div className="grid grid-cols-2 gap-3 rounded-2xl border border-[#EAE4D8] bg-white p-4 sm:grid-cols-4">
            <div className="flex items-center gap-2.5">
              <Calendar className="h-4 w-4 text-[#36745B]" />
              <div>
                <p className="text-[11px] text-[#7D8C83]">Age</p>
                <p className="text-sm font-semibold text-[#24352C]">
                  {formatPetAge(pet.ageMonths)}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <PawPrint className="h-4 w-4 text-[#36745B]" />
              <div>
                <p className="text-[11px] text-[#7D8C83]">Gender</p>
                <p className="text-sm font-semibold text-[#24352C]">
                  {pet.gender.charAt(0) + pet.gender.slice(1).toLowerCase()}
                </p>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <Scale className="h-4 w-4 text-[#36745B]" />
              <div>
                <p className="text-[11px] text-[#7D8C83]">Weight</p>
                <p className="text-sm font-semibold text-[#24352C]">{pet.weightKg} kg</p>
              </div>
            </div>
            <div className="flex items-center gap-2.5">
              <Ruler className="h-4 w-4 text-[#36745B]" />
              <div>
                <p className="text-[11px] text-[#7D8C83]">Size</p>
                <p className="text-sm font-semibold text-[#24352C]">
                  {PET_SIZE_LABELS[pet.size]}
                </p>
              </div>
            </div>
          </div>

          {/* Personality */}
          <div className="rounded-2xl border border-[#D5E6D9] bg-[#E5EFE7]/60 p-5">
            <h2 className="flex items-center gap-2 font-heading text-lg font-semibold text-[#24352C]">
              <HeartHandshake className="h-5 w-5 text-[#36745B]" />
              Personality &amp; Story
            </h2>
            <p className="mt-2 text-sm leading-relaxed text-[#24352C]">{pet.description}</p>
            <p className="mt-3 text-xs text-[#586A60]">
              Time in shelter: <strong>{pet.timeInShelterDays} days</strong> · Previous owner:{' '}
              <strong>
                {pet.previousOwner === null
                  ? 'Unknown'
                  : pet.previousOwner
                    ? 'Yes'
                    : 'No'}
              </strong>
            </p>
          </div>
        </div>

        {/* Right Sticky Action Sidebar */}
        <aside>
          <div className="sticky top-24 space-y-4 rounded-2xl border border-[#EAE4D8] bg-white p-5 shadow-sm">
            <div className="space-y-3 rounded-xl bg-[#E5EFE7]/70 p-4">
              <div className="flex items-center gap-2.5 text-sm text-[#24352C]">
                <MapPin className="h-4 w-4 text-[#36745B]" />
                <div>
                  <p className="text-xs text-[#586A60]">Location</p>
                  <p className="font-semibold">{pet.location}</p>
                </div>
              </div>
              <div className="flex items-center gap-2.5 text-sm text-[#24352C]">
                <Tag className="h-4 w-4 text-[#36745B]" />
                <div>
                  <p className="text-xs text-[#586A60]">Adoption Fee</p>
                  <p className="font-semibold">{formatAdoptionFee(pet.adoptionFee)}</p>
                </div>
              </div>
            </div>

            {pet.adoptionStatus === 'AVAILABLE' ? (
              <Button variant="secondary" size="lg" className="w-full" asChild>
                <Link to={`/pets/${pet.petId}/apply`}>
                  <PawPrint className="h-4 w-4" />
                  Start Adoption
                </Link>
              </Button>
            ) : (
              <Button size="lg" className="w-full" disabled>
                Currently {pet.adoptionStatus.toLowerCase()}
              </Button>
            )}

            <Button
              variant="outline"
              size="lg"
              className="w-full"
              onClick={() => setContactOpen(true)}
            >
              <MessageCircle className="h-4 w-4" />
              Contact Provider
            </Button>
          </div>
        </aside>
      </div>

      {/* Bottom 3-Column Info Cards */}
      <div className="mt-10 grid gap-6 md:grid-cols-3">
        <div className="rounded-2xl border border-[#EAE4D8] bg-[#FEF7EF] p-5">
          <h3 className="flex items-center gap-2 font-heading text-base font-semibold text-[#24352C]">
            <Activity className="h-5 w-5 text-[#F4A261]" />
            Care Requirements
          </h3>
          <ul className="mt-4 space-y-2.5 text-sm text-[#24352C]">
            <li className="flex items-center gap-2">
              <Activity className="h-4 w-4 text-[#586A60]" />
              Energy: <strong>{ENERGY_LEVEL_LABELS[pet.energyLevel]}</strong>
            </li>
            <li className="flex items-center gap-2">
              <Scissors className="h-4 w-4 text-[#586A60]" />
              Grooming: <strong>{GROOMING_LEVEL_LABELS[pet.groomingLevel]}</strong>
            </li>
            <li className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-[#586A60]" />
              Daily Exercise: <strong>{pet.dailyExerciseHours} hrs/day</strong>
            </li>
            <li className="flex items-center gap-2">
              <PawPrint className="h-4 w-4 text-[#586A60]" />
              Training Required: <strong>{COMPATIBILITY_LABELS[pet.trainingRequired]}</strong>
            </li>
          </ul>
        </div>

        <div className="rounded-2xl border border-[#D5E6D9] bg-[#E5EFE7]/65 p-5">
          <h3 className="flex items-center gap-2 font-heading text-base font-semibold text-[#24352C]">
            <ShieldCheck className="h-5 w-5 text-[#36745B]" />
            Health Information
          </h3>
          <ul className="mt-4 space-y-2.5">
            <CompatibilityRow flag={pet.vaccinated} label="Vaccinated" />
            <li className="flex items-center gap-2 text-sm text-[#24352C]">
              <CheckCircle2 className="h-4 w-4 shrink-0 text-[#36745B]" />
              <span>
                Condition: <strong>{HEALTH_STATUS_LABELS[pet.healthCondition]}</strong>
              </span>
            </li>
          </ul>
        </div>

        <div className="rounded-2xl border border-[#EAE4D8] bg-[#FEF7EF] p-5">
          <h3 className="flex items-center gap-2 font-heading text-base font-semibold text-[#24352C]">
            <Home className="h-5 w-5 text-[#F4A261]" />
            Compatibility &amp; Ideal Home
          </h3>
          <ul className="mt-4 space-y-2.5">
            <CompatibilityRow flag={pet.apartmentFriendly} label="Apartment Friendly" />
            <CompatibilityRow flag={pet.goodWithChildren} label="Good With Children" />
            <CompatibilityRow flag={pet.goodWithOtherPets} label="Good With Other Pets" />
            <li className="text-xs text-[#586A60] pt-1">
              Experience needed:{' '}
              <strong className="text-[#24352C]">
                {pet.experienceRequired.charAt(0) + pet.experienceRequired.slice(1).toLowerCase()}
              </strong>
            </li>
          </ul>
        </div>
      </div>

      {/* Contact Provider Modal */}
      <Dialog open={contactOpen} onOpenChange={setContactOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Contact Pet Provider</DialogTitle>
            <DialogDescription>
              Reach out to the shelter or owner caring for {pet.name}.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-3 rounded-xl bg-[#FAF7F2] p-4 text-sm text-[#24352C]">
            <p className="font-semibold">{pet.providerName ?? 'Verified PetConnect Provider'}</p>
            <p className="flex items-center gap-2 text-[#586A60]">
              <MapPin className="h-4 w-4 text-[#36745B]" />
              {pet.location}
            </p>
            <p className="flex items-center gap-2 text-[#586A60]">
              <Phone className="h-4 w-4 text-[#36745B]" />
              {pet.providerPhone ?? '+94 11 268 4455'}
            </p>
            <p className="flex items-center gap-2 text-[#586A60]">
              <Mail className="h-4 w-4 text-[#36745B]" />
              {pet.providerEmail ?? 'provider@petconnect.lk'}
            </p>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
