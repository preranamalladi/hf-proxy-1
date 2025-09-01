// api/hf-proxy.js
export const config = { runtime: "edge" };

export default async function handler(req) {
  const url = new URL(req.url);
  // Remove /api/hf-proxy prefix and forward rest to HF
  const forwardedPath = url.pathname.replace("/api/hf-proxy", "");
  const target = "https://api-inference.huggingface.co" + forwardedPath + url.search;

  // Copy incoming headers and inject HF token from Vercel env var
  const headers = new Headers(req.headers);
  headers.set("Authorization", `Bearer ${process.env.HF_TOKEN}`);

  const resp = await fetch(target, {
    method: req.method,
    headers,
    body: req.method === "GET" ? undefined : req.body,
    redirect: "follow",
  });

  // Stream response back (image/png or JSON)
  return new Response(resp.body, { status: resp.status, headers: resp.headers });
}
