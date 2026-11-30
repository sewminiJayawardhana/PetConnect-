import { Module } from '@nestjs/common';
import { MlClientService } from '@/integrations/ml/ml-client.service';
import { RecommendationsController } from './recommendations.controller';
import { RecommendationsService } from './recommendations.service';
import { RuleBasedRecommendationStrategy } from './strategies/rule-based-recommendation.strategy';

@Module({
  controllers: [RecommendationsController],
  providers: [RecommendationsService, MlClientService, RuleBasedRecommendationStrategy],
})
export class RecommendationsModule {}
