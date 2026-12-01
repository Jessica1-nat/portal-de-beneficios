import { describe, expect, it } from "vitest";
import { entregas, usuarios } from "@/data/datosEjemplo";
import { calcularBeneficio, resumenDocs } from "@/lib/beneficios";
import { calcularAvisos } from "@/lib/portal-store";

const u = (dni: string) => usuarios.find((x) => x.dni === dni)!;

describe("reglas de beneficios", () => {
  it("Martín: Día del Padre pendiente por partida de Sofía sin cargar", () => {
    const r = calcularBeneficio(u("30000002"), "padre", entregas);
    expect(r.estado).toBe("Documentación pendiente");
    expect(r.pendientes[0]?.texto).toBe("Sin cargar por el colaborador: partida de nacimiento de Sofía");
    expect(resumenDocs(r)).toEqual(["1 sin cargar — No fue cargada por el colaborador"]);
  });
  it("Diego (plazo fijo) no es elegible a nada", () => {
    for (const c of ["bienvenida", "ajuar", "navidad", "escolar", "madre", "padre"] as const)
      expect(calcularBeneficio(u("30000004"), c, entregas).estado).toBe("No elegible");
  });
  it("Lucía ya retiró la caja navideña", () => expect(calcularBeneficio(u("30000001"), "navidad", entregas).estado).toBe("Entregado"));
  it("Fernando: ajuar disponible y fuera de plazo", () => {
    const r = calcularBeneficio(u("30000010"), "ajuar", entregas);
    expect(r.estado).toBe("Disponible para retirar");
    expect(r.fueraDePlazo).toBe(true);
  });
  it("Ricardo: kit escolar no, Día del Padre sí", () => {
    expect(calcularBeneficio(u("30000008"), "escolar", entregas).estado).toBe("No elegible");
    expect(calcularBeneficio(u("30000008"), "padre", entregas).estado).toBe("Aprobado");
  });
  it("Valeria: ajuar con 2 por aprobar", () => expect(resumenDocs(calcularBeneficio(u("30000005"), "ajuar", entregas))).toEqual(["2 por aprobar — Ya cargada, falta aprobarla"]));
  it("Natalia: kit escolar con 1 rechazada", () => expect(resumenDocs(calcularBeneficio(u("30000009"), "escolar", entregas))).toEqual(["1 rechazada — Debe subirla el colaborador"]));
  it("Carolina recibe kit de bienvenida", () => expect(calcularBeneficio(u("30000003"), "bienvenida", entregas).estado).toBe("Disponible para retirar"));
  it("Martín tiene 2 avisos", () => expect(calcularAvisos(u("30000002"), entregas)).toHaveLength(2));
});
