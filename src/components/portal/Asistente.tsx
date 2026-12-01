import { useState } from "react";
import { MessageCircle } from "lucide-react";
import type { Usuario } from "@/data/datosEjemplo";
import { calcularTodos, fmt } from "@/lib/beneficios";
import { usePortal } from "@/lib/portal-store";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { cn } from "@/lib/utils";

const PREGUNTAS = [
  "¿Qué beneficios me corresponden?",
  "¿Qué documentación necesito presentar?",
  "¿Por qué no aparezco como beneficiario?",
  "¿Dónde puedo retirar mi obsequio?",
  "¿Hasta cuándo tengo tiempo para retirarlo?",
] as const;

interface Mensaje { de: "yo" | "bot"; lineas: string[] }

export function responder(pregunta: string, u: Usuario, entregas: Parameters<typeof calcularTodos>[1]): string[] {
  const rs = calcularTodos(u, entregas);
  const conDerecho = rs.filter((r) => r.estado !== "No elegible");
  const disp = rs.filter((r) => r.estado === "Disponible para retirar");
  switch (pregunta) {
    case PREGUNTAS[0]:
      return conDerecho.length ? ["Te corresponden estos beneficios:", ...conDerecho.map((r) => `• ${r.campania.beneficio}: ${r.estado}`)] : ["Por ahora no te corresponde ningún beneficio.", rs[0]?.motivoNoElegible ?? ""];
    case PREGUNTAS[1]: {
      const pend = u.hijos.flatMap((h) => (["dni", "partida"] as const).filter((t) => h[t].estado !== "aprobado").map((t) => `• ${t === "dni" ? "DNI" : "Partida de nacimiento"} de ${h.nombre}: ${({ faltante: "falta cargarla", revision: "en revisión por RR. HH.", rechazado: `rechazada (${h[t].motivoRechazo ?? ""}), subila de nuevo`, aprobado: "" } as const)[h[t].estado]}`));
      return ["Para los beneficios por hijos se pide el DNI y la partida de nacimiento de cada hijo o hija.", ...(pend.length ? ["Esto es lo que tenés pendiente:", ...pend, "Podés subirlos en la pestaña «Mi documentación»."] : [u.hijos.length ? "Tu documentación está completa ✓" : "No tenés hijos registrados. Si tenés, agregalos en «Mi documentación»."])];
    }
    case PREGUNTAS[2]: {
      const no = rs.filter((r) => r.estado === "No elegible" || r.estado === "Documentación pendiente");
      if (!no.length) return ["Aparecés como beneficiario en todos los beneficios. ✓"];
      return ["Estos son los motivos:", ...no.map((r) => `• ${r.campania.beneficio}: ${r.estado === "No elegible" ? r.motivoNoElegible ?? "no cumplís los requisitos" : r.pendientes.map((p) => p.texto).join("; ")}`)];
    }
    case PREGUNTAS[3]:
      return disp.length ? disp.map((r) => `• ${r.campania.beneficio}: ${r.campania.lugar}, de ${r.campania.horario}. Llevá tu código ${u.codigoQR}.`) : ["Por ahora no tenés obsequios disponibles para retirar."];
    default:
      return disp.length ? disp.map((r) => r.fueraDePlazo ? `• ${r.campania.beneficio}: ¡Fuera de plazo! Venció el ${fmt(r.retiroHasta ?? "")}. Todavía podés retirarlo, hacelo cuanto antes.` : `• ${r.campania.beneficio}: ${r.retiroHasta ? `hasta el ${fmt(r.retiroHasta)}` : r.campania.retiro}.`) : ["Por ahora no tenés obsequios disponibles para retirar."];
  }
}

export function Asistente({ usuario }: { usuario: Usuario }) {
  const { entregas, enviarConsulta } = usePortal();
  const [open, setOpen] = useState(false);
  const [msgs, setMsgs] = useState<Mensaje[]>([{ de: "bot", lineas: [`¡Hola, ${usuario.nombre.split(" ")[0]}! Elegí una pregunta o derivá tu consulta a RR. HH.`] }]);
  const [derivar, setDerivar] = useState(false);
  const [titulo, setTitulo] = useState("");
  const [detalle, setDetalle] = useState("");

  return (
    <>
      <Button onClick={() => setOpen(true)} className="fixed bottom-5 right-5 z-40 h-12 rounded-full px-5 text-base shadow-lg"><MessageCircle className="size-5" /> Asistente</Button>
      <Dialog open={open} onOpenChange={setOpen}>
        <DialogContent className="flex h-[90vh] max-w-[calc(100%-1rem)] flex-col gap-3 sm:max-w-3xl">
          <DialogHeader><DialogTitle className="text-2xl">Asistente</DialogTitle><DialogDescription className="text-base">Respuestas según tus datos.</DialogDescription></DialogHeader>
          <div className="min-h-0 flex-1 space-y-3 overflow-y-auto rounded-lg bg-muted p-3">
            {msgs.map((m, i) => (
              <div key={i} className={cn("max-w-[90%] space-y-1 rounded-xl px-4 py-3 text-lg leading-relaxed", m.de === "yo" ? "ml-auto bg-primary text-primary-foreground" : "bg-card")}>
                {m.lineas.filter(Boolean).map((l, j) => <p key={j}>{l}</p>)}
              </div>
            ))}
          </div>
          {derivar ? (
            <form className="space-y-2" onSubmit={(e) => { e.preventDefault(); if (!titulo.trim() || !detalle.trim()) return; enviarConsulta(titulo, detalle); setMsgs((m) => [...m, { de: "yo", lineas: [titulo, detalle] }, { de: "bot", lineas: ["Tu consulta fue enviada al equipo de RR. HH."] }]); setTitulo(""); setDetalle(""); setDerivar(false); }}>
              <div className="space-y-1"><Label htmlFor="qt" className="text-base">Título de la consulta (tema)</Label><Input id="qt" value={titulo} onChange={(e) => setTitulo(e.target.value)} required className="text-base" /></div>
              <div className="space-y-1"><Label htmlFor="qd" className="text-base">Detalle de la consulta</Label><Textarea id="qd" value={detalle} onChange={(e) => setDetalle(e.target.value)} required className="text-base" /></div>
              <div className="flex gap-2"><Button type="submit">Enviar consulta a RR. HH.</Button><Button type="button" variant="ghost" onClick={() => setDerivar(false)}>Cancelar</Button></div>
            </form>
          ) : (
            <div className="flex flex-wrap gap-2">
              {PREGUNTAS.map((p) => <Button key={p} variant="outline" className="h-auto whitespace-normal py-2 text-left text-base" onClick={() => setMsgs((m) => [...m, { de: "yo", lineas: [p] }, { de: "bot", lineas: responder(p, usuario, entregas) }])}>{p}</Button>)}
              <Button variant="secondary" className="h-auto py-2 text-base" onClick={() => setDerivar(true)}>Derivar a RR. HH.</Button>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </>
  );
}
