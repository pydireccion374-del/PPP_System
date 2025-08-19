import { RequestForm } from '@/components/request-form';
import { getCurrentUser } from '@/lib/data';

export default async function NewRequestPage() {
  const currentUser = await getCurrentUser();
  return (
    <div className="max-w-4xl mx-auto">
      <RequestForm currentUser={currentUser}/>
    </div>
  );
}
