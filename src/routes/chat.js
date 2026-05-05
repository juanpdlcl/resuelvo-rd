
const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { obtenerDB, guardarDB, filaAObjeto, filasAObjetos } = require('../database/init');
const { autenticar } = require('../middleware/auth');

router.use(autenticar);

router.get('/', (req, res) => {
    const db = obtenerDB();
    const userId = req.usuario.id;

    const chats = filasAObjetos(db.exec(`
        SELECT
            ch.id, ch.servicio_id, ch.cliente_id, ch.experto_id,
            ch.ultimo_mensaje, ch.fecha_actualizacion,
            s.titulo as servicio_titulo,
            CASE WHEN ch.cliente_id = ? THEN ue.nombre ELSE uc.nombre END as nombre_contacto,
            CASE WHEN ch.cliente_id = ? THEN ue.foto_perfil ELSE uc.foto_perfil END as foto_perfil
        FROM chats ch
        JOIN servicios s ON s.id = ch.servicio_id
        JOIN usuarios uc ON uc.id = ch.cliente_id
        JOIN usuarios ue ON ue.id = ch.experto_id
        WHERE ch.cliente_id = ? OR ch.experto_id = ?
        ORDER BY ch.fecha_actualizacion DESC
    `, [userId, userId, userId, userId]));

    res.json(chats.map(c => ({ ...c, foto_perfil: c.foto_perfil || '' })));
});

router.post('/', [
    body('servicio_id').isNumeric(),
    body('cliente_id').isNumeric(),
    body('experto_id').isNumeric(),
], (req, res) => {
    const db = obtenerDB();
    const { servicio_id, cliente_id, experto_id } = req.body;

    if (!servicio_id || !cliente_id || !experto_id) {
        return res.status(400).json({ error: 'Faltan servicio_id, cliente_id o experto_id.' });
    }

    const existente = filaAObjeto(db.exec(
        'SELECT * FROM chats WHERE servicio_id = ? AND cliente_id = ? AND experto_id = ?',
        [Number(servicio_id), Number(cliente_id), Number(experto_id)]
    ));


    if (existente) return res.json(existente);

    db.run(
        `INSERT INTO chats (servicio_id, cliente_id, experto_id, ultimo_mensaje)
         VALUES (?, ?, ?, 'Chat creado. Ya pueden coordinar el servicio.')`,
        [Number(servicio_id), Number(cliente_id), Number(experto_id)]
    );
    guardarDB();

    const nuevo = filaAObjeto(db.exec('SELECT * FROM chats ORDER BY id DESC LIMIT 1'));
    res.status(201).json(nuevo);
});

router.get('/:chatId/mensajes', (req, res) => {
    const db = obtenerDB();

  
    const chat = filaAObjeto(db.exec('SELECT * FROM chats WHERE id = ?', [Number(req.params.chatId)]));
    if (!chat) return res.status(404).json({ error: 'Chat no encontrado.' });
    if (chat.cliente_id !== req.usuario.id && chat.experto_id !== req.usuario.id) {
        return res.status(403).json({ error: 'No tienes acceso a esta conversación.' });
    }

    const mensajes = filasAObjetos(db.exec(
        'SELECT * FROM mensajes_chat WHERE chat_id = ? ORDER BY fecha_envio ASC, id ASC',
        [Number(req.params.chatId)]
    ));

    res.json(mensajes);
});

router.post('/:chatId/mensajes', [
    body('mensaje').trim().notEmpty().withMessage('El mensaje no puede estar vacío.'),
], (req, res) => {
    const errores = validationResult(req);
    if (!errores.isEmpty()) return res.status(400).json({ error: errores.array()[0].msg });

    const db = obtenerDB();
    const chatId = Number(req.params.chatId);
    const texto = req.body.mensaje.trim();


    const chat = filaAObjeto(db.exec('SELECT * FROM chats WHERE id = ?', [chatId]));
    if (!chat) return res.status(404).json({ error: 'Chat no encontrado.' });
    if (chat.cliente_id !== req.usuario.id && chat.experto_id !== req.usuario.id) {
        return res.status(403).json({ error: 'No tienes acceso a esta conversación.' });
    }

    db.run('INSERT INTO mensajes_chat (chat_id, remitente_id, mensaje) VALUES (?, ?, ?)',
        [chatId, req.usuario.id, texto]);
  
        
    db.run(`UPDATE chats SET ultimo_mensaje = ?, fecha_actualizacion = datetime('now') WHERE id = ?`,
        [texto.substring(0, 255), chatId]);
    guardarDB();

    const nuevo = filaAObjeto(db.exec('SELECT * FROM mensajes_chat ORDER BY id DESC LIMIT 1'));
    res.status(201).json(nuevo);
});

module.exports = router;
