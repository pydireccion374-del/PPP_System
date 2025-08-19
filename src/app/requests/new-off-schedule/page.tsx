import { OffScheduleRequestForm } from '@/components/off-schedule-request-form';
import { getCurrentUser, getAreas } from '@/lib/data';
import { users } from '@/scripts/seed-firestore';
import type { User } from '@/lib/types';

export default async function NewOffScheduleRequestPage({ searchParams }: { searchParams: { area?: string } }) {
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
        <OffScheduleRequestForm currentUser={currentUser} manager={manager} />
        </div>
    );
}
