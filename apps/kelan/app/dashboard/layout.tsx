import { redirect } from 'next/navigation';
import type { ReactNode } from 'react';
import { verifyAdminSession } from '@/lib/auth/guard';
import { KelanShell } from '@/components/KelanShell';
import { getErrors } from '@/lib/data';
import { ROUTES } from '@/lib/constants';

export default async function DashboardLayout({ children }: { children: ReactNode }) {
  const admin = await verifyAdminSession();

  if (!admin) {
    redirect(ROUTES.LOGIN);
  }

  const { errors } = await getErrors();

  return (
    <KelanShell admin={admin} errorCount={errors.length}>
      {children}
    </KelanShell>
  );
}
