import { createServerFn } from "@tanstack/react-start";

export const simplifyText = createServerFn({ method: "POST" })
  .inputValidator((input: { text: string; mode?: "simplify" | "expand" | "polite" }) => {
    if (!input?.text || typeof input.text !== "string") throw new Error("text required");
    if (input.text.length > 4000) throw new Error("text too long");
    return { text: input.text, mode: input.mode ?? "simplify" };
  })
  .handler(async ({ data }) => {
    const apiKey = process.env.LOVABLE_API_KEY;
    if (!apiKey) throw new Error("AI gateway not configured");

    const systemByMode: Record<string, string> = {
      simplify: "You are an accessibility assistant. Rewrite the user's text in clear, simple, easy-to-understand language at roughly a 6th-grade reading level. Keep the meaning intact. Use short sentences. Be warm and respectful. Return only the rewritten text — no preface, no quotes.",
      expand: "You are an accessibility assistant. Expand the user's short message into a clear, complete, polite sentence or two suitable to speak aloud. Return only the rewritten text.",
      polite: "You are an accessibility assistant. Rewrite the user's message in a calm, polite, friendly tone, while keeping the meaning. Return only the rewritten text.",
    };

    const res = await fetch("https://ai.gateway.lovable.dev/v1/chat/completions", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
        "Lovable-API-Key": apiKey,
      },
      body: JSON.stringify({
        model: "google/gemini-3-flash-preview",
        messages: [
          { role: "system", content: systemByMode[data.mode] },
          { role: "user", content: data.text },
        ],
      }),
    });

    if (!res.ok) {
      const txt = await res.text();
      if (res.status === 429) throw new Error("Rate limit reached. Please wait and try again.");
      if (res.status === 402) throw new Error("AI credits exhausted. Add credits in Workspace settings.");
      throw new Error(`AI error: ${res.status} ${txt}`);
    }
    const json = await res.json() as any;
    const out = json?.choices?.[0]?.message?.content?.trim() ?? "";
    return { result: out };
  });
