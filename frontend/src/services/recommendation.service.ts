import { computeMockRecommendations } from '@/data/mockRecommendations';
import type {
  LifestyleQuestionnaireInput,
  RecommendationResult,
} from '@/types/recommendation.types';
import { api, delay, USE_MOCK } from './api';
import { normalizePet, petService } from './pet.service';

const QUESTIONNAIRE_STORAGE_KEY = 'petconnect_last_questionnaire';

export const recommendationService = {
  saveQuestionnaire(input: LifestyleQuestionnaireInput) {
    localStorage.setItem(QUESTIONNAIRE_STORAGE_KEY, JSON.stringify(input));
  },

  getSavedQuestionnaire(): LifestyleQuestionnaireInput | null {
    const raw = localStorage.getItem(QUESTIONNAIRE_STORAGE_KEY);
    return raw ? (JSON.parse(raw) as LifestyleQuestionnaireInput) : null;
  },

  async getRecommendations(input: LifestyleQuestionnaireInput): Promise<RecommendationResult> {
    this.saveQuestionnaire(input);
    if (!USE_MOCK) {
      const { data } = await api.post<{
        source?: 'ml-service' | 'rule-based-fallback';
        method?: string;
        algorithmVersion?: string;
        recommendations: Array<{
          pet: Record<string, unknown>;
          compatibilityScore: number;
          matchingReasons: string[];
        }>;
      }>('/recommendations/pets', input);

      return {
        source: data.source ?? 'rule-based-fallback',
        method: data.method ?? 'rule-based-fallback',
        algorithmVersion: data.algorithmVersion,
        recommendations: (data.recommendations ?? []).map((item) => ({
          pet: normalizePet(item.pet),
          compatibilityScore: item.compatibilityScore,
          matchingReasons: item.matchingReasons,
        })),
      };
    }

    await delay(300);
    const pets = await petService.getPets({ status: 'AVAILABLE' });
    return {
      source: 'mock',
      method: 'mock-local',
      recommendations: computeMockRecommendations(pets, input),
    };
  },
};
