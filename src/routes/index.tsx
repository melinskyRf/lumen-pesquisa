import { createFileRoute, useNavigate } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { useState } from "react";
import { ArrowUp } from "lucide-react";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Lumen — Pesquisas inteligentes" },
      {
        name: "description",
        content: "Insira qualquer tema e receba um relatório completo, com fontes e análise.",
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
  const [query, setQuery] = useState("");

  const submit = (q: string) => {
    const value = q.trim();
    if (!value) return;
    navigate({ to: "/report", search: { q: value } });
  };

  return (
    <main className="flex min-h-screen flex-col bg-background text-foreground">
      {/* Top bar */}
      <header className="flex items-center justify-between px-6 py-4">
        <span className="text-sm font-medium">Lumen</span>
        <button className="rounded-full bg-foreground px-3.5 py-1.5 text-xs font-medium text-background transition hover:opacity-90">
          Entrar
        </button>
      </header>

      {/* Center stage */}
      <section className="flex flex-1 flex-col items-center justify-center px-6 pb-32">
        <motion.h1
          initial={{ opacity: 0, y: 6 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.5, ease: "easeOut" }}
          className="text-center text-2xl font-normal tracking-tight text-foreground md:text-3xl"
        >
          O que você quer pesquisar hoje?
        </motion.h1>

        {/* Composer */}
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

        {/* Examples */}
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
          Relatórios estruturados com fontes verificáveis.
        </p>
      </section>
    </main>
  );
}
