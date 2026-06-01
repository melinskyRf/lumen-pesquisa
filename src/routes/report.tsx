import { createFileRoute, Link } from "@tanstack/react-router";
import { motion } from "framer-motion";
import { ArrowLeft, Download, FileText, TrendingUp, AlertCircle, CheckCircle2 } from "lucide-react";
import { z } from "zod";

export const Route = createFileRoute("/report")({
  validateSearch: z.object({ q: z.string().catch("") }),
  head: ({ match }) => ({
    meta: [
      { title: `Relatório: ${(match.search as { q: string }).q || "Pesquisa"} — Lumen` },
      { name: "description", content: "Relatório estruturado com análise, dados e fontes." },
    ],
  }),
  component: ReportPage,
});

function ReportPage() {
  const { q } = Route.useSearch();
  const topic = q || "Tema da pesquisa";

  const sections = [
    {
      title: "1. Contexto",
      body: "Esta análise consolida as principais movimentações observadas no setor nos últimos 12 meses, considerando indicadores macro, dinâmicas competitivas e mudanças regulatórias relevantes. O recorte temporal foi definido para capturar tanto a aceleração recente quanto os ciclos estruturais que precedem o momento atual.",
    },
    {
      title: "2. Principais movimentos",
      body: "Três vetores se destacam: (i) consolidação acelerada entre players médios; (ii) reposicionamento das incumbentes diante de novos modelos de distribuição; (iii) expansão de capital institucional, com tese cada vez mais orientada a margens operacionais e não apenas a crescimento.",
    },
    {
      title: "3. Riscos e contrapontos",
      body: "A leitura otimista convive com riscos concretos: dependência de poucos fornecedores críticos, exposição cambial e um ambiente regulatório que pode endurecer no próximo ciclo. Cenários adversos não invalidam a tese, mas exigem hedge explícito.",
    },
  ];

  const stats = [
    { label: "Fontes cruzadas", value: "27" },
    { label: "Janela temporal", value: "12m" },
    { label: "Confiança média", value: "82%" },
    { label: "Atualizado", value: "agora" },
  ];

  return (
    <main className="min-h-screen bg-background">
      <header className="sticky top-0 z-10 border-b border-border bg-background/80 backdrop-blur-xl">
        <div className="mx-auto flex max-w-4xl items-center justify-between px-6 py-4">
          <Link to="/" className="inline-flex items-center gap-2 text-sm text-muted-foreground transition hover:text-foreground">
            <ArrowLeft className="h-4 w-4" />
            Nova pesquisa
          </Link>
          <div className="flex items-center gap-2">
            <button className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 text-xs transition hover:bg-accent">
              <Download className="h-3.5 w-3.5" /> PDF
            </button>
            <button className="inline-flex items-center gap-1.5 rounded-full border border-border bg-surface px-3 py-1.5 text-xs transition hover:bg-accent">
              <FileText className="h-3.5 w-3.5" /> DOCX
            </button>
          </div>
        </div>
      </header>

      <motion.article
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.6, ease: "easeOut" }}
        className="mx-auto max-w-3xl px-6 py-16 md:py-24"
      >
        <p className="text-xs uppercase tracking-[0.2em] text-muted-foreground">
          Relatório Lumen
        </p>
        <h1 className="mt-4 text-3xl font-medium leading-[1.15] tracking-tight md:text-5xl">{topic}</h1>
        <p className="mt-6 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">
          Síntese editorial preparada a partir do cruzamento de fontes públicas verificáveis, com
          foco em decisão estratégica. Todas as afirmações estão indexadas às fontes ao final do
          documento.
        </p>

        {/* Stats */}
        <div className="mt-12 grid grid-cols-2 gap-px overflow-hidden rounded-xl border border-border bg-border md:grid-cols-4">
          {stats.map((s) => (
            <div key={s.label} className="bg-background p-5">
              <p className="text-xs uppercase tracking-wider text-muted-foreground">{s.label}</p>
              <p className="mt-2 text-2xl tracking-tight">{s.value}</p>
            </div>
          ))}
        </div>

        {/* Executive summary */}
        <section className="mt-16">
          <h2 className="text-2xl tracking-tight">Resumo executivo</h2>
          <div className="mt-4 rounded-xl border border-border bg-surface p-6">
            <p className="text-[15px] leading-relaxed text-foreground/90">
              O panorama atual de <span className="italic">{topic.toLowerCase()}</span> é
              caracterizado por uma combinação rara de maturidade técnica e abertura de mercado.
              Movimentos recentes indicam reorganização da cadeia de valor, com janelas de
              oportunidade concentradas nos próximos dois ciclos.
            </p>
          </div>
        </section>

        {/* Chart placeholder */}
        <section className="mt-12">
          <h2 className="text-2xl tracking-tight">Evolução do interesse</h2>
          <div className="mt-4 rounded-xl border border-border bg-surface p-6">
            <div className="flex h-48 items-end gap-2">
              {[28, 42, 38, 55, 49, 68, 72, 65, 84, 78, 92, 88].map((h, i) => (
                <motion.div
                  key={i}
                  initial={{ height: 0 }}
                  animate={{ height: `${h}%` }}
                  transition={{ duration: 0.6, delay: 0.1 + i * 0.04, ease: "easeOut" }}
                  className="flex-1 rounded-sm bg-primary/70"
                  style={{ minHeight: 4 }}
                />
              ))}
            </div>
            <div className="mt-3 flex justify-between text-[10px] uppercase tracking-wider text-muted-foreground">
              <span>Jan</span><span>Abr</span><span>Jul</span><span>Out</span><span>Dez</span>
            </div>
          </div>
        </section>

        {/* Sections */}
        <section className="mt-12 space-y-10">
          {sections.map((s) => (
            <div key={s.title}>
              <h3 className="text-xl tracking-tight">{s.title}</h3>
              <p className="mt-3 text-[15px] leading-relaxed text-foreground/85">{s.body}</p>
            </div>
          ))}
        </section>

        {/* Insights */}
        <section className="mt-16">
          <h2 className="text-2xl tracking-tight">Insights acionáveis</h2>
          <div className="mt-4 space-y-3">
            {[
              { icon: TrendingUp, text: "Janela de 6–9 meses para posicionamento antes da consolidação." },
              { icon: CheckCircle2, text: "Foco em margens operacionais supera narrativa de crescimento puro." },
              { icon: AlertCircle, text: "Monitorar mudanças regulatórias previstas para o próximo trimestre." },
            ].map(({ icon: Icon, text }, i) => (
              <div key={i} className="flex items-start gap-3 rounded-lg border border-border bg-surface p-4">
                <Icon className="mt-0.5 h-4 w-4 flex-shrink-0 text-primary" strokeWidth={1.75} />
                <p className="text-sm leading-relaxed">{text}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Sources */}
        <section className="mt-16 border-t border-border pt-8">
          <h2 className="text-2xl tracking-tight">Fontes</h2>
          <ol className="mt-4 space-y-2 text-sm text-muted-foreground">
            <li>[1] Relatório setorial — instituição de pesquisa, 2025.</li>
            <li>[2] Base de dados pública — órgão regulador, atualizada 2026.</li>
            <li>[3] Análise comparativa — consultoria independente, 2025.</li>
          </ol>
        </section>

        <p className="mt-16 text-xs text-muted-foreground">
          Demonstração com conteúdo ilustrativo. Conecte um provedor de pesquisa para gerar
          relatórios reais.
        </p>
      </motion.article>
    </main>
  );
}
