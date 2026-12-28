// AQA science practice room: AI marking with Gemini. The Gemini key stays on Supabase as the GEMINI_API_KEY secret.
// Deployed as the "aqa-mark" edge function with JWT checks off; it accepts requests only from the site's own address.
import "jsr:@supabase/functions-js/edge-runtime.d.ts";

const ALLOWED = ["https://daniel-gua.github.io", "http://localhost:8777", "http://localhost:8766"];
const MODEL = Deno.env.get("GEMINI_MODEL") || "gemini-2.5-flash";
const cors = (origin: string) => ({
  "Access-Control-Allow-Origin": ALLOWED.includes(origin) ? origin : ALLOWED[0],
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Vary": "Origin",
});
const json = (body: unknown, status: number, origin: string) =>
  new Response(JSON.stringify(body), { status, headers: { ...cors(origin), "Content-Type": "application/json" } });

Deno.serve(async (req: Request) => {
  const origin = req.headers.get("origin") || "";
  if (req.method === "OPTIONS") return new Response("ok", { headers: cors(origin) });
  if (req.method !== "POST") return json({ error: "method" }, 405, origin);
  if (!ALLOWED.includes(origin)) return json({ error: "origin" }, 403, origin);
  const key = Deno.env.get("GEMINI_API_KEY");
  if (!key) return json({ error: "not_configured" }, 503, origin);
  const raw = await req.text();
  if (raw.length > 9_000_000) return json({ error: "too_large" }, 413, origin);
  let body: { prompt?: string; images?: { mime: string; data: string }[] };
  try { body = JSON.parse(raw); } catch { return json({ error: "bad_json" }, 400, origin); }
  const prompt = String(body.prompt || "").slice(0, 20000);
  if (!prompt) return json({ error: "no_prompt" }, 400, origin);
  const images = (Array.isArray(body.images) ? body.images : []).slice(0, 12)
    .filter((im) => /^image\/(png|jpeg|webp|gif)$/.test(im?.mime || "") && typeof im.data === "string");
  const parts: unknown[] = [{ text: prompt }, ...images.map((im) => ({ inline_data: { mime_type: im.mime, data: im.data } }))];
  const r = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${MODEL}:generateContent`, {
    method: "POST",
    headers: { "Content-Type": "application/json", "x-goog-api-key": key },
    body: JSON.stringify({ contents: [{ role: "user", parts }], generationConfig: { responseMimeType: "application/json", temperature: 0.2 } }),
  });
  if (!r.ok) return json({ error: "upstream", status: r.status }, 502, origin);
  const data = await r.json();
  const text = data?.candidates?.[0]?.content?.parts?.map((p: { text?: string }) => p.text || "").join("") || "";
  try { return json({ result: JSON.parse(text) }, 200, origin); }
  catch { const m = text.match(/\{[\s\S]*\}/); if (m) { try { return json({ result: JSON.parse(m[0]) }, 200, origin); } catch { /* fall through */ } } return json({ error: "bad_reply" }, 502, origin); }
});
