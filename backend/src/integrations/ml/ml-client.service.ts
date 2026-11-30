import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import type { Pet } from '@prisma/client';
import type { UpsertAdopterProfileDto } from '@/modules/adopter-profiles/dto/upsert-adopter-profile.dto';

export interface MlPredictionItem {
  petId: string;
  compatibilityScore: number;
  matchingReasons: string[];
}

@Injectable()
export class MlClientService {
  private readonly logger = new Logger(MlClientService.name);
  private readonly enabled: boolean;
  private readonly baseUrl: string;
  private readonly timeoutMs: number;
  private readonly apiKey: string;

  constructor(private readonly configService: ConfigService) {
    this.enabled = this.configService.get<string>('ML_SERVICE_ENABLED') === 'true';
    this.baseUrl = this.configService.get<string>('ML_SERVICE_URL', 'http://localhost:8000');
    this.timeoutMs = Number(this.configService.get<string>('ML_REQUEST_TIMEOUT_MS', '5000'));
    this.apiKey = this.configService.get<string>('ML_SERVICE_API_KEY', '');
  }

  isEnabled(): boolean {
    return this.enabled;
  }

  async predict(
    preferences: UpsertAdopterProfileDto,
    candidates: Pet[]
  ): Promise<MlPredictionItem[] | null> {
    if (!this.enabled || candidates.length === 0) {
      return null;
    }

    const controller = new AbortController();
    const timer = setTimeout(() => controller.abort(), this.timeoutMs);

    try {
      const response = await fetch(`${this.baseUrl}/predict`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          ...(this.apiKey ? { 'X-API-Key': this.apiKey } : {}),
        },
        body: JSON.stringify({
          preferences,
          candidates: candidates.map((p) => ({
            id: p.id,
            petType: p.petType,
            size: p.size,
            energyLevel: p.energyLevel,
            groomingLevel: p.groomingLevel,
            dailyExerciseHours: p.dailyExerciseHours,
            ageMonths: p.ageMonths,
            apartmentFriendly: p.apartmentFriendly,
            goodWithChildren: p.goodWithChildren,
            goodWithOtherPets: p.goodWithOtherPets,
            experienceRequired: p.experienceRequired,
          })),
        }),
        signal: controller.signal,
      });

      if (!response.ok) {
        this.logger.warn(`ML service returned HTTP ${response.status}; falling back to rules`);
        return null;
      }

      const payload = (await response.json()) as { results?: MlPredictionItem[] };
      return Array.isArray(payload.results) ? payload.results : null;
    } catch (err) {
      this.logger.warn(`ML service unavailable (${err instanceof Error ? err.message : 'error'}); falling back to rules`);
      return null;
    } finally {
      clearTimeout(timer);
    }
  }
}
