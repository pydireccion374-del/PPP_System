import { RequestForm } from '@/components/request-form';

export default function NewRequestPage({ searchParams }: { searchParams?: { off_schedule?: string } }) {
  const isOffSchedule = searchParams?.off_schedule === 'true';
  
  return (
    <div className="max-w-4xl mx-auto">
      <RequestForm isOffSchedule={isOffSchedule} />
    </div>
  );
}
