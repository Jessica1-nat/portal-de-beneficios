import { createContext, useContext, useMemo, useState, type ReactNode } from "react";
import { HOY, entregas as entregasIniciales, usuarios as usuariosIniciales, type CampaniaId, type Entrega, type TipoDoc, type Usuario } from "@/data/datosEjemplo";
import { calcularTodos, fmt, nombrePapel } from "@/lib/beneficios";

export interface Aviso { id: string; texto: string; tipo: "disponible" | "fuera" | "faltante" | "rechazado" | "revision" }
export interface Consulta { id: string; usuarioId: string; titulo: string; detalle: string; fecha: string }

interface Store {
  usuarios: Usuario[];
  entregas: Entrega[];
  actual: Usuario | null;
  login: (dni: string, pass: string) => boolean;
  logout: () => void;
  subirArchivo: (usuarioId: string, hijoId: string, tipo: TipoDoc, archivo: string) => void;
  revisar: (usuarioId: string, hijoId: string, tipo: TipoDoc, aprobar: boolean, motivo?: string) => void;
  agregarHijo: (usuarioId: string, nombre: string, fechaNacimiento: string) => void;
  marcarEntregado: (usuarioId: string, campaniaId: CampaniaId, registradoPor: string) => void;
  avisos: Aviso[];
  leidos: Set<string>;
  marcarLeidos: () => void;
  consultas: Consulta[];
  enviarConsulta: (titulo: string, detalle: string) => void;
  leerConsulta: (id: string) => void;
}

const Ctx = createContext<Store | null>(null);

const clonar = () => usuariosIniciales.map((u) => ({ ...u, hijos: u.hijos.map((h) => ({ ...h, dni: { ...h.dni }, partida: { ...h.partida } })) }));

export function calcularAvisos(u: Usuario, entregas: Entrega[]): Aviso[] {
  const out: Aviso[] = [];
  for (const r of calcularTodos(u, entregas)) {
    if (r.estado === "Disponible para retirar") {
      if (r.fueraDePlazo) out.push({ id: `fuera-${r.campania.id}`, tipo: "fuera", texto: `¡Fuera de plazo! Tu ${r.campania.beneficio.toLowerCase()} venció el ${fmt(r.retiroHasta ?? HOY)}. Retíralo cuanto antes en ${r.campania.lugar}.` });
      else out.push({ id: `disp-${r.campania.id}`, tipo: "disponible", texto: `Tu ${r.campania.beneficio.toLowerCase()} está disponible para retirar en ${r.campania.lugar}.` });
    }
  }
  for (const h of u.hijos)
    for (const t of ["dni", "partida"] as const) {
      const d = h[t], p = `${nombrePapel(t)} de ${h.nombre}`;
      if (d.estado === "faltante") out.push({ id: `falt-${h.id}-${t}`, tipo: "faltante", texto: `Falta cargar: ${p}.` });
      if (d.estado === "rechazado") out.push({ id: `rech-${h.id}-${t}-${d.archivo ?? ""}`, tipo: "rechazado", texto: `Se rechazó: ${p}. Motivo: ${d.motivoRechazo ?? "sin detalle"}.` });
      if (d.estado === "revision") out.push({ id: `rev-${h.id}-${t}-${d.archivo ?? ""}`, tipo: "revision", texto: `En revisión por RR. HH.: ${p}.` });
    }
  return out;
}

let contador = 0;
const nuevoId = (p: string) => `${p}${++contador}`;

export function PortalProvider({ children }: { children: ReactNode }) {
  const [usuarios, setUsuarios] = useState<Usuario[]>(clonar);
  const [entregas, setEntregas] = useState<Entrega[]>(() => [...entregasIniciales]);
  const [actualId, setActualId] = useState<string | null>(null);
  const [leidosPorUsuario, setLeidos] = useState<Record<string, string[]>>({});
  const [consultas, setConsultas] = useState<Consulta[]>([]);

  const actual = usuarios.find((u) => u.id === actualId) ?? null;
  const avisos = useMemo(() => (actual && actual.rol === "Colaborador" ? calcularAvisos(actual, entregas) : []), [actual, entregas]);
  const leidos = useMemo(() => new Set(actualId ? (leidosPorUsuario[actualId] ?? []) : []), [leidosPorUsuario, actualId]);

  const editarDoc = (usuarioId: string, hijoId: string, tipo: TipoDoc, cambio: (d: Usuario["hijos"][number]["dni"]) => Usuario["hijos"][number]["dni"]) =>
    setUsuarios((us) => us.map((u) => (u.id !== usuarioId ? u : { ...u, hijos: u.hijos.map((h) => (h.id !== hijoId ? h : { ...h, [tipo]: cambio(h[tipo]) })) })));

  const store: Store = {
    usuarios, entregas, actual, avisos, leidos, consultas,
    login: (dni, pass) => {
      const u = usuarios.find((x) => x.dni === dni.trim() && x.contrasena === pass);
      if (!u) return false;
      // El aviso de "fuera de plazo" vuelve a quedar sin leer en cada ingreso.
      setLeidos((l) => ({ ...l, [u.id]: (l[u.id] ?? []).filter((id) => !id.startsWith("fuera-")) }));
      setActualId(u.id);
      return true;
    },
    logout: () => setActualId(null),
    subirArchivo: (uid, hid, tipo, archivo) => editarDoc(uid, hid, tipo, () => ({ estado: "revision", archivo })),
    revisar: (uid, hid, tipo, aprobar, motivo) => editarDoc(uid, hid, tipo, (d) => (aprobar ? { ...d, estado: "aprobado" } : { ...d, estado: "rechazado", motivoRechazo: motivo || "Sin motivo" })),
    agregarHijo: (uid, nombre, fechaNacimiento) =>
      setUsuarios((us) => us.map((u) => (u.id !== uid ? u : { ...u, hijos: [...u.hijos, { id: nuevoId("n"), nombre, fechaNacimiento, dni: { estado: "faltante" }, partida: { estado: "faltante" } }] }))),
    marcarEntregado: (uid, cid, por) => {
      const d = new Date();
      const hora = `${String(d.getHours()).padStart(2, "0")}:${String(d.getMinutes()).padStart(2, "0")}`;
      setEntregas((e) => (e.some((x) => x.colaboradorId === uid && x.campaniaId === cid) ? e : [...e, { colaboradorId: uid, campaniaId: cid, fechaHora: `${HOY}T${hora}`, registradoPor: por }]));
    },
    marcarLeidos: () => { if (actualId) setLeidos((l) => ({ ...l, [actualId]: Array.from(new Set([...(l[actualId] ?? []), ...avisos.map((a) => a.id)])) })); },
    enviarConsulta: (titulo, detalle) => {
      if (actual?.rol !== "Colaborador" || !titulo.trim() || !detalle.trim()) return;
      setConsultas((c) => [...c, { id: nuevoId("q"), usuarioId: actual.id, titulo: titulo.trim(), detalle: detalle.trim(), fecha: HOY }]);
    },
    leerConsulta: (id) => {
      if (actual?.rol !== "Administrador" || !consultas.some((c) => c.id === id)) return;
      setLeidos((l) => ({ ...l, [actual.id]: Array.from(new Set([...(l[actual.id] ?? []), `consulta-${id}`])) }));
    },
  };
  return <Ctx.Provider value={store}>{children}</Ctx.Provider>;
}

export function usePortal() {
  const s = useContext(Ctx);
  if (!s) throw new Error("usePortal fuera de PortalProvider");
  return s;
}
