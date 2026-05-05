
const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { obtenerDB, guardarDB, filaAObjeto, filasAObjetos } = require('../database/init');
const { autenticar } = require('../middleware/auth');

router.post('/', autenticar, [
    body('servicio_id').isNumeric(),
    body('experto_id').isNumeric(),
    body('puntuacion').isInt({ min: 1, max: 5 }).withMessage('Puntuación debe ser entre 1 y 5.'),
    body('comentario').optional().trim().escape(),
], (req, res) => {
    const errores = validationResult(req);
    if (!errores.isEmpty()) return res.status(400).json({ error: errores.array()[0].msg });

    const db = obtenerDB();
    const { servicio_id, experto_id, puntuacion, comentario } = req.body;

    db.run(
        'INSERT INTO calificaciones (servicio_id, cliente_id, experto_id, puntuacion, comentario) VALUES (?, ?, ?, ?, ?)',
        [Number(servicio_id), req.usuario.id, Number(experto_id), Number(puntuacion), comentario || null]
    );
    guardarDB();

    res.status(201).json({ mensaje: 'Gracias por calificar el servicio.' });
});

router.get('/servicio/:id', (req, res) => {
    const db = obtenerDB();
    const id = Number(req.params.id);

    const calificaciones = filasAObjetos(db.exec(`
        SELECT c.puntuacion, c.comentario, c.fecha_creacion, u.nombre as cliente_nombre
        FROM calificaciones c JOIN usuarios u ON c.cliente_id = u.id
        WHERE c.servicio_id = ? ORDER BY c.fecha_creacion DESC
    `, [id]));

    const resumen = filaAObjeto(db.exec(
        'SELECT AVG(puntuacion) as promedio, COUNT(*) as total FROM calificaciones WHERE servicio_id = ?', [id]
    ));

    res.json({
        promedio: resumen && resumen.promedio ? Math.round(resumen.promedio * 10) / 10 : 0,
        total: resumen ? resumen.total : 0,
        calificaciones
    });
});

router.get('/experto/:id', (req, res) => {
    const db = obtenerDB();
    const id = Number(req.params.id);

    const calificaciones = filasAObjetos(db.exec(`
        SELECT c.puntuacion, c.comentario, c.fecha_creacion, u.nombre as cliente_nombre, s.titulo as servicio
        FROM calificaciones c
        JOIN usuarios u ON c.cliente_id = u.id
        JOIN servicios s ON c.servicio_id = s.id
        WHERE c.experto_id = ? ORDER BY c.fecha_creacion DESC
    `, [id]));

    const resumen = filaAObjeto(db.exec(
        'SELECT AVG(puntuacion) as promedio, COUNT(*) as total FROM calificaciones WHERE experto_id = ?', [id]
    ));

    res.json({
        promedio: resumen && resumen.promedio ? Math.round(resumen.promedio * 10) / 10 : 0,
        total: resumen ? resumen.total : 0,
        calificaciones
    });
});

module.exports = router;
