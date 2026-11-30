import { useEffect, useState } from 'react';
import { AlertTriangle, ClipboardCheck, PawPrint, Users } from 'lucide-react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { StatCard } from '@/components/dashboard/StatCard';
import { adoptionService } from '@/services/adoption.service';
import { petService } from '@/services/pet.service';
import { userService } from '@/services/user.service';
import type { AdoptionApplication, PetReport } from '@/types/adoption.types';
import type { Pet } from '@/types/pet.types';
import type { User } from '@/types/user.types';

export function AdminDashboardPage() {
  const [users, setUsers] = useState<User[]>([]);
  const [pets, setPets] = useState<Pet[]>([]);
  const [adoptions, setAdoptions] = useState<AdoptionApplication[]>([]);
  const [reports, setReports] = useState<PetReport[]>([]);

  useEffect(() => {
    userService.getAllUsers().then(setUsers);
    petService.getPets().then(setPets);
    adoptionService.getAllAdoptions().then(setAdoptions);
    adoptionService.getReports().then(setReports);
  }, []);

  const chartData = [
    { name: 'Dogs', count: pets.filter((p) => p.petType === 'DOG').length },
    { name: 'Cats', count: pets.filter((p) => p.petType === 'CAT').length },
    { name: 'Adoptions', count: adoptions.length },
    { name: 'Open Reports', count: reports.filter((r) => r.status === 'OPEN').length },
  ];

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-[#24352C]">Admin Dashboard</h1>
        <p className="text-sm text-[#586A60]">
          Platform-wide overview of users, listings, adoptions, and moderation reports.
        </p>
      </div>

      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <StatCard title="Total Users" value={users.length} icon={<Users className="h-4 w-4" />} />
        <StatCard title="Pet Listings" value={pets.length} icon={<PawPrint className="h-4 w-4" />} />
        <StatCard
          title="Applications"
          value={adoptions.length}
          icon={<ClipboardCheck className="h-4 w-4" />}
        />
        <StatCard
          title="Open Reports"
          value={reports.filter((r) => r.status === 'OPEN').length}
          icon={<AlertTriangle className="h-4 w-4" />}
        />
      </div>

      <div className="rounded-2xl border border-[#EAE4D8] bg-white p-6">
        <h2 className="mb-4 font-heading text-base font-semibold text-[#24352C]">
          Platform Distribution
        </h2>
        <div className="h-64 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={chartData}>
              <CartesianGrid strokeDasharray="3 3" stroke="#EAE4D8" />
              <XAxis dataKey="name" tick={{ fontSize: 12 }} />
              <YAxis allowDecimals={false} tick={{ fontSize: 12 }} />
              <Tooltip />
              <Bar dataKey="count" fill="#F4A261" radius={[8, 8, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
}
