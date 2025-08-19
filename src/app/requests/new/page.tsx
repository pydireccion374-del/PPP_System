import { RequestForm } from '@/components/request-form';
import { getCurrentUser, getAreas } from '@/lib/data';
import { users } from '@/scripts/seed-firestore';
import type { User } from '@/lib/types';
import { useSearchParams } from 'next/navigation';

export default async function NewRequestPage({ searchParams }: { searchParams: { area?: string } }) {
  const currentUser = await getCurrentUser();
  const areaQuery = searchParams?.area;
  let manager: User | null = null;
  
  if (areaQuery) {
    const areas = await getAreas();
    const selectedArea = areas.find(a => a.name === areaQuery);
    if (selectedArea) {
      manager = users.find(u => u.email === selectedArea.managerEmail) || null;
    }
  }

  return (
    <div className="max-w-4xl mx-auto">
      <RequestForm currentUser={currentUser} manager={manager} />
    </div>
  );
}
