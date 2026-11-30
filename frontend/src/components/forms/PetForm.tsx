import { useState } from 'react';
import { zodResolver } from '@hookform/resolvers/zod';
import { Plus, Trash2, Upload } from 'lucide-react';
import { useForm } from 'react-hook-form';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Textarea } from '@/components/ui/textarea';
import { petFormSchema, type PetFormValues } from '@/schemas/pet.schema';
import type { Pet } from '@/types/pet.types';

interface PetFormProps {
  initialPet?: Pet;
  onSubmit: (values: PetFormValues) => Promise<void>;
  submitLabel: string;
}

const SAMPLE_IMAGE_PRESETS = [
  'https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=900&q=80',
  'https://images.unsplash.com/photo-1514888286974-6c03e2ca1dba?auto=format&fit=crop&w=900&q=80',
];

export function PetForm({ initialPet, onSubmit, submitLabel }: PetFormProps) {
  const [imageUrlInput, setImageUrlInput] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const {
    register,
    handleSubmit,
    watch,
    setValue,
    formState: { errors },
  } = useForm<PetFormValues>({
    resolver: zodResolver(petFormSchema),
    defaultValues: initialPet
      ? {
          name: initialPet.name,
          petType: initialPet.petType,
          breed: initialPet.breed,
          ageMonths: initialPet.ageMonths,
          gender: initialPet.gender,
          color: initialPet.color,
          size: initialPet.size,
          weightKg: initialPet.weightKg,
          vaccinated: initialPet.vaccinated,
          healthCondition: initialPet.healthCondition,
          timeInShelterDays: initialPet.timeInShelterDays,
          adoptionFee: initialPet.adoptionFee,
          previousOwner:
            initialPet.previousOwner === null
              ? 'UNKNOWN'
              : initialPet.previousOwner
                ? 'YES'
                : 'NO',
          energyLevel: initialPet.energyLevel,
          temperament: initialPet.temperament.join(', '),
          apartmentFriendly: initialPet.apartmentFriendly,
          goodWithChildren: initialPet.goodWithChildren,
          goodWithOtherPets: initialPet.goodWithOtherPets,
          experienceRequired: initialPet.experienceRequired,
          dailyExerciseHours: initialPet.dailyExerciseHours,
          groomingLevel: initialPet.groomingLevel,
          trainingRequired: initialPet.trainingRequired,
          description: initialPet.description,
          location: initialPet.location,
          adoptionStatus: initialPet.adoptionStatus,
          images: initialPet.images,
        }
      : {
          name: '',
          petType: 'DOG',
          breed: '',
          ageMonths: 12,
          gender: 'MALE',
          color: '',
          size: 'MEDIUM',
          weightKg: 10,
          vaccinated: 'UNKNOWN',
          healthCondition: 'GOOD',
          timeInShelterDays: 0,
          adoptionFee: 0,
          previousOwner: 'UNKNOWN',
          energyLevel: 'MEDIUM',
          temperament: 'Friendly, Gentle',
          apartmentFriendly: 'UNKNOWN',
          goodWithChildren: 'UNKNOWN',
          goodWithOtherPets: 'UNKNOWN',
          experienceRequired: 'BEGINNER',
          dailyExerciseHours: 1,
          groomingLevel: 'LOW',
          trainingRequired: 'UNKNOWN',
          description: '',
          location: 'Colombo',
          adoptionStatus: 'AVAILABLE',
          images: [SAMPLE_IMAGE_PRESETS[0]],
        },
  });

  const images = watch('images');

  const addImageUrl = () => {
    if (!imageUrlInput.trim()) return;
    setValue('images', [...images, imageUrlInput.trim()], { shouldValidate: true });
    setImageUrlInput('');
  };

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const objectUrl = URL.createObjectURL(file);
    setValue('images', [...images, objectUrl], { shouldValidate: true });
  };

  const removeImage = (idx: number) => {
    setValue(
      'images',
      images.filter((_, i) => i !== idx),
      { shouldValidate: true }
    );
  };

  const handleFormSubmit = async (values: PetFormValues) => {
    setSubmitting(true);
    try {
      await onSubmit(values);
    } finally {
      setSubmitting(false);
    }
  };

  const selectClass =
    'h-10 w-full rounded-xl border border-[#DDD6C7] bg-white px-3 text-sm text-[#24352C]';

  return (
    <form onSubmit={handleSubmit(handleFormSubmit)} className="space-y-6">
      {/* Basic Info */}
      <div className="rounded-2xl border border-[#EAE4D8] bg-white p-6 space-y-4">
        <h2 className="font-heading text-base font-semibold text-[#24352C]">Basic Information</h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="pet-name">Pet Name</Label>
            <Input id="pet-name" {...register('name')} />
            {errors.name && <p className="text-xs text-red-600">{errors.name.message}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="petType">Pet Type</Label>
            <select id="petType" {...register('petType')} className={selectClass}>
              <option value="DOG">Dog</option>
              <option value="CAT">Cat</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="breed">Breed</Label>
            <Input id="breed" placeholder="Mixed Breed" {...register('breed')} />
            {errors.breed && <p className="text-xs text-red-600">{errors.breed.message}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="ageMonths">Age (Months)</Label>
            <Input id="ageMonths" type="number" {...register('ageMonths')} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="gender">Gender</Label>
            <select id="gender" {...register('gender')} className={selectClass}>
              <option value="MALE">Male</option>
              <option value="FEMALE">Female</option>
              <option value="UNKNOWN">Unknown</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="color">Color</Label>
            <Input id="color" placeholder="Golden Tan" {...register('color')} />
            {errors.color && <p className="text-xs text-red-600">{errors.color.message}</p>}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="size">Size</Label>
            <select id="size" {...register('size')} className={selectClass}>
              <option value="SMALL">Small</option>
              <option value="MEDIUM">Medium</option>
              <option value="LARGE">Large</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="weightKg">Weight (kg)</Label>
            <Input id="weightKg" type="number" step="0.1" {...register('weightKg')} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="location">Location</Label>
            <Input id="location" placeholder="Colombo" {...register('location')} />
          </div>
        </div>
      </div>

      {/* Health & Background */}
      <div className="rounded-2xl border border-[#EAE4D8] bg-white p-6 space-y-4">
        <h2 className="font-heading text-base font-semibold text-[#24352C]">
          Health &amp; Shelter Details
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="vaccinated">Vaccinated</Label>
            <select id="vaccinated" {...register('vaccinated')} className={selectClass}>
              <option value="YES">Yes</option>
              <option value="NO">No</option>
              <option value="UNKNOWN">Unknown</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="healthCondition">Health Condition</Label>
            <select id="healthCondition" {...register('healthCondition')} className={selectClass}>
              <option value="GOOD">Good</option>
              <option value="SPECIAL_NEEDS">Special Needs</option>
              <option value="TREATMENT_ONGOING">Treatment Ongoing</option>
              <option value="UNKNOWN">Unknown</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="previousOwner">Previous Owner</Label>
            <select id="previousOwner" {...register('previousOwner')} className={selectClass}>
              <option value="YES">Yes</option>
              <option value="NO">No</option>
              <option value="UNKNOWN">Unknown</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="timeInShelterDays">Time in Shelter (Days)</Label>
            <Input id="timeInShelterDays" type="number" {...register('timeInShelterDays')} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="adoptionFee">Adoption Fee (Rs.)</Label>
            <Input id="adoptionFee" type="number" {...register('adoptionFee')} />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="adoptionStatus">Availability Status</Label>
            <select id="adoptionStatus" {...register('adoptionStatus')} className={selectClass}>
              <option value="AVAILABLE">Available</option>
              <option value="PENDING">Pending</option>
              <option value="ADOPTED">Adopted</option>
              <option value="UNAVAILABLE">Unavailable</option>
            </select>
          </div>
        </div>
      </div>

      {/* Behavior & Compatibility */}
      <div className="rounded-2xl border border-[#EAE4D8] bg-white p-6 space-y-4">
        <h2 className="font-heading text-base font-semibold text-[#24352C]">
          Care &amp; Compatibility
        </h2>
        <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
          <div className="space-y-1.5">
            <Label htmlFor="energyLevel">Energy Level</Label>
            <select id="energyLevel" {...register('energyLevel')} className={selectClass}>
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="groomingLevel">Grooming Level</Label>
            <select id="groomingLevel" {...register('groomingLevel')} className={selectClass}>
              <option value="LOW">Low</option>
              <option value="MEDIUM">Medium</option>
              <option value="HIGH">High</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="experienceRequired">Experience Required</Label>
            <select
              id="experienceRequired"
              {...register('experienceRequired')}
              className={selectClass}
            >
              <option value="BEGINNER">Beginner</option>
              <option value="INTERMEDIATE">Intermediate</option>
              <option value="EXPERIENCED">Experienced</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="apartmentFriendly">Apartment Friendly</Label>
            <select
              id="apartmentFriendly"
              {...register('apartmentFriendly')}
              className={selectClass}
            >
              <option value="YES">Yes</option>
              <option value="NO">No</option>
              <option value="UNKNOWN">Unknown</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="goodWithChildren">Good With Children</Label>
            <select id="goodWithChildren" {...register('goodWithChildren')} className={selectClass}>
              <option value="YES">Yes</option>
              <option value="NO">No</option>
              <option value="UNKNOWN">Unknown</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="goodWithOtherPets">Good With Other Pets</Label>
            <select
              id="goodWithOtherPets"
              {...register('goodWithOtherPets')}
              className={selectClass}
            >
              <option value="YES">Yes</option>
              <option value="NO">No</option>
              <option value="UNKNOWN">Unknown</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="dailyExerciseHours">Daily Exercise (hrs)</Label>
            <Input
              id="dailyExerciseHours"
              type="number"
              step="0.5"
              {...register('dailyExerciseHours')}
            />
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="trainingRequired">Training Required</Label>
            <select id="trainingRequired" {...register('trainingRequired')} className={selectClass}>
              <option value="YES">Yes</option>
              <option value="NO">No</option>
              <option value="UNKNOWN">Unknown</option>
            </select>
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="temperament">Temperament (comma-separated)</Label>
            <Input id="temperament" {...register('temperament')} />
          </div>
        </div>

        <div className="space-y-1.5">
          <Label htmlFor="description">Description &amp; Story</Label>
          <Textarea id="description" {...register('description')} />
          {errors.description && (
            <p className="text-xs text-red-600">{errors.description.message}</p>
          )}
        </div>
      </div>

      {/* Images */}
      <div className="rounded-2xl border border-[#EAE4D8] bg-white p-6 space-y-4">
        <h2 className="font-heading text-base font-semibold text-[#24352C]">Pet Photos</h2>
        <div className="flex flex-wrap gap-2">
          <Input
            value={imageUrlInput}
            onChange={(e) => setImageUrlInput(e.target.value)}
            placeholder="Paste image URL..."
            className="flex-1"
          />
          <Button type="button" variant="soft" onClick={addImageUrl}>
            <Plus className="h-4 w-4" />
            Add URL
          </Button>
          <label className="inline-flex cursor-pointer items-center gap-2 rounded-full border border-[#D8D2C5] bg-white px-4 py-2 text-sm font-medium text-[#24352C] hover:bg-[#FAF7F2]">
            <Upload className="h-4 w-4" />
            Upload File
            <input type="file" accept="image/*" onChange={handleFileChange} className="hidden" />
          </label>
        </div>
        {errors.images && <p className="text-xs text-red-600">{errors.images.message}</p>}

        <div className="grid grid-cols-2 gap-3 sm:grid-cols-4">
          {images.map((src, idx) => (
            <div key={src + idx} className="group relative aspect-square overflow-hidden rounded-xl">
              <img src={src} alt="" className="h-full w-full object-cover" />
              <button
                type="button"
                onClick={() => removeImage(idx)}
                className="absolute right-2 top-2 rounded-full bg-white/90 p-1.5 text-red-600 shadow"
                aria-label="Remove image"
              >
                <Trash2 className="h-3.5 w-3.5" />
              </button>
            </div>
          ))}
        </div>
      </div>

      <Button type="submit" size="lg" disabled={submitting}>
        {submitting ? 'Saving...' : submitLabel}
      </Button>
    </form>
  );
}
