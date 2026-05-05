
const TOKEN_KEY = 'token';
const USER_KEY = 'usuario';

export function guardarSesion(token, usuario) {
    localStorage.setItem(TOKEN_KEY, token);
    localStorage.setItem(USER_KEY, JSON.stringify(usuario));
}

export function cerrarSesion() {
    localStorage.removeItem(TOKEN_KEY);
    localStorage.removeItem(USER_KEY);
    window.location.href = '/';
}

export function getToken() {
    return localStorage.getItem(TOKEN_KEY);
}

export function getUsuario() {
    const raw = localStorage.getItem(USER_KEY);
    if (!raw) return null;
    try { return JSON.parse(raw); }
    catch { return null; }
}

export function estaLogueado() {
    const token = getToken();
    if (!token) return false;

    try {
        const payload = JSON.parse(atob(token.split('.')[1]));
        return payload.exp * 1000 > Date.now();
    } catch {
        return false;
    }
}

export function esExperto() {
    const u = getUsuario();
    return u && u.rol === 'experto';
}

export function esCliente() {
    const u = getUsuario();
    return u && u.rol === 'cliente';
}

export function requiereAuth(redirigirA = '/pages/login.html') {
    if (!estaLogueado()) {
        window.location.href = redirigirA;
        return false;
    }
    return true;
}
