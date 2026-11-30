import { useEffect, useState } from 'react';
import { toast } from 'sonner';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { userService } from '@/services/user.service';
import type { User, UserStatus } from '@/types/user.types';
import { formatDate } from '@/utils/formatters';

export function AdminUsersPage() {
  const [users, setUsers] = useState<User[]>([]);

  const load = () => userService.getAllUsers().then(setUsers);

  useEffect(() => {
    load();
  }, []);

  const toggleStatus = async (user: User) => {
    const next: UserStatus = user.status === 'ACTIVE' ? 'SUSPENDED' : 'ACTIVE';
    await userService.updateUserStatus(user.id, next);
    toast.success(`${user.name} is now ${next.toLowerCase()}`);
    load();
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading text-2xl font-bold text-[#24352C]">User Management</h1>
        <p className="text-sm text-[#586A60]">{users.length} registered accounts</p>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-[#EAE4D8] bg-white shadow-sm">
        <table className="w-full text-left text-sm">
          <thead className="border-b border-[#EAE4D8] bg-[#FAF7F2] text-xs uppercase text-[#586A60]">
            <tr>
              <th className="px-4 py-3">User</th>
              <th className="px-4 py-3">Role</th>
              <th className="px-4 py-3">Joined</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3 text-right">Action</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-[#EAE4D8]">
            {users.map((u) => (
              <tr key={u.id}>
                <td className="px-4 py-3">
                  <p className="font-semibold text-[#24352C]">{u.name}</p>
                  <p className="text-xs text-[#586A60]">{u.email}</p>
                </td>
                <td className="px-4 py-3">
                  <Badge variant="outline">{u.role}</Badge>
                </td>
                <td className="px-4 py-3 text-[#586A60]">{formatDate(u.createdAt)}</td>
                <td className="px-4 py-3">
                  <Badge variant={u.status === 'ACTIVE' ? 'soft' : 'danger'}>{u.status}</Badge>
                </td>
                <td className="px-4 py-3 text-right">
                  {u.role !== 'ADMIN' && (
                    <Button variant="outline" size="sm" onClick={() => toggleStatus(u)}>
                      {u.status === 'ACTIVE' ? 'Suspend' : 'Activate'}
                    </Button>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}
