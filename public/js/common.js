import { estaLogueado, getUsuario, cerrarSesion } from './auth.js';
import { avatar } from './ui.js';

const FALLBACK_LOGO = 'data:image/svg+xml,%3Csvg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 40 40%22%3E%3Crect width=%2240%22 height=%2240%22 rx=%2212%22 fill=%22midnightblue%22/%3E%3Ctext x=%2220%22 y=%2228%22 text-anchor=%22middle%22 font-family=%22system-ui%22 font-weight=%22800%22 font-size=%2224%22 fill=%22white%22%3ER%3C/text%3E%3C/svg%3E';

function basePath() {
    return window.location.pathname.includes('/pages/') ? '..' : '.';
}

export function renderNavbar() {
    const nav = document.getElementById('navbar');
    if (!nav) return;

    const base = basePath();
    const logueado = estaLogueado();
    const usuario = getUsuario();

    nav.innerHTML = `
    <div class="site-shell max-w-7xl mx-auto px-4 sm:px-6 h-[76px] flex items-center justify-between gap-4">
        <a href="${base}/" class="site-brand flex items-center gap-3">
            <span class="site-brand-mark">
                <img src="${base}/assets/logo.png" alt="Resuelvo RD" class="site-brand-logo w-10 h-10 rounded-2xl object-contain"
                     onerror="this.onerror=null;this.src='${FALLBACK_LOGO}'">
            </span>
            <span class="site-brand-copy">
                <span class="site-brand-name">Resuelvo<span class="site-brand-name-accent">RD</span></span>
            </span>
        </a>

        <nav class="site-nav hidden md:flex items-center gap-6" role="navigation" aria-label="Navegación principal">
            <a href="${base}/" class="nav-link site-nav-link px-1 py-2 text-sm font-medium text-gray-600">Inicio</a>
            <a href="${base}/pages/servicios.html" class="nav-link site-nav-link px-1 py-2 text-sm font-medium text-gray-600">Servicios</a>
            <a href="${base}/pages/chat.html" class="nav-link site-nav-link px-1 py-2 text-sm font-medium text-gray-600">Mensajes</a>
            <a href="${base}/pages/dashboard.html" class="nav-link site-nav-link px-1 py-2 text-sm font-medium text-gray-600">Panel</a>
        </nav>

        <div class="site-actions flex items-center gap-3">
            ${logueado ? `
                <div class="relative" id="user-menu">
                    <button id="user-menu-btn" class="site-user-trigger flex items-center gap-2 px-1 py-1" aria-label="Abrir menú de usuario">
                        ${avatar(usuario.nombre, usuario.foto_perfil, 'w-8 h-8')}
                        <span class="text-sm font-medium text-gray-700 hidden sm:inline">${usuario.nombre.split(' ')[0]}</span>
                        <i class="fa-solid fa-chevron-down text-[10px] text-gray-400" aria-hidden="true"></i>
                    </button>
                    <div id="user-dropdown" class="hidden absolute right-0 top-14 w-56 bg-white rounded-2xl shadow-lg border border-gray-100 py-2 z-50">
                        <div class="px-4 py-2 border-b border-gray-50">
                            <p class="text-sm font-medium text-gray-900">${usuario.nombre}</p>
                            <p class="text-xs text-gray-400">${usuario.email}</p>
                        </div>
                        <a href="${base}/pages/dashboard.html" class="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50">
                            <i class="fa-solid fa-gauge w-4 text-center text-gray-400"></i>Mi Panel
                        </a>
                        <a href="${base}/pages/chat.html" class="flex items-center gap-3 px-4 py-2.5 text-sm text-gray-600 hover:bg-gray-50">
                            <i class="fa-solid fa-comments w-4 text-center text-gray-400"></i>Mensajes
                        </a>
                        <hr class="my-1 border-gray-50">
                        <button id="btn-logout" class="w-full flex items-center gap-3 px-4 py-2.5 text-sm text-red-500 hover:bg-red-50">
                            <i class="fa-solid fa-right-from-bracket w-4 text-center"></i>Cerrar sesión
                        </button>
                    </div>
                </div>
            ` : `
                <a href="${base}/pages/login.html" class="site-login-link text-sm font-medium text-gray-600">Iniciar sesión</a>
                <a href="${base}/pages/registro.html" class="text-sm font-medium text-white btn-green px-4 py-2 rounded-full">Registrarse</a>
            `}

            <button id="mobile-menu-btn" class="site-mobile-btn md:hidden text-gray-500 p-2" aria-label="Abrir menu">
                <i class="fa-solid fa-bars text-lg"></i>
            </button>
        </div>
    </div>

    <div id="mobile-menu" role="navigation" aria-label="Navegación móvil" class="hidden md:hidden border-t border-gray-100 bg-white px-4 py-3">
        <a href="${base}/" class="block py-2.5 text-sm font-medium text-gray-600">Inicio</a>
        <a href="${base}/pages/servicios.html" class="block py-2.5 text-sm font-medium text-gray-600">Servicios</a>
        <a href="${base}/pages/chat.html" class="block py-2.5 text-sm font-medium text-gray-600">Mensajes</a>
        <a href="${base}/pages/dashboard.html" class="block py-2.5 text-sm font-medium text-gray-600">Mi Panel</a>
    </div>`;

    const menuBtn = document.getElementById('mobile-menu-btn');
    const mobileMenu = document.getElementById('mobile-menu');
    if (menuBtn && mobileMenu) {
        menuBtn.addEventListener('click', () => mobileMenu.classList.toggle('hidden'));
    }

    const userMenuBtn = document.getElementById('user-menu-btn');
    const dropdown = document.getElementById('user-dropdown');
    if (userMenuBtn && dropdown) {
        userMenuBtn.addEventListener('click', (e) => {
            e.stopPropagation();
            dropdown.classList.toggle('hidden');
        });
        document.addEventListener('click', () => dropdown.classList.add('hidden'));
    }

    const logoutBtn = document.getElementById('btn-logout');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', cerrarSesion);
    }

    const currentPath = window.location.pathname.replace(/index\.html$/, '');
    nav.querySelectorAll('.nav-link').forEach((link) => {
        const href = link.getAttribute('href');
        if (!href) return;
        const targetPath = new URL(href, `${window.location.origin}/`).pathname.replace(/index\.html$/, '');
        if (targetPath === currentPath) {
            link.classList.add('site-nav-link-active');
        }
    });
}

