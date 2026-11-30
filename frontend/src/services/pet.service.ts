import { mockPets } from '@/data/mockPets';
import type { PetFormValues } from '@/schemas/pet.schema';
import type { AdoptionStatus, Pet, PetFilterParams } from '@/types/pet.types';
import { api, delay, USE_MOCK } from './api';

const PETS_STORAGE_KEY = 'petconnect_mock_pets';

const FALLBACK_PET_IMAGE =
  'https://images.unsplash.com/photo-1587300003388-59208cc962cb?auto=format&fit=crop&w=900&q=80';

export function normalizePet(raw: Record<string, unknown>): Pet {
  const rawImages = Array.isArray(raw.images) ? raw.images : [];
  const images = rawImages
    .map((img) => {
      if (typeof img === 'string') return img;
      if (img && typeof img === 'object' && 'imageUrl' in img) {
        return String((img as { imageUrl: string }).imageUrl);
      }
      return '';
    })
    .filter(Boolean);

  const provider = raw.provider as
    | {
        organizationName?: string;
        contactNumber?: string;
        user?: { fullName?: string; email?: string };
      }
    | undefined;

  let previousOwner: boolean | null = null;
  if (raw.previousOwner === true || raw.previousOwner === 'YES') previousOwner = true;
  else if (raw.previousOwner === false || raw.previousOwner === 'NO') previousOwner = false;

  const rawStatus = String(raw.adoptionStatus ?? 'AVAILABLE');
  const adoptionStatus: AdoptionStatus =
    rawStatus === 'RESERVED'
      ? 'PENDING'
      : rawStatus === 'ARCHIVED'
        ? 'UNAVAILABLE'
        : (rawStatus as AdoptionStatus);

  return {
    petId: String(raw.petId ?? raw.id ?? ''),
    name: String(raw.name ?? ''),
    petType: (raw.petType as Pet['petType']) ?? 'DOG',
    breed: String(raw.breed ?? 'Mixed Breed'),
    ageMonths: Number(raw.ageMonths ?? 12),
    gender: (raw.gender as Pet['gender']) ?? 'UNKNOWN',
    color: String(raw.color ?? ''),
    size: (raw.size as Pet['size']) ?? 'MEDIUM',
    weightKg: Number(raw.weightKg ?? 0),
    vaccinated: (raw.vaccinated as Pet['vaccinated']) ?? 'UNKNOWN',
    healthCondition: (raw.healthCondition as Pet['healthCondition']) ?? 'UNKNOWN',
    timeInShelterDays: Number(raw.timeInShelterDays ?? 0),
    adoptionFee: Number(raw.adoptionFee ?? 0),
    previousOwner,
    energyLevel: (raw.energyLevel as Pet['energyLevel']) ?? 'MEDIUM',
    temperament: Array.isArray(raw.temperament) ? raw.temperament.map(String) : [],
    apartmentFriendly: (raw.apartmentFriendly as Pet['apartmentFriendly']) ?? 'UNKNOWN',
    goodWithChildren: (raw.goodWithChildren as Pet['goodWithChildren']) ?? 'UNKNOWN',
    goodWithOtherPets: (raw.goodWithOtherPets as Pet['goodWithOtherPets']) ?? 'UNKNOWN',
    experienceRequired: (raw.experienceRequired as Pet['experienceRequired']) ?? 'BEGINNER',
    dailyExerciseHours: Number(raw.dailyExerciseHours ?? 1),
    groomingLevel: (raw.groomingLevel as Pet['groomingLevel']) ?? 'LOW',
    trainingRequired: (raw.trainingRequired as Pet['trainingRequired']) ?? 'UNKNOWN',
    description: String(raw.description ?? ''),
    location: String(raw.location ?? ''),
    images: images.length > 0 ? images : [FALLBACK_PET_IMAGE],
    providerId: String(raw.providerId ?? ''),
    providerName:
      (raw.providerName as string | undefined) ??
      provider?.organizationName ??
      provider?.user?.fullName,
    providerPhone: (raw.providerPhone as string | undefined) ?? provider?.contactNumber,
    providerEmail: (raw.providerEmail as string | undefined) ?? provider?.user?.email,
    adoptionStatus,
    createdAt: String(raw.createdAt ?? new Date().toISOString()),
  };
}

