
const initSqlJs = require('sql.js');
const fs = require('fs');
const path = require('path');

const DB_PATH = path.join(__dirname, '..', '..', 'database', 'resuelvo.db');

let db = null;

async function inicializarDB() {
    if (db) return db;

    const SQL = await initSqlJs();
    const dbDir = path.dirname(DB_PATH);
    if (!fs.existsSync(dbDir)) {
        fs.mkdirSync(dbDir, { recursive: true });
    }

    if (fs.existsSync(DB_PATH)) {
        const buffer = fs.readFileSync(DB_PATH);
        db = new SQL.Database(buffer);
        console.log('[DB] Base de datos cargada desde disco.');
    } else {
        db = new SQL.Database();
        console.log('[DB] Base de datos nueva creada.');
    }

    crearTablas();
    guardarDB();
    return db;
}

function crearTablas() {

    db.run(`
        CREATE TABLE IF NOT EXISTS usuarios (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            nombre TEXT NOT NULL,
            email TEXT UNIQUE NOT NULL,
            password_hash TEXT NOT NULL,
            rol TEXT NOT NULL CHECK(rol IN ('cliente', 'experto')) DEFAULT 'cliente',
            telefono TEXT,
            zona TEXT,
            foto_perfil TEXT DEFAULT '',
            disponibilidad TEXT DEFAULT 'disponible' CHECK(disponibilidad IN ('disponible', 'ocupado', 'inactivo')),
            fecha_registro TEXT DEFAULT (datetime('now'))
        )
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS servicios (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            experto_id INTEGER NOT NULL,
            titulo TEXT NOT NULL,
            descripcion TEXT NOT NULL,
            categoria TEXT NOT NULL,
            precio_base REAL NOT NULL DEFAULT 0,
            destacado INTEGER DEFAULT 0,
            fecha_creacion TEXT DEFAULT (datetime('now')),
            FOREIGN KEY (experto_id) REFERENCES usuarios(id)
        )
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS multimedia (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            servicio_id INTEGER NOT NULL,
            tipo_archivo TEXT NOT NULL CHECK(tipo_archivo IN ('imagen', 'video')),
            ruta_archivo TEXT NOT NULL,
            fecha_creacion TEXT DEFAULT (datetime('now')),
            FOREIGN KEY (servicio_id) REFERENCES servicios(id)
        )
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS chats (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            servicio_id INTEGER NOT NULL,
            cliente_id INTEGER NOT NULL,
            experto_id INTEGER NOT NULL,
            ultimo_mensaje TEXT,
            fecha_actualizacion TEXT DEFAULT (datetime('now')),
            FOREIGN KEY (servicio_id) REFERENCES servicios(id),
            FOREIGN KEY (cliente_id) REFERENCES usuarios(id),
            FOREIGN KEY (experto_id) REFERENCES usuarios(id)
        )
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS mensajes_chat (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            chat_id INTEGER NOT NULL,
            remitente_id INTEGER NOT NULL,
            mensaje TEXT NOT NULL,
            fecha_envio TEXT DEFAULT (datetime('now')),
            FOREIGN KEY (chat_id) REFERENCES chats(id),
            FOREIGN KEY (remitente_id) REFERENCES usuarios(id)
        )
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS reservas (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            chat_id INTEGER NOT NULL,
            servicio_id INTEGER NOT NULL,
            cliente_id INTEGER NOT NULL,
            experto_id INTEGER NOT NULL,
            fecha_tentativa TEXT NOT NULL,
            estado TEXT DEFAULT 'pendiente' CHECK(estado IN ('pendiente', 'aceptada', 'completada', 'cancelada')),
            notas TEXT,
            monto_acordado REAL NOT NULL DEFAULT 0,
            fecha_creacion TEXT DEFAULT (datetime('now')),
            FOREIGN KEY (chat_id) REFERENCES chats(id),
            FOREIGN KEY (servicio_id) REFERENCES servicios(id),
            FOREIGN KEY (cliente_id) REFERENCES usuarios(id),
            FOREIGN KEY (experto_id) REFERENCES usuarios(id)
        )
    `);

    db.run(`
        CREATE TABLE IF NOT EXISTS calificaciones (
            id INTEGER PRIMARY KEY AUTOINCREMENT,
            servicio_id INTEGER NOT NULL,
            cliente_id INTEGER NOT NULL,
            experto_id INTEGER NOT NULL,
            puntuacion INTEGER NOT NULL CHECK(puntuacion BETWEEN 1 AND 5),
            comentario TEXT,
            fecha_creacion TEXT DEFAULT (datetime('now')),
            FOREIGN KEY (servicio_id) REFERENCES servicios(id),
            FOREIGN KEY (cliente_id) REFERENCES usuarios(id),
            FOREIGN KEY (experto_id) REFERENCES usuarios(id)
        )
    `);

    console.log('[DB] Tablas verificadas/creadas.');
}

function guardarDB() {
    if (!db) return;
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(DB_PATH, buffer);
}

function obtenerDB() {
    if (!db) throw new Error('La DB no ha sido inicializada. Llama a inicializarDB() primero.');
    return db;
}

function filaAObjeto(resultado) {
    if (!resultado.length || !resultado[0].values.length) return null;
    const columnas = resultado[0].columns;
    const fila = resultado[0].values[0];
    const obj = {};
    columnas.forEach((col, i) => obj[col] = fila[i]);
    return obj;
}

function filasAObjetos(resultado) {
    if (!resultado.length) return [];
    const columnas = resultado[0].columns;
    return resultado[0].values.map(fila => {
        const obj = {};
        columnas.forEach((col, i) => obj[col] = fila[i]);
        return obj;
    });
}

module.exports = { inicializarDB, obtenerDB, guardarDB, filaAObjeto, filasAObjetos };
