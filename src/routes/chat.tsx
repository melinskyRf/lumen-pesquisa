import { createFileRoute, useNavigate, Link } from "@tanstack/react-router";
import { useServerFn } from "@tanstack/react-start";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AnimatePresence, motion } from "framer-motion";
import { useEffect, useRef, useState } from "react";
import {
  ArrowLeft,
  ArrowUp,
  Copy,
  Loader2,
  MessageSquarePlus,
  Trash2,
} from "lucide-react";
import { toast } from "sonner";
import { z } from "zod";

import { useAuth } from "@/hooks/use-auth";
import { Markdown } from "@/components/markdown";
import {
  generateResearch,
  listThreads,
  getThread,
  deleteThread,
  duplicateThread,
} from "@/lib/api/research.functions";

export const Route = createFileRoute("/chat")({
  validateSearch: z.object({
    t: z.string().optional(),
    q: z.string().optional(),
  }),
  head: () => ({ meta: [{ title: "Pesquisas — Lumen" }] }),
  component: ChatPage,
});

interface ChatMessage {
  id: string;
  role: string;
  text: string;
}

function ThinkingDots() {
  return (
    <div className="flex items-center gap-1.5 text-muted-foreground">
      {[0, 1, 2].map((i) => (
        <motion.span
          key={i}
          className="h-1.5 w-1.5 rounded-full bg-muted-foreground"
          animate={{ opacity: [0.3, 1, 0.3] }}
          transition={{ duration: 1, repeat: Infinity, delay: i * 0.2 }}
        />
      ))}
      <span className="ml-1 text-sm">Analisando fontes…</span>
    </div>
  );
}

