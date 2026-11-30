# PetConnect Backend

NestJS + TypeScript + Prisma + PostgreSQL REST API for **PetConnect – Intelligent Pet Adoption Platform**.

## Setup

```bash
npm install
cp .env.example .env
# Set DATABASE_URL (Neon PostgreSQL) and JWT_SECRET in .env
npx prisma generate
npx prisma migrate dev --name init
npm run prisma:seed
npm run import:pets
npm run start:dev
```

## API Docs

Swagger UI is available at: `http://localhost:3000/api/docs`

## Scripts

- `npm run build` – Compile NestJS TypeScript build
- `npm test` – Run Jest unit tests
- `npm run prisma:seed` – Seed Admin, Adopter, Provider, and demo pets
- `npm run import:pets` – Import validated dog/cat records from `datasets/pets.csv`

## Documentation

- [BACKEND_PLAN.md](./docs/BACKEND_PLAN.md)
- [BACKEND_ARCHITECTURE.md](./docs/BACKEND_ARCHITECTURE.md)
- [DATABASE_DESIGN.md](./docs/DATABASE_DESIGN.md)
- [API_CONTRACT.md](./docs/API_CONTRACT.md)
- [ML_IMPLEMENTATION_PLAN.md](./docs/ML_IMPLEMENTATION_PLAN.md)
