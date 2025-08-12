export function Logo() {
  return (
    <div className="flex flex-col items-center justify-center p-2 text-sidebar-foreground">
      <img src="https://uxkit.digital.gob.do/images/gob-icon.svg" alt="Logo del Gobierno" className="h-10 w-10 transition-all group-data-[state=expanded]:h-16 group-data-[state=expanded]:w-16" />
      <div className="hidden group-data-[state=expanded]:flex flex-col items-center text-center mt-2">
          <span className="text-xs font-light tracking-wider text-sidebar-foreground/90">GOBIERNO DE LA</span>
          <span className="text-base font-bold tracking-wide text-sidebar-foreground">REPÚBLICA DOMINICANA</span>
          <hr className="w-20 my-2 border-t-2 border-red-600" />
          <span className="text-base font-bold text-red-600 tracking-wide">MINISTERIO DE</span>
          <span className="text-base font-bold text-red-600 tracking-wide">CULTURA</span>
      </div>
    </div>
  );
}