function ChatPage() {
  const navigate = useNavigate();
  const { t, q } = Route.useSearch();
  const { user, loading } = useAuth();
  const queryClient = useQueryClient();

  const generateFn = useServerFn(generateResearch);
  const listFn = useServerFn(listThreads);
  const getFn = useServerFn(getThread);
  const deleteFn = useServerFn(deleteThread);
  const duplicateFn = useServerFn(duplicateThread);

  const [input, setInput] = useState("");
  const [pending, setPending] = useState<string | null>(null);
  const startedRef = useRef(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!loading && !user) navigate({ to: "/auth" });
  }, [loading, user, navigate]);

  const threadsQuery = useQuery({
    queryKey: ["threads"],
    queryFn: () => listFn(),
    enabled: !!user,
  });

  const threadQuery = useQuery({
    queryKey: ["thread", t],
    queryFn: () => getFn({ data: { threadId: t! } }),
    enabled: !!user && !!t,
  });

  const generate = useMutation({
    mutationFn: (vars: { threadId?: string; query: string }) =>
      generateFn({ data: vars }),
    onMutate: (vars) => setPending(vars.query),
    onSuccess: (res) => {
      setPending(null);
      queryClient.invalidateQueries({ queryKey: ["threads"] });
      if (res.threadId !== t) {
        navigate({ to: "/chat", search: { t: res.threadId }, replace: true });
      } else {
        queryClient.invalidateQueries({ queryKey: ["thread", t] });
      }
    },
    onError: (err) => {
      setPending(null);
      toast.error(err instanceof Error ? err.message : "Falha ao gerar.");
    },
  });

  // Kick off a new research when arriving with ?q=
  useEffect(() => {
    if (q && user && !startedRef.current) {
      startedRef.current = true;
      navigate({ to: "/chat", search: {}, replace: true });
      generate.mutate({ query: q });
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [q, user]);

  const messages: ChatMessage[] = threadQuery.data?.messages ?? [];

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages.length, pending]);

  const remove = useMutation({
    mutationFn: (id: string) => deleteFn({ data: { threadId: id } }),
    onSuccess: (_r, id) => {
      toast.success("Pesquisa excluída.");
      queryClient.invalidateQueries({ queryKey: ["threads"] });
      if (id === t) navigate({ to: "/chat", search: {}, replace: true });
    },
    onError: () => toast.error("Não foi possível excluir."),
  });

  const duplicate = useMutation({
    mutationFn: (id: string) => duplicateFn({ data: { threadId: id } }),
    onSuccess: (res) => {
      toast.success("Pesquisa duplicada.");
      queryClient.invalidateQueries({ queryKey: ["threads"] });
      navigate({ to: "/chat", search: { t: res.threadId } });
    },
    onError: () => toast.error("Não foi possível duplicar."),
  });

  const sendFollowUp = () => {
    const value = input.trim();
    if (!value || generate.isPending) return;
    setInput("");
    generate.mutate({ threadId: t, query: value });
  };

  if (loading || !user) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-background">
        <Loader2 className="h-5 w-5 animate-spin text-muted-foreground" />
      </div>
    );
  }

  const threads = threadsQuery.data ?? [];
  const busy = generate.isPending;
  const hasConversation = messages.length > 0 || pending;

  return (
    <div className="flex min-h-screen bg-background text-foreground">
      {/* Sidebar */}
      <aside className="hidden w-72 flex-shrink-0 flex-col border-r border-border bg-surface/40 md:flex">
        <div className="flex items-center justify-between px-4 py-4">
          <Link to="/" className="text-sm font-medium">
            Lumen
          </Link>
          <button
            onClick={() => navigate({ to: "/chat", search: {} })}
            className="inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-xs transition hover:bg-surface"
          >
            <MessageSquarePlus className="h-3.5 w-3.5" /> Nova
          </button>
        </div>

        <div className="flex-1 overflow-y-auto px-2 pb-4">
          <p className="px-2 py-2 text-xs uppercase tracking-wider text-muted-foreground">
            Histórico
          </p>
          {threadsQuery.isLoading ? (
            <div className="space-y-2 px-2">
              {[0, 1, 2].map((i) => (
                <div
                  key={i}
                  className="h-9 animate-pulse rounded-lg bg-surface"
                />
              ))}
            </div>
          ) : threads.length === 0 ? (
            <p className="px-2 text-xs text-muted-foreground">
              Nenhuma pesquisa ainda.
            </p>
          ) : (
            <ul className="space-y-0.5">
              {threads.map((thread) => (
                <li key={thread.id} className="group relative">
                  <button
                    onClick={() =>
                      navigate({ to: "/chat", search: { t: thread.id } })
                    }
                    className={`flex w-full items-center rounded-lg px-2.5 py-2 text-left text-sm transition hover:bg-surface ${
                      t === thread.id ? "bg-surface" : ""
                    }`}
                  >
                    <span className="truncate pr-12">{thread.title}</span>
                  </button>
                  <div className="absolute right-1.5 top-1/2 flex -translate-y-1/2 items-center gap-0.5 opacity-0 transition group-hover:opacity-100">
                    <button
                      onClick={() => duplicate.mutate(thread.id)}
                      title="Duplicar"
                      className="rounded p-1.5 text-muted-foreground transition hover:bg-accent hover:text-foreground"
                    >
                      <Copy className="h-3.5 w-3.5" />
                    </button>
                    <button
                      onClick={() => remove.mutate(thread.id)}
                      title="Excluir"
                      className="rounded p-1.5 text-muted-foreground transition hover:bg-accent hover:text-destructive"
                    >
                      <Trash2 className="h-3.5 w-3.5" />
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </div>
      </aside>

      {/* Conversation */}
      <main className="flex flex-1 flex-col">
        <header className="flex items-center justify-between border-b border-border px-4 py-3 md:hidden">
          <Link
            to="/"
            className="inline-flex items-center gap-2 text-sm text-muted-foreground"
          >
            <ArrowLeft className="h-4 w-4" /> Início
          </Link>
          <button
            onClick={() => navigate({ to: "/chat", search: {} })}
            className="inline-flex items-center gap-1.5 rounded-full border border-border px-2.5 py-1 text-xs"
          >
            <MessageSquarePlus className="h-3.5 w-3.5" /> Nova
          </button>
        </header>

        <div className="flex-1 overflow-y-auto">
          <div className="mx-auto max-w-3xl px-6 py-10">
            {!hasConversation && !threadQuery.isLoading && (
              <div className="flex h-[60vh] flex-col items-center justify-center text-center">
                <h2 className="text-xl tracking-tight">Nova pesquisa</h2>
                <p className="mt-2 max-w-sm text-sm text-muted-foreground">
                  Digite um tema abaixo para gerar um relatório estruturado.
                </p>
              </div>
            )}

            {threadQuery.isLoading && t && (
              <div className="space-y-4">
                {[0, 1, 2].map((i) => (
                  <div
                    key={i}
                    className="h-4 animate-pulse rounded bg-surface"
                    style={{ width: `${80 - i * 12}%` }}
                  />
                ))}
              </div>
            )}

            <div className="space-y-8">
              <AnimatePresence initial={false}>
                {messages.map((m) =>
                  m.role === "user" ? (
                    <motion.div
                      key={m.id}
                      initial={{ opacity: 0, y: 8 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="flex justify-end"
                    >
                      <div className="max-w-[80%] rounded-2xl rounded-br-md bg-secondary px-4 py-2.5 text-sm">
                        {m.text}
                      </div>
                    </motion.div>
                  ) : (
                    <motion.div
                      key={m.id}
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.4, ease: "easeOut" }}
                    >
                      <Markdown content={m.text} />
                    </motion.div>
                  ),
                )}
              </AnimatePresence>

              {pending && (
                <>
                  <motion.div
                    initial={{ opacity: 0, y: 8 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="flex justify-end"
                  >
                    <div className="max-w-[80%] rounded-2xl rounded-br-md bg-secondary px-4 py-2.5 text-sm">
                      {pending}
                    </div>
                  </motion.div>
                  <motion.div
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    className="py-2"
                  >
                    <ThinkingDots />
                  </motion.div>
                </>
              )}
            </div>
            <div ref={bottomRef} />
          </div>
        </div>

        {/* Composer */}
        <div className="border-t border-border px-4 py-4">
          <form
            onSubmit={(e) => {
              e.preventDefault();
              sendFollowUp();
            }}
            className="mx-auto max-w-3xl"
          >
            <div className="relative flex items-end gap-2 rounded-3xl border border-border bg-surface px-4 py-3 transition-colors focus-within:border-muted-foreground/40">
              <textarea
                value={input}
                onChange={(e) => setInput(e.target.value)}
                onKeyDown={(e) => {
                  if (e.key === "Enter" && !e.shiftKey) {
                    e.preventDefault();
                    sendFollowUp();
                  }
                }}
                rows={1}
                placeholder={
                  hasConversation
                    ? "Faça uma pergunta de acompanhamento"
                    : "Pergunte qualquer coisa"
                }
                className="max-h-40 min-h-[28px] flex-1 resize-none bg-transparent text-[15px] placeholder:text-muted-foreground focus:outline-none"
              />
              <button
                type="submit"
                disabled={!input.trim() || busy}
                className="flex h-8 w-8 flex-shrink-0 items-center justify-center rounded-full bg-foreground text-background transition disabled:bg-muted disabled:text-muted-foreground"
                aria-label="Enviar"
              >
                {busy ? (
                  <Loader2 className="h-4 w-4 animate-spin" />
                ) : (
                  <ArrowUp className="h-4 w-4" strokeWidth={2.25} />
                )}
              </button>
            </div>
          </form>
        </div>
      </main>
    </div>
  );
}
