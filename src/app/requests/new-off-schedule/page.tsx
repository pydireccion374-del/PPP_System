import { OffScheduleRequestForm } from '@/components/off-schedule-request-form';
import { getCurrentUser } from '@/lib/data';

export default async function NewOffScheduleRequestPage({ searchParams }: { searchParams: { area?: string } }) {
    const currentUser = await getCurrentUser();
    const areaFromQuery = searchParams?.area;
   
    return (
        <div className="max-w-4xl mx-auto">
        <OffScheduleRequestForm currentUser={currentUser} areaFromQuery={areaFromQuery} />
        </div>
    );
}
