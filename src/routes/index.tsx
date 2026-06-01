import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useState } from "react";
import { ArrowUp, Loader2 } from "lucide-react";

import { useAuth } from "@/hooks/use-auth";
import planet from "@/assets/planet.png";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Lumen — Pesquisas inteligentes" },
      {
        name: "description",
        content:
          "Insira qualquer tema e receba um relatório completo, com análise e insights.",
      },
    ],
  }),
  component: Index,
});

const examples = [
  "Mercado de IA generativa em 2026",
  "Bitcoin",
  "Segurança digital corporativa",
  "Tendências de e-commerce",
  "Saúde mental no trabalho",
  "Programação assistida por IA",
];

function Index() {
  const navigate = useNavigate();
  const { user, loading, signOut } = useAuth();
  const [query, setQuery] = useState("");

  const submit = (q: string) => {
    const value = q.trim();
    if (!value) return;
    if (!user) {
      navigate({ to: "/auth" });
      return;
    }
    navigate({ to: "/chat", search: { q: value } });
  };

  return (
    <main className="relative flex min-h-screen flex-col overflow-hidden bg-background text-foreground">
      {/* Planet at the bottom with atmospheric glow */}
      <div className="pointer-events-none absolute inset-x-0 bottom-0 z-0 flex justify-center">
        <div className="relative w-full max-w-6xl">
          {/* Atmospheric glow */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            transition={{ duration: 1.4, ease: "easeOut" }}
            aria-hidden
            className="absolute inset-x-0 bottom-0 h-[420px] translate-y-1/3"
            style={{
              background:
                "radial-gradient(120% 80% at 50% 100%, rgba(96,165,250,0.35) 0%, rgba(59,130,246,0.18) 30%, rgba(59,130,246,0) 65%)",
              filter: "blur(8px)",
            }}
          />
          <motion.img
            src={planet}
            alt=""
            aria-hidden
            initial={{ opacity: 0, y: 40 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ duration: 1.2, ease: "easeOut" }}
            className="relative w-full translate-y-[55%] select-none"
          />
          {/* Soft fade so the planet melts into the background */}
          <div
            aria-hidden
            className="absolute inset-x-0 top-0 h-32 bg-gradient-to-b from-background to-transparent"
          />
        </div>
      </div>

      <header className="relative z-10 flex items-center justify-between px-6 py-4">
        <span className="text-sm font-medium">Lumen</span>
        <div className="flex items-center gap-2">
          {!loading && user && (
            <button
              onClick={() => navigate({ to: "/chat", search: {} })}
              className="rounded-full border border-border px-3.5 py-1.5 text-xs font-medium transition hover:bg-surface"
            >
              Histórico
            </button>
          )}
          {loading ? (
            <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />
          ) : user ? (
            <button
              onClick={() => signOut()}
              className="rounded-full bg-foreground px-3.5 py-1.5 text-xs font-medium text-background transition hover:opacity-90"
            >
              Sair
            </button>
          ) : (
            <button
              onClick={() => navigate({ to: "/auth" })}
              className="rounded-full bg-foreground px-3.5 py-1.5 text-xs font-medium text-background transition hover:opacity-90"
            >
              Entrar
            </button>
          )}
        </div>
      </header>

      <section className="relative z-10 flex flex-1 flex-col items-center justify-center px-6 pb-32">
        <motion.h1
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="text-center text-2xl font-normal tracking-tight text-foreground md:text-3xl"
        >
          O que você quer pesquisar hoje?
        </motion.h1>

        <motion.form
          initial={{ opacity: 0, y: 8 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, delay: 0.1 }}
          onSubmit={(e) => {
            e.preventDefault();
            submit(query);
          }}
          className="mt-8 w-full max-w-2xl"
        >
          <div className="relative flex items-end gap-2 rounded-3xl border border-border bg-surface px-4 py-3 transition-colors focus-within:border-muted-foreground/40">
            <textarea
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === "Enter" && !e.shiftKey) {
                  e.preventDefault();
                  submit(query);
                }
              }}
              rows={1}
              placeholder="Pergunte qualquer coisa"
              className="max-h-40 min-h-[28px] flex-1 resize-none bg-transparent text-[15px] text-foreground placeholder:text-muted-foreground focus:outline-none"
            />
            <button
              type="submit"
              disabled={!query.trim()}
              className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-foreground text-background transition disabled:bg-muted disabled:text-muted-foreground"
              aria-label="Enviar"
            >
              <ArrowUp className="h-4 w-4" strokeWidth={2.25} />
            </button>
          </div>
        </motion.form>

        <motion.div
          initial={{ opacity: 0 }}
          animate={{ opacity: 1 }}
          transition={{ duration: 0.6, delay: 0.25 }}
          className="mt-6 flex flex-wrap justify-center gap-2"
        >
          {examples.map((ex) => (
            <button
              key={ex}
              onClick={() => submit(ex)}
              className="rounded-full border border-border px-3 py-1.5 text-xs text-muted-foreground transition hover:bg-surface hover:text-foreground"
            >
              {ex}
            </button>
          ))}
        </motion.div>

        <p className="mt-10 text-center text-xs text-muted-foreground">
          Relatórios estruturados gerados por IA, salvos no seu histórico.
        </p>
      </section>
    </main>
  );
}
