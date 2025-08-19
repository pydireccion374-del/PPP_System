import { OffScheduleRequestForm } from '@/components/off-schedule-request-form';
import { getCurrentUser } from '@/lib/data';

export default async function NewOffScheduleRequestPage() {
    const currentUser = await getCurrentUser();
    return (
        <div className="max-w-4xl mx-auto">
        <OffScheduleRequestForm currentUser={currentUser} />
        </div>
    );
}
