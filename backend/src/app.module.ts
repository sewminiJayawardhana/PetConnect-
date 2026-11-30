import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerGuard, ThrottlerModule } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import * as Joi from 'joi';
import { AdminModule } from './modules/admin/admin.module';
import { AdopterProfilesModule } from './modules/adopter-profiles/adopter-profiles.module';
import { AdoptionsModule } from './modules/adoptions/adoptions.module';
import { AuthModule } from './modules/auth/auth.module';
import { FavoritesModule } from './modules/favorites/favorites.module';
import { HealthModule } from './modules/health/health.module';
import { PetsModule } from './modules/pets/pets.module';
import { ProvidersModule } from './modules/providers/providers.module';
import { RecommendationsModule } from './modules/recommendations/recommendations.module';
import { ReportsModule } from './modules/reports/reports.module';
import { UploadsModule } from './modules/uploads/uploads.module';
import { UsersModule } from './modules/users/users.module';
import { PrismaModule } from './prisma/prisma.module';

@Module({
  imports: [
    ConfigModule.forRoot({
      isGlobal: true,
      validationSchema: Joi.object({
        PORT: Joi.number().default(3000),
        NODE_ENV: Joi.string().valid('development', 'production', 'test').default('development'),
        DATABASE_URL: Joi.string().required(),
        JWT_SECRET: Joi.string().min(16).required(),
        JWT_EXPIRES_IN: Joi.string().default('7d'),
        FRONTEND_URL: Joi.string().default('http://localhost:5173'),
        CLOUDINARY_CLOUD_NAME: Joi.string().allow('').optional(),
        CLOUDINARY_API_KEY: Joi.string().allow('').optional(),
        CLOUDINARY_API_SECRET: Joi.string().allow('').optional(),
        ML_SERVICE_URL: Joi.string().default('http://localhost:8000'),
        ML_SERVICE_ENABLED: Joi.string().valid('true', 'false').default('false'),
        ML_REQUEST_TIMEOUT_MS: Joi.number().default(5000),
        ML_SERVICE_API_KEY: Joi.string().allow('').optional(),
      }),
    }),
    ThrottlerModule.forRoot([{ ttl: 60000, limit: 100 }]),
    PrismaModule,
    AuthModule,
    UsersModule,
    ProvidersModule,
    PetsModule,
    UploadsModule,
    AdopterProfilesModule,
    FavoritesModule,
    AdoptionsModule,
    RecommendationsModule,
    ReportsModule,
    AdminModule,
    HealthModule,
  ],
  providers: [
    {
      provide: APP_GUARD,
      useClass: ThrottlerGuard,
    },
  ],
})
export class AppModule {}
