
import { MinistryLogo } from "./ministry-logo";

export function Logo() {
  return (
    <div className="flex flex-col items-center justify-center p-2 text-sidebar-foreground group-data-[state=expanded]:items-start group-data-[state=collapsed]:p-2">
      <MinistryLogo className="h-14 w-14 transition-all group-data-[state=collapsed]:h-8 group-data-[state=collapsed]:w-8" />
      <div className="flex-col items-start hidden group-data-[state=expanded]:flex">
        <p className="font-artifex text-[0.6rem] font-extralight text-sidebar-foreground/80 tracking-[0.15em]">GOBIERNO DE LA</p>
        <p className="font-artifex text-[0.8rem] font-semibold text-sidebar-foreground tracking-[0.15em]">REPÚBLICA DOMINICANA</p>
        <hr className="w-16 my-1 border-red-600 border-t-2" />
        <p className="font-artifex text-[0.8rem] font-semibold text-red-600 tracking-wider">MINISTERIO DE CULTURA</p>
      </div>
    </div>
  );
}
