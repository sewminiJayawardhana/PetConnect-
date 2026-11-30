import { mockAdoptions, mockReports } from '@/data/mockAdoptions';
import type { AdoptionApplicationFormValues } from '@/schemas/adoption.schema';
import type {
  AdoptionApplication,
  ApplicationStatus,
  PetReport,
  ReportStatus,
} from '@/types/adoption.types';
import type { Pet } from '@/types/pet.types';
import type { User } from '@/types/user.types';
import { api, delay, USE_MOCK } from './api';
import { normalizePet, petService } from './pet.service';

const ADOPTIONS_STORAGE_KEY = 'petconnect_mock_adoptions';
const REPORTS_STORAGE_KEY = 'petconnect_mock_reports';

function normalizeApplication(raw: Record<string, unknown>): AdoptionApplication {
  const petObj = raw.pet ? normalizePet(raw.pet as Record<string, unknown>) : undefined;
  const adopterObj = raw.adopter as Record<string, unknown> | undefined;
  const rawStatus = String(raw.status ?? 'PENDING');
  const status: ApplicationStatus =
    rawStatus === 'CANCELLED' ? 'WITHDRAWN' : (rawStatus as ApplicationStatus);

  return {
    id: String(raw.id ?? ''),
    petId: String(raw.petId ?? petObj?.petId ?? ''),
    petName: String(raw.petName ?? petObj?.name ?? 'Pet'),
    petBreed: String(raw.petBreed ?? petObj?.breed ?? ''),
    petImage: String(raw.petImage ?? petObj?.images[0] ?? ''),
    adopterId: String(raw.adopterId ?? adopterObj?.id ?? ''),
    adopterName: String(raw.adopterName ?? adopterObj?.fullName ?? 'Adopter'),
    adopterEmail: String(raw.adopterEmail ?? adopterObj?.email ?? ''),
    adopterPhone: String(raw.adopterPhone ?? raw.contactNumber ?? adopterObj?.phone ?? ''),
    adopterLocation: String(raw.adopterLocation ?? raw.location ?? adopterObj?.location ?? ''),
    providerId: String(raw.providerId ?? petObj?.providerId ?? ''),
    status,
    homeType: ((raw.homeType ?? raw.livingEnvironment ?? 'APARTMENT') as AdoptionApplication['homeType']),
    hasChildren: Boolean(raw.hasChildren),
    hasOtherPets: Boolean(raw.hasOtherPets),
    reasonForAdoption: String(raw.reasonForAdoption ?? ''),
    experienceNotes: String(raw.experienceNotes ?? raw.petCareExperience ?? ''),
    providerNotes: raw.providerNotes ? String(raw.providerNotes) : undefined,
    submittedAt: String(raw.submittedAt ?? new Date().toISOString()),
    updatedAt: String(raw.updatedAt ?? new Date().toISOString()),
  };
}

function normalizeReport(raw: Record<string, unknown>): PetReport {
  const petObj = raw.pet as Record<string, unknown> | undefined;
  const reporterObj = raw.reporter as Record<string, unknown> | undefined;
  return {
    id: String(raw.id ?? ''),
    petId: String(raw.petId ?? petObj?.id ?? ''),
    petName: String(raw.petName ?? petObj?.name ?? 'Pet'),
    reportedBy: String(raw.reportedBy ?? reporterObj?.email ?? ''),
    reason: String(raw.reason ?? ''),
    details: String(raw.details ?? raw.description ?? ''),
    status: (raw.status as ReportStatus) ?? 'OPEN',
    createdAt: String(raw.createdAt ?? new Date().toISOString()),
  };
}

function getStoredAdoptions(): AdoptionApplication[] {
  const raw = localStorage.getItem(ADOPTIONS_STORAGE_KEY);
  if (!raw) {
    localStorage.setItem(ADOPTIONS_STORAGE_KEY, JSON.stringify(mockAdoptions));
    return mockAdoptions;
  }
  return JSON.parse(raw) as AdoptionApplication[];
}

function saveStoredAdoptions(items: AdoptionApplication[]) {
  localStorage.setItem(ADOPTIONS_STORAGE_KEY, JSON.stringify(items));
}

function getStoredReports(): PetReport[] {
  const raw = localStorage.getItem(REPORTS_STORAGE_KEY);
  if (!raw) {
    localStorage.setItem(REPORTS_STORAGE_KEY, JSON.stringify(mockReports));
    return mockReports;
  }
  return JSON.parse(raw) as PetReport[];
}

function saveStoredReports(items: PetReport[]) {
  localStorage.setItem(REPORTS_STORAGE_KEY, JSON.stringify(items));
}

