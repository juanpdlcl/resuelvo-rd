const API_BASE = '/api';

function getToken() {
    return localStorage.getItem('token');
}

function authHeader() {
    const token = getToken();
    return token ? { Authorization: `Bearer ${token}` } : {};
}

async function request(method, path, body = null, auth = false) {
    const opts = { method, headers: {} };

    if (auth) {
        Object.assign(opts.headers, authHeader());
    }

    if (body instanceof FormData) {
        opts.body = body;
    } else if (body && method !== 'GET') {
        opts.headers['Content-Type'] = 'application/json';
        opts.body = JSON.stringify(body);
    }

    const res = await fetch(`${API_BASE}${path}`, opts);
    const data = await res.json();
    if (!res.ok) throw { status: res.status, ...data };
    return data;
}

export const login = (email, password) => request('POST', '/login', { email, password });
export const registro = (datos) => request('POST', '/registro', datos);
export const getPerfil = () => request('GET', '/perfil', null, true);
export const actualizarPerfil = (datos) => request('PUT', '/perfil', datos, true);

export const getServicios = (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request('GET', `/servicios${qs ? `?${qs}` : ''}`);
};

export const getServicio = (id) => request('GET', `/servicios/${id}`);

export const crearServicio = (datos) => {
    if (datos instanceof FormData) {
        return request('POST', '/servicios', datos, true);
    }
    return request('POST', '/servicios', datos, true);
};

export const getExpertosDestacados = () => request('GET', '/expertos/destacados');
export const getExpertos = (params = {}) => {
    const qs = new URLSearchParams(params).toString();
    return request('GET', `/expertos${qs ? `?${qs}` : ''}`);
};

export const getChats = () => request('GET', '/chat', null, true);
export const crearChat = (servicio_id, cliente_id, experto_id) =>
    request('POST', '/chat', { servicio_id, cliente_id, experto_id }, true);
export const getMensajes = (chatId) => request('GET', `/chat/${chatId}/mensajes`, null, true);
export const enviarMensaje = (chatId, mensaje) =>
    request('POST', `/chat/${chatId}/mensajes`, { mensaje }, true);

export const crearReserva = (datos) => request('POST', '/reservas', datos, true);
export const actualizarReserva = (id, estado) => request('PUT', `/reservas/${id}`, { estado }, true);
export const getReservasChat = (chatId) => request('GET', `/reservas/chat/${chatId}`, null, true);

export const calificar = (datos) => request('POST', '/calificaciones', datos, true);
export const getCalificacionesServicio = (id) => request('GET', `/calificaciones/servicio/${id}`);
export const getCalificacionesExperto = (id) => request('GET', `/calificaciones/experto/${id}`);

export const getEstado = () => request('GET', '/estado');
