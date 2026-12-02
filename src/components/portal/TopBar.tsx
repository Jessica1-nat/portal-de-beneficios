import { Bell, LogOut } from "lucide-react";
import logo from "@/assets/logo-beneficios-pro.png.asset.json";
import { usePortal } from "@/lib/portal-store";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";
import { BotonMensajeria } from "./Mensajeria";

export function TopBar() {
  const { actual, logout, avisos, leidos, marcarLeidos } = usePortal();
  if (!actual) return null;
  const sinLeer = avisos.filter((a) => !leidos.has(a.id)).length;
  return (
    <header className="sticky top-0 z-30 border-b bg-card/95 backdrop-blur">
      <div className="mx-auto flex max-w-6xl items-center gap-3 px-4 py-2">
        <img src={logo.url} alt="Beneficios Pro" className="h-14 w-auto shrink-0 sm:h-16" />
        <div className="ml-auto min-w-0 text-right">
          <p className="truncate text-sm font-bold">{actual.nombre}</p>
          <p className="text-xs text-muted-foreground">{actual.rol}</p>
        </div>
        {actual.rol === "Administrador" && <BotonMensajeria />}
        {actual.rol === "Colaborador" && (
          <Popover onOpenChange={(o) => { if (!o) marcarLeidos(); }}>
            <PopoverTrigger asChild>
              <Button variant="ghost" size="icon" className="relative shrink-0" aria-label={`Avisos (${sinLeer} sin leer)`}>
                <Bell className="size-5" />
                {sinLeer > 0 && <span className="absolute -right-0.5 -top-0.5 grid size-5 place-items-center rounded-full bg-destructive text-[11px] font-bold text-destructive-foreground">{sinLeer}</span>}
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-80 p-0">
              <p className="border-b px-4 py-2 font-bold">Avisos</p>
              {avisos.length === 0 ? <p className="p-4 text-sm text-muted-foreground">No tenés avisos.</p> : (
                <ul className="max-h-96 divide-y overflow-auto">
                  {avisos.map((a) => (
                    <li key={a.id} className={cn("px-4 py-3 text-sm", !leidos.has(a.id) && "bg-accent/50 font-semibold", a.tipo === "fuera" && "text-destructive", a.tipo === "rechazado" && "text-destructive")}>
                      {a.texto}
                    </li>
                  ))}
                </ul>
              )}
            </PopoverContent>
          </Popover>
        )}
        <Button variant="outline" size="sm" onClick={logout} className="shrink-0"><LogOut className="size-4" /> <span className="hidden sm:inline">Cerrar sesión</span><span className="sr-only sm:hidden">Cerrar sesión</span></Button>
      </div>
    </header>
  );
}
