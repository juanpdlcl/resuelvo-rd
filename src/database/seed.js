
const { inicializarDB, obtenerDB, guardarDB } = require('./init');
const bcrypt = require('bcryptjs');

async function seed() {
    await inicializarDB();
    const db = obtenerDB();

    console.log('[SEED] Limpiando tablas...');
    db.run('DELETE FROM calificaciones');
    db.run('DELETE FROM reservas');
    db.run('DELETE FROM mensajes_chat');
    db.run('DELETE FROM chats');
    db.run('DELETE FROM multimedia');
    db.run('DELETE FROM servicios');
    db.run('DELETE FROM usuarios');

    db.run('DELETE FROM sqlite_sequence');

    const hash = bcrypt.hashSync('123456', 10);

    console.log('[SEED] Creando usuarios...');
    const usuarios = [

        ['Ana Pérez', 'ana@resuelvord.com', hash, 'cliente', '809-555-0001', 'Distrito Nacional', '', 'disponible'],

        ['Carlos Mendoza', 'carlos@resuelvord.com', hash, 'experto', '809-555-0002', 'Distrito Nacional', '', 'disponible'],

        ['María Santos', 'maria@resuelvord.com', hash, 'experto', '809-555-0003', 'Santiago', '', 'disponible'],

        ['Roberto Díaz', 'roberto@resuelvord.com', hash, 'experto', '809-555-0004', 'Santo Domingo Este', '', 'ocupado'],

        ['Luis Fernández', 'luis@resuelvord.com', hash, 'cliente', '809-555-0005', 'Santo Domingo Norte', '', 'disponible'],

        ['Carmen Vega', 'carmen@resuelvord.com', hash, 'cliente', '809-555-0006', 'La Romana', '', 'disponible'],
    ];

    const stmtU = db.prepare('INSERT INTO usuarios (nombre, email, password_hash, rol, telefono, zona, foto_perfil, disponibilidad) VALUES (?, ?, ?, ?, ?, ?, ?, ?)');
    usuarios.forEach(u => { stmtU.run(u); });
    stmtU.free();

    console.log('[SEED] Creando servicios...');
    const servicios = [

        [2, 'Soporte técnico a domicilio', 'Instalación de software, solución de fallas, limpieza y optimización de computadoras y laptops.', 'Tecnología', 1500, 0],
        [2, 'Instalación de cámaras WiFi y NVR', 'Configuración completa de cámaras, aplicación móvil y pruebas de grabación para hogar o negocio.', 'Tecnología', 4500, 0],
        [2, 'Gestión mensual de redes sociales', 'Calendario de contenido, diseño de publicaciones, copies y análisis inicial para impulsar tu marca.', 'Marketing', 8000, 0],

        [3, 'Diseño de logo y branding básico', 'Logo profesional, propuesta visual y piezas base para lanzar tu marca con una imagen sólida.', 'Diseño', 3500, 0],
        [3, 'Sesión fotográfica de productos', 'Fotos optimizadas para catálogo, ecommerce y redes sociales con edición incluida.', 'Fotografía', 4000, 0],

        [4, 'Reparación eléctrica residencial', 'Cambio de breakers, tomacorrientes, lámparas, abanicos y revisión general del sistema eléctrico.', 'Hogar', 2200, 0],
        [4, 'Plomería general', 'Reparación de fugas, instalación de grifos, tanques y destape de tuberías.', 'Hogar', 1800, 0],
        [4, 'Pintura residencial interior y exterior', 'Preparación de superficies, aplicación de pintura, acabados y limpieza. Materiales no incluidos.', 'Hogar', 3000, 0],
    ];

    const stmtS = db.prepare('INSERT INTO servicios (experto_id, titulo, descripcion, categoria, precio_base, destacado) VALUES (?, ?, ?, ?, ?, ?)');
    servicios.forEach(s => { stmtS.run(s); });
    stmtS.free();

    console.log('[SEED] Creando chats y mensajes...');

    db.run(`INSERT INTO chats (servicio_id, cliente_id, experto_id, ultimo_mensaje, fecha_actualizacion)
            VALUES (1, 1, 2, 'Mañana a las 10:00 a.m. me queda bien.', datetime('now'))`);

    const mensajesChat1 = [
        [1, 1, 'Hola, necesito ayuda con una laptop que está muy lenta.'],
        [1, 2, 'Claro, puedo revisarla hoy en la tarde o mañana en la mañana.'],
        [1, 1, 'Perfecto, ¿mañana a las 10:00 a.m. te funciona?'],
        [1, 2, 'Mañana a las 10:00 a.m. me queda bien.'],
    ];

    const stmtMsg = db.prepare('INSERT INTO mensajes_chat (chat_id, remitente_id, mensaje) VALUES (?, ?, ?)');
    mensajesChat1.forEach(m => { stmtMsg.run(m); });

    db.run(`INSERT INTO chats (servicio_id, cliente_id, experto_id, ultimo_mensaje, fecha_actualizacion)
            VALUES (6, 5, 4, 'Le envío la dirección por aquí.', datetime('now'))`);

    const mensajesChat2 = [
        [2, 5, 'Buenas tardes, necesito cambiar unos breakers que están fallando.'],
        [2, 4, 'Buenas, ¿cuántos breakers son y de cuántos amperios?'],
        [2, 5, 'Son 3 breakers de 20 amperios.'],
        [2, 4, 'Perfecto, puedo ir el sábado temprano. ¿Me confirma la dirección?'],
        [2, 5, 'Le envío la dirección por aquí.'],
    ];
    mensajesChat2.forEach(m => { stmtMsg.run(m); });
    stmtMsg.free();

    console.log('[SEED] Creando calificaciones...');
    const calificaciones = [

        [1, 1, 2, 5, 'Excelente servicio, la laptop quedó como nueva.'],
        [1, 5, 2, 4, 'Muy puntual y profesional.'],
        [1, 6, 2, 5, 'Resolvió todo en menos de una hora.'],
        [2, 1, 2, 5, 'Quedaron todas las cámaras funcionando perfecto.'],
        [3, 5, 2, 4, 'Muy buena estrategia de redes, se nota el aumento de seguidores.'],

        [4, 1, 3, 5, 'Me encantó el branding, superó mis expectativas.'],
        [4, 6, 3, 5, 'Diseño muy profesional y moderno.'],
        [5, 5, 3, 5, 'Fotos excelentes para mi tienda online.'],

        [6, 1, 4, 5, 'Rápido y profesional, arregló todo el sistema eléctrico.'],
        [6, 6, 4, 4, 'Buen trabajo, aunque tardó un poco.'],
        [7, 1, 4, 5, 'Arregló la fuga rápidamente, muy recomendado.'],
    ];

    const stmtCal = db.prepare('INSERT INTO calificaciones (servicio_id, cliente_id, experto_id, puntuacion, comentario) VALUES (?, ?, ?, ?, ?)');
    calificaciones.forEach(c => { stmtCal.run(c); });
    stmtCal.free();

    console.log('[SEED] Creando reservas...');
    db.run(`INSERT INTO reservas (chat_id, servicio_id, cliente_id, experto_id, fecha_tentativa, estado, notas, monto_acordado)
            VALUES (1, 1, 1, 2, datetime('now', '+1 day'), 'aceptada', 'Laptop HP Pavilion, revisar ventilador y formatear.', 1500)`);

    db.run(`INSERT INTO reservas (chat_id, servicio_id, cliente_id, experto_id, fecha_tentativa, estado, notas, monto_acordado)
            VALUES (2, 6, 5, 4, datetime('now', '+3 days'), 'pendiente', '3 breakers de 20A, casa de dos niveles.', 2800)`);

    guardarDB();

    console.log('[SEED] Datos insertados correctamente.');
    console.log('[SEED] Resumen:');
    console.log(`  - ${usuarios.length} usuarios`);
    console.log(`  - ${servicios.length} servicios`);
    console.log(`  - 2 chats con ${mensajesChat1.length + mensajesChat2.length} mensajes`);
    console.log(`  - ${calificaciones.length} calificaciones`);
    console.log(`  - 2 reservas`);
    console.log('[SEED] Credenciales (password: 123456):');
    console.log('  Ana Pérez:        ana@resuelvord.com');
    console.log('  Carlos Mendoza:   carlos@resuelvord.com');
    console.log('  María Santos:     maria@resuelvord.com');
    console.log('  Roberto Díaz:     roberto@resuelvord.com');
    console.log('  Luis Fernández:   luis@resuelvord.com');
    console.log('  Carmen Vega:      carmen@resuelvord.com');
}

seed().catch(err => {
    console.error('[SEED] Error:', err);
    process.exit(1);
});
