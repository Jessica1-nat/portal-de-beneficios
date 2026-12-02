import { useState } from "react";
import { campanias, type CampaniaId, type TipoDoc, type Usuario } from "@/data/datosEjemplo";
import { calcularBeneficio, fmt, fmtHora, nombrePapel, resumenDocs } from "@/lib/beneficios";
import { usePortal } from "@/lib/portal-store";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { toast } from "sonner";
import { EstadoBadge } from "./EstadoBadge";
import { MessageCircle } from "lucide-react";
import { GraficosEntregas } from "./GraficosEntregas";
import { Mensajeria } from "./Mensajeria";

function useFilas(cid: CampaniaId) {
  const { usuarios, entregas } = usePortal();
  return usuarios.filter((u) => u.rol === "Colaborador").map((u) => ({ u, r: calcularBeneficio(u, cid, entregas) })).filter((f) => f.r.estado !== "No elegible" || f.r.entrega);
}

export function AdminView({ admin }: { admin: Usuario }) {
  const { consultas, leidos } = usePortal();
  const sinLeer = consultas.filter((c) => !leidos.has(`consulta-${c.id}`)).length;
  const [tab, setTab] = useState("panel");
  const [campania, setCampania] = useState<CampaniaId>("navidad");
  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="h-auto min-h-11 w-full flex-wrap justify-start sm:w-auto">
          <TabsTrigger value="panel">Panel general</TabsTrigger>
          <TabsTrigger value="listado">Listado por campaña</TabsTrigger>
          <TabsTrigger value="revision">Revisión de documentos</TabsTrigger>
          <TabsTrigger value="mensajes" className="gap-2"><MessageCircle className="size-4" /> Mensajería{sinLeer > 0 && <span className="rounded-full bg-destructive px-1.5 text-xs text-destructive-foreground">{sinLeer}</span>}</TabsTrigger>
        </TabsList>
        <TabsContent value="panel" className="mt-5"><Panel onListado={(c) => { setCampania(c); setTab("listado"); }} onRevision={() => setTab("revision")} /></TabsContent>
        <TabsContent value="listado" className="mt-5"><Listado campania={campania} setCampania={setCampania} admin={admin} /></TabsContent>
        <TabsContent value="revision" className="mt-5"><Revision /></TabsContent>
        <TabsContent value="mensajes" className="mt-5"><Mensajeria /></TabsContent>
      </Tabs>
    </main>
  );
}

