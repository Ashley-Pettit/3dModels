// Hey Moorooka's server (moorooka-ai/worker.src.js) passing Class Compass's lessons on to Claude, with a pretend Claude: nothing here goes on the internet.
import test from "node:test"; import assert from "node:assert/strict"; import { readFileSync } from "node:fs";
const IMPORT = 'import { WorkerEntrypoint } from "cloudflare:workers";';
const src = readFileSync(new URL("../moorooka-ai/worker.src.js", import.meta.url), "utf8");
const run = src.replace(IMPORT, "class WorkerEntrypoint { constructor(ctx, env) { this.ctx = ctx; this.env = env; } }").replace("/*KNOWLEDGE*/", '""').replace("/*EVENTS*/", "[]").replace("/*MEET*/", "{}").replace("/*JOBS*/", "{}");
const { default: site, ClassCompass } = await import("data:text/javascript;base64," + Buffer.from(run).toString("base64"));
const ask = (env, body) => new ClassCompass({}, env).fetch(new Request("https://hey-moorooka/", { method: "POST", body: typeof body === "string" ? body : JSON.stringify(body) }));
const lesson = { model: "claude-opus-5-6", max_tokens: 8500, stream: false, tools: [{ type: "web_search_20250305", name: "web_search" }], output_config: { effort: "medium" }, system: "You plan lessons.", messages: [{ role: "user", content: "Year 4 Science" }] };

test("a lesson goes to Claude with this server's key, always as Haiku and never with web search", async () => {
  assert.equal(src.split(IMPORT).length, 2); let sent; const old = globalThis.fetch;
  globalThis.fetch = async (u, o) => { sent = { u, h: o.headers, b: JSON.parse(o.body) }; return new Response("event: ping\ndata: {}\n\n", { headers: { "content-type": "text/event-stream" } }); };
  try {
    const r = await ask({ ANTHROPIC_API_KEY: "test-key" }, lesson);
    assert.equal(r.status, 200); assert.equal(r.headers.get("content-type"), "text/event-stream"); assert.match(await r.text(), /ping/);
    assert.equal(sent.u, "https://api.anthropic.com/v1/messages"); assert.equal(sent.h["x-api-key"], "test-key");
    assert.deepEqual(sent.b, { model: "claude-haiku-5-5", max_tokens: 8500, stream: true, output_config: { effort: "medium" }, system: lesson.system, messages: lesson.messages });
    await ask({ ANTHROPIC_API_KEY: "test-key" }, { ...lesson, max_tokens: 500000 }); assert.equal(sent.b.max_tokens, 16000);
  } finally { globalThis.fetch = old; }
});
test("Claude's own refusals are passed on, so Class Compass can fall back to its free AI", async () => {
  const old = globalThis.fetch; globalThis.fetch = async () => Response.json({ error: { type: "invalid_request_error", message: "You have reached your API usage limits" } }, { status: 400 });
  try { const r = await ask({ ANTHROPIC_API_KEY: "test-key" }, lesson); assert.equal(r.status, 400); assert.match(await r.text(), /usage limits/); } finally { globalThis.fetch = old; }
  assert.equal((await ask({}, lesson)).status, 503); assert.equal((await ask({ ANTHROPIC_API_KEY: "test-key" }, "not json")).status, 400);
});
test("nobody on the internet can reach it: the server's own address still turns other sites away", async () => {
  const r = await site.fetch(new Request("https://hey-moorooka.example/ClassCompass", { method: "POST", body: JSON.stringify(lesson), headers: { origin: "https://example.com" } }), { ANTHROPIC_API_KEY: "test-key", ALLOWED_ORIGIN: "https://ashley-pettit.github.io" }, {});
  assert.equal(r.status, 403);
});
