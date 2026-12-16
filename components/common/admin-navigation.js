const adminRoles = new Set(["ADMIN", "VETERINARIAN"]);
const adminOnlyRoles = new Set(["ADMIN"]);
const dashboardPath = "/components/dashboard/dashboard.html";

const translations = {
  es: {
    navLabel: "Navegación principal",
    brandLabel: "VetCare, panel principal",
    brandSub: "GESTIÓN VETERINARIA",
    mainGroup: "MENÚ PRINCIPAL",
    clinicalGroup: "GESTIÓN VETERINARIA",
    adminGroup: "ADMINISTRACIÓN",
    dashboard: "Panel de control",
    appointments: "Citas",
    pets: "Mascotas",
    histories: "Historias clínicas",
    services: "Servicios",
    owners: "Propietarios",
    products: "Productos",
    inventory: "Términos de inventario",
    schedules: "Horarios",
    companies: "Compañías",
    invoices: "Facturas",
    payments: "Pagos",
    movements: "Movimientos de inventario",
    users: "Usuarios",
    footer: "Espacio administrativo",
    preferences: "Preferencias",
    enableDarkMode: "Modo oscuro",
    enableLightMode: "Modo claro",
  },
  en: {
    navLabel: "Main navigation",
    brandLabel: "VetCare, main dashboard",
    brandSub: "VETERINARY MANAGEMENT",
    mainGroup: "MAIN MENU",
    clinicalGroup: "VETERINARY MANAGEMENT",
    adminGroup: "ADMINISTRATION",
    dashboard: "Dashboard",
    appointments: "Appointments",
    pets: "Pets",
    histories: "Medical records",
    services: "Services",
    owners: "Owners",
    products: "Products",
    inventory: "Inventory terms",
    schedules: "Schedules",
    companies: "Companies",
    invoices: "Invoices",
    payments: "Payments",
    movements: "Inventory movements",
    users: "Users",
    footer: "Administration workspace",
    preferences: "Preferences",
    enableDarkMode: "Dark mode",
    enableLightMode: "Light mode",
  },
};

const groups = [
  {
    label: "mainGroup",
    links: [
      { key: "dashboard", href: dashboardPath, icon: "01" },
      { key: "appointments", href: `${dashboardPath}#citasSection`, icon: "02" },
      { key: "pets", href: "/components/pet/pet.html", icon: "03" },
    ],
  },
  {
    label: "clinicalGroup",
    roles: adminRoles,
    links: [
      { key: "histories", href: "/components/historia-clinica/historia-clinica.html", icon: "04" },
      { key: "services", href: "/components/servicio/servicio.html", icon: "05" },
      { key: "owners", href: "/components/propietario/propietario.html", icon: "06" },
      { key: "products", href: "/components/producto/producto.html", icon: "07" },
      { key: "inventory", href: "/components/inventario/inventario.html", icon: "08" },
      { key: "schedules", href: "/components/horario-veterinario/horario-veterinario.html", icon: "09" },
    ],
  },
  {
    label: "adminGroup",
    roles: adminRoles,
    links: [
      { key: "companies", href: "/components/companias/companias.html", icon: "10" },
      { key: "invoices", href: "/components/facturas/facturas.html", icon: "11" },
      { key: "payments", href: "/components/pagos/pagos.html", icon: "12" },
      { key: "movements", href: "/components/movimientos-inventario/movimientos-inventario.html", icon: "13" },
      { key: "users", href: `${dashboardPath}#adminSection`, icon: "14", roles: adminOnlyRoles },
    ],
  },
];

function getRole() {
  const serializedUser = localStorage.getItem("user");
  if (!serializedUser) return "";

  try {
    const user = JSON.parse(serializedUser);
    return String(user?.role || "").toUpperCase();
  } catch (error) {
    console.error("Could not read the signed-in user for navigation.", error);
    return "";
  }
}

