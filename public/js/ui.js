export function toast(mensaje, tipo = 'info', duracion = 3500) {
    const contenedor = document.getElementById('toast-container') || crearContenedorToast();
    const t = document.createElement('div');
    const colores = {
        info: 'bg-blue-600',
        success: 'bg-emerald-600',
        error: 'bg-slate-700',
        warning: 'bg-amber-500'
    };
    const iconos = {
        info: 'fa-circle-info',
        success: 'fa-circle-check',
        error: 'fa-circle-xmark',
        warning: 'fa-triangle-exclamation'
    };

    t.className = `${colores[tipo]} text-white px-5 py-3 rounded-2xl shadow-lg flex items-center gap-3 text-sm`;
    t.innerHTML = `<i class="fa-solid ${iconos[tipo]}"></i><span>${mensaje}</span>`;
    contenedor.appendChild(t);

    setTimeout(() => t.remove(), duracion);
}

function crearContenedorToast() {
    const c = document.createElement('div');
    c.id = 'toast-container';
    c.className = 'fixed top-5 right-5 z-[9999] flex flex-col gap-2';
    document.body.appendChild(c);
    return c;
}

export function modal(titulo, contenidoHTML, opciones = {}) {
    const overlay = document.createElement('div');
    overlay.className = 'fixed inset-0 bg-slate-950/55 z-[9000] flex items-center justify-center p-4';
    overlay.innerHTML = `
        <div class="bg-white rounded-[24px] shadow-2xl max-w-2xl w-full max-h-[88vh] overflow-auto border border-slate-100" id="modal-body">
            <div class="flex items-center justify-between px-6 py-4 border-b border-slate-100">
                <h3 class="font-semibold text-lg text-slate-900">${titulo}</h3>
                <button id="modal-close" class="text-slate-400 hover:text-slate-600 text-xl" aria-label="Cerrar modal"><i class="fa-solid fa-xmark"></i></button>
            </div>
            <div class="px-6 py-5">${contenidoHTML}</div>
            ${opciones.footer ? `<div class="px-6 py-3 border-t border-slate-100 flex justify-end gap-3">${opciones.footer}</div>` : ''}
        </div>
    `;

    document.body.appendChild(overlay);

    const cerrar = () => {
        overlay.remove();
    };

    overlay.querySelector('#modal-close').onclick = cerrar;
    overlay.addEventListener('click', (e) => {
        if (e.target === overlay) cerrar();
    });

    return { overlay, cerrar };
}

export function estrellas(puntuacion, total = 5) {
    let html = `<span aria-label="Calificacion: ${puntuacion} de ${total} estrellas">`;
    for (let i = 1; i <= total; i += 1) {
        if (i <= Math.floor(puntuacion)) {
            html += '<i class="fa-solid fa-star text-amber-400" aria-hidden="true"></i>';
        } else if (i - 0.5 <= puntuacion) {
            html += '<i class="fa-solid fa-star-half-stroke text-amber-400" aria-hidden="true"></i>';
        } else {
            html += '<i class="fa-regular fa-star text-slate-300" aria-hidden="true"></i>';
        }
    }
    html += '</span>';
    return html;
}

export function avatar(nombre, foto = '', tamano = 'w-10 h-10') {
    if (foto && foto.length > 1) {
        return `<img src="${foto}" alt="${nombre}" class="${tamano} rounded-full object-cover">`;
    }

    const iniciales = nombre.split(' ').map((p) => p[0]).join('').substring(0, 2).toUpperCase();
    const colores = ['bg-blue-600', 'bg-blue-500', 'bg-emerald-600', 'bg-amber-500'];
    const color = colores[nombre.length % colores.length];
    return `<div class="${tamano} ${color} rounded-full flex items-center justify-center text-white font-bold text-sm">${iniciales}</div>`;
}

export function formatoPrecio(monto) {
    return `RD$ ${Number(monto).toLocaleString('es-DO')}`;
}

export function fechaRelativa(fecha) {
    const ahora = new Date();
    const f = new Date(fecha);
    const diff = ahora - f;
    const mins = Math.floor(diff / 60000);
    if (mins < 1) return 'Justo ahora';
    if (mins < 60) return `Hace ${mins} min`;

    const horas = Math.floor(mins / 60);
    if (horas < 24) return `Hace ${horas}h`;

    const dias = Math.floor(horas / 24);
    if (dias < 7) return `Hace ${dias}d`;

    return f.toLocaleDateString('es-DO', { day: 'numeric', month: 'short' });
}

