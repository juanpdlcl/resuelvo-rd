const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const path = require('path');
const fs = require('fs');
const { inicializarDB } = require('./database/init');


const uploadsDir = path.join(__dirname, '..', 'public', 'uploads', 'services');
if (!fs.existsSync(uploadsDir)) {
    fs.mkdirSync(uploadsDir, { recursive: true });
}

try { require('dotenv').config(); } catch (_) {}

const rutasAuth = require('./routes/auth');
const rutasServicios = require('./routes/servicios');
const rutasExpertos = require('./routes/expertos');
const rutasChat = require('./routes/chat');
const rutasReservas = require('./routes/reservas');
const rutasCalificaciones = require('./routes/calificaciones');

const app = express();
const PUERTO = process.env.PORT || 3000;

app.use(helmet({
    contentSecurityPolicy: false,
    crossOriginEmbedderPolicy: false
}));

const limiteGeneral = rateLimit({
    windowMs: 60 * 1000,
    max: 100,
    message: { error: 'Demasiadas peticiones. Intenta de nuevo en un minuto.' },
    standardHeaders: true,
    legacyHeaders: false
});

const limiteAuth = rateLimit({
    windowMs: 60 * 1000,
    max: 10,
    message: { error: 'Demasiados intentos de acceso. Espera un minuto.' },
    standardHeaders: true,
    legacyHeaders: false
});

app.use('/api', limiteGeneral);
app.use('/api/login', limiteAuth);
app.use('/api/registro', limiteAuth);

app.use(cors({
    origin: process.env.CORS_ORIGIN || '*',
    methods: ['GET', 'POST', 'PUT', 'DELETE'],
    allowedHeaders: ['Content-Type', 'Authorization']
}));

app.use(express.json({ limit: '1mb' }));


app.use(express.static(path.join(__dirname, '..', 'public')));
app.use('/assets', express.static(path.join(__dirname, '..', 'assets')));
app.use('/uploads', express.static(path.join(__dirname, '..', 'public', 'uploads')));


app.use('/api', rutasAuth);
app.use('/api/servicios', rutasServicios);
app.use('/api/expertos', rutasExpertos);
app.use('/api/chat', rutasChat);
app.use('/api/reservas', rutasReservas);
app.use('/api/calificaciones', rutasCalificaciones);


app.get('/api/estado', (req, res) => {
    res.json({
        status: 'ok',
        mensaje: 'Servidor Resuelvo RD activo',
        baseDeDatos: 'SQLite (persistente)',
        modoDatos: 'sql',
        seguridad: {
            helmet: 'Headers HTTP seguros activos',
            rateLimiting: 'General: 100/min, Auth: 10/min',
            jwt: 'Autenticacion por token en rutas protegidas',
            passwordHashing: 'bcrypt con salt de 10 rondas',
            inputValidation: 'express-validator en registro/login',
            sqlInjection: 'Queries parametrizadas en todas las consultas'
        }
    });
});


app.use((err, req, res, next) => {
    console.error('[ERROR]', err.message);
    res.status(500).json({ error: 'Error interno del servidor.' });
});

async function iniciar() {
    try {
        await inicializarDB();
        console.log('[SERVER] Base de datos lista.');
        console.log('[SERVER] Seguridad activa: helmet, rate-limit, JWT, bcrypt, express-validator');

        app.listen(PUERTO, () => {
            console.log(`[SERVER] Resuelvo RD corriendo en: http://localhost:${PUERTO}`);
        });
    } catch (error) {
        console.error('[SERVER] Error al iniciar:', error);
        process.exit(1);
    }
}

iniciar();
