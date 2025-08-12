export function Logo() {
  return (
    <div className="flex items-center justify-center p-2 font-headline text-lg font-bold text-sidebar-foreground group-data-[state=expanded]:w-full group-data-[state=expanded]:justify-center group-data-[state=expanded]:gap-2">
      <img src="https://uxkit.digital.gob.do/images/gob-icon.svg" alt="Logo del Gobierno" className="h-8 w-8 transition-all group-data-[state=expanded]:h-10 group-data-[state=expanded]:w-10" />
    </div>
  );
}