function isVisible(item, role) {
  return !item.roles || item.roles.has(role);
}

function isCurrentPage(href) {
  const target = new URL(href, window.location.origin);
  return target.pathname === window.location.pathname
    && (!target.hash || target.hash === window.location.hash);
}

function createSidebar(language) {
  const text = translations[language];
  const role = getRole();
  const sidebar = document.createElement("aside");
  sidebar.className = "sidebar";
  sidebar.setAttribute("aria-label", text.navLabel);

  const brand = document.createElement("a");
  brand.className = "brand";
  brand.href = `${dashboardPath}#overview`;
  brand.setAttribute("aria-label", text.brandLabel);
  brand.innerHTML = `
    <span class="brand-mark" aria-hidden="true">V</span>
    <span class="brand-copy"><strong>VetCare</strong><small>${text.brandSub}</small></span>
  `;
  sidebar.append(brand);

  for (const group of groups) {
    if (group.roles && !group.roles.has(role)) continue;
    const visibleLinks = group.links.filter((link) => isVisible(link, role));
    if (visibleLinks.length === 0) continue;

    const caption = document.createElement("p");
    caption.className = "nav-caption";
    caption.textContent = text[group.label];
    sidebar.append(caption);

    const nav = document.createElement("nav");
    nav.className = "side-nav";
    nav.setAttribute("aria-label", text[group.label]);

    for (const item of visibleLinks) {
      const link = document.createElement("a");
      link.className = "nav-link";
      link.href = item.href;
      link.setAttribute("data-nav-key", item.key);
      if (isCurrentPage(item.href)) link.setAttribute("aria-current", "page");

      const icon = document.createElement("span");
      icon.className = "nav-icon";
      icon.setAttribute("aria-hidden", "true");
      icon.textContent = item.icon;
      link.append(icon, document.createTextNode(text[item.key]));
      nav.append(link);
    }

    sidebar.append(nav);
  }

  const preferences = document.createElement("div");
  preferences.className = "preference-controls";
  preferences.setAttribute("role", "group");
  preferences.setAttribute("aria-label", text.preferences);
  preferences.setAttribute("data-i18n-aria-label", "preferences");

  const languageButton = document.createElement("button");
  languageButton.type = "button";
  languageButton.className = "btn btn-muted";
  languageButton.setAttribute("data-language-toggle", "");
  languageButton.textContent = language === "es" ? "English" : "Español";
  languageButton.setAttribute(
    "aria-label",
    language === "es" ? "Switch language to English" : "Cambiar idioma a español",
  );

  const theme = localStorage.getItem("vetcare-theme") === "dark" ? "dark" : "light";
  const themeButton = document.createElement("button");
  themeButton.type = "button";
  themeButton.className = "btn btn-muted";
  themeButton.setAttribute("data-theme-toggle", "");
  themeButton.textContent = theme === "dark" ? text.enableLightMode : text.enableDarkMode;
  themeButton.setAttribute("aria-label", themeButton.textContent);

  preferences.append(languageButton, themeButton);

  const footer = document.createElement("div");
  footer.className = "sidebar-footer";
  footer.innerHTML = `
    <span class="status-dot" aria-hidden="true"></span>
    <span><strong>VetCare</strong><small>${text.footer}</small></span>
  `;
  sidebar.append(footer, preferences);
  return sidebar;
}

let mountedSidebar = null;
function mountNavigation() {
  const existingSidebar = document.querySelector("body > .sidebar");
  if (existingSidebar && !mountedSidebar) return;
  const language = localStorage.getItem("vetcare-language") === "en" ? "en" : "es";
  const sidebar = createSidebar(language);
  document.body.classList.add("admin-page");
  if (mountedSidebar) {
    mountedSidebar.replaceWith(sidebar);
  } else {
    document.body.prepend(sidebar);
  }
  mountedSidebar = sidebar;
}

mountNavigation();
window.addEventListener("vetcare:preferences", mountNavigation);

