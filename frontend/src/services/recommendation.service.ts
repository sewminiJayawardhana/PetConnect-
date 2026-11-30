import { computeMockRecommendations } from '@/data/mockRecommendations';
import type { LifestyleQuestionnaireInput, PetRecommendation } from '@/types/recommendation.types';
import { api, delay, USE_MOCK } from './api';
import { petService } from './pet.service';

const QUESTIONNAIRE_STORAGE_KEY = 'petconnect_last_questionnaire';

export const recommendationService = {
  saveQuestionnaire(input: LifestyleQuestionnaireInput) {
    localStorage.setItem(QUESTIONNAIRE_STORAGE_KEY, JSON.stringify(input));
  },

  getSavedQuestionnaire(): LifestyleQuestionnaireInput | null {
    const raw = localStorage.getItem(QUESTIONNAIRE_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as LifestyleQuestionnaireInput) : null;
  },

  async getRecommendations(input: LifestyleQuestionnaireInput): Promise<PetRecommendation[]> {
    this.saveQuestionnaire(input);
    if (!USE_MOCK) {
      const { data } = await api.post<PetRecommendation[]>('/recommendations', input);
      return data;
    }
    await delay(300);
    const pets = await petService.getPets({ status: 'AVAILABLE' });
    return computeMockRecommendations(pets, input);
  },
};
