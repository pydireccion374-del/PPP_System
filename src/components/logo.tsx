import { MinistryLogo } from "./ministry-logo";

export function Logo() {
  return (
    <div className="flex flex-col items-center justify-center p-2.5 text-sidebar-foreground group-data-[state=expanded]:items-start group-data-[state=collapsed]:p-2">
      <MinistryLogo className="h-12 w-12 transition-all group-data-[state=collapsed]:h-8 group-data-[state=collapsed]:w-8" />
      <div className="flex-col items-start hidden group-data-[state=expanded]:flex mt-1">
        <p className="font-artifex text-[0.6rem] font-extralight text-sidebar-foreground/80 tracking-[0.15em]">
          GOBIERNO DE LA
        </p>
        <p className="font-artifex text-[0.78rem] font-medium text-sidebar-foreground tracking-[0.14em]">
          REPÚBLICA DOMINICANA
        </p>
        <hr className="w-16 my-1 border-rose-400 border-t-2" />
        <p className="font-artifex text-[0.78rem] font-semibold text-rose-200 tracking-wider">
          MINISTERIO DE CULTURA
        </p>
      </div>
    </div>
  );
}