export function renderFooter() {
    const footer = document.getElementById('footer');
    if (!footer) return;

    const base = basePath();
    footer.innerHTML = `
    <div class="max-w-7xl mx-auto px-4 sm:px-6">
        <div class="grid grid-cols-1 md:grid-cols-3 gap-8 py-12">
            <div>
                <div class="site-footer-brand flex items-center gap-3 mb-4">
                    <span class="site-footer-mark">
                        <img src="${base}/assets/logo.png" alt="Resuelvo RD" class="w-10 h-10 rounded-2xl object-contain"
                             onerror="this.onerror=null;this.src='${FALLBACK_LOGO}'">
                    </span>
                    <span>
                        <span class="text-lg font-bold text-white tracking-tight block">Resuelvo<span class="site-brand-name-accent">RD</span></span>
                    </span>
                </div>
                <p class="text-sm text-gray-400 leading-relaxed">Conectamos a los mejores profesionales de República Dominicana con quienes necesitan sus servicios.</p>
            </div>
            <nav aria-label="Navegación del pie de página">
                <h4 class="text-sm font-semibold text-white mb-4">Navegación</h4>
                <div class="flex flex-col gap-2">
                    <a href="${base}/" class="text-sm text-gray-400 hover:text-white">Inicio</a>
                    <a href="${base}/pages/servicios.html" class="text-sm text-gray-400 hover:text-white">Servicios</a>
                    <a href="${base}/pages/registro.html" class="text-sm text-gray-400 hover:text-white">Registrarse</a>
                </div>
            </nav>
            <div>
                <h4 class="text-sm font-semibold text-white mb-4">Categorías</h4>
                <div class="flex flex-col gap-2">
                    <a href="${base}/pages/servicios.html?categoria=Tecnolog%C3%ADa" class="text-sm text-gray-400 hover:text-white">Tecnología</a>
                    <a href="${base}/pages/servicios.html?categoria=Hogar" class="text-sm text-gray-400 hover:text-white">Hogar</a>
                    <a href="${base}/pages/servicios.html?categoria=Dise%C3%B1o" class="text-sm text-gray-400 hover:text-white">Diseño</a>
                    <a href="${base}/pages/servicios.html?categoria=Marketing" class="text-sm text-gray-400 hover:text-white">Marketing</a>
                </div>
            </div>
        </div>
        <div class="border-t border-gray-800 py-6 text-center">
            <p class="text-xs text-gray-500">&copy; 2026 Resuelvo RD.</p>
        </div>
    </div>`;
}

export function initCommon() {
    renderNavbar();
    renderFooter();
}
