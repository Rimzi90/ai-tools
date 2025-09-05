export default async function handler(req, res) {
  res.setHeader("Access-Control-Allow-Origin", "*");
  res.setHeader("Access-Control-Allow-Methods", "POST, OPTIONS");
  res.setHeader("Access-Control-Allow-Headers", "Content-Type");

  if (req.method === "OPTIONS") return res.status(200).end();

  try {
    const { service, prompt, imageurl } = req.body || {};

    const endpoints = {
      gpt: (p) =>
        `https://gpt-3-5.apis-bj-devs.workers.dev/?prompt=${encodeURIComponent(p || "")}`,
      gemini: (p) =>
        `https://gemini-1-5-flash.bjcoderx.workers.dev/?text=${encodeURIComponent(p || "")}`,
      qwen: (p) =>
        `https://qwen-ai.apis-bj-devs.workers.dev/?text=${encodeURIComponent(p || "")}`,
      deepseek: (p) =>
        `https://deepseek-coder.apis-bj-devs.workers.dev/?text=${encodeURIComponent(p || "")}`,
      text2img: (p) =>
        `https://text-to-img.apis-bj-devs.workers.dev/?prompt=${encodeURIComponent(p || "")}`,
      seaart: (p) =>
        `https://seaart-ai.apis-bj-devs.workers.dev/?Prompt=${encodeURIComponent(p || "")}`,
      diffusion: (p) =>
        `https://diffusion-ai.bjcoderx.workers.dev/?prompt=${encodeURIComponent(p || "")}`,
      enhance: (img) =>
        `https://image-enhance.apis-bj-devs.workers.dev/?imageurl=${encodeURIComponent(img || "")}`,
    };

    if (!endpoints[service]) return res.status(400).json({ error: "Unknown service" });

    const target = endpoints[service](service === "enhance" ? imageurl : prompt);

    const r = await fetch(target);
    const contentType = r.headers.get("content-type") || "";

    if (contentType.includes("image") || contentType.includes("octet-stream")) {
      const arrayBuffer = await r.arrayBuffer();
      const buffer = Buffer.from(arrayBuffer);
      res.setHeader("Content-Type", contentType);
      return res.send(buffer);
    } else {
      const text = await r.text();
      res.setHeader("Content-Type", "application/json");
      return res.status(200).json({ success: true, data: text });
    }
  } catch (err) {
    return res.status(500).json({ success: false, error: String(err) });
  }
}