export function badgeDisponibilidad(estado) {
    const map = {
        disponible: '<span class="inline-flex items-center gap-1 text-xs font-medium text-emerald-700 bg-emerald-50 px-2 py-0.5 rounded-full"><i class="fa-solid fa-circle text-[6px]"></i>Disponible</span>',
        ocupado: '<span class="inline-flex items-center gap-1 text-xs font-medium text-amber-700 bg-amber-50 px-2 py-0.5 rounded-full"><i class="fa-solid fa-circle text-[6px]"></i>Ocupado</span>',
        inactivo: '<span class="inline-flex items-center gap-1 text-xs font-medium text-slate-500 bg-slate-100 px-2 py-0.5 rounded-full"><i class="fa-solid fa-circle text-[6px]"></i>Inactivo</span>'
    };
    return map[estado] || map.disponible;
}

function obtenerGradienteCategoria(categoria) {
    const normalizada = (categoria || '')
        .normalize('NFD')
        .replace(/[\u0300-\u036f]/g, '');

    const mapa = {
        Tecnologia: 'midnightblue',
        Hogar: 'cadetblue',
        Diseno: 'midnightblue',
        Fotografia: 'cadetblue',
        Marketing: 'goldenrod',
        Belleza: 'goldenrod',
        Educacion: 'midnightblue'
    };

    return mapa[normalizada] || 'cadetblue';
}

export function cardServicio(s) {
    const imagen = s.imagen_portada
        ? `<img src="${s.imagen_portada}" alt="${s.titulo}" class="service-card-marketplace__image">`
        : `<div class="service-card-marketplace__image service-card-marketplace__image--placeholder" role="img" aria-label="${s.titulo} - ${s.categoria}" style="background:${obtenerGradienteCategoria(s.categoria)}">
                <span class="service-card-marketplace__category-badge">${s.categoria}</span>
                <span class="service-card-marketplace__placeholder-copy">Servicio verificado</span>
           </div>`;

    return `
    <article class="card-servicio service-card-marketplace" data-id="${s.id}">
        <div class="service-card-marketplace__media">
            ${imagen}
            ${s.imagen_portada ? `<span class="service-card-marketplace__category-badge service-card-marketplace__category-badge--floating">${s.categoria}</span>` : ''}
        </div>
        <div class="service-card-marketplace__body">
            <div class="service-card-marketplace__provider">
                ${avatar(s.experto_nombre || 'Experto', s.foto_perfil, 'w-10 h-10')}
                <div class="service-card-marketplace__provider-meta">
                    <span class="service-card-marketplace__provider-name">${s.experto_nombre || 'Experto'}</span>
                    <span class="service-card-marketplace__provider-zone">${s.experto_zona || 'Republica Dominicana'}</span>
                </div>
            </div>
            <h3 class="service-card-marketplace__title">${s.titulo}</h3>
            <div class="service-card-marketplace__rating">
                <span class="service-card-marketplace__stars">${estrellas(s.calificacion_promedio || 0)}</span>
                <span class="service-card-marketplace__rating-value">${Number(s.calificacion_promedio || 0).toFixed(1)}</span>
                <span class="service-card-marketplace__rating-count">(${s.total_calificaciones || 0})</span>
            </div>
            <div class="service-card-marketplace__footer">
                <div class="service-card-marketplace__price-wrap">
                    <span class="service-card-marketplace__price-label">Desde</span>
                    <span class="service-card-marketplace__price">${formatoPrecio(s.precio_base)}</span>
                </div>
                <span class="service-card-marketplace__fav" aria-hidden="true">
                    <i class="fa-regular fa-heart"></i>
                </span>
            </div>
        </div>
    </article>`;
}

export function loader() {
    return '<div class="flex justify-center py-12 col-span-full" role="status" aria-label="Cargando"><div class="w-9 h-9 border-3 border-slate-200 border-t-blue-600 rounded-full" aria-hidden="true"></div></div>';
}
