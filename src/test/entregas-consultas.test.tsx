import { act, renderHook } from "@testing-library/react";
import { describe, expect, it } from "vitest";
import { entregas, usuarios } from "@/data/datosEjemplo";
import { resumenEntregas } from "@/lib/beneficios";
import { PortalProvider, usePortal } from "@/lib/portal-store";

describe("gráficos de entregas", () => {
  it("calcula los porcentajes de una campaña sobre quienes tienen derecho", () => {
    const r = resumenEntregas(usuarios, entregas, "navidad");
    expect(r.total).toBe(9);
    expect(r.entregados).toBe(2);
    expect(r.noEntregados).toBe(7);
    expect(r.porcentajeEntregados).toBeCloseTo(22.2222);
    expect(r.porcentajeNoEntregados).toBeCloseTo(77.7778);
  });
  it("actualiza ambos porcentajes al registrar un obsequio", () => {
    const r = resumenEntregas(usuarios, [...entregas, { colaboradorId: "c7", campaniaId: "navidad", fechaHora: "2026-12-02T10:00", registradoPor: "RR. HH." }], "navidad");
    expect(r.entregados).toBe(3);
    expect(r.noEntregados).toBe(6);
    expect(r.porcentajeEntregados).toBeCloseTo(33.3333);
    expect(r.porcentajeNoEntregados).toBeCloseTo(66.6667);
  });
  it("todos los beneficios agrupa los seis tipos de obsequios", () => {
    const r = resumenEntregas(usuarios, entregas, "todos");
    expect(r.total).toBe(23);
    expect(r.entregados).toBe(3);
    expect(r.noEntregados).toBe(20);
    expect(r.porcentajeEntregados).toBeCloseTo(13.0435);
  });
  it("sin beneficiarios no divide por cero", () => {
    expect(resumenEntregas([], entregas, "todos").porcentajeEntregados).toBe(0);
    expect(resumenEntregas([], entregas, "todos").porcentajeNoEntregados).toBe(0);
  });
});

describe("consultas a RR. HH.", () => {
  it("notifica una consulta del colaborador y deja de contarla al leerla", () => {
    const { result } = renderHook(() => usePortal(), { wrapper: PortalProvider });
    act(() => { result.current.login("30000002", "demo1234"); });
    act(() => { result.current.enviarConsulta("Retiro", "¿Puedo retirar en otra sede?"); });
    const consulta = result.current.consultas[0];
    if (!consulta) throw new Error("No se creó la consulta");
    expect(consulta.usuarioId).toBe("c2");
    expect(consulta.detalle).toBe("¿Puedo retirar en otra sede?");
    act(() => { result.current.logout(); result.current.login("20000001", "demo1234"); });
    expect(result.current.leidos.has(`consulta-${consulta.id}`)).toBe(false);
    act(() => { result.current.leerConsulta(consulta.id); });
    expect(result.current.leidos.has(`consulta-${consulta.id}`)).toBe(true);
    expect(result.current.consultas).toHaveLength(1);
  });
});