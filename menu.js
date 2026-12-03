(() => {
  const pages = [
    {
      name: "Inicio",
      url: "index.html",
      icon: '<path d="m3 10 9-7 9 7"/><path d="M5 9v12h14V9"/><path d="M9 21v-8h6v8"/>'
    },
    {
      name: "perfil",
      url: "perfil.html",
      icon: '<circle cx="12" cy="8" r="4"/><path d="M5 21a7 7 0 0 1 14 0"/>'
    },
    {
      name: "Buscar",
      url: "buscar.html",
      icon: '<circle cx="11" cy="11" r="7"/><path d="m20 20-4-4"/>'
    },
    {
      name: "Comunidad",
      url: "comunidad.html",
      icon: '<path d="M16 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"/><circle cx="10" cy="7" r="4"/><path d="M20 21v-2a4 4 0 0 0-3-3.87M16 3.13a4 4 0 0 1 0 7.75"/>'
    },
    {
      name: "Acerca de",
      url: "acerca.html",
      icon: '<circle cx="12" cy="12" r="9"/><path d="M12 16v-4"/><path d="M12 8h.01"/>'
    }
  ];

  const currentPage = location.pathname.split("/").pop().toLowerCase() || "index.html";

  const nav = document.createElement("nav");
  nav.className = "ploploxz-bottom-nav";
  nav.setAttribute("aria-label", "Navegación principal");

  pages.forEach(page => {
    const link = document.createElement("a");
    link.className = "ploplox-nav-item";
    link.href = page.url;

    if (currentPage === page.url.toLowerCase()) {
      link.classList.add("active");
      link.setAttribute("aria-current", "page");
    }

    link.innerHTML = `
      <svg viewBox="0 0 24 24" aria-hidden="true">
        ${page.icon}
      </svg>
      <span>${page.name}</span>
    `;

    nav.appendChild(link);
  });

  document.body.appendChild(nav);
  document.body.classList.add("ploplox-has-nav");

  function updateFullscreen() {
    const fullscreen = Boolean(
      document.fullscreenElement ||
      document.webkitFullscreenElement
    );

    nav.classList.toggle("is-hidden", fullscreen);
  }

  document.addEventListener("fullscreenchange", updateFullscreen);
  document.addEventListener("webkitfullscreenchange", updateFullscreen);

  updateFullscreen();
})();
