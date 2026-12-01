// Datos de ejemplo de la demo. Inventados: no son DNI ni contraseñas reales.

export const HOY = "2026-12-02";

export type EstadoDoc = "faltante" | "revision" | "aprobado" | "rechazado";
export type TipoDoc = "dni" | "partida";
export type CampaniaId = "bienvenida" | "ajuar" | "navidad" | "escolar" | "madre" | "padre";
export type EstadoCampania = "En entrega" | "Próxima";

export interface Documento {
  estado: EstadoDoc;
  archivo?: string;
  motivoRechazo?: string;
}

export interface Hijo {
  id: string;
  nombre: string;
  fechaNacimiento: string;
  dni: Documento;
  partida: Documento;
}

export interface Usuario {
  id: string;
  legajo: string;
  dni: string;
  contrasena: string;
  rol: "Colaborador" | "Administrador";
  nombre: string;
  puesto: string;
  sede: string;
  genero: "Mujer" | "Hombre";
  contrato: "Indeterminado" | "Plazo fijo";
  fechaIngreso: string;
  hijos: Hijo[];
  codigoQR: string;
}

export interface Campania {
  id: CampaniaId;
  beneficio: string;
  descripcion: string;
  retiro: string;
  retiroDesde?: string;
  retiroHasta?: string;
  horario: string;
  lugar: string;
  estado: EstadoCampania;
}

export interface Entrega {
  colaboradorId: string;
  campaniaId: CampaniaId;
  fechaHora: string;
  registradoPor: string;
}

export const campanias: Campania[] = [
  { id: "bienvenida", beneficio: "Kit de bienvenida", descripcion: "Un kit de regalo para dar la bienvenida a quienes recién se suman a la empresa.", retiro: "Un mes desde la fecha de ingreso", horario: "9 a 17 h", lugar: "Almacén Sede Central", estado: "En entrega" },
  { id: "ajuar", beneficio: "Ajuar de nacimiento", descripcion: "Un ajuar completo para acompañar la llegada de un hijo o hija.", retiro: "Un mes desde la fecha de nacimiento del hijo", horario: "9 a 17 h", lugar: "Almacén Sede Central", estado: "En entrega" },
  { id: "navidad", beneficio: "Caja navideña", descripcion: "La caja de fin de año para todo el equipo.", retiro: "1 al 18 de dic. 2026", retiroDesde: "2026-12-01", retiroHasta: "2026-12-18", horario: "8 a 18 h", lugar: "Almacén de cada sede", estado: "En entrega" },
  { id: "escolar", beneficio: "Kit escolar", descripcion: "Útiles escolares para hijos e hijas de 4 a 12 años.", retiro: "15 al 26 de feb. 2027", retiroDesde: "2027-02-15", retiroHasta: "2027-02-26", horario: "9 a 17 h", lugar: "Almacén de cada sede", estado: "Próxima" },
  { id: "madre", beneficio: "Día de la Madre", descripcion: "Un obsequio para las mamás del equipo.", retiro: "11 al 15 de oct. 2027", retiroDesde: "2027-10-11", retiroHasta: "2027-10-15", horario: "9 a 17 h", lugar: "Almacén de cada sede", estado: "Próxima" },
  { id: "padre", beneficio: "Día del Padre", descripcion: "Un obsequio para los papás del equipo.", retiro: "14 al 18 de jun. 2027", retiroDesde: "2027-06-14", retiroHasta: "2027-06-18", horario: "9 a 17 h", lugar: "Almacén de cada sede", estado: "Próxima" },
];

const ok: Documento = { estado: "aprobado", archivo: "documento.pdf" };
const falta: Documento = { estado: "faltante" };
const revision: Documento = { estado: "revision", archivo: "documento.pdf" };