function Panel({ onListado, onRevision }: { onListado: (c: CampaniaId) => void; onRevision: () => void }) {
  const { usuarios, entregas } = usePortal();
  const cols = usuarios.filter((u) => u.rol === "Colaborador");
  const enEntrega = campanias.filter((c) => c.estado === "En entrega");
  const filas = enEntrega.map((c) => {
    const rs = cols.map((u) => calcularBeneficio(u, c.id, entregas)).filter((r) => r.estado !== "No elegible");
    return { c, total: rs.length, entregados: rs.filter((r) => r.estado === "Entregado").length, pendientes: rs.filter((r) => r.estado === "Disponible para retirar").length, fuera: rs.filter((r) => r.fueraDePlazo).length, docs: rs.filter((r) => r.estado === "Documentación pendiente").length };
  });
  const total = filas.reduce((a, f) => a + f.total, 0), ent = filas.reduce((a, f) => a + f.entregados, 0);
  const docsIncompletos = cols.filter((u) => u.hijos.some((h) => h.dni.estado !== "aprobado" || h.partida.estado !== "aprobado")).length;
  const porRevisar = cols.reduce((a, u) => a + u.hijos.reduce((b, h) => b + (h.dni.estado === "revision" ? 1 : 0) + (h.partida.estado === "revision" ? 1 : 0), 0), 0);
  const kpis = [
    ["Obsequios entregados", `${total ? Math.round((ent / total) * 100) : 0}%`],
    ["Entregas pendientes", filas.reduce((a, f) => a + f.pendientes, 0)],
    ["Obsequios fuera de plazo", filas.reduce((a, f) => a + f.fuera, 0)],
    ["Colaboradores con documentación incompleta", docsIncompletos],
    ["Documentos por revisar", porRevisar],
  ] as const;
  return (
    <div className="space-y-6">
      <h1 className="text-2xl font-extrabold text-primary">Panel general</h1>
      <div className="grid grid-cols-2 gap-3 md:grid-cols-5">
        {kpis.map(([t, v]) => (
          <div key={t} className="rounded-xl border bg-card p-4 shadow-sm">
            <p className="text-3xl font-extrabold text-primary">{v}</p>
            <p className="mt-1 text-sm text-muted-foreground">{t}</p>
          </div>
        ))}
      </div>
      <GraficosEntregas />
      <div className="overflow-x-auto rounded-xl border bg-card">
        <Table>
          <TableHeader><TableRow><TableHead>Campaña en entrega</TableHead><TableHead>Con derecho</TableHead><TableHead>Entregados</TableHead><TableHead>Pendientes</TableHead><TableHead>Fuera de plazo</TableHead><TableHead>Doc. pendiente</TableHead><TableHead /></TableRow></TableHeader>
          <TableBody>
            {filas.map((f) => (
              <TableRow key={f.c.id}>
                <TableCell className="font-semibold">{f.c.beneficio}</TableCell><TableCell>{f.total}</TableCell><TableCell>{f.entregados}</TableCell><TableCell>{f.pendientes}</TableCell><TableCell>{f.fuera}</TableCell><TableCell>{f.docs}</TableCell>
                <TableCell className="space-x-2 whitespace-nowrap text-right"><Button size="sm" onClick={() => onListado(f.c.id)}>Ver listado</Button><Button size="sm" variant="outline" onClick={onRevision}>Revisar documentos</Button></TableCell>
              </TableRow>
            ))}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function Listado({ campania, setCampania, admin }: { campania: CampaniaId; setCampania: (c: CampaniaId) => void; admin: Usuario }) {
  const { usuarios, marcarEntregado } = usePortal();
  const filas = useFilas(campania);
  const [q, setQ] = useState("");
  const [soloDocs, setSoloDocs] = useState(false);
  const [soloFuera, setSoloFuera] = useState(false);
  const [codigo, setCodigo] = useState("");
  const enEntrega = campanias.find((c) => c.id === campania)?.estado === "En entrega";
  const por = `${admin.nombre} (${admin.puesto})`;

  const visibles = filas.filter(({ u, r }) =>
    (!q || u.nombre.toLowerCase().includes(q.toLowerCase()) || u.legajo.includes(q)) && (!soloDocs || r.pendientes.length > 0) && (!soloFuera || r.fueraDePlazo));

  const registrarQR = () => {
    const c = codigo.trim().toUpperCase();
    const u = usuarios.find((x) => x.codigoQR === c);
    const f = filas.find((x) => x.u.id === u?.id);
    if (!u || !f) { toast.error(`El código ${c || "ingresado"} no corresponde a un colaborador con derecho a esta campaña.`); return; }
    if (f.r.estado === "Entregado") { toast.info(`${u.nombre} ya retiró este obsequio.`); return; }
    if (f.r.estado !== "Disponible para retirar") { toast.error(`${u.nombre} todavía no puede retirarlo: ${f.r.estado}.`); return; }
    marcarEntregado(u.id, campania, por);
    setCodigo("");
    toast.success(`Entrega registrada: ${u.nombre} (${c}).`);
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap items-end gap-4">
        <div className="space-y-1.5">
          <Label>Campaña</Label>
          <Select value={campania} onValueChange={(v) => setCampania(v as CampaniaId)}>
            <SelectTrigger className="w-56" aria-label="Campaña"><SelectValue /></SelectTrigger>
            <SelectContent>{campanias.map((c) => <SelectItem key={c.id} value={c.id}>{c.beneficio}</SelectItem>)}</SelectContent>
          </Select>
        </div>
        {enEntrega && (
          <form className="flex flex-wrap items-end gap-2 rounded-lg border bg-card p-3" onSubmit={(e) => { e.preventDefault(); registrarQR(); }}>
            <div className="space-y-1.5"><Label htmlFor="qr">Registrar por código QR</Label><Input id="qr" placeholder="BEN-1007" value={codigo} onChange={(e) => setCodigo(e.target.value)} className="w-40" /></div>
            <Button type="submit">Registrar entrega</Button>
          </form>
        )}
      </div>
      <div className="flex flex-wrap items-center gap-4">
        <Input placeholder="Buscar por nombre o legajo" value={q} onChange={(e) => setQ(e.target.value)} className="max-w-xs" aria-label="Buscar por nombre o legajo" />
        <label className="flex items-center gap-2 text-sm"><Checkbox checked={soloDocs} onCheckedChange={(v) => setSoloDocs(v === true)} /> Solo documentación incompleta</label>
        <label className="flex items-center gap-2 text-sm"><Checkbox checked={soloFuera} onCheckedChange={(v) => setSoloFuera(v === true)} /> Solo fuera de plazo</label>
      </div>
      <div className="overflow-x-auto rounded-xl border bg-card">
        <Table>
          <TableHeader><TableRow><TableHead>Nombre</TableHead><TableHead>Legajo</TableHead><TableHead>Sede</TableHead><TableHead>Estado</TableHead><TableHead>Documentación</TableHead><TableHead>Acción / Entrega</TableHead></TableRow></TableHeader>
          <TableBody>
            {visibles.length === 0 && <TableRow><TableCell colSpan={6} className="py-6 text-center text-muted-foreground">No hay colaboradores para mostrar.</TableCell></TableRow>}
            {visibles.map(({ u, r }) => {
              const docs = resumenDocs(r);
              return (
                <TableRow key={u.id}>
                  <TableCell className="font-semibold">{u.nombre}</TableCell>
                  <TableCell>{u.legajo}</TableCell>
                  <TableCell>{u.sede}</TableCell>
                  <TableCell className="space-y-1"><EstadoBadge estado={r.estado} />{r.fueraDePlazo && <span className="block w-fit rounded bg-destructive px-2 py-0.5 text-xs font-bold text-destructive-foreground">Fuera de plazo</span>}</TableCell>
                  <TableCell className="text-sm">{docs.length === 0 ? <span className="text-st-verde">Completa ✓</span> : docs.map((d) => <p key={d} className="text-st-naranja">{d}</p>)}</TableCell>
                  <TableCell>
                    {r.estado === "Entregado" && r.entrega ? <span className="text-sm">Entregado el {fmtHora(r.entrega.fechaHora)}</span>
                      : r.estado === "Disponible para retirar" ? <Button size="sm" onClick={() => { marcarEntregado(u.id, campania, por); toast.success(`Entrega registrada: ${u.nombre}.`); }}>Marcar como entregado</Button>
                      : <span className="text-sm text-muted-foreground">—</span>}
                  </TableCell>
                </TableRow>
              );
            })}
          </TableBody>
        </Table>
      </div>
    </div>
  );
}

function Revision() {
  const { usuarios, revisar } = usePortal();
  const [rechazando, setRechazando] = useState<string | null>(null);
  const [motivo, setMotivo] = useState("");
  const items = usuarios.flatMap((u) => u.hijos.flatMap((h) => (["dni", "partida"] as TipoDoc[]).filter((t) => h[t].estado === "revision").map((t) => ({ u, h, t, key: `${u.id}-${h.id}-${t}` }))));
  return (
    <div className="space-y-4">
      <h1 className="text-2xl font-extrabold text-primary">Revisión de documentos</h1>
      {items.length === 0 && <p className="rounded-lg border border-dashed p-6 text-center text-muted-foreground">No hay documentos en revisión.</p>}
      <ul className="space-y-3">
        {items.map(({ u, h, t, key }) => (
          <li key={key} className="rounded-xl border bg-card p-4 shadow-sm">
            <div className="flex flex-wrap items-center justify-between gap-3">
              <div>
                <p className="font-bold">{nombrePapel(t) === "DNI" ? "DNI" : "Partida de nacimiento"} de {h.nombre} <span className="font-normal text-muted-foreground">(nació el {fmt(h.fechaNacimiento)})</span></p>
                <p className="text-sm text-muted-foreground">{u.nombre} · Legajo {u.legajo} · Archivo: {h[t].archivo}</p>
              </div>
              <div className="flex gap-2">
                <Button size="sm" className="bg-st-verde hover:bg-st-verde/90" onClick={() => { revisar(u.id, h.id, t, true); toast.success("Documento aprobado."); }}>Aprobar</Button>
                <Button size="sm" variant="destructive" onClick={() => { setRechazando(key); setMotivo(""); }}>Rechazar</Button>
              </div>
            </div>
            {rechazando === key && (
              <form className="mt-3 flex flex-wrap items-end gap-2" onSubmit={(e) => { e.preventDefault(); if (!motivo.trim()) return; revisar(u.id, h.id, t, false, motivo.trim()); setRechazando(null); toast.success("Documento rechazado."); }}>
                <div className="min-w-60 flex-1 space-y-1.5"><Label htmlFor={`m-${key}`}>Motivo del rechazo</Label><Input id={`m-${key}`} value={motivo} onChange={(e) => setMotivo(e.target.value)} required /></div>
                <Button type="submit" variant="destructive">Confirmar rechazo</Button>
                <Button type="button" variant="ghost" onClick={() => setRechazando(null)}>Cancelar</Button>
              </form>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
