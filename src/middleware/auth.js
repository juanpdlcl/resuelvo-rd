
const jwt = require('jsonwebtoken');

const JWT_SECRET = process.env.JWT_SECRET || 'resuelvo_rd_clave_secreta_2024';
const JWT_EXPIRATION = '24h';

function generarToken(usuario) {
    return jwt.sign(
        { id: usuario.id, email: usuario.email, rol: usuario.rol },
        JWT_SECRET,
        { expiresIn: JWT_EXPIRATION }
    );
}

function autenticar(req, res, next) {
    const header = req.headers.authorization;

    if (!header || !header.startsWith('Bearer ')) {
        return res.status(401).json({ error: 'Acceso denegado. Token no proporcionado.' });
    }

    const token = header.split(' ')[1];

    try {
        const decoded = jwt.verify(token, JWT_SECRET);
        req.usuario = decoded;
        next();
    } catch (error) {
        if (error.name === 'TokenExpiredError') {
            return res.status(401).json({ error: 'Token expirado. Inicia sesión de nuevo.' });
        }
        return res.status(401).json({ error: 'Token inválido.' });
    }
}

function soloRol(...roles) {
    return (req, res, next) => {
        if (!req.usuario) {
            return res.status(401).json({ error: 'No autenticado.' });
        }
        if (!roles.includes(req.usuario.rol)) {
            return res.status(403).json({ error: `Acceso restringido. Se requiere rol: ${roles.join(' o ')}.` });
        }
        next();
    };
}

function autenticarOpcional(req, res, next) {
    const header = req.headers.authorization;

    if (!header || !header.startsWith('Bearer ')) {
        req.usuario = null;
        return next();
    }

    try {
        req.usuario = jwt.verify(header.split(' ')[1], JWT_SECRET);
    } catch (_) {
        req.usuario = null;
    }
    next();
}

module.exports = { generarToken, autenticar, soloRol, autenticarOpcional, JWT_SECRET };
