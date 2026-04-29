'use client';

import { useState } from 'react';
import { useRoleStore } from '@/store/useRoleStore';
import { Button } from '@/components/ui/Button';
import { RoleTypeCard } from '@/components/roles/RoleTypeCard';
import { AddRoleModal } from '@/components/roles/AddRoleModal';
import { EmptyState } from '@/components/common/EmptyState';

export default function RolesPage() {
  const [isModalOpen, setIsModalOpen] = useState(false);
  const roles = useRoleStore((s) => s.roleTypes);
  const tasks = useRoleStore((s) => s.roleTasks);
  const { addRoleType, deleteRoleType } = useRoleStore();

  return (
    <div className="container mx-auto max-w-5xl px-4 md:px-0 space-y-6 page-enter">
      <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
        <h1 className="text-lg sm:text-2xl md:text-3xl font-mono uppercase tracking-widest">[ ROLE MODULES ]</h1>
        <Button
          variant="primary"
          onClick={() => setIsModalOpen(true)}
          className="px-4 py-2 rounded-lg text-sm md:text-base shadow-md min-w-[120px]"
        >
          + NEW ROLE
        </Button>
      </div>

      {roles.length === 0 ? (
        <EmptyState message="NO ROLES INITIALIZED" />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
          {roles.map((role) => (
            <div key={role.id} className="min-h-[12rem] sm:min-h-[14rem] md:min-h-[16rem] flex-none min-w-0">
              <RoleTypeCard
                role={role}
                taskCount={tasks.filter((t) => t.roleTypeId === role.id).length}
                onDelete={() => deleteRoleType(role.id)}
              />
            </div>
          ))}
        </div>
      )}

      <AddRoleModal isOpen={isModalOpen} onClose={() => setIsModalOpen(false)} onSubmit={(data) => addRoleType({ ...data, isDefault: false })} />
    </div>
  );
}
