export const MODELS = {
  claude: {
    label: "Claude",
    type: "anthropic",
    url: "https://api.anthropic.com/v1/messages",
    model: "claude-sonnet-4-5",
    keyEnv: "ANTHROPIC_API_KEY",
  },
  gemini: {
    label: "Gemini",
    type: "openai",
    url: "https://generativelanguage.googleapis.com/v1beta/openai/chat/completions",
    model: "gemini-3.5-flash-lite",
    keyEnv: "GEMINI_API_KEY",
  },
  openai: {
    label: "ChatGPT",
    type: "openai",
    url: "https://api.openai.com/v1/chat/completions",
    model: "gpt-4o",
    keyEnv: "OPENAI_API_KEY",
  },
  mistral: {
    label: "Mistral",
    type: "openai",
    url: "https://api.mistral.ai/v1/chat/completions",
    model: "mistral-small-latest",
    keyEnv: "MISTRAL_API_KEY",
  },
  qwen: {
    label: "Qwen",
    type: "openai",
    url: "https://dashscope-intl.aliyuncs.com/compatible-mode/v1/chat/completions",
    model: "qwen-vl-max",
    keyEnv: "QWEN_API_KEY",
  },
};

export async function callModel(modelId, { prompt, image, mediaType = "image/jpeg", useWebSearch = false }) {
  const cfg = MODELS[modelId];
  if (!cfg) throw new Error("Modèle inconnu : " + modelId);
  const key = process.env[cfg.keyEnv];
  if (!key) throw new Error("Clé manquante : " + cfg.keyEnv);

  if (cfg.type === "anthropic") {
    const content = [];
    if (image) content.push({ type: "image", source: { type: "base64", media_type: mediaType, data: image } });
    content.push({ type: "text", text: prompt });
    const body = { model: cfg.model, max_tokens: 1500, messages: [{ role: "user", content }] };
    if (useWebSearch) body.tools = [{ type: "web_search_20250305", name: "web_search", max_uses: 3 }];
    const r = await fetch(cfg.url, {
      method: "POST",
      headers: { "Content-Type": "application/json", "x-api-key": key, "anthropic-version": "2023-06-01" },
      body: JSON.stringify(body),
    });
    const d = await r.json();
    if (!r.ok) throw new Error("API " + cfg.label + " : " + JSON.stringify(d));
    // On garde uniquement les blocs de texte (les blocs de recherche sont ignorés)
    return d.content.filter((b) => b.type === "text").map((b) => b.text).join("\n");
  }

  const content = [];
  if (image) content.push({ type: "image_url", image_url: { url: `data:${mediaType};base64,${image}` } });
  content.push({ type: "text", text: prompt });
  const r = await fetch(cfg.url, {
    method: "POST",
    headers: { "Content-Type": "application/json", Authorization: "Bearer " + key },
    body: JSON.stringify({ model: cfg.model, max_tokens: 1500, messages: [{ role: "user", content }] }),
  });
  const d = await r.json();
  if (!r.ok) throw new Error("API " + cfg.label + " : " + JSON.stringify(d));
  return d.choices[0].message.content;
}

export function availableModels() {
  return Object.entries(MODELS)
    .filter(([, m]) => process.env[m.keyEnv])
    .map(([id, m]) => ({ id, label: m.label }));
}
