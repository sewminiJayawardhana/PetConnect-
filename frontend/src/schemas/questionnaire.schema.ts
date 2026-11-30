import { z } from 'zod';

export const questionnaireSchema = z.object({
  preferredPetType: z.enum(['ANY', 'DOG', 'CAT']),
  preferredAgeRange: z.enum(['ANY', 'PUPPY_KITTEN', 'YOUNG', 'ADULT', 'SENIOR']),
  preferredSize: z.enum(['ANY', 'SMALL', 'MEDIUM', 'LARGE']),
  homeType: z.enum(['APARTMENT', 'HOUSE_WITH_GARDEN']),
  preferredEnergyLevel: z.enum(['LOW', 'MEDIUM', 'HIGH']),
  previousExperience: z.enum(['BEGINNER', 'EXPERIENCED']),
  hasChildren: z.boolean(),
  hasOtherPets: z.boolean(),
  dailyTimeAvailableHours: z.coerce.number().min(0.5).max(12),
  preferredGroomingLevel: z.enum(['LOW', 'MEDIUM', 'HIGH']),
});

export type QuestionnaireFormValues = z.infer<typeof questionnaireSchema>;
