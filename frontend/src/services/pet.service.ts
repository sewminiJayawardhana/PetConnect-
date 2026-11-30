import { mockPets } from '@/data/mockPets';
import type { PetFormValues } from '@/schemas/pet.schema';
import type { AdoptionStatus, Pet, PetFilterParams } from '@/types/pet.types';
import { api, delay, USE_MOCK } from './api';

const PETS_STORAGE_KEY = 'petconnect_mock_pets';

function getStoredPets(): Pet[] {
  const raw = localStorage.getItem(PETS_STORAGE_KEY);
  if (!raw) {
    localStorage.setItem(PETS_STORAGE_KEY, JSON.stringify(mockPets));
    return mockPets;
  }
  return JSON.parse(raw) as Pet[];
}

function saveStoredPets(pets: Pet[]) {
  localStorage.setItem(PETS_STORAGE_KEY, JSON.stringify(pets));
}

export const petService = {
  async getPets(filters?: PetFilterParams): Promise<Pet[]> {
    if (!USE_MOCK) {
      const { data } = await api.get<Pet[]>('/pets', { params: filters });
      return data;
    }
    await delay(200);
    let result = [...getStoredPets()];

    if (filters?.status && filters.status !== 'ALL') {
      result = result.filter((p) => p.adoptionStatus === filters.status);
    }
    if (filters?.petType && filters.petType !== 'ALL') {
      result = result.filter((p) => p.petType === filters.petType);
    }
    if (filters?.size && filters.size !== 'ALL') {
      result = result.filter((p) => p.size === filters.size);
    }
    if (filters?.energyLevel && filters.energyLevel !== 'ALL') {
      result = result.filter((p) => p.energyLevel === filters.energyLevel);
    }
    if (filters?.ageGroup && filters.ageGroup !== 'ALL') {
      result = result.filter((p) => {
        if (filters.ageGroup === 'YOUNG') return p.ageMonths < 12;
        if (filters.ageGroup === 'ADULT') return p.ageMonths >= 12 && p.ageMonths < 72;
        return p.ageMonths >= 72;
      });
    }
    if (filters?.apartmentFriendlyOnly) {
      result = result.filter((p) => p.apartmentFriendly === 'YES');
    }
    if (filters?.goodWithChildrenOnly) {
      result = result.filter((p) => p.goodWithChildren === 'YES');
    }
    if (filters?.goodWithOtherPetsOnly) {
      result = result.filter((p) => p.goodWithOtherPets === 'YES');
    }
    if (filters?.search?.trim()) {
      const q = filters.search.toLowerCase().trim();
      result = result.filter(
        (p) =>
          p.name.toLowerCase().includes(q) ||
          p.breed.toLowerCase().includes(q) ||
          p.location.toLowerCase().includes(q)
      );
    }

    switch (filters?.sortBy) {
      case 'fee_asc':
        result.sort((a, b) => a.adoptionFee - b.adoptionFee);
        break;
      case 'fee_desc':
        result.sort((a, b) => b.adoptionFee - a.adoptionFee);
        break;
      case 'age_asc':
        result.sort((a, b) => a.ageMonths - b.ageMonths);
        break;
      default:
        result.sort((a, b) => b.createdAt.localeCompare(a.createdAt));
    }

    return result;
  },

  async getPetById(petId: string): Promise<Pet | undefined> {
    if (!USE_MOCK) {
      const { data } = await api.get<Pet>(`/pets/${petId}`);
      return data;
    }
    await delay(150);
    return getStoredPets().find((p) => p.petId === petId);
  },

  async getProviderPets(providerId: string): Promise<Pet[]> {
    if (!USE_MOCK) {
      const { data } = await api.get<Pet[]>(`/providers/${providerId}/pets`);
      return data;
    }
    await delay(180);
    return getStoredPets().filter((p) => p.providerId === providerId);
  },

  async createPet(values: PetFormValues, providerId: string, providerName: string): Promise<Pet> {
    if (!USE_MOCK) {
      const { data } = await api.post<Pet>('/pets', values);
      return data;
    }
    await delay(250);
    const pets = getStoredPets();
    const newPet: Pet = {
      petId: `pet-${Date.now()}`,
      name: values.name,
      petType: values.petType,
      breed: values.breed,
      ageMonths: values.ageMonths,
      gender: values.gender,
      color: values.color,
      size: values.size,
      weightKg: values.weightKg,
      vaccinated: values.vaccinated,
      healthCondition: values.healthCondition,
      timeInShelterDays: values.timeInShelterDays,
      adoptionFee: values.adoptionFee,
      previousOwner: values.previousOwner === 'UNKNOWN' ? null : values.previousOwner === 'YES',
      energyLevel: values.energyLevel,
      temperament: values.temperament
        .split(',')
        .map((t) => t.trim())
        .filter(Boolean),
      apartmentFriendly: values.apartmentFriendly,
      goodWithChildren: values.goodWithChildren,
      goodWithOtherPets: values.goodWithOtherPets,
      experienceRequired: values.experienceRequired,
      dailyExerciseHours: values.dailyExerciseHours,
      groomingLevel: values.groomingLevel,
      trainingRequired: values.trainingRequired,
      description: values.description,
      location: values.location,
      images: values.images,
      providerId,
      providerName,
      adoptionStatus: values.adoptionStatus,
      createdAt: new Date().toISOString(),
    };
    saveStoredPets([newPet, ...pets]);
    return newPet;
  },

  async updatePet(petId: string, values: PetFormValues): Promise<Pet> {
    if (!USE_MOCK) {
      const { data } = await api.patch<Pet>(`/pets/${petId}`, values);
      return data;
    }
    await delay(250);
    const pets = getStoredPets();
    let updated: Pet | undefined;
    const next = pets.map((p) => {
      if (p.petId !== petId) return p;
      updated = {
        ...p,
        ...values,
        previousOwner: values.previousOwner === 'UNKNOWN' ? null : values.previousOwner === 'YES',
        temperament: values.temperament
          .split(',')
          .map((t) => t.trim())
          .filter(Boolean),
      };
      return updated;
    });
    saveStoredPets(next);
    if (!updated) throw new Error('Pet not found');
    return updated;
  },

  async updatePetStatus(petId: string, adoptionStatus: AdoptionStatus): Promise<Pet> {
    if (!USE_MOCK) {
      const { data } = await api.patch<Pet>(`/pets/${petId}/status`, { adoptionStatus });
      return data;
    }
    await delay(180);
    const pets = getStoredPets();
    let updated: Pet | undefined;
    const next = pets.map((p) => {
      if (p.petId !== petId) return p;
      updated = { ...p, adoptionStatus };
      return updated;
    });
    saveStoredPets(next);
    if (!updated) throw new Error('Pet not found');
    return updated;
  },

  async deletePet(petId: string): Promise<void> {
    if (!USE_MOCK) {
      await api.delete(`/pets/${petId}`);
      return;
    }
    await delay(200);
    saveStoredPets(getStoredPets().filter((p) => p.petId !== petId));
  },
};
