'use client';

import { AdminShell } from '@/components/sidebar/AdminShell';
import { ProjectForm } from '@/components/projects/ProjectForm';

export default function NewProjectPage() {
  return (
    <AdminShell>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 16 }}>Add New Project</h1>
      <ProjectForm />
    </AdminShell>
  );
}
