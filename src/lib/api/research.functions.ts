import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";

import { requireSupabaseAuth } from "@/integrations/supabase/auth-middleware";

const SYSTEM_PROMPT = `Você é o Lumen, um analista de pesquisa sênior. Produza relatórios estruturados, objetivos e acionáveis em português do Brasil.

Formate SEMPRE a resposta em Markdown com esta estrutura:
- Um título com "# " resumindo o tema.
- "## Resumo executivo" com 2-3 frases.
- "## Contexto" com o cenário relevante.
- "## Principais movimentos" usando bullets.
- "## Riscos e contrapontos" usando bullets.
- "## Insights acionáveis" usando bullets.

Seja específico, evite floreios e use linguagem editorial. Quando o usuário fizer perguntas de acompanhamento, responda de forma conversacional mantendo o rigor analítico (sem repetir toda a estrutura se não fizer sentido).`;

async function requestCompletion(
  messages: { role: string; content: string }[],
): Promise<string> {
  const apiKey = process.env.AI_API_KEY;
  const endpoint = process.env.AI_CHAT_URL;
  if (!apiKey || !endpoint) throw new Error("Serviço de IA indisponível no momento.");

  const res = await fetch(endpoint, {
    method: "POST",
    headers: {
      Authorization: `Bearer ${apiKey}`,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      model: process.env.AI_MODEL || "google/gemini-2.5-flash",
      messages: [{ role: "system", content: SYSTEM_PROMPT }, ...messages],
    }),
  });

  if (res.status === 429) {
    throw new Error("Limite de uso atingido. Tente novamente em instantes.");
  }
  if (res.status === 402) {
    throw new Error("Créditos de IA esgotados. Adicione créditos para continuar.");
  }
  if (!res.ok) {
    throw new Error("Falha ao gerar o relatório. Tente novamente.");
  }

  const data = await res.json();
  const content: string | undefined = data?.choices?.[0]?.message?.content;
  if (!content) throw new Error("Resposta vazia do modelo.");
  return content;
}

function textFromParts(parts: unknown): string {
  if (parts && typeof parts === "object" && "text" in (parts as object)) {
    const t = (parts as { text?: unknown }).text;
    if (typeof t === "string") return t;
  }
  return "";
}

export const generateResearch = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(
    z.object({
      threadId: z.string().uuid().optional(),
      query: z.string().min(1).max(2000),
    }),
  )
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;
    let threadId = data.threadId;

    if (!threadId) {
      const { data: thread, error } = await supabase
        .from("threads")
        .insert({ user_id: userId, title: data.query.slice(0, 80) })
        .select()
        .single();
      if (error) throw new Error(error.message);
      threadId = thread.id;
    }

    const { error: userMsgError } = await supabase.from("messages").insert({
      thread_id: threadId,
      user_id: userId,
      role: "user",
      parts: { text: data.query },
    });
    if (userMsgError) throw new Error(userMsgError.message);

    const { data: history } = await supabase
      .from("messages")
      .select("role, parts")
      .eq("thread_id", threadId)
      .order("created_at", { ascending: true });

    const aiMessages = (history ?? []).map((m) => ({
      role: m.role === "assistant" ? "assistant" : "user",
      content: textFromParts(m.parts),
    }));

    const assistant = await requestCompletion(aiMessages);

    const { data: assistantMsg, error: aErr } = await supabase
      .from("messages")
      .insert({
        thread_id: threadId,
        user_id: userId,
        role: "assistant",
        parts: { text: assistant },
      })
      .select()
      .single();
    if (aErr) throw new Error(aErr.message);

    await supabase
      .from("threads")
      .update({ updated_at: new Date().toISOString() })
      .eq("id", threadId);

    return { threadId, assistant, assistantId: assistantMsg.id as string };
  });

export const listThreads = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .handler(async ({ context }) => {
    const { supabase } = context;
    const { data, error } = await supabase
      .from("threads")
      .select("id, title, updated_at")
      .order("updated_at", { ascending: false });
    if (error) throw new Error(error.message);
    return data ?? [];
  });

export const getThread = createServerFn({ method: "GET" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ threadId: z.string().uuid() }))
  .handler(async ({ data, context }) => {
    const { supabase } = context;
    const { data: thread, error: tErr } = await supabase
      .from("threads")
      .select("id, title, updated_at")
      .eq("id", data.threadId)
      .single();
    if (tErr) throw new Error("Pesquisa não encontrada.");

    const { data: messages, error: mErr } = await supabase
      .from("messages")
      .select("id, role, parts, created_at")
      .eq("thread_id", data.threadId)
      .order("created_at", { ascending: true });
    if (mErr) throw new Error(mErr.message);

    return {
      thread,
      messages: (messages ?? []).map((m) => ({
        id: m.id as string,
        role: m.role as string,
        text: textFromParts(m.parts),
        created_at: m.created_at as string,
      })),
    };
  });

export const deleteThread = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ threadId: z.string().uuid() }))
  .handler(async ({ data, context }) => {
    const { supabase } = context;
    await supabase.from("messages").delete().eq("thread_id", data.threadId);
    const { error } = await supabase
      .from("threads")
      .delete()
      .eq("id", data.threadId);
    if (error) throw new Error(error.message);
    return { ok: true };
  });

export const duplicateThread = createServerFn({ method: "POST" })
  .middleware([requireSupabaseAuth])
  .inputValidator(z.object({ threadId: z.string().uuid() }))
  .handler(async ({ data, context }) => {
    const { supabase, userId } = context;

    const { data: source, error: sErr } = await supabase
      .from("threads")
      .select("title")
      .eq("id", data.threadId)
      .single();
    if (sErr) throw new Error("Pesquisa não encontrada.");

    const { data: newThread, error: nErr } = await supabase
      .from("threads")
      .insert({ user_id: userId, title: `${source.title} (cópia)` })
      .select()
      .single();
    if (nErr) throw new Error(nErr.message);

    const { data: messages } = await supabase
      .from("messages")
      .select("role, parts, created_at")
      .eq("thread_id", data.threadId)
      .order("created_at", { ascending: true });

    if (messages && messages.length > 0) {
      const rows = messages.map((m) => ({
        thread_id: newThread.id,
        user_id: userId,
        role: m.role,
        parts: m.parts,
      }));
      const { error: insErr } = await supabase.from("messages").insert(rows);
      if (insErr) throw new Error(insErr.message);
    }

    return { threadId: newThread.id as string };
  });
