import { z } from 'zod';

export const adoptionApplicationSchema = z.object({
  phone: z.string().min(7, 'Please enter a valid contact number'),
  location: z.string().min(2, 'Please enter your city or address'),
  homeType: z.enum(['APARTMENT', 'HOUSE_WITH_GARDEN']),
  hasChildren: z.boolean(),
  hasOtherPets: z.boolean(),
  reasonForAdoption: z
    .string()
    .min(20, 'Please share at least 20 characters about why you want to adopt this pet'),
  experienceNotes: z
    .string()
    .min(10, 'Please briefly describe your pet care experience or daily routine'),
  agreeToTerms: z.boolean().refine((val) => val === true, {
    message: 'You must confirm that the information provided is accurate',
  }),
});

export type AdoptionApplicationFormValues = z.infer<typeof adoptionApplicationSchema>;
