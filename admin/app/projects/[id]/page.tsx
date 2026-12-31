'use client';

import { useEffect, useState } from 'react';
import { useParams } from 'next/navigation';
import { AdminShell } from '@/components/sidebar/AdminShell';
import { ProjectForm } from '@/components/projects/ProjectForm';
import { apiRequest } from '@/lib/api';

export default function EditProjectPage() {
  const params = useParams<{ id: string }>();
  const [project, setProject] = useState<any>(null);

  useEffect(() => {
    if (!params?.id) return;
    apiRequest(`/projects/admin/${params.id}`)
      .then((d) => setProject(d.project))
      .catch(() => {});
  }, [params?.id]);

  return (
    <AdminShell>
      <h1 style={{ fontSize: 24, fontWeight: 700, marginBottom: 16 }}>
        {project ? `Edit: ${project.name}` : 'Loading Project...'}
      </h1>
      {project && <ProjectForm initial={project} />}
    </AdminShell>
  );
}