export const adoptionService = {
  async submitApplication(
    pet: Pet,
    adopter: User,
    values: AdoptionApplicationFormValues
  ): Promise<AdoptionApplication> {
    if (!USE_MOCK) {
      const { data } = await api.post<Record<string, unknown>>('/adoptions', {
        petId: pet.petId,
        contactNumber: values.phone,
        location: values.location,
        livingEnvironment: values.homeType,
        hasChildren: values.hasChildren,
        hasOtherPets: values.hasOtherPets,
        reasonForAdoption: values.reasonForAdoption,
        petCareExperience: values.experienceNotes,
      });
      return normalizeApplication(data);
    }
    await delay(250);
    const items = getStoredAdoptions();
    const now = new Date().toISOString();
    const created: AdoptionApplication = {
      id: `app-${Date.now()}`,
      petId: pet.petId,
      petName: pet.name,
      petBreed: pet.breed,
      petImage: pet.images[0] || '',
      adopterId: adopter.id,
      adopterName: adopter.name,
      adopterEmail: adopter.email,
      adopterPhone: values.phone,
      adopterLocation: values.location,
      providerId: pet.providerId,
      status: 'PENDING',
      homeType: values.homeType,
      hasChildren: values.hasChildren,
      hasOtherPets: values.hasOtherPets,
      reasonForAdoption: values.reasonForAdoption,
      experienceNotes: values.experienceNotes,
      submittedAt: now,
      updatedAt: now,
    };
    saveStoredAdoptions([created, ...items]);
    return created;
  },

  async getMyApplications(adopterId: string): Promise<AdoptionApplication[]> {
    if (!USE_MOCK) {
      const { data } = await api.get<Record<string, unknown>[]>('/adoptions/me');
      return data.map(normalizeApplication);
    }
    await delay(180);
    return getStoredAdoptions().filter((a) => a.adopterId === adopterId);
  },

  async getProviderRequests(providerId: string): Promise<AdoptionApplication[]> {
    if (!USE_MOCK) {
      const { data } = await api.get<Record<string, unknown>[]>(
        '/providers/me/adoption-requests'
      );
      return data.map(normalizeApplication);
    }
    await delay(180);
    return getStoredAdoptions().filter((a) => a.providerId === providerId);
  },

  async getAllAdoptions(): Promise<AdoptionApplication[]> {
    if (!USE_MOCK) {
      const { data } = await api.get<Record<string, unknown>[]>('/admin/adoptions');
      return data.map(normalizeApplication);
    }
    await delay(180);
    return getStoredAdoptions();
  },

  async getApplicationById(id: string): Promise<AdoptionApplication | undefined> {
    if (!USE_MOCK) {
      const { data } = await api.get<Record<string, unknown>>(`/adoptions/${id}`);
      return normalizeApplication(data);
    }
    await delay(150);
    return getStoredAdoptions().find((a) => a.id === id);
  },

  async updateStatus(
    id: string,
    status: ApplicationStatus,
    providerNotes?: string
  ): Promise<AdoptionApplication> {
    if (!USE_MOCK) {
      if (status === 'WITHDRAWN') {
        const { data } = await api.patch<Record<string, unknown>>(`/adoptions/${id}/cancel`);
        return normalizeApplication(data);
      }
      if (status === 'COMPLETED') {
        const { data } = await api.patch<Record<string, unknown>>(`/adoptions/${id}/complete`, {
          providerNotes,
        });
        return normalizeApplication(data);
      }
      const { data } = await api.patch<Record<string, unknown>>(`/adoptions/${id}/status`, {
        status,
        providerNotes,
      });
      return normalizeApplication(data);
    }
    await delay(220);
    const items = getStoredAdoptions();
    let updated: AdoptionApplication | undefined;
    const next = items.map((a) => {
      if (a.id !== id) return a;
      updated = {
        ...a,
        status,
        providerNotes: providerNotes ?? a.providerNotes,
        updatedAt: new Date().toISOString(),
      };
      return updated;
    });
    saveStoredAdoptions(next);
    if (!updated) throw new Error('Application not found');

    if (status === 'COMPLETED') {
      await petService.updatePetStatus(updated.petId, 'ADOPTED');
    } else if (status === 'APPROVED') {
      await petService.updatePetStatus(updated.petId, 'PENDING');
    }

    return updated;
  },

  async getReports(): Promise<PetReport[]> {
    if (!USE_MOCK) {
      const { data } = await api.get<Record<string, unknown>[]>('/admin/reports');
      return data.map(normalizeReport);
    }
    await delay(160);
    return getStoredReports();
  },

  async updateReportStatus(id: string, status: ReportStatus): Promise<PetReport> {
    if (!USE_MOCK) {
      const { data } = await api.patch<Record<string, unknown>>(`/admin/reports/${id}/status`, {
        status,
      });
      return normalizeReport(data);
    }
    await delay(160);
    let updated: PetReport | undefined;
    const next = getStoredReports().map((r) => {
      if (r.id !== id) return r;
      updated = { ...r, status };
      return updated;
    });
    saveStoredReports(next);
    if (!updated) throw new Error('Report not found');
    return updated;
  },
};
