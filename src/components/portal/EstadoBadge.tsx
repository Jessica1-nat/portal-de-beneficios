import type { EstadoBeneficio } from "@/lib/beneficios";
import { cn } from "@/lib/utils";

const estilos: Record<EstadoBeneficio, string> = {
  "No elegible": "bg-st-gris/15 text-st-gris",
  "Documentación pendiente": "bg-st-naranja/15 text-st-naranja",
  Aprobado: "bg-st-azul/15 text-st-azul",
  "Disponible para retirar": "bg-st-verde/15 text-st-verde",
  Entregado: "bg-st-verde-oscuro text-primary-foreground",
  Vencido: "bg-st-gris/25 text-foreground/60",
};

export function EstadoBadge({ estado, className }: { estado: EstadoBeneficio; className?: string }) {
  return <span className={cn("inline-flex rounded-full px-2.5 py-1 text-xs font-semibold", estilos[estado], className)}>{estado}</span>;
}

export function AlertaFueraDePlazo({ className }: { className?: string }) {
  return (
    <div role="alert" className={cn("rounded-md bg-destructive px-3 py-2 text-sm font-bold text-destructive-foreground", className)}>
      ¡Fuera de plazo! Retíralo cuanto antes
    </div>
  );
}
