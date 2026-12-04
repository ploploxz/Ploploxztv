 (function () {
  const BLOG_ID = "5683541567308872996";
  const API_KEY = "AIzaSyCAvJmJljHNtxtP1GFairfwktCj71nSt1Q";
  const CONTAINER_ID = "latinoAnimePosters";
  const SECTION_ID = "latinoAnimeSection";
  const PLACEHOLDER_IMG = "https://via.placeholder.com/300x450/222/fff?text=Ploploxz";

  let cachedLatinoItems = null;
  let isFetching = false;

  function escapeHTML(value) {
    return String(value ?? "").replace(/[&<>"']/g, (char) => ({
      "&": "&amp;",
      "<": "&lt;",
      ">": "&gt;",
      '"': "&quot;",
      "'": "&#39;"
    }[char]));
  }

  function normalizarTipo(tipo) {
    const t = String(tipo || "").toLowerCase();
    if (["tv", "serie", "series", "anime"].includes(t)) return "tv";
    if (["movie", "pelicula", "película", "film"].includes(t)) return "movie";
    return t;
  }

  function esEntradaCatalogo(post) {
    const t = String(post.title || "").trim();
    return /^(catalogo-json|series-json)$/i.test(t) ||
      /^anime\..+-json$/i.test(t) ||
      /^pel[ií]cula\..+-json$/i.test(t);
  }

  function extraerDatosDeEntrada(post) {
    const doc = new DOMParser().parseFromString(post.content || "", "text/html");
    const datos = [];

    ["catalogo-data", "series-data", "anime-data"].forEach((id) => {
      const node = doc.getElementById(id);
      if (node) {
        try {
          datos.push(JSON.parse(node.textContent.trim()));
        } catch (_) {}
      }
    });

    if (!datos.length) {
      doc.querySelectorAll("pre,script[type='application/json']").forEach((node) => {
        try {
          datos.push(JSON.parse(node.textContent.trim()));
        } catch (_) {}
      });
    }

    const resultado = [];
    datos.forEach((valor) => {
      if (Array.isArray(valor)) resultado.push(...valor);
      else if (valor && typeof valor === "object") {
        if (Array.isArray(valor.items)) resultado.push(...valor.items);
        else if (Array.isArray(valor.data)) resultado.push(...valor.data);
        else if (valor.id != null) resultado.push(valor);
      }
    });

    return resultado;
  }

  async function obtenerCatalogoLatino() {
    const todas = [];
    let pageToken = "";

    do {
      const params = new URLSearchParams({ key: API_KEY, maxResults: "100" });
      if (pageToken) params.set("pageToken", pageToken);

      const res = await fetch(
        `https://www.googleapis.com/blogger/v3/blogs/${BLOG_ID}/posts?${params.toString()}`
      );
      if (!res.ok) break;
      const data = await res.json();
      todas.push(...(data.items || []));
      pageToken = data.nextPageToken || "";
    } while (pageToken);

    const entradas = todas.filter(esEntradaCatalogo);
    const unicos = new Map();

    for (const post of entradas) {
      const nombre = String(post.title || "").trim();
      let tipoEntrada = "";
      if (/^anime\./i.test(nombre) || /^series-json$/i.test(nombre)) tipoEntrada = "tv";
      if (/^pel[ií]cula\./i.test(nombre) || /^catalogo-json$/i.test(nombre)) tipoEntrada = "movie";

      const items = extraerDatosDeEntrada(post);
      for (const original of items) {
        if (!original || typeof original !== "object" || original.id == null || !original.title) continue;
        const item = { ...original };
        item.type = normalizarTipo(item.type || tipoEntrada);
        if (/^anime\./i.test(nombre)) item.anime = true;
        item.genres = Array.isArray(item.genres) ? item.genres.map(Number) : [];
        unicos.set(`${item.type}_${String(item.id)}`, item);
      }
    }

    return Array.from(unicos.values());
  }

  function esAnime(item) {
    const generos = Array.isArray(item.genres) ? item.genres : [];
    const etiqueta = String(item.category || item.tag || "").toLowerCase();
    return Boolean(item.anime) || generos.includes(16) || etiqueta.includes("anime");
  }

  function tieneAudioLatino(item) {
    if (
      item.Latino === true ||
      item.latino === true ||
      String(item.Latino || "").toLowerCase() === "true" ||
      String(item.latino || "").toLowerCase() === "true"
    ) {
      return true;
    }

    const valores = [item.audio, item.idioma, item.language, item.dub, item.version]
      .filter(Boolean)
      .map((v) => String(v).toLowerCase());

    if (valores.some((v) => v.includes("latino") || v === "es-la" || v === "es-mx" || v === "lat")) {
      return true;
    }

    if (Array.isArray(item.audios) && item.audios.some((a) => String(a).toLowerCase().includes("latino"))) {
      return true;
    }

    if (Array.isArray(item.seasons)) {
      return item.seasons.some((s) =>
        Array.isArray(s.episodes) &&
        s.episodes.some((ep) =>
          ep.Latino === true ||
          ep.latino === true ||
          String(ep.Latino || ep.latino || "").toLowerCase() === "true" ||
          String(ep.audio || ep.idioma || "").toLowerCase().includes("latino")
        )
      );
    }

    return false;
  }

  function activarLazy(container) {
    const imgs = container.querySelectorAll("img[data-src]");
    if (!("IntersectionObserver" in window)) {
      imgs.forEach((img) => {
        img.src = img.dataset.src;
        img.removeAttribute("data-src");
      });
      return;
    }

    const observer = new IntersectionObserver((entries) => {
      entries.forEach((entry) => {
        if (entry.isIntersecting) {
          const img = entry.target;
          img.src = img.dataset.src;
          img.removeAttribute("data-src");
          observer.unobserve(img);
        }
      });
    });

    imgs.forEach((img) => observer.observe(img));
  }

  function renderCards(items) {
    const container = document.getElementById(CONTAINER_ID);
    if (!container) return;

    const section = document.getElementById(SECTION_ID) || container.closest(".row-section");
    if (!items || !items.length) {
      if (section) section.style.display = "none";
      return;
    }

    if (section) section.style.display = "";

    container.innerHTML = items
      .slice(0, 15)
      .map((item) => {
        const selected = JSON.stringify({ id: item.id, type: item.type }).replace(/</g, "\\u003c");
        const poster = escapeHTML(item.poster || item.backdrop || PLACEHOLDER_IMG);
        const completed = item.status === "completed";
        const statusHtml = item.type === "tv"
          ? `<div class="card-status ${completed ? "completed" : "ongoing"}">${completed ? "✓ Terminada" : "🔴 En emisión"}</div>`
          : "";

        return `
          <a href="detalle.html" class="card" onclick='localStorage.setItem("selectedContent",${JSON.stringify(selected)})'>
            <img src="${PLACEHOLDER_IMG}" data-src="${poster}" loading="lazy" alt="${escapeHTML(item.title)}">
            <span>${escapeHTML(item.title)}</span>
            <div class="card-info">
              <div class="card-type">🎙️ Latino</div>
              ${statusHtml}
            </div>
          </a>
        `;
      })
      .join("");

    activarLazy(container);
  }

  async function syncLatinoSection() {
    if (cachedLatinoItems) {
      renderCards(cachedLatinoItems);
      return;
    }
    if (isFetching) return;
    isFetching = true;

    try {
      const catalog = await obtenerCatalogoLatino();
      cachedLatinoItems = catalog
        .filter((item) => esAnime(item) && tieneAudioLatino(item))
        .reverse();
      renderCards(cachedLatinoItems);
    } catch (err) {
      console.error("Error cargando sección Audio Latino:", err);
    } finally {
      isFetching = false;
    }
  }

  function setupObserver() {
    const home = document.getElementById("home-content");
    if (!home || typeof MutationObserver === "undefined") return;

    const observer = new MutationObserver(() => {
      if (document.getElementById(CONTAINER_ID)) {
        syncLatinoSection();
      }
    });

    observer.observe(home, { childList: true, subtree: true });
  }

  function initLatinoSection() {
    setupObserver();
    syncLatinoSection();
  }

  if (document.readyState === "loading") {
    document.addEventListener("DOMContentLoaded", initLatinoSection);
  } else {
    initLatinoSection();
  }
})();
