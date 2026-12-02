import { useState } from "react";
import { Mail, MailOpen, MessageCircle } from "lucide-react";
import { usePortal } from "@/lib/portal-store";
import { fmt } from "@/lib/beneficios";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { cn } from "@/lib/utils";

export function Mensajeria() {
  const { consultas, usuarios, leidos, leerConsulta } = usePortal();
  const [seleccion, setSeleccion] = useState<string | null>(null);
  const consulta = consultas.find((c) => c.id === seleccion);
  const autor = usuarios.find((u) => u.id === consulta?.usuarioId);
  return (
    <section className="space-y-4" aria-label="Mensajería de Recursos Humanos">
      <div><h2 className="flex items-center gap-2 text-xl font-bold text-primary"><MessageCircle className="size-5" /> Mensajería de RR. HH.</h2><p className="mt-1 text-sm text-muted-foreground">Consultas enviadas por los colaboradores.</p></div>
      {consultas.length === 0 ? <div className="py-10 text-center text-muted-foreground"><Mail className="mx-auto mb-3 size-8" /><p>No hay consultas recibidas.</p></div> : (
        <ul className="divide-y border-y">
          {[...consultas].reverse().map((c) => {
            const u = usuarios.find((x) => x.id === c.usuarioId);
            const sinLeer = !leidos.has(`consulta-${c.id}`);
            return <li key={c.id}><Button variant="ghost" className={cn("h-auto w-full justify-start gap-3 rounded-none px-3 py-4 text-left whitespace-normal", sinLeer && "bg-accent/40")} onClick={() => { setSeleccion(c.id); leerConsulta(c.id); }}>
              {sinLeer ? <Mail className="size-5 shrink-0 text-st-azul" /> : <MailOpen className="size-5 shrink-0 text-muted-foreground" />}
              <span className="min-w-0 flex-1"><span className="block break-words font-semibold">{c.titulo}</span><span className="mt-1 block text-xs text-muted-foreground">{u?.nombre ?? "Colaborador"} · Legajo {u?.legajo} · {fmt(c.fecha)}</span><span className="mt-1 line-clamp-2 break-words text-sm font-normal text-muted-foreground">{c.detalle}</span></span>
              {sinLeer && <span className="shrink-0 text-xs font-bold text-st-azul">Sin leer</span>}
            </Button></li>;
          })}
        </ul>
      )}
      <Dialog open={!!consulta} onOpenChange={(o) => { if (!o) setSeleccion(null); }}><DialogContent className="max-h-[85vh] overflow-y-auto"><DialogHeader><DialogTitle className="break-words pr-5">{consulta?.titulo}</DialogTitle><DialogDescription>{autor?.nombre} · Legajo {autor?.legajo} · {autor?.sede}{consulta && ` · ${fmt(consulta.fecha)}`}</DialogDescription></DialogHeader><p className="whitespace-pre-wrap break-words text-sm leading-relaxed">{consulta?.detalle}</p></DialogContent></Dialog>
    </section>
  );
}

export function BotonMensajeria() {
  const { consultas, leidos } = usePortal();
  const [open, setOpen] = useState(false);
  const sinLeer = consultas.filter((c) => !leidos.has(`consulta-${c.id}`)).length;
  return <>
    <Button variant="ghost" size="icon" className="relative shrink-0" onClick={() => setOpen(true)} aria-label={`Mensajes (${sinLeer} sin leer)`} title="Mensajes a RR. HH."><MessageCircle className="size-5" />{sinLeer > 0 && <span className="absolute -right-0.5 -top-0.5 grid size-5 place-items-center rounded-full bg-destructive text-[11px] font-bold text-destructive-foreground">{sinLeer}</span>}</Button>
    <span role="status" className="sr-only">{sinLeer > 0 ? `${sinLeer} consultas nuevas a RR. HH.` : "Sin mensajes nuevos"}</span>
    <Dialog open={open} onOpenChange={setOpen}><DialogContent className="max-h-[85vh] overflow-y-auto sm:max-w-2xl"><DialogHeader><DialogTitle>Consultas recibidas</DialogTitle><DialogDescription>{sinLeer} sin leer</DialogDescription></DialogHeader><Mensajeria /></DialogContent></Dialog>
  </>;
}