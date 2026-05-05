
const express = require('express');
const router = express.Router();
const { body, validationResult } = require('express-validator');
const { obtenerDB, guardarDB, filaAObjeto, filasAObjetos } = require('../database/init');
const { autenticar } = require('../middleware/auth');

router.use(autenticar);

router.get('/chat/:chatId', (req, res) => {
    const db = obtenerDB();
    const chatId = Number(req.params.chatId);

    const chat = filaAObjeto(db.exec('SELECT * FROM chats WHERE id = ?', [chatId]));
    if (!chat) return res.status(404).json({ error: 'Chat no encontrado.' });
    if (chat.cliente_id !== req.usuario.id && chat.experto_id !== req.usuario.id) {
        return res.status(403).json({ error: 'No tienes acceso a este chat.' });
    }

    const reservas = filasAObjetos(db.exec(
        'SELECT * FROM reservas WHERE chat_id = ? ORDER BY id DESC', [chatId]
    ));
    res.json(reservas);
});

router.post('/', [
    body('chat_id').isNumeric(),
    body('servicio_id').isNumeric(),
    body('experto_id').isNumeric(),
    body('fecha_tentativa').notEmpty().withMessage('La fecha es obligatoria.'),
    body('monto_acordado').isNumeric().withMessage('El monto debe ser numérico.'),
    body('notas').optional().trim(),
], (req, res) => {
    const errores = validationResult(req);
    if (!errores.isEmpty()) return res.status(400).json({ error: errores.array()[0].msg });

    const db = obtenerDB();
    const { chat_id, servicio_id, experto_id, fecha_tentativa, monto_acordado, notas } = req.body;

    db.run(
        `INSERT INTO reservas (chat_id, servicio_id, cliente_id, experto_id, fecha_tentativa, monto_acordado, notas)
         VALUES (?, ?, ?, ?, ?, ?, ?)`,
        [Number(chat_id), Number(servicio_id), req.usuario.id, Number(experto_id), fecha_tentativa, Number(monto_acordado), notas || null]
    );
    guardarDB();

    const reserva = filaAObjeto(db.exec('SELECT * FROM reservas ORDER BY id DESC LIMIT 1'));
    res.status(201).json({ mensaje: 'Reserva propuesta correctamente.', reserva });
});

router.put('/:id', (req, res) => {
    const db = obtenerDB();
    const { estado } = req.body;

    // estos son los estados usados por el flujo actual
    const estadosValidos = ['aceptada', 'completada', 'cancelada'];
    if (!estado || !estadosValidos.includes(estado)) {
        return res.status(400).json({ error: `Estado inválido. Debe ser: ${estadosValidos.join(', ')}` });
    }

    const actual = filaAObjeto(db.exec('SELECT * FROM reservas WHERE id = ?', [Number(req.params.id)]));
    if (!actual) return res.status(404).json({ error: 'Reserva no encontrada.' });

    // solo cliente o experto pueden cambiarla
    if (actual.cliente_id !== req.usuario.id && actual.experto_id !== req.usuario.id) {
        return res.status(403).json({ error: 'No tienes permiso para modificar esta reserva.' });
    }

    db.run('UPDATE reservas SET estado = ? WHERE id = ?', [estado, Number(req.params.id)]);
    guardarDB();

    const actualizada = filaAObjeto(db.exec('SELECT * FROM reservas WHERE id = ?', [Number(req.params.id)]));
    res.json({ mensaje: `Reserva actualizada a "${estado}".`, reserva: actualizada });
});

module.exports = router;
