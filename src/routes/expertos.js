
const express = require('express');
const router = express.Router();
const { obtenerDB, filasAObjetos } = require('../database/init');

router.get('/destacados', (req, res) => {
    const db = obtenerDB();

    const expertos = filasAObjetos(db.exec(`
        SELECT
            u.id,
            u.nombre,
            u.foto_perfil,
            u.zona,
            u.disponibilidad,
            COUNT(DISTINCT s.id) as servicios_activos,
            COUNT(c.id) as total_calificaciones,
            COALESCE(AVG(c.puntuacion), 0) as calificacion
        FROM usuarios u
        INNER JOIN servicios s ON s.experto_id = u.id
        LEFT JOIN calificaciones c ON c.experto_id = u.id
        GROUP BY u.id
        HAVING calificacion >= 4.0 AND total_calificaciones >= 1
        ORDER BY calificacion DESC, total_calificaciones DESC
        LIMIT 4
    `));

    const resultado = expertos.map(e => ({
        ...e,
        foto_perfil: e.foto_perfil || '',
        calificacion: Math.round(e.calificacion * 10) / 10
    }));

    res.json(resultado);
});

router.get('/', (req, res) => {
    const db = obtenerDB();
    const { zona } = req.query;

    let query = `
        SELECT
            u.id, u.nombre, u.telefono, u.zona, u.foto_perfil, u.disponibilidad,
            COUNT(DISTINCT s.id) as servicios_activos,
            COUNT(c.id) as total_calificaciones,
            COALESCE(AVG(c.puntuacion), 0) as calificacion
        FROM usuarios u
        INNER JOIN servicios s ON s.experto_id = u.id
        LEFT JOIN calificaciones c ON c.experto_id = u.id
        WHERE 1=1
    `;
    const params = [];

    if (zona) {
        query += ' AND u.zona = ?';
        params.push(zona);
    }

    query += ' GROUP BY u.id ORDER BY calificacion DESC';

    const expertos = filasAObjetos(db.exec(query, params));

    res.json(expertos.map(e => ({
        ...e,
        foto_perfil: e.foto_perfil || '',
        calificacion: Math.round(e.calificacion * 10) / 10
    })));
});

module.exports = router;
