import { createFileRoute } from "@tanstack/react-router";
import { PortalProvider, usePortal } from "@/lib/portal-store";
import { Login } from "@/components/portal/Login";
import { TopBar } from "@/components/portal/TopBar";
import { ColaboradorView } from "@/components/portal/ColaboradorView";
import { AdminView } from "@/components/portal/AdminView";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Beneficios Pro — Mi Portal de Beneficios" },
      { name: "description", content: "Consultá tus beneficios, tu documentación y tus obsequios en un solo lugar." },
      { property: "og:title", content: "Beneficios Pro — Mi Portal de Beneficios" },
      { property: "og:description", content: "Consultá tus beneficios, tu documentación y tus obsequios en un solo lugar." },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

function Portal() {
  const { actual } = usePortal();
  if (!actual) return <Login />;
  return (
    <div className="min-h-screen">
      <TopBar />
      {actual.rol === "Administrador" ? <AdminView admin={actual} /> : <ColaboradorView usuario={actual} />}
    </div>
  );
}

function Index() {
  return <PortalProvider><Portal /></PortalProvider>;
}
