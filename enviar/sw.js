// Service worker mínimo: deixa instalar o app e recebe vídeos e fotos do "Compartilhar" do Android.
self.addEventListener("install", () => self.skipWaiting());
self.addEventListener("activate", (e) => e.waitUntil(self.clients.claim()));

self.addEventListener("fetch", (event) => {
  const url = new URL(event.request.url);
  if (event.request.method !== "POST" || !url.pathname.endsWith("/compartilhar")) return;
  event.respondWith((async () => {
    const dados = await event.request.formData();
    const c = await caches.open("compartilhado");
    const video = dados.get("video");
    if (video && typeof video !== "string") {
      await c.put("video", new Response(video, { headers: { "Content-Type": video.type || "video/mp4", "X-Nome": encodeURIComponent(video.name || "video.mp4") } }));
    }
    const texto = [dados.get("link"), dados.get("texto"), dados.get("titulo")].filter(Boolean).join(" ");
    if (texto) await c.put("texto", new Response(texto));
    return Response.redirect(new URL("./?compartilhado=1", self.registration.scope).href, 303);
  })());
});
