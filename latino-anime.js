(function () {
  const BLOG_ID = "5683541567308872996";
  const BLOGGER_KEY = "AIzaSyCAvJmJljHNtxtP1GFairfwktCj71nSt1Q";
  const CONTAINER_ID = "latinoAnimeGrid";

  async function fetchBloggerCatalog() {
    const catalog = [];
    const vistos = new Set();
    let pageToken = "";

    do {
      const params = new URLSearchParams({
        key: BLOGGER_KEY,
        maxResults: "100",
        fetchBodies: "true"
      });
      if (pageToken) params.set("pageToken", pageToken);

      const res = await fetch(
        `https://www.googleapis.com/blogger/v3/blogs/${BLOG_ID}/posts?${params}`
      );
      if (!res.ok) break;

      const data = await res.json();

      for (const post of data.items || []) {
        if (!post.content) continue;
        const doc = new DOMParser().parseFromString(post.content, "text/html");
        const fuentes = [
          doc.getElementById("catalogo-data"),
          doc.getElementById("series-data"),
          ...doc.querySelectorAll("pre, script, code")
        ];

        for (const el of fuentes) {
          const raw = (el.textContent || "").trim();
          if (!raw || raw[0] !== "[") continue;

          try {
            const arr = JSON.parse(raw);
            if (!Array.isArray(arr)) continue;

            for (const item of arr) {
              if (!item || item.id == null || !item.type) continue;
              const key = `${item.type}_${item.id}`;
              if (!vistos.has(key)) {
                vistos.add(key);
                catalog.push(item);
              }
            }
          } catch (_) {}
        }
      }

      pageToken = data.nextPageToken || "";
    } while (pageToken);

    return catalog;
  }

  function esAnime(item) {
    const generos = Array.isArray(item.genres) ? item.genres : [];
    const tieneAnimacion = generos.includes(16);
    const etiquetaAnime = String(item.category || item.tag || "")
      .toLowerCase()
      .includes("anime");
    return tieneAnimacion || etiquetaAnime;
  }

  function tieneAudioLatino(item) {
    const campos = [item.audio, item.idioma, item.language, item.dub]
      .filter(Boolean)
      .map((v) => String(v).toLowerCase());

    if (
      campos.some(
        (v) => v.includes("latino") || v === "es-la" || v === "es-mx"
      )
    ) {
      return true;
    }

    if (Array.isArray(item.seasons)) {
      return item.seasons.some(
        (s) =>
          Array.isArray(s.episodes) &&
          s.episodes.some((ep) =>
            String(ep.audio || ep.idioma || "")
              .toLowerCase()
              .includes("latino")
          )
      );
    }

    return false;
  }

  function renderLatinoAnimes(items, container) {
    if (!items.length) {
      container.innerHTML =
        "<p style='color:#aaa;font-size:14px;'>No hay animes con audio latino por ahora.</p>";
      return;
    }

    container.innerHTML = items
      .map((item) => {
        const safeId = JSON.stringify(String(item.id));
        const safeType = JSON.stringify(String(item.type));
        return `
          <a href="detalle.html" class="rec-card" onclick='localStorage.setItem("selectedContent", JSON.stringify({ id: ${safeId}, type: ${safeType} }))'>
            <img src="${item.poster || ""}" alt="${item.title || ""}" loading="lazy">
            <span>${item.title || ""}</span>
          </a>
        `;
      })
      .join("");
  }

  async function initLatinoSection() {
    const container = document.getElementById(CONTAINER_ID);
    if (!container) return;

    try {
      const catalog = await fetchBloggerCatalog();
      const animesLatino = catalog
        .filter((item) => esAnime(item) && tieneAudioLatino(item))
        .reverse();
      renderLatinoAnimes(animesLatino, container);
    } catch (err) {
      console.error("Error cargando animes en latino:", err);
    }
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initLatinoSection);
  } else {
    initLatinoSection();
  }
})();
