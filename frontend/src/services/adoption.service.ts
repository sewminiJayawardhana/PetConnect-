import { mockAdoptions, mockReports } from '@/data/mockAdoptions';
import type { AdoptionApplicationFormValues } from '@/schemas/adoption.schema';
import type { AdoptionApplication, ApplicationStatus, PetReport, ReportStatus } from '@/types/adoption.types';
import type { Pet } from '@/types/pet.types';
import type { User } from '@/types/user.types';
import { api, delay, USE_MOCK } from './api';
import { petService } from './pet.service';

const ADOPTIONS_STORAGE_KEY = 'petconnect_mock_adoptions';
const REPORTS_STORAGE_KEY = 'petconnect_mock_reports';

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
      const { data } = await api.post<AdoptionApplication>('/adoptions', { petId: pet.petId, ...values });
      return data;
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
      const { data } = await api.get<AdoptionApplication[]>('/adoptions/me');
      return data;
    }
    await delay(180);
    return getStoredAdoptions().filter((a) => a.adopterId === adopterId);
  },

  async getProviderRequests(providerId: string): Promise<AdoptionApplication[]> {
    if (!USE_MOCK) {
      const { data } = await api.get<AdoptionApplication[]>(`/providers/${providerId}/adoptions`);
      return data;
    }
    await delay(180);
    return getStoredAdoptions().filter((a) => a.providerId === providerId);
  },

  async getAllAdoptions(): Promise<AdoptionApplication[]> {
    if (!USE_MOCK) {
      const { data } = await api.get<AdoptionApplication[]>('/admin/adoptions');
      return data;
    }
    await delay(180);
    return getStoredAdoptions();
  },

  async getApplicationById(id: string): Promise<AdoptionApplication | undefined> {
    if (!USE_MOCK) {
      const { data } = await api.get<AdoptionApplication>(`/adoptions/${id}`);
      return data;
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
      const { data } = await api.patch<AdoptionApplication>(`/adoptions/${id}/status`, {
        status,
        providerNotes,
      });
      return data;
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
      const { data } = await api.get<PetReport[]>('/admin/reports');
      return data;
    }
    await delay(160);
    return getStoredReports();
  },

  async updateReportStatus(id: string, status: ReportStatus): Promise<PetReport> {
    if (!USE_MOCK) {
      const { data } = await api.patch<PetReport>(`/admin/reports/${id}`, { status });
      return data;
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