function col(n: number, nombre: string, puesto: string, sede: string, genero: Usuario["genero"], contrato: Usuario["contrato"], fechaIngreso: string, hijos: Hijo[]): Usuario {
  const legajo = String(1000 + n);
  return { id: `c${n}`, legajo, dni: String(30000000 + n), contrasena: "demo1234", rol: "Colaborador", nombre, puesto, sede, genero, contrato, fechaIngreso, hijos, codigoQR: `BEN-${legajo}` };
}
const h = (id: string, nombre: string, fechaNacimiento: string, dni: Documento, partida: Documento): Hijo => ({ id, nombre, fechaNacimiento, dni: { ...dni }, partida: { ...partida } });

export const usuarios: Usuario[] = [
  col(1, "Lucía Fernández", "Analista contable", "Sede Central", "Mujer", "Indeterminado", "2019-03-15", [h("h1", "Tomás", "2016-05-10", ok, ok)]),
  col(2, "Martín Gómez", "Operario de almacén", "Planta Norte", "Hombre", "Indeterminado", "2015-08-01", [h("h2", "Sofía", "2012-02-22", ok, falta)]),
  col(3, "Carolina Ríos", "Ejecutiva comercial", "Sede Central", "Mujer", "Indeterminado", "2026-11-10", []),
  col(4, "Diego Pereyra", "Técnico de mantenimiento", "Planta Norte", "Hombre", "Plazo fijo", "2025-02-05", [h("h4", "Valentina", "2019-07-03", ok, ok)]),
  col(5, "Valeria Sosa", "Supervisora de producción", "Planta Sur", "Mujer", "Indeterminado", "2017-06-12", [h("h5", "Mateo", "2026-11-12", revision, revision)]),
  col(6, "Javier Molina", "Analista de sistemas", "Sede Central", "Hombre", "Indeterminado", "2020-01-20", [h("h6a", "Emma", "2018-04-08", ok, ok), h("h6b", "Lucas", "2021-11-30", ok, ok)]),
  col(7, "Paula Acosta", "Asistente de RR. HH.", "Sede Central", "Mujer", "Indeterminado", "2022-10-03", []),
  col(8, "Ricardo Benítez", "Chofer", "Planta Sur", "Hombre", "Indeterminado", "2010-04-14", [h("h8", "Joaquín", "2004-09-02", ok, ok)]),
  col(9, "Natalia Herrera", "Diseñadora gráfica", "Sede Central", "Mujer", "Indeterminado", "2023-07-07", [h("h9", "Mía", "2020-12-19", ok, { estado: "rechazado", archivo: "partida_mia.jpg", motivoRechazo: "Imagen ilegible" })]),
  col(10, "Fernando Castro", "Operario", "Planta Norte", "Hombre", "Indeterminado", "2026-11-03", [h("h10", "Bruno", "2026-09-15", ok, ok)]),
  { id: "a1", legajo: "9001", dni: "20000001", contrasena: "demo1234", rol: "Administrador", nombre: "Laura Méndez", puesto: "Analista de beneficios (RR. HH.)", sede: "Sede Central", genero: "Mujer", contrato: "Indeterminado", fechaIngreso: "2018-01-01", hijos: [], codigoQR: "" },
  { id: "a2", legajo: "9002", dni: "20000002", contrasena: "demo1234", rol: "Administrador", nombre: "Óscar Ruiz", puesto: "Encargado de almacén", sede: "Sede Central", genero: "Hombre", contrato: "Indeterminado", fechaIngreso: "2016-01-01", hijos: [], codigoQR: "" },
];

export const entregas: Entrega[] = [
  { colaboradorId: "c1", campaniaId: "navidad", fechaHora: "2026-12-01T10:15", registradoPor: "Almacén Sede Central" },
  { colaboradorId: "c6", campaniaId: "navidad", fechaHora: "2026-12-01T11:40", registradoPor: "Almacén Sede Central" },
  { colaboradorId: "c10", campaniaId: "bienvenida", fechaHora: "2026-12-01T09:30", registradoPor: "Almacén Sede Central" },
];
