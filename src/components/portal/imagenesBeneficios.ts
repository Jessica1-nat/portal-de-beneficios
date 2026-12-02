import bienvenida from "@/assets/beneficio-bienvenida.webp.asset.json";
import ajuar from "@/assets/beneficio-ajuar.webp.asset.json";
import navidad from "@/assets/beneficio-navidad.webp.asset.json";
import escolar from "@/assets/beneficio-escolar.webp.asset.json";
import madre from "@/assets/beneficio-madre.webp.asset.json";
import padre from "@/assets/beneficio-padre.webp.asset.json";
import type { CampaniaId } from "@/data/datosEjemplo";

export const imagenesBeneficios: Record<CampaniaId, { url: string; alt: string }> = {
  bienvenida: { url: bienvenida.url, alt: "Kit de bienvenida con libreta, botella y lapicera" },
  ajuar: { url: ajuar.url, alt: "Ajuar de bebé con ropa, medias y un conejito de peluche" },
  navidad: { url: navidad.url, alt: "Caja navideña con pan dulce, chocolates y cinta roja" },
  escolar: { url: escolar.url, alt: "Kit escolar con mochila, cuadernos y lápices" },
  madre: { url: madre.url, alt: "Obsequio del Día de la Madre con flores y productos de cuidado personal" },
  padre: { url: padre.url, alt: "Obsequio del Día del Padre con taza térmica y billetera" },
};