import { HandCoins } from 'lucide-react';

export function Logo() {
  return (
    <div className="flex items-center gap-2 font-headline text-lg font-bold">
      <HandCoins className="size-6 text-primary" />
      <span>SistemPre</span>
    </div>
  );
}
