
const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const { obtenerDB, guardarDB, filaAObjeto } = require('../database/init');
const { generarToken, autenticar } = require('../middleware/auth');

function limpiarUsuario(usuario) {
    if (!usuario) return null;
    const { password_hash, ...limpio } = usuario;
    return limpio;
}

function validar(req, res, next) {
    const errores = validationResult(req);
    if (!errores.isEmpty()) {
        return res.status(400).json({ error: errores.array()[0].msg });
    }
    next();
}

router.post('/registro', [
    body('nombre').trim().notEmpty().withMessage('El nombre es obligatorio.')
        .escape(),
    body('email').trim().isEmail().withMessage('Email inválido.')
        .normalizeEmail(),
    body('password').isLength({ min: 4 }).withMessage('La contraseña debe tener al menos 4 caracteres.'),
    body('rol').isIn(['cliente', 'experto']).withMessage('El rol debe ser cliente o experto.'),
    body('telefono').optional().trim().escape(),
    body('zona').optional().trim().escape(),
    body('fotoPerfil').optional().trim(),
    validar
], (req, res) => {
    const db = obtenerDB();
    const { nombre, email, password, rol, telefono, zona, fotoPerfil } = req.body;

    const existente = filaAObjeto(db.exec('SELECT id FROM usuarios WHERE email = ?', [email]));
    if (existente) {
        return res.status(409).json({ error: 'Ya existe una cuenta con ese correo.' });
    }


    const passwordHash = bcrypt.hashSync(password.trim(), 10);

    db.run(
        `INSERT INTO usuarios (nombre, email, password_hash, rol, telefono, zona, foto_perfil)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [nombre, email, passwordHash, rol, telefono || null, zona || null, fotoPerfil || '']
    );
    guardarDB();

    const nuevo = filaAObjeto(
        db.exec('SELECT * FROM usuarios WHERE email = ?', [email])
    );

    const token = generarToken(nuevo);

    res.status(201).json({
        mensaje: 'Cuenta creada exitosamente.',
        token,
        usuario: limpiarUsuario(nuevo)
    });
});

router.post('/login', [
    body('email').trim().isEmail().withMessage('Email inválido.').normalizeEmail(),
    body('password').notEmpty().withMessage('La contraseña es obligatoria.'),
    validar
], (req, res) => {
    const db = obtenerDB();
    const { email, password } = req.body;

    const usuario = filaAObjeto(
        db.exec('SELECT * FROM usuarios WHERE email = ?', [email])
    );

    if (!usuario) {
        return res.status(401).json({ error: 'Credenciales inválidas.' });
    }

    if (!bcrypt.compareSync(password.trim(), usuario.password_hash)) {
        return res.status(401).json({ error: 'Credenciales inválidas.' });
    }

    const token = generarToken(usuario);

    res.json({
        mensaje: 'Acceso concedido.',
        token,
        usuario: limpiarUsuario(usuario)
    });
});

router.get('/perfil', autenticar, (req, res) => {
    const db = obtenerDB();

    const usuario = filaAObjeto(
        db.exec('SELECT * FROM usuarios WHERE id = ?', [req.usuario.id])
    );

    if (!usuario) {
        return res.status(404).json({ error: 'Usuario no encontrado.' });
    }

    res.json(limpiarUsuario(usuario));
});

router.put('/perfil', autenticar, [
    body('nombre').optional().trim().escape(),
    body('telefono').optional().trim().escape(),
    body('zona').optional().trim().escape(),
    body('disponibilidad').optional().isIn(['disponible', 'ocupado', 'inactivo']),
    body('password').optional().isLength({ min: 4 }).withMessage('Mínimo 4 caracteres.'),
], (req, res) => {
    const db = obtenerDB();
    const usuarioId = req.usuario.id;
    const { nombre, telefono, zona, disponibilidad, password } = req.body;

    const campos = [];
    const valores = [];

  
    if (nombre) { campos.push('nombre = ?'); valores.push(nombre); }
    if (telefono) { campos.push('telefono = ?'); valores.push(telefono); }
    if (zona) { campos.push('zona = ?'); valores.push(zona); }
    if (disponibilidad) { campos.push('disponibilidad = ?'); valores.push(disponibilidad); }
    if (password) { campos.push('password_hash = ?'); valores.push(bcrypt.hashSync(password, 10)); }

    if (!campos.length) {
        return res.status(400).json({ error: 'No se enviaron campos para actualizar.' });
    }

    valores.push(usuarioId);
    db.run(`UPDATE usuarios SET ${campos.join(', ')} WHERE id = ?`, valores);
    guardarDB();

    const actualizado = filaAObjeto(
        db.exec('SELECT * FROM usuarios WHERE id = ?', [usuarioId])
    );

    res.json({ mensaje: 'Perfil actualizado.', usuario: limpiarUsuario(actualizado) });
});

module.exports = router;
