
const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { obtenerDB, guardarDB, filaAObjeto, filasAObjetos } = require('../database/init');
const { autenticar } = require('../middleware/auth');
const { upload } = require('../middleware/upload');

function enriquecerServicio(db, servicio) {
    const experto = filaAObjeto(
        db.exec('SELECT nombre, foto_perfil, zona, disponibilidad FROM usuarios WHERE id = ?', [servicio.experto_id])
    );
    const stats = filaAObjeto(
        db.exec('SELECT AVG(puntuacion) as promedio, COUNT(*) as total FROM calificaciones WHERE servicio_id = ?', [servicio.id])
    );
    const promedio = stats && stats.promedio ? Math.round(stats.promedio * 10) / 10 : 0;
    const totalCal = stats ? stats.total : 0;

    const esDestacado = (promedio >= 4.5 && totalCal >= 2) ? 1 : 0;
    return {
        ...servicio,
        destacado: esDestacado,
        experto_nombre: experto ? experto.nombre : 'Experto',
        foto_perfil: experto ? experto.foto_perfil || '' : '',
        experto_zona: experto ? experto.zona : null,
        experto_disponibilidad: experto ? experto.disponibilidad : null,
        calificacion_promedio: promedio,
        total_calificaciones: totalCal
    };
}

router.get('/', (req, res) => {
    const db = obtenerDB();
    const { categoria, busqueda, experto_id } = req.query;
    let query = 'SELECT * FROM servicios WHERE 1=1';
    const params = [];
    if (experto_id) { query += ' AND experto_id = ?'; params.push(Number(experto_id)); }
    if (categoria && categoria !== 'Todos') { query += ' AND categoria = ?'; params.push(categoria); }
    if (busqueda) {
        query += ' AND (titulo LIKE ? OR descripcion LIKE ? OR categoria LIKE ?)';
        const term = `%${busqueda}%`;
        params.push(term, term, term);
    }
    query += ' ORDER BY destacado DESC, fecha_creacion DESC';
    const servicios = filasAObjetos(db.exec(query, params));
    const enriquecidos = servicios.map(s => enriquecerServicio(db, s));
    enriquecidos.sort((a, b) => (b.destacado - a.destacado) || (b.calificacion_promedio - a.calificacion_promedio));
    res.json(enriquecidos);
});

router.get('/:id', (req, res) => {
    const db = obtenerDB();
    const servicio = filaAObjeto(db.exec('SELECT * FROM servicios WHERE id = ?', [Number(req.params.id)]));
    if (!servicio) return res.status(404).json({ error: 'Servicio no encontrado.' });
    const enriquecido = enriquecerServicio(db, servicio);
    enriquecido.multimedia = filasAObjetos(db.exec('SELECT * FROM multimedia WHERE servicio_id = ?', [servicio.id]));
    res.json(enriquecido);
});

router.post('/',
    autenticar,
    upload.array('multimedia', 8),
    (req, res) => {
        const db = obtenerDB();
        const expertoId = req.usuario.id;
        const { titulo, descripcion, categoria, precio_base } = req.body;

        if (!titulo || !descripcion || !categoria || !precio_base) {
            return res.status(400).json({ error: 'Titulo, descripcion, categoria y precio son obligatorios.' });
        }

        db.run(
            'INSERT INTO servicios (experto_id, titulo, descripcion, categoria, precio_base, destacado) VALUES (?, ?, ?, ?, ?, 0)',
            [expertoId, titulo.trim(), descripcion.trim(), categoria, Number(precio_base)]
        );
        guardarDB();

        const nuevo = filaAObjeto(db.exec('SELECT * FROM servicios ORDER BY id DESC LIMIT 1'));

        
        if (req.files && req.files.length) {
            req.files.forEach(file => {
                db.run('INSERT INTO multimedia (servicio_id, tipo_archivo, ruta_archivo) VALUES (?, ?, ?)',
                    [nuevo.id, 'imagen', `/uploads/services/${file.filename}`]);
            });
            guardarDB();
        }

        res.status(201).json({ mensaje: 'Servicio publicado correctamente.', servicio: enriquecerServicio(db, nuevo) });
    }
);

module.exports = router;
