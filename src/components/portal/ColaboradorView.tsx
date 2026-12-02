import { useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import { Check, Plus, Upload, X } from "lucide-react";
import type { Documento, Hijo, TipoDoc, Usuario } from "@/data/datosEjemplo";
import { calcularTodos, fmt, fmtHora, nombrePapel, type ResultadoBeneficio } from "@/lib/beneficios";
import { usePortal } from "@/lib/portal-store";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { AlertaFueraDePlazo, EstadoBadge } from "./EstadoBadge";
import { Asistente } from "./Asistente";
import { cn } from "@/lib/utils";
import { GlosarioEstados } from "./GlosarioEstados";
import { imagenesBeneficios } from "./imagenesBeneficios";

export function ColaboradorView({ usuario }: { usuario: Usuario }) {
  const { entregas } = usePortal();
  const [tab, setTab] = useState("beneficios");
  const [abierto, setAbierto] = useState<string | null>(null);
  const resultados = calcularTodos(usuario, entregas);
  const detalle = resultados.find((r) => r.campania.id === abierto);

  return (
    <main className="mx-auto max-w-6xl px-4 py-6">
      <Tabs value={tab} onValueChange={setTab}>
        <TabsList className="h-11">
          <TabsTrigger value="beneficios" className="px-4">Mis beneficios</TabsTrigger>
          <TabsTrigger value="docs" className="px-4">Mi documentación</TabsTrigger>
        </TabsList>
        <TabsContent value="beneficios" className="mt-5">
          <h1 className="text-2xl font-extrabold text-primary">Hola, {usuario.nombre.split(" ")[0]}</h1>
          <p className="text-sm text-muted-foreground">Tus obsequios y beneficios del equipo.</p>
          <div className="mt-5 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {resultados.map((r) => <TarjetaBeneficio key={r.campania.id} r={r} onClick={() => setAbierto(r.campania.id)} />)}
          </div>
          <GlosarioEstados />
        </TabsContent>
        <TabsContent value="docs" className="mt-5">
          <MiDocumentacion usuario={usuario} />
        </TabsContent>
      </Tabs>
      <Dialog open={!!detalle} onOpenChange={(o) => !o && setAbierto(null)}>
        {detalle && <DetalleBeneficio r={detalle} usuario={usuario} onVerDocs={() => { setAbierto(null); setTab("docs"); }} />}
      </Dialog>
      <Asistente usuario={usuario} />
    </main>
  );
}

function TarjetaBeneficio({ r, onClick }: { r: ResultadoBeneficio; onClick: () => void }) {
  const imagen = imagenesBeneficios[r.campania.id];
  return (
    <Button variant="ghost" onClick={onClick} className="h-auto min-w-0 flex-col items-stretch justify-start gap-0 overflow-hidden whitespace-normal rounded-xl border bg-card p-0 text-left shadow-sm transition hover:bg-card hover:shadow-md">
      <img src={imagen.url} alt={imagen.alt} className="aspect-[5/3] w-full bg-muted object-contain" loading="lazy" />
      <div className="flex flex-1 flex-col gap-3 p-5">
      {r.fueraDePlazo && <AlertaFueraDePlazo />}
      <div className="flex items-start justify-between gap-2">
        <h2 className="text-lg font-bold">{r.campania.beneficio}</h2>
      </div>
      <p className="text-sm font-normal text-muted-foreground">{r.campania.descripcion}</p>
      <div className="mt-auto space-y-1.5">
        <EstadoBadge estado={r.estado} />
        {r.estado === "Entregado" && r.entrega && <p className="text-xs text-muted-foreground">retirado el {fmt(r.entrega.fechaHora)}</p>}
        {r.estado === "Documentación pendiente" && (
          <ul className="space-y-1 text-xs font-medium text-st-naranja">{r.pendientes.map((p) => <li key={p.hijo.id + p.tipo}>{p.texto}</li>)}</ul>
        )}
      </div>
      </div>
    </Button>
  );
}

function DetalleBeneficio({ r, usuario, onVerDocs }: { r: ResultadoBeneficio; usuario: Usuario; onVerDocs: () => void }) {
  const c = r.campania;
  const personal = c.id === "bienvenida" || c.id === "ajuar";
  return (
    <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-lg">
      <DialogHeader>
        <DialogTitle className="text-xl">{c.beneficio}</DialogTitle>
        <DialogDescription>{c.descripcion}</DialogDescription>
      </DialogHeader>
      {r.fueraDePlazo && <AlertaFueraDePlazo />}
      <div><EstadoBadge estado={r.estado} /></div>
      {r.estado === "Entregado" && r.entrega && <p className="text-sm">Retirado el {fmtHora(r.entrega.fechaHora)} · {r.entrega.registradoPor}</p>}
      <section>
        <h3 className="mb-2 font-bold">Requisitos</h3>
        <ul className="space-y-2">
          {r.requisitos.map((q) => (
            <li key={q.texto} className="flex gap-2 text-sm">
              {q.cumple ? <Check className="size-5 shrink-0 text-st-verde" /> : <X className="size-5 shrink-0 text-destructive" />}
              <span><span className="font-medium">{q.texto}</span>{q.detalle && <span className="block text-muted-foreground">{q.detalle}</span>}</span>
            </li>
          ))}
        </ul>
      </section>
      <section className="rounded-lg bg-muted p-3 text-sm">
        <h3 className="mb-1 font-bold">Retiro</h3>
        <p>Fecha: {personal ? (r.retiroHasta ? `Retirar hasta el ${fmt(r.retiroHasta)}` : c.retiro) : c.retiro}</p>
        <p>Horario: {c.horario}</p>
        <p>Lugar: {c.lugar}</p>
      </section>
      {r.pendientes.length > 0 && <Button onClick={onVerDocs}>Ver mi documentación</Button>}
      {r.estado === "Disponible para retirar" && (
        <section className="flex flex-col items-center gap-2 rounded-lg border p-4">
          <p className="text-sm font-semibold">Mostrá este código en el almacén</p>
          <QRCodeSVG value={usuario.codigoQR} size={168} />
          <p className="font-mono text-lg font-bold">{usuario.codigoQR}</p>
        </section>
      )}
    </DialogContent>
  );
}

const PASOS = ["Documento cargado correctamente", "En proceso de aprobación", "Aprobado"];

function Progreso({ doc }: { doc: Documento }) {
  if (doc.estado === "faltante") return <p className="text-sm font-semibold text-st-naranja">Faltante</p>;
  const nivel = doc.estado === "revision" ? 2 : 3;
  return (
    <ol className="grid grid-cols-3 gap-1">
      {PASOS.map((p, i) => {
        const rech = i === 2 && doc.estado === "rechazado";
        const activo = i < nivel;
        return (
          <li key={p} className="space-y-1">
            <div className={cn("h-2 rounded-full", rech ? "bg-destructive" : activo ? (nivel === 3 ? "bg-st-verde" : "bg-st-azul") : "bg-muted")} />
            <p className={cn("text-[11px] leading-tight", rech ? "font-bold text-destructive" : activo ? "font-semibold" : "text-muted-foreground")}>{rech ? "Rechazado" : p}</p>
          </li>
        );
      })}
    </ol>
  );
}

function Papel({ usuario, hijo, tipo }: { usuario: Usuario; hijo: Hijo; tipo: TipoDoc }) {
  const { subirArchivo } = usePortal();
  const ref = useRef<HTMLInputElement>(null);
  const doc = hijo[tipo];
  const etiqueta = tipo === "dni" ? "DNI" : "Partida de nacimiento";
  return (
    <div className="space-y-2 rounded-lg border p-3">
      <div className="flex items-center justify-between gap-2">
        <p className="font-semibold">{etiqueta}</p>
        {(doc.estado === "faltante" || doc.estado === "rechazado") && (
          <>
            <input ref={ref} type="file" className="hidden" aria-label={`Archivo ${nombrePapel(tipo)} de ${hijo.nombre}`} onChange={(e) => { const f = e.target.files?.[0]; if (f) subirArchivo(usuario.id, hijo.id, tipo, f.name); e.target.value = ""; }} />
            <Button size="sm" variant="outline" onClick={() => ref.current?.click()}>
              <Upload className="size-4" /> {doc.estado === "rechazado" ? "Subir de nuevo" : "Subir archivo"}
            </Button>
          </>
        )}
      </div>
      <Progreso doc={doc} />
      {doc.archivo && doc.estado !== "faltante" && <p className="text-xs text-muted-foreground">Archivo: {doc.archivo}</p>}
      {doc.estado === "rechazado" && (
        <div className="rounded-md bg-destructive/10 p-2 text-sm text-destructive">
          <p><span className="font-bold">Motivo:</span> {doc.motivoRechazo}</p>
          <p className="font-semibold">Contáctate con Recursos Humanos</p>
        </div>
      )}
    </div>
  );
}

function MiDocumentacion({ usuario }: { usuario: Usuario }) {
  const { agregarHijo } = usePortal();
  const [form, setForm] = useState(false);
  const [nombre, setNombre] = useState("");
  const [fecha, setFecha] = useState("");
  return (
    <div className="space-y-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <h1 className="text-2xl font-extrabold text-primary">Mi documentación</h1>
          <p className="text-sm text-muted-foreground">DNI y partida de nacimiento de cada hijo o hija.</p>
        </div>
        <Button onClick={() => setForm(true)} className="bg-st-azul hover:bg-st-azul/90"><Plus className="size-4" /> Agregar hijo</Button>
      </div>
      {usuario.hijos.length === 0 && <p className="rounded-lg border border-dashed p-6 text-center text-muted-foreground">Todavía no tenés hijos registrados.</p>}
      <div className="grid gap-4 md:grid-cols-2">
        {usuario.hijos.map((h) => (
          <article key={h.id} className="space-y-3 rounded-xl border bg-card p-4 shadow-sm">
            <h2 className="text-lg font-bold">{h.nombre} <span className="text-sm font-normal text-muted-foreground">· nació el {fmt(h.fechaNacimiento)}</span></h2>
            <Papel usuario={usuario} hijo={h} tipo="dni" />
            <Papel usuario={usuario} hijo={h} tipo="partida" />
          </article>
        ))}
      </div>
      <Dialog open={form} onOpenChange={setForm}>
        <DialogContent>
          <DialogHeader><DialogTitle>Agregar hijo</DialogTitle><DialogDescription>Después vas a poder subir su DNI y su partida.</DialogDescription></DialogHeader>
          <form className="space-y-4" onSubmit={(e) => { e.preventDefault(); if (!nombre.trim() || !fecha) return; agregarHijo(usuario.id, nombre.trim(), fecha); setNombre(""); setFecha(""); setForm(false); }}>
            <div className="space-y-1.5"><Label htmlFor="hn">Nombre del hijo o hija</Label><Input id="hn" value={nombre} onChange={(e) => setNombre(e.target.value)} required /></div>
            <div className="space-y-1.5"><Label htmlFor="hf">Fecha de nacimiento</Label><Input id="hf" type="date" value={fecha} onChange={(e) => setFecha(e.target.value)} required /></div>
            <Button type="submit" className="w-full">Guardar hijo</Button>
          </form>
        </DialogContent>
      </Dialog>
    </div>
  );
}
