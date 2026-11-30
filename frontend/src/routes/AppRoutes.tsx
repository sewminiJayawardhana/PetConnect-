import { Route, Routes } from 'react-router-dom';
import { AdminLayout } from '@/layouts/AdminLayout';
import { AdopterLayout } from '@/layouts/AdopterLayout';
import { AuthLayout } from '@/layouts/AuthLayout';
import { ProviderLayout } from '@/layouts/ProviderLayout';
import { PublicLayout } from '@/layouts/PublicLayout';
import { AdminAdoptionsPage } from '@/pages/admin/AdminAdoptionsPage';
import { AdminDashboardPage } from '@/pages/admin/AdminDashboardPage';
import { AdminPetsPage } from '@/pages/admin/AdminPetsPage';
import { AdminReportsPage } from '@/pages/admin/AdminReportsPage';
import { AdminUsersPage } from '@/pages/admin/AdminUsersPage';
import { AdoptionApplicationPage } from '@/pages/adopter/AdoptionApplicationPage';
import { FavoritesPage } from '@/pages/adopter/FavoritesPage';
import { MyApplicationsPage } from '@/pages/adopter/MyApplicationsPage';
import { ProfilePage } from '@/pages/adopter/ProfilePage';
import { QuestionnairePage } from '@/pages/adopter/QuestionnairePage';
import { RecommendationsPage } from '@/pages/adopter/RecommendationsPage';
import { LoginPage } from '@/pages/auth/LoginPage';
import { RegisterPage } from '@/pages/auth/RegisterPage';
import { NotFoundPage } from '@/pages/errors/NotFoundPage';
import { UnauthorizedPage } from '@/pages/errors/UnauthorizedPage';
import { ProviderDashboardPage } from '@/pages/provider/ProviderDashboardPage';
import { ProviderPetFormPage } from '@/pages/provider/ProviderPetFormPage';
import { ProviderPetsPage } from '@/pages/provider/ProviderPetsPage';
import { ProviderRequestDetailPage } from '@/pages/provider/ProviderRequestDetailPage';
import { ProviderRequestsPage } from '@/pages/provider/ProviderRequestsPage';
import { AboutPage } from '@/pages/public/AboutPage';
import { BrowsePetsPage } from '@/pages/public/BrowsePetsPage';
import { HowItWorksPage } from '@/pages/public/HowItWorksPage';
import { LandingPage } from '@/pages/public/LandingPage';
import { PetDetailsPage } from '@/pages/public/PetDetailsPage';
import { ProtectedRoute } from './ProtectedRoute';
import { RoleBasedRoute } from './RoleBasedRoute';

export function AppRoutes() {
  return (
    <Routes>
      {/* Public Routes */}
      <Route element={<PublicLayout />}>
        <Route path="/" element={<LandingPage />} />
        <Route path="/pets" element={<BrowsePetsPage />} />
        <Route path="/pets/:id" element={<PetDetailsPage />} />
        <Route path="/how-it-works" element={<HowItWorksPage />} />
        <Route path="/about" element={<AboutPage />} />
        <Route path="/unauthorized" element={<UnauthorizedPage />} />
        <Route path="*" element={<NotFoundPage />} />
      </Route>

      {/* Auth Routes */}
      <Route element={<AuthLayout />}>
        <Route path="/login" element={<LoginPage />} />
        <Route path="/register" element={<RegisterPage />} />
      </Route>

      {/* Authenticated Profile (All Roles) */}
      <Route element={<ProtectedRoute />}>
        <Route element={<AdopterLayout />}>
          <Route path="/profile" element={<ProfilePage />} />
        </Route>
      </Route>

      {/* Adopter Protected Routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<RoleBasedRoute allowedRoles={['ADOPTER']} />}>
          <Route element={<AdopterLayout />}>
            <Route path="/find-my-pet" element={<QuestionnairePage />} />
            <Route path="/recommendations" element={<RecommendationsPage />} />
            <Route path="/pets/:id/apply" element={<AdoptionApplicationPage />} />
            <Route path="/favorites" element={<FavoritesPage />} />
            <Route path="/my-applications" element={<MyApplicationsPage />} />
          </Route>
        </Route>
      </Route>

      {/* Pet Provider Protected Routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<RoleBasedRoute allowedRoles={['PROVIDER']} />}>
          <Route element={<ProviderLayout />}>
            <Route path="/provider/dashboard" element={<ProviderDashboardPage />} />
            <Route path="/provider/pets" element={<ProviderPetsPage />} />
            <Route path="/provider/pets/new" element={<ProviderPetFormPage />} />
            <Route path="/provider/pets/:id/edit" element={<ProviderPetFormPage />} />
            <Route path="/provider/requests" element={<ProviderRequestsPage />} />
            <Route path="/provider/requests/:id" element={<ProviderRequestDetailPage />} />
          </Route>
        </Route>
      </Route>

      {/* Admin Protected Routes */}
      <Route element={<ProtectedRoute />}>
        <Route element={<RoleBasedRoute allowedRoles={['ADMIN']} />}>
          <Route element={<AdminLayout />}>
            <Route path="/admin/dashboard" element={<AdminDashboardPage />} />
            <Route path="/admin/users" element={<AdminUsersPage />} />
            <Route path="/admin/pets" element={<AdminPetsPage />} />
            <Route path="/admin/adoptions" element={<AdminAdoptionsPage />} />
            <Route path="/admin/reports" element={<AdminReportsPage />} />
          </Route>
        </Route>
      </Route>
    </Routes>
  );
}
