import { z } from 'zod';

export const petFormSchema = z.object({
  name: z.string().min(2, 'Pet name must be at least 2 characters'),
  petType: z.enum(['DOG', 'CAT']),
  breed: z.string().min(2, 'Please specify a breed or Mixed Breed'),
  ageMonths: z.coerce.number().min(1, 'Age must be at least 1 month').max(300),
  gender: z.enum(['MALE', 'FEMALE', 'UNKNOWN']),
  color: z.string().min(2, 'Color is required'),
  size: z.enum(['SMALL', 'MEDIUM', 'LARGE']),
  weightKg: z.coerce.number().min(0.2, 'Weight must be positive').max(120),
  vaccinated: z.enum(['YES', 'NO', 'UNKNOWN']),
  healthCondition: z.enum(['GOOD', 'SPECIAL_NEEDS', 'TREATMENT_ONGOING', 'UNKNOWN']),
  timeInShelterDays: z.coerce.number().min(0).max(5000),
  adoptionFee: z.coerce.number().min(0, 'Fee cannot be negative'),
  previousOwner: z.enum(['YES', 'NO', 'UNKNOWN']),
  energyLevel: z.enum(['LOW', 'MEDIUM', 'HIGH']),
  temperament: z.string().min(2, 'Enter comma-separated traits (e.g. Gentle, Playful)'),
  apartmentFriendly: z.enum(['YES', 'NO', 'UNKNOWN']),
  goodWithChildren: z.enum(['YES', 'NO', 'UNKNOWN']),
  goodWithOtherPets: z.enum(['YES', 'NO', 'UNKNOWN']),
  experienceRequired: z.enum(['BEGINNER', 'INTERMEDIATE', 'EXPERIENCED']),
  dailyExerciseHours: z.coerce.number().min(0.5).max(8),
  groomingLevel: z.enum(['LOW', 'MEDIUM', 'HIGH']),
  trainingRequired: z.enum(['YES', 'NO', 'UNKNOWN']),
  description: z.string().min(20, 'Please provide at least 20 characters describing the pet'),
  location: z.string().min(2, 'Location is required'),
  adoptionStatus: z.enum(['AVAILABLE', 'PENDING', 'ADOPTED', 'UNAVAILABLE']),
  images: z.array(z.string()).min(1, 'Please add at least one pet photo'),
});

export type PetFormValues = z.infer<typeof petFormSchema>;
