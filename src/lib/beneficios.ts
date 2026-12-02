import { HOY, campanias, type Campania, type CampaniaId, type Documento, type Entrega, type Hijo, type TipoDoc, type Usuario } from "@/data/datosEjemplo";

export type EstadoBeneficio = "No elegible" | "Documentación pendiente" | "Aprobado" | "Disponible para retirar" | "Entregado" | "Vencido";

export interface Requisito { texto: string; cumple: boolean; detalle?: string }
export interface PapelPendiente { hijo: Hijo; tipo: TipoDoc; doc: Documento; texto: string }

export interface ResultadoBeneficio {
  campania: Campania;
  estado: EstadoBeneficio;
  requisitos: Requisito[];
  pendientes: PapelPendiente[];
  fueraDePlazo: boolean;
  retiroDesde?: string;
  retiroHasta?: string;
  entrega?: Entrega;
  motivoNoElegible?: string;
}

export const parseFecha = (s: string) => {
  const [y, m, d] = s.slice(0, 10).split("-").map(Number);
  return new Date(y ?? 2000, (m ?? 1) - 1, d ?? 1);
};
const iso = (d: Date) => `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
export const fmt = (s: string) => { const [y, m, d] = s.slice(0, 10).split("-"); return `${d}/${m}/${y}`; };
export const fmtHora = (s: string) => `${fmt(s)} ${s.slice(11, 16)}`;
const sumarMeses = (s: string, n: number) => { const d = parseFecha(s); d.setMonth(d.getMonth() + n); return iso(d); };
const dias = (a: string, b: string) => Math.round((parseFecha(b).getTime() - parseFecha(a).getTime()) / 86400000);
export function edad(nac: string, hoy = HOY) {
  const n = parseFecha(nac), t = parseFecha(hoy);
  let e = t.getFullYear() - n.getFullYear();
  if (t.getMonth() < n.getMonth() || (t.getMonth() === n.getMonth() && t.getDate() < n.getDate())) e--;
  return e;
}

export const nombrePapel = (tipo: TipoDoc) => (tipo === "dni" ? "DNI" : "partida de nacimiento");

export function textoPapel(tipo: TipoDoc, hijo: Hijo, doc: Documento) {
  const p = `${nombrePapel(tipo)} de ${hijo.nombre}`;
  if (doc.estado === "faltante") return `Sin cargar por el colaborador: ${p}`;
  if (doc.estado === "revision") return `Cargada, falta aprobar por RR. HH.: ${p}`;
  return `Rechazada, requiere nueva carga: ${p}`;
}

function papelesPendientes(hijos: Hijo[]): PapelPendiente[] {
  const out: PapelPendiente[] = [];
  for (const hijo of hijos)
    for (const tipo of ["dni", "partida"] as const) {
      const doc = hijo[tipo];
      if (doc.estado !== "aprobado") out.push({ hijo, tipo, doc, texto: textoPapel(tipo, hijo, doc) });
    }
  return out;
}

const papelesOk = (h: Hijo) => h.dni.estado === "aprobado" && h.partida.estado === "aprobado";

export function calcularBeneficio(u: Usuario, campaniaId: CampaniaId, entregas: Entrega[], hoy = HOY): ResultadoBeneficio {
  const campania = campanias.find((c) => c.id === campaniaId);
  if (!campania) throw new Error("Campaña inexistente");
  const requisitos: Requisito[] = [];
  const contratoOk = u.contrato === "Indeterminado";
  requisitos.push(contratoOk ? { texto: "Contrato por tiempo indeterminado", cumple: true } : { texto: "Contrato por tiempo indeterminado", cumple: false, detalle: `Tu contrato es a ${u.contrato.toLowerCase()}` });

  let elegible = contratoOk;
  let motivo = contratoOk ? undefined : "Este beneficio requiere contrato por tiempo indeterminado.";
  let hijosDocs: Hijo[] = [];
  let retiroDesde = campania.retiroDesde;
  let retiroHasta = campania.retiroHasta;

  const regla = (texto: string, cumple: boolean, detalle: string) => {
    requisitos.push(cumple ? { texto, cumple } : { texto, cumple, detalle });
    if (!cumple) { elegible = false; motivo ??= detalle; }
  };

  if (campaniaId === "bienvenida") {
    const d = dias(u.fechaIngreso, hoy);
    regla("Ingreso hace 30 días o menos", d <= 30, `Ingresaste el ${fmt(u.fechaIngreso)} (hace más de 30 días)`);
    retiroDesde = u.fechaIngreso; retiroHasta = sumarMeses(u.fechaIngreso, 1);
  } else if (campaniaId === "ajuar") {
    const rn = u.hijos.filter((x) => dias(x.fechaNacimiento, hoy) >= 0 && sumarMeses(x.fechaNacimiento, 6) >= hoy);
    regla("Hijo o hija recién nacido (menos de 6 meses)", rn.length > 0, "No tenés un hijo o hija nacido en los últimos 6 meses");
    hijosDocs = rn;
    const hijo = rn[0];
    if (hijo) { retiroDesde = hijo.fechaNacimiento; retiroHasta = sumarMeses(hijo.fechaNacimiento, 1); }
  } else if (campaniaId === "escolar") {
    const ed = u.hijos.filter((x) => { const e = edad(x.fechaNacimiento, hoy); return e >= 4 && e <= 12; });
    const detalle = u.hijos.length === 0 ? "No tenés hijos registrados" : `Ningún hijo tiene entre 4 y 12 años (${u.hijos.map((x) => `${x.nombre}: ${edad(x.fechaNacimiento, hoy)} años`).join(", ")})`;
    regla("Al menos un hijo o hija de 4 a 12 años", ed.length > 0, detalle);
    hijosDocs = ed;
  } else if (campaniaId === "padre" || campaniaId === "madre") {
    const g = campaniaId === "padre" ? "Hombre" : "Mujer";
    regla(campaniaId === "padre" ? "Ser papá" : "Ser mamá", u.genero === g, campaniaId === "padre" ? "Beneficio para papás del equipo" : "Beneficio para mamás del equipo");
    regla("Al menos un hijo o hija registrado", u.hijos.length > 0, "No tenés hijos registrados");
    hijosDocs = u.hijos.some(papelesOk) ? [] : u.hijos;
  }

  const pendientes = elegible ? papelesPendientes(hijosDocs) : [];
  if (hijosDocs.length > 0 || (elegible && pendientes.length === 0 && campaniaId !== "navidad" && campaniaId !== "bienvenida")) {
    requisitos.push(pendientes.length === 0
      ? { texto: "DNI y partida de nacimiento aprobados", cumple: true }
      : { texto: "DNI y partida de nacimiento aprobados", cumple: false, detalle: pendientes.map((p) => p.texto).join(" · ") });
  }

  const entrega = entregas.find((e) => e.colaboradorId === u.id && e.campaniaId === campaniaId);
  const base = { campania, requisitos, pendientes, fueraDePlazo: false, ...(retiroDesde ? { retiroDesde } : {}), ...(retiroHasta ? { retiroHasta } : {}) };

  if (entrega) return { ...base, estado: "Entregado", entrega };
  if (!elegible) return { ...base, estado: "No elegible", ...(motivo ? { motivoNoElegible: motivo } : {}) };
  if (pendientes.length > 0) return { ...base, estado: "Documentación pendiente" };
  if (campania.estado === "Próxima") return { ...base, estado: "Aprobado" };
  if (retiroDesde && sumarMeses(retiroDesde, 12) < hoy) return { ...base, estado: "Vencido" };
  return { ...base, estado: "Disponible para retirar", fueraDePlazo: !!retiroHasta && hoy > retiroHasta };
}

export const calcularTodos = (u: Usuario, entregas: Entrega[]) => campanias.map((c) => calcularBeneficio(u, c.id, entregas));

/** Cuenta obsequios por colaborador y campaña; excluye a quienes no tienen derecho. */
export function resumenEntregas(usuarios: Usuario[], entregas: Entrega[], seleccion: CampaniaId | "todos") {
  const seleccionadas = seleccion === "todos" ? campanias : campanias.filter((c) => c.id === seleccion);
  const resultados = usuarios.filter((u) => u.rol === "Colaborador").flatMap((u) =>
    seleccionadas.map((c) => calcularBeneficio(u, c.id, entregas))
  ).filter((r) => r.estado !== "No elegible");
  const total = resultados.length;
  const entregados = resultados.filter((r) => r.estado === "Entregado").length;
  const noEntregados = total - entregados;
  return { total, entregados, noEntregados, porcentajeEntregados: total ? entregados / total * 100 : 0, porcentajeNoEntregados: total ? noEntregados / total * 100 : 0 };
}

/** Resumen de documentación para el listado del administrador. */
export function resumenDocs(r: ResultadoBeneficio): string[] {
  const n = (e: string) => r.pendientes.filter((p) => p.doc.estado === e).length;
  const out: string[] = [];
  const f = n("faltante"), v = n("revision"), x = n("rechazado");
  if (f) out.push(`${f} sin cargar — No fue cargada por el colaborador`);
  if (v) out.push(`${v} por aprobar — Ya cargada, falta aprobarla`);
  if (x) out.push(`${x} ${x === 1 ? "rechazada" : "rechazadas"} — Debe subirla el colaborador`);
  return out;
}