function toBackendPetPayload(values: PetFormValues) {
  return {
    name: values.name,
    petType: values.petType,
    breed: values.breed,
    ageMonths: Number(values.ageMonths),
    gender: values.gender,
    color: values.color,
    size: values.size,
    weightKg: Number(values.weightKg),
    vaccinated: values.vaccinated,
    healthCondition: values.healthCondition,
    timeInShelterDays: Number(values.timeInShelterDays),
    adoptionFee: Number(values.adoptionFee),
    previousOwner: values.previousOwner,
    energyLevel: values.energyLevel,
    temperament: values.temperament
      .split(',')
      .map((t) => t.trim())
      .filter(Boolean),
    apartmentFriendly: values.apartmentFriendly,
    goodWithChildren: values.goodWithChildren,
    goodWithOtherPets: values.goodWithOtherPets,
    experienceRequired: values.experienceRequired,
    dailyExerciseHours: Number(values.dailyExerciseHours),
    groomingLevel: values.groomingLevel,
    trainingRequired: values.trainingRequired,
    description: values.description,
    location: values.location,
    adoptionStatus:
      values.adoptionStatus === 'PENDING'
        ? 'RESERVED'
        : values.adoptionStatus === 'UNAVAILABLE'
          ? 'ARCHIVED'
          : values.adoptionStatus,
    imageUrls: values.images.filter((url) => url.startsWith('http')),
  };
}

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
      const params: Record<string, unknown> = {};
      if (filters?.search?.trim()) params.search = filters.search.trim();
      if (filters?.petType && filters.petType !== 'ALL') params.petType = filters.petType;
      if (filters?.size && filters.size !== 'ALL') params.size = filters.size;
      if (filters?.energyLevel && filters.energyLevel !== 'ALL')
        params.energyLevel = filters.energyLevel;
      if (filters?.ageGroup && filters.ageGroup !== 'ALL') params.ageGroup = filters.ageGroup;
      if (filters?.apartmentFriendlyOnly) params.apartmentFriendlyOnly = true;
      if (filters?.goodWithChildrenOnly) params.goodWithChildrenOnly = true;
      if (filters?.goodWithOtherPetsOnly) params.goodWithOtherPetsOnly = true;
      if (filters?.status && filters.status !== 'ALL') params.status = filters.status;
      if (filters?.sortBy) params.sortBy = filters.sortBy;

      const { data } = await api.get<{ data: Record<string, unknown>[] } | Record<string, unknown>[]>(
        '/pets',
        { params }
      );
      const list = Array.isArray(data) ? data : (data.data ?? []);
      return list.map(normalizePet);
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
      const { data } = await api.get<Record<string, unknown>>(`/pets/${petId}`);
      return normalizePet(data);
    }
    await delay(150);
    return getStoredPets().find((p) => p.petId === petId);
  },

  async getProviderPets(providerId: string): Promise<Pet[]> {
    if (!USE_MOCK) {
      const { data } = await api.get<Record<string, unknown>[]>('/providers/me/pets');
      return data.map(normalizePet);
    }
    await delay(180);
    return getStoredPets().filter((p) => p.providerId === providerId);
  },

  async createPet(values: PetFormValues, providerId: string, providerName: string): Promise<Pet> {
    if (!USE_MOCK) {
      const { data } = await api.post<Record<string, unknown>>('/pets', toBackendPetPayload(values));
      return normalizePet(data);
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
      const { data } = await api.patch<Record<string, unknown>>(
        `/pets/${petId}`,
        toBackendPetPayload(values)
      );
      return normalizePet(data);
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
      const mapped =
        adoptionStatus === 'PENDING'
          ? 'RESERVED'
          : adoptionStatus === 'UNAVAILABLE'
            ? 'ARCHIVED'
            : adoptionStatus;
      const { data } = await api.patch<Record<string, unknown>>(`/pets/${petId}/status`, {
        adoptionStatus: mapped,
      });
      return normalizePet(data);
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
