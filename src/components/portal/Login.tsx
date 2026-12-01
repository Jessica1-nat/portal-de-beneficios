import { useState } from "react";
import logo from "@/assets/logo-beneficios-pro.png.asset.json";
import { usuarios } from "@/data/datosEjemplo";
import { usePortal } from "@/lib/portal-store";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export function Login() {
  const { login } = usePortal();
  const [dni, setDni] = useState("");
  const [pass, setPass] = useState("");
  const [error, setError] = useState(false);

  return (
    <main className="min-h-screen bg-linear-to-b from-secondary to-background px-4 py-10">
      <div className="mx-auto grid max-w-5xl items-start gap-8 lg:grid-cols-2">
        <div className="rounded-2xl bg-card p-6 shadow-sm sm:p-8">
          <img src={logo.url} alt="Beneficios Pro — Portal corporativo & regalos" className="mx-auto w-full max-w-sm" fetchPriority="high" />
          <h1 className="mt-4 text-center text-2xl font-extrabold text-primary">Mi Portal de Beneficios</h1>
          <p className="mt-1 text-center text-sm text-muted-foreground">Ingresá con tu DNI y contraseña.</p>
          <form
            className="mt-6 space-y-4"
            onSubmit={(e) => { e.preventDefault(); setError(!login(dni, pass)); }}
          >
            <div className="space-y-1.5">
              <Label htmlFor="dni">DNI</Label>
              <Input id="dni" inputMode="numeric" value={dni} onChange={(e) => setDni(e.target.value)} />
            </div>
            <div className="space-y-1.5">
              <Label htmlFor="pass">Contraseña</Label>
              <Input id="pass" type="password" value={pass} onChange={(e) => setPass(e.target.value)} />
            </div>
            {error && <p className="text-sm font-semibold text-destructive">DNI o contraseña incorrectos</p>}
            <Button type="submit" className="h-11 w-full text-base">Ingresar</Button>
          </form>
        </div>
        <div className="rounded-2xl border bg-card p-5 shadow-sm">
          <h2 className="font-bold text-primary">Usuarios de prueba</h2>
          <p className="text-xs text-muted-foreground">Contraseña de todos: demo1234. Hacé clic en una fila para completar los campos.</p>
          <ul className="mt-3 divide-y">
            {usuarios.map((u) => (
              <li key={u.id}>
                <button
                  type="button"
                  onClick={() => { setDni(u.dni); setPass(u.contrasena); setError(false); }}
                  className="grid w-full grid-cols-[minmax(0,1fr)_auto] items-center gap-2 rounded px-2 py-2 text-left text-sm hover:bg-muted"
                >
                  <span className="min-w-0 truncate"><span className="font-semibold">{u.nombre}</span> <span className="text-muted-foreground">· {u.rol}</span></span>
                  <span className="font-mono text-xs">{u.dni}</span>
                </button>
              </li>
            ))}
          </ul>
        </div>
      </div>
    </main>
  );
}
