import { useState } from "react";
import { BarChart, Bar, CartesianGrid, XAxis, YAxis, Tooltip, ResponsiveContainer, Legend } from "recharts";
import { campanias, type CampaniaId } from "@/data/datosEjemplo";
import { resumenEntregas } from "@/lib/beneficios";
import { usePortal } from "@/lib/portal-store";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Label } from "@/components/ui/label";

const porcentaje = (valor: number) => `${Number(valor.toFixed(1))}%`;
const formatoTooltip = (valor: number) => porcentaje(valor);

export function GraficosEntregas() {
  const { usuarios, entregas } = usePortal();
  const [seleccion, setSeleccion] = useState<CampaniaId | "todos">("todos");
  const resumen = resumenEntregas(usuarios, entregas, seleccion);
  const nombre = seleccion === "todos" ? "Todos los beneficios" : campanias.find((c) => c.id === seleccion)?.beneficio;
  const general = [{ nombre: "Obsequios", Entregados: resumen.porcentajeEntregados, "No entregados": resumen.porcentajeNoEntregados }];
  const sedes = Array.from(new Set(usuarios.filter((u) => u.rol === "Colaborador").map((u) => u.sede))).map((sede) => {
    const r = resumenEntregas(usuarios.filter((u) => u.sede === sede), entregas, seleccion);
    return { nombre: sede, Entregados: r.porcentajeEntregados, "No entregados": r.porcentajeNoEntregados, total: r.total };
  });
  return (
    <section aria-labelledby="graficos-titulo" className="portal-charts border-t pt-5">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div><h2 id="graficos-titulo" className="text-xl font-bold text-primary">Avance de entregas</h2><p className="mt-1 text-sm text-muted-foreground">{nombre} · {resumen.total} obsequios con derecho</p></div>
        <div className="space-y-1.5"><Label htmlFor="beneficio-graficos">Beneficio</Label><Select value={seleccion} onValueChange={(v) => { if (v === "todos" || campanias.some((c) => c.id === v)) setSeleccion(v as CampaniaId | "todos"); }}><SelectTrigger id="beneficio-graficos" className="w-60" aria-label="Beneficio de los gráficos"><SelectValue /></SelectTrigger><SelectContent><SelectItem value="todos">Todos los beneficios</SelectItem>{campanias.map((c) => <SelectItem key={c.id} value={c.id}>{c.beneficio}</SelectItem>)}</SelectContent></Select></div>
      </div>
      <div className="mt-5 grid gap-6 lg:grid-cols-2">
        <div className="min-w-0" role="img" aria-label={`Porcentaje de entregas: ${porcentaje(resumen.porcentajeEntregados)} entregados y ${porcentaje(resumen.porcentajeNoEntregados)} no entregados`}>
          <h3 className="font-semibold">Entregados y no entregados</h3>
          <p className="mt-1 text-sm"><span className="font-bold text-st-verde-oscuro">{resumen.entregados} entregados ({porcentaje(resumen.porcentajeEntregados)})</span> · <span className="text-muted-foreground">{resumen.noEntregados} no entregados ({porcentaje(resumen.porcentajeNoEntregados)})</span></p>
          <div className="mt-3 h-64 w-full"><ResponsiveContainer width="100%" height="100%"><BarChart data={general} margin={{ top: 10, right: 16, bottom: 0, left: 0 }}><CartesianGrid stroke="var(--border)" vertical={false} /><XAxis dataKey="nombre" stroke="var(--muted-foreground)" /><YAxis domain={[0, 100]} tickFormatter={porcentaje} width={64} stroke="var(--muted-foreground)" /><Tooltip formatter={formatoTooltip} cursor={false} /><Legend /><Bar dataKey="Entregados" fill="var(--st-verde)" maxBarSize={70} radius={[4, 4, 0, 0]} isAnimationActive={false} /><Bar dataKey="No entregados" fill="var(--st-naranja)" maxBarSize={70} radius={[4, 4, 0, 0]} isAnimationActive={false} /></BarChart></ResponsiveContainer></div>
        </div>
        <div className="min-w-0" role="img" aria-label={`Porcentaje de entregas por sede: ${sedes.map((s) => `${s.nombre}, ${porcentaje(s.Entregados)} entregados y ${porcentaje(s["No entregados"])} no entregados`).join("; ")}`}>
          <h3 className="font-semibold">Avance por sede</h3>
          <p className="mt-1 text-sm text-muted-foreground">Porcentaje sobre los obsequios con derecho de cada sede.</p>
          <div className="mt-3 h-64 w-full"><ResponsiveContainer width="100%" height="100%"><BarChart data={sedes} layout="vertical" margin={{ top: 10, right: 24, bottom: 0, left: 0 }}><CartesianGrid stroke="var(--border)" horizontal={false} /><XAxis type="number" domain={[0, 100]} tickFormatter={porcentaje} stroke="var(--muted-foreground)" /><YAxis type="category" dataKey="nombre" width={105} tick={{ fontSize: 12 }} stroke="var(--muted-foreground)" /><Tooltip formatter={formatoTooltip} cursor={false} /><Legend /><Bar dataKey="Entregados" fill="var(--st-verde)" radius={[0, 4, 4, 0]} isAnimationActive={false} /><Bar dataKey="No entregados" fill="var(--st-naranja)" radius={[0, 4, 4, 0]} isAnimationActive={false} /></BarChart></ResponsiveContainer></div>
        </div>
      </div>
      <p className="mt-3 text-xs text-muted-foreground">No entregados incluye documentación pendiente, campañas próximas y obsequios aún sin retirar. Se excluye «No elegible». En la vista general se cuenta cada obsequio de cada campaña, no personas únicas.</p>
    </section>
  );
}