import { EstadoBadge } from "./EstadoBadge";
import type { EstadoBeneficio } from "@/lib/beneficios";

const estados: { estado: EstadoBeneficio; significado: string }[] = [
  { estado: "No elegible", significado: "No cumplís uno o más requisitos de este beneficio. En el detalle podés ver el motivo." },
  { estado: "Documentación pendiente", significado: "Te corresponde el beneficio, pero falta cargar, corregir o aprobar algún documento." },
  { estado: "Aprobado", significado: "Cumplís los requisitos y tu documentación está completa. La campaña todavía no comenzó." },
  { estado: "Disponible para retirar", significado: "Tu obsequio ya está listo. Podés retirarlo en el lugar y horario indicados." },
  { estado: "Entregado", significado: "Ya retiraste el obsequio y la entrega quedó registrada." },
  { estado: "Vencido", significado: "El beneficio superó su vigencia de un año. Ya no está disponible para retirar." },
];

export function GlosarioEstados() {
  return (
    <section aria-labelledby="glosario-titulo" className="mt-7 border-t pt-5">
      <h2 id="glosario-titulo" className="text-lg font-bold text-primary">Semáforo de beneficios</h2>
      <dl className="mt-4 grid gap-x-6 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
        {estados.map(({ estado, significado }) => (
          <div key={estado}>
            <dt><EstadoBadge estado={estado} /></dt>
            <dd className="mt-2 text-sm leading-relaxed text-muted-foreground">{significado}</dd>
          </div>
        ))}
        <div>
          <dt className="text-sm font-bold text-destructive">¡Fuera de plazo!</dt>
          <dd className="mt-2 text-sm leading-relaxed text-muted-foreground">Pasó la fecha sugerida de retiro, pero el obsequio sigue disponible. Retiralo cuanto antes; no es lo mismo que «Vencido».</dd>
        </div>
      </dl>
    </section>
  );
}