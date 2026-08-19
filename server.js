// Variables iniciales para conexiones con express y ejecucion de node.

const express = require('express'); // framework pa mis API y comunicacion con DB
const cors = require('cors'); // libreria para comunicacion libre e ignorar la seguridad 
const pool = require('./db'); // Conexion de la base de datos.
require('dotenv').config(); // El .env de abajo pa las variables hidden.

const app = express(); // variable pa usar la comunicacion de express como app
app.use(cors());
app.use(express.json());
app.use(express.static('public'));

// SCHOOL YEAR
// Leer todos los school year
// GET del school year
app.get('/api/school-year', async (req, res) => {
    try {
        const result = await pool.query("SELECT * FROM school_year ORDER BY id_year DESC");
        
        // Si resultado es un array y el primer elemento también es un array, el primer elemento. la razon de esto es el problema con obtener los datos de la consulta que le mando a sql, me devuelve 2 arrays y eso no es lo que requiero.

        let rawData = result;
        if (Array.isArray(result) && Array.isArray(result[0])) {
            rawData = result[0];
        }

        // Esta parte para entrega limpias ignorando los metadatos y demas para solo obtener el resultado puro.
        const cleanRows = Array.isArray(rawData) 
            ? rawData.filter(item => item && typeof item === 'object' && !item._buf && !item.fieldCount)
            : [];

        console.log("Datos limpios enviados al cliente:", cleanRows); // Mírame en la terminal de Node
        res.json(cleanRows);
    } catch (err) {
        console.error("Error crítico en GET /api/school-year:", err);
        res.status(500).json({ error: 'Error al obtener los años escolares' });
    }
});

// Post para crear un nuevo school year
app.post('/api/school-year', async (req, res) => {
    const { nombre, fecha_inicio, fecha_fin } = req.body;
    try {
        const [result] = await pool.query(
            "INSERT INTO school_year (nombre, fecha_inicio, fecha_fin, estado) VALUES (?, ?, ?, 1)",
            [nombre, fecha_inicio, fecha_fin]
        );
        res.json({ message: 'Año escolar guardado', id: result.insertId });
    } catch (err) {
        console.error(err);
        res.status(500).json({ error: 'Error al guardar el año escolar' });
    }
});

// Delete del school year

// RUTA PARA ELIMINAR UN AÑO ESCOLAR
app.delete('/api/school-year/:id', async (req, res) => {
    try {
        const id = req.params.id;
        
        // 1. Verificar si hay inscripciones antes de borrar
        const [inscripciones] = await pool.query("SELECT * FROM inscripciones WHERE id_year = ?", [id]);
        if (inscripciones.length > 0) {
            return res.status(400).json({ 
                error: 'No se puede eliminar este año escolar porque ya tiene estudiantes inscritos.' 
            });
        }

        // Si está libre, se procede a borrar el respectivo school year
        const [resultado] = await pool.query("DELETE FROM school_year WHERE id_year = ?", [id]);
        
        if (resultado.affectedRows === 0) {
            return res.status(404).json({ error: 'El año escolar no existe' });
        }
        
        res.status(200).json({ message: 'Año escolar eliminado correctamente' });
    } catch (error) {
        console.error("Error al eliminar el año escolar:", error);
        res.status(500).json({ error: 'Error interno del servidor al eliminar' });
    }
});

// ESTRUCTURA ACADÉMICA (Niveles y Grados)

// || TANDAS ||
// 1. Obtener Tandas (Para el select que tengo en html)
app.get('/api/tandas', async (req, res) => {
    try {
        const result = await pool.query("SELECT * FROM tandas WHERE estado = 1");
        
        let rawData = result;
        if (Array.isArray(result) && Array.isArray(result[0])) {
            rawData = result[0];
        }

        const cleanRows = Array.isArray(rawData) 
            ? rawData.filter(item => item && typeof item === 'object' && !item._buf && !item.fieldCount)
            : [];

        console.log("Tandas limpias enviadas al cliente:", cleanRows); // Mírame en la consola de Node
        res.json(cleanRows);
    } catch (err) {
        console.error("Error al obtener tandas:", err);
        res.status(500).json({ error: 'Error' });
    }
});

// || NIVELES ||

// 2. Get para obtener y Crear Niveles
app.get('/api/niveles', async (req, res) => {
    try {

        const [rows] = await pool.query(`
            SELECT n.id_nivel, n.nombre, n.descripcion, t.nombre as tanda_nombre 
            FROM niveles n 
            LEFT JOIN tandas t ON n.id_tanda = t.id_tanda 
            WHERE n.estado = 1
        `);
        res.json(rows);
    } catch (err) {
        console.error("Error en GET /api/niveles:", err);
        res.status(500).json({ error: 'Error al obtener niveles' });
    }
});

app.post('/api/niveles', async (req, res) => {
    const { id_tanda, nombre, descripcion } = req.body;
    let conn;
    try {
        conn = await pool.getConnection();
        await conn.query(
            "INSERT INTO niveles (id_tanda, nombre, descripcion, estado) VALUES (?, ?, ?, 1)",
            [id_tanda, nombre, descripcion]
        );
        res.json({ message: 'Nivel creado' });
    } catch (err) {
        res.status(500).json({ error: 'Error' });
    } finally {
        if (conn) conn.release();
    }
});

// || GRADOS ||

// 3. Obtener y Crear Grados
app.get('/api/grados', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT g.id_grado, g.nombre, n.nombre as nivel_nombre 
            FROM grados g 
            LEFT JOIN niveles n ON g.id_nivel = n.id_nivel 
            WHERE g.estado = 1
        `);
        res.json(rows);
    } catch (err) {
        console.error("Error en GET /api/grados:", err);
        res.status(500).json({ error: 'Error al obtener grados' });
    }
});

app.post('/api/grados', async (req, res) => {
    const { id_nivel, nombre } = req.body;
    let conn;
    try {
        conn = await pool.getConnection();
        await conn.query(
            "INSERT INTO grados (id_nivel, nombre, estado) VALUES (?, ?, 1)",
            [id_nivel, nombre]
        );
        res.json({ message: 'Grado creado' });
    } catch (err) {
        res.status(500).json({ error: 'Error' });
    } finally {
        if (conn) conn.release();
    }
});

// || MATERIAS ||
// Get para obtener las materias creadas
// Obtener materias
app.get('/api/materias', async (req, res) => {
    try {
        const [rows] = await pool.query("SELECT * FROM materias WHERE estado = 1");
        res.json(rows);
    } catch (err) {
        console.error("Error al obtener materias:", err);
        res.status(500).json({ error: 'Error al obtener materias' });
    }
});

// Post para crear las materias 
// Agregar materias
app.post('/api/materias', async (req, res) => {
    const { nombre, description } = req.body;
    let conn;
    try {
        conn = await pool.getConnection();
        await conn.query(
            "INSERT INTO materias (nombre, description, estado) VALUES (?, ?, 1)",
            [nombre, description]
        );
        res.json({ message: 'Materia creada con éxito' });
    } catch (err) {
        res.status(500).json({ error: 'Error al guardar la materia' });
    } finally {
        if (conn) conn.release();
    }
});

// Put de materias
// Actualizar materia
app.put('/api/materias/:id', async (req, res) => {
    try {
        const { nombre, description } = req.body;
        const id = req.params.id;
        
        await pool.query("UPDATE materias SET nombre = ?, description = ? WHERE id_materia = ?", 
            [nombre, description, id]);
            
        res.json({ message: 'Materia actualizada correctamente' });
    } catch (error) {
        console.error("Error al actualizar materia:", error);
        res.status(500).json({ error: 'Error al actualizar' });
    }
});


// Delete de materias
// Eliminar materia
app.delete('/api/materias/:id', async (req, res) => {
    try {
        const id = req.params.id;
        await pool.query("DELETE FROM materias WHERE id_materia = ?", [id]);
        res.json({ message: 'Materia eliminada correctamente' });
    } catch (error) {
        console.error("Error al eliminar materia:", error);
        res.status(500).json({ error: 'No se puede eliminar porque tiene calificaciones asociadas.' });
    }
});


// || MAESTROS o PROFESORES ||
// get de maestros
// Obtener maestros registrados
app.get('/api/maestros', async (req, res) => {
    try {
        const [rows] = await pool.query("SELECT * FROM maestros WHERE estado = 1");
        res.json(rows);
    } catch (err) {
        console.error("Error al obtener maestros:", err);
        res.status(500).json({ error: 'Error al obtener maestros' });
    }
});

app.post('/api/maestros', async (req, res) => {
    const { nombre, apellido, documento, telefono, correo, especialidad } = req.body;
    let conn;
    try {
        conn = await pool.getConnection();
        await conn.query(
            "INSERT INTO maestros (nombre, apellido, documento, telefono, correo, especialidad, estado) VALUES (?, ?, ?, ?, ?, ?, 1)",
            [nombre, apellido, documento, telefono, correo, especialidad]
        );
        res.json({ message: 'Maestro registrado con éxito' });
    } catch (err) {
        res.status(500).json({ error: 'Error al registrar el maestro' });
    } finally {
        if (conn) conn.release();
    }
});

// Put de maestros
// Actualizar profesor
app.put('/api/maestros/:id', async (req, res) => {
    try {
        const { nombre, apellido, documento, telefono, correo, especialidad } = req.body;
        const id = req.params.id;
        
        await pool.query(
            "UPDATE maestros SET nombre = ?, apellido = ?, documento = ?, telefono = ?, correo = ?, especialidad = ? WHERE id_maestro = ?", 
            [nombre, apellido, documento, telefono, correo, especialidad, id]
        );
        
        res.json({ message: 'Maestro actualizado correctamente' });
    } catch (error) {
        console.error("Error al actualizar maestro:", error);
        res.status(500).json({ error: 'Error al actualizar el maestro' });
    }
});

// Delete de maestros
// Eliminar profesor
app.delete('/api/maestros/:id', async (req, res) => {
    try {
        const id = req.params.id;
        await pool.query("DELETE FROM maestros WHERE id_maestro = ?", [id]);
        res.json({ message: 'Maestro eliminado correctamente' });
    } catch (error) {
        console.error("Error al eliminar maestro:", error);
        res.status(500).json({ error: 'No se puede eliminar porque tiene registros asociados.' });
    }
});


// || SECCIONES ||
// Get de secciones
// Obtener secciones , get para obtener secciones (con Grado y Maestro Encargado)
app.get('/api/secciones', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT s.id_seccion, s.nombre AS seccion_nombre, s.id_grado, 
                   g.nombre AS grado_nombre,
                   m.id_maestro, m.nombre AS maestro_nombre, m.apellido AS maestro_apellido
            FROM secciones s
            JOIN grados g ON s.id_grado = g.id_grado
            LEFT JOIN maestros m ON s.id_maestro = m.id_maestro
            WHERE s.estado = 1
        `);
        res.json(rows);
    } catch (err) {
        console.error("Error al obtener secciones:", err);
        res.status(500).json({ error: 'Error al obtener secciones' });
    }
});

// Post de secciones
// Registro de seccion 
// post de registro de sección (con profesor encargado no fijo para todas las materias)
app.post('/api/secciones', async (req, res) => {
    const { id_grado, nombre, id_maestro } = req.body;
    try {
        await pool.query(
            "INSERT INTO secciones (id_grado, nombre, id_maestro, estado) VALUES (?, ?, ?, 1)",
            [id_grado, nombre, id_maestro || null]
        );
        res.json({ message: 'Sección creada con éxito' });
    } catch (err) {
        console.error("Error al crear sección:", err);
        res.status(500).json({ error: 'Error al guardar la sección' });
    }
});

// Put de secciones
// Actualizar Seccion
app.put('/api/secciones/:id', async (req, res) => {
    try {
        const { nombre, id_grado, id_maestro } = req.body;
        const id = req.params.id;
        
        await pool.query(
            "UPDATE secciones SET nombre = ?, id_grado = ?, id_maestro = ? WHERE id_seccion = ?", 
            [nombre, id_grado, id_maestro, id]
        );
        res.json({ message: 'Sección actualizada correctamente' });
    } catch (error) {
        console.error("Error al actualizar sección:", error);
        res.status(500).json({ error: 'Error al actualizar' });
    }
});

// Delete de secciones
// Eliminar Seccion
app.delete('/api/secciones/:id', async (req, res) => {
    try {
        const id = req.params.id;
        await pool.query("DELETE FROM secciones WHERE id_seccion = ?", [id]);
        res.json({ message: 'Sección eliminada correctamente' });
    } catch (error) {
        console.error("Error al eliminar sección:", error);
        res.status(500).json({ error: 'No se pudo eliminar, tiene registros asociados.' });
    }
});

// || ESTUDIANTES ||

// Get de estudiantes
// Obtener Estudiantes (con el nombre del tutor mediante JOIN)
app.get('/api/estudiantes', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT e.*, t.nombre as tutor_nombre, t.apellido as tutor_apellido, t.parentesco 
            FROM estudiantes e
            LEFT JOIN estudiante_tutor et ON e.id_estudiante = et.id_estudiante
            LEFT JOIN tutores t ON et.id_tutor = t.id_tutor
            WHERE e.estado = 1
        `);
        res.json(rows);
    } catch (err) {
        console.error("Error al obtener estudiantes:", err);
        res.status(500).json({ error: 'Error al obtener estudiantes' });
    }
});

// Post de estudiante
// Registrar Estudiante con su Tutor
app.post('/api/estudiantes', async (req, res) => {
    const { nombre, apellido, fecha_nacimiento, sexo, documento, direccion, telefono, correo, id_tutor } = req.body;
    
    const connection = await pool.getConnection();
    try {
        await connection.beginTransaction();

        // 1. Insertar estudiante
        const [result] = await connection.query(
            `INSERT INTO estudiantes (nombre, apellido, fecha_nacimiento, sexo, documento, direccion, telefono, correo, estado) 
             VALUES (?, ?, ?, ?, ?, ?, ?, ?, 1)`,
            [nombre, apellido, fecha_nacimiento, sexo, documento, direccion, telefono, correo]
        );

        const id_estudiante = result.insertId;

        // 2. Si seleccionó un tutor, vincularlo en la tabla de relacion del estudiante y el padre o tutor.
        if (id_tutor) {
            await connection.query(
                `INSERT INTO estudiante_tutor (id_estudiante, id_tutor) VALUES (?, ?)`,
                [id_estudiante, id_tutor]
            );
        }

        await connection.commit();
        connection.release();
        res.json({ message: 'Estudiante y tutor registrados con éxito' });
    } catch (err) {
        await connection.rollback();
        connection.release();
        console.error("Error al registrar estudiante y tutor:", err);
        res.status(500).json({ error: 'Error al registrar el estudiante' });
    }
});

// Put de estudiantes
// Actualizar estudiante
app.put('/api/estudiantes/:id', async (req, res) => {
    try {
        const { nombre, apellido, fecha_nacimiento, sexo, documento, telefono, correo, direccion, id_tutor } = req.body;
        const id = req.params.id;
        
        const fechaValida = (!fecha_nacimiento || fecha_nacimiento === "") ? null : fecha_nacimiento;

        // 1. Actualizar datos básicos del estudiante (sin id_tutor)
        await pool.query(
            "UPDATE estudiantes SET nombre=?, apellido=?, fecha_nacimiento=?, sexo=?, documento=?, telefono=?, correo=?, direccion=? WHERE id_estudiante=?",
            [nombre, apellido, fechaValida, sexo, documento, telefono, correo, direccion, id]
        );

        if (id_tutor && id_tutor !== "null" && id_tutor !== "") {
            // Verificamos si ya tiene un registro previo
            const [relacionExistente] = await pool.query(
                "SELECT * FROM estudiante_tutor WHERE id_estudiante = ?", 
                [id]
            );

            if (relacionExistente.length > 0) {
                // Si ya existe, lo actualizamos
                await pool.query(
                    "UPDATE estudiante_tutor SET id_tutor = ? WHERE id_estudiante = ?",
                    [id_tutor, id]
                );
            } else {
                // Si no existe, lo insertamos
                await pool.query(
                    "INSERT INTO estudiante_tutor (id_estudiante, id_tutor) VALUES (?, ?)",
                    [id, id_tutor]
                );
            }
        } else {
            await pool.query("DELETE FROM estudiante_tutor WHERE id_estudiante = ?", [id]);
        }

        res.json({ message: 'Estudiante y tutor actualizados correctamente' });
    } catch (error) {
        console.error("DETALLE DEL ERROR MYSQL:", error);
        res.status(500).json({ error: error.message });
    }
});

// Delete de estudiantes
// Eliminar estudiante
app.delete('/api/estudiantes/:id', async (req, res) => {
    try {
        const id = req.params.id;

        // Borrar de la tabla de inscripciones si tiene registros asociados
        await pool.query("DELETE FROM inscripciones WHERE id_estudiante = ?", [id]);

        // Borrar de la tabla intermedia de tutores
        await pool.query("DELETE FROM estudiante_tutor WHERE id_estudiante = ?", [id]);

        await pool.query("DELETE FROM estudiantes WHERE id_estudiante = ?", [id]);

        res.json({ message: 'Estudiante y sus dependencias eliminados correctamente' });
    } catch (error) {
        console.error("Error al eliminar estudiante:", error);
        res.status(500).json({ error: 'No se pudo eliminar el estudiante' });
    }
});

// || TUTORES ||

// || GET DE LOS TUTORES ||
// Obtener Tutores
app.get('/api/tutores', async (req, res) => {
    try {
        const [rows] = await pool.query("SELECT * FROM tutores WHERE estado = 1");
        res.json(rows);
    } catch (err) {
        console.error("Error al obtener tutores:", err);
        res.status(500).json({ error: 'Error al obtener tutores' });
    }
});


// || POST DE LOS TUTORES ||
// Registrar Tutor
app.post('/api/tutores', async (req, res) => {
    const { nombre, apellido, parentesco, telefono, correo, direccion } = req.body;
    try {
        await pool.query(
            `INSERT INTO tutores (nombre, apellido, parentesco, telefono, correo, direccion, estado) 
             VALUES (?, ?, ?, ?, ?, ?, 1)`,
            [nombre, apellido, parentesco, telefono, correo, direccion]
        );
        res.json({ message: 'Tutor registrado con éxito' });
    } catch (err) {
        console.error("Error al registrar tutor:", err);
        res.status(500).json({ error: 'Error al registrar el tutor' });
    }
});

// Put de tutores
// Actualizar tutor
app.put('/api/tutores/:id', async (req, res) => {
    try {
        const { nombre, apellido, parentesco, documento, telefono, telefono_secundario, correo, direccion } = req.body;
        const id = req.params.id;
        
        await pool.query(
            "UPDATE tutores SET nombre=?, apellido=?, parentesco=?, documento=?, telefono=?, telefono_secundario=?, correo=?, direccion=? WHERE id_tutor=?",
            [nombre, apellido, parentesco, documento, telefono, telefono_secundario, correo, direccion, id]
        );
        res.json({ message: 'Tutor actualizado correctamente' });
    } catch (error) {
        console.error("Error al actualizar tutor:", error);
        res.status(500).json({ error: 'Error al actualizar' });
    }
});

// Delete de tutores
// Eliminar tutor 
app.delete('/api/tutores/:id', async (req, res) => {
    try {
        const id = req.params.id;

        await pool.query("DELETE FROM estudiante_tutor WHERE id_tutor = ?", [id]);

        await pool.query("DELETE FROM tutores WHERE id_tutor = ?", [id]);
        
        res.json({ message: 'Tutor eliminado correctamente' });
    } catch (error) {
        console.error("Error al eliminar tutor:", error);
        res.status(500).json({ error: 'No se pudo eliminar el tutor' });
    }
});


// || INSCRIPCIONES ||
// Get de las inscripciones
// Obtener Inscripciones 
app.get('/api/inscripciones', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT i.id_inscripcion, 
                   e.nombre as estudiante_nombre, e.apellido as estudiante_apellido,
                   s.nombre as seccion_nombre,
                   y.nombre as year_nombre,
                   i.fecha_inscripcion
            FROM inscripciones i
            JOIN estudiantes e ON i.id_estudiante = e.id_estudiante
            JOIN secciones s ON i.id_seccion = s.id_seccion
            JOIN school_year y ON i.id_year = y.id_year
        `);
        res.json(rows);
    } catch (err) {
        console.error("Error al obtener inscripciones:", err);
        res.status(500).json({ error: 'Error al obtener inscripciones' });
    }
});

// || POST DE LAS INSCRIPCIONES EN SECCIONES ||
app.post('/api/inscripciones', async (req, res) => {
    const { id_estudiante, id_seccion, id_year } = req.body;
    try {
        await pool.query(
            `INSERT INTO inscripciones (id_estudiante, id_seccion, id_year, fecha_inscripcion) 
             VALUES (?, ?, ?, CURDATE())`,
            [id_estudiante, id_seccion, id_year]
        );
        res.json({ message: '¡Estudiante inscrito con éxito!' });
    } catch (err) {
        console.error("Error al registrar inscripción:", err);
        res.status(500).json({ error: 'Error al procesar la inscripción' });
    }
});

// || CALIFICACIONES ||
// Get de las calificaciones
// Obtener todas las calificaciones 
app.get('/api/calificaciones', async (req, res) => {
    try {
        const [rows] = await pool.query(`
            SELECT c.id_calificacion, c.periodo, c.calificacion, c.literal, c.observacion,
                   e.id_estudiante, e.nombre as estudiante_nombre, e.apellido as estudiante_apellido,
                   mat.id_materia, mat.nombre as materia_nombre
            FROM calificaciones c
            JOIN estudiantes e ON c.id_estudiante = e.id_estudiante
            JOIN materias mat ON c.id_materia = mat.id_materia
            ORDER BY c.id_calificacion DESC
        `);
        res.json(rows);
    } catch (err) {
        console.error("Error al obtener calificaciones:", err);
        res.status(500).json({ error: 'Error al obtener calificaciones' });
    }
});

// || POST DE LAS CALIFICACIONES EN SECCIONES ||
// Registrar o actualizar una calificación
app.post('/api/calificaciones', async (req, res) => {
    const { id_estudiante, id_materia, periodo, calificacion, literal, observacion } = req.body;
    try {
        await pool.query(
            `INSERT INTO calificaciones (id_estudiante, id_materia, periodo, calificacion, literal, observacion) 
             VALUES (?, ?, ?, ?, ?, ?)`,
            [id_estudiante, id_materia, periodo, calificacion, literal || null, observacion || null]
        );
        res.json({ message: 'Calificación registrada con éxito' });
    } catch (err) {
        console.error("Error al registrar calificación:", err);
        res.status(500).json({ error: 'Error al guardar la calificación' });
    }
});

// || GET DE LAS CALIFICACIONES EN SECCIONES MODULO DE SECCIONES ||
// Obtener estudiantes por sección (para el módulo de calificaciones)
app.get('/api/estudiantes/seccion/:id_seccion', async (req, res) => {
    const { id_seccion } = req.params;
    try {
        const [rows] = await pool.query(`
            SELECT e.id_estudiante, e.nombre, e.apellido, e.documento
            FROM inscripciones i
            JOIN estudiantes e ON i.id_estudiante = e.id_estudiante
            WHERE i.id_seccion = ? AND i.estado = 1 AND e.estado = 1
        `, [id_seccion]);
        res.json(rows);
    } catch (err) {
        console.error("Error al obtener estudiantes por sección:", err);
        res.status(500).json({ error: 'Error al obtener estudiantes' });
    }
});

// || GET DE LAS CALIFICACIONES FILTRADAS POR SECCION ||
// Calificaciones filtradas por sección
app.get('/api/calificaciones/seccion/:id_seccion', async (req, res) => {
    const { id_seccion } = req.params;
    const { periodo } = req.query; 

    try {
        let sql = `
            SELECT c.id_calificacion, c.periodo, c.calificacion, c.literal, c.observacion,
                   e.id_estudiante, e.nombre as estudiante_nombre, e.apellido as estudiante_apellido,
                   mat.nombre as materia_nombre
            FROM calificaciones c
            JOIN estudiantes e ON c.id_estudiante = e.id_estudiante
            JOIN materias mat ON c.id_materia = mat.id_materia
            JOIN inscripciones i ON e.id_estudiante = i.id_estudiante
            WHERE i.id_seccion = ?
        `;
        let params = [id_seccion];

        // Lógica para filtrar
        if (periodo && periodo !== 'final' && periodo !== 'todos') {
            sql += " AND c.periodo = ?";
            params.push(periodo);
        }
        
        sql += " ORDER BY e.apellido, mat.nombre";

        // Si el usuario pide 'final', hacemos una consulta distinta pa obtener los datos generales
        if (periodo === 'final') {
            sql = `
                SELECT e.id_estudiante, e.nombre as estudiante_nombre, e.apellido as estudiante_apellido,
                       mat.nombre as materia_nombre,
                       AVG(c.calificacion) as calificacion_final
                FROM calificaciones c
                JOIN estudiantes e ON c.id_estudiante = e.id_estudiante
                JOIN materias mat ON c.id_materia = mat.id_materia
                JOIN inscripciones i ON e.id_estudiante = i.id_estudiante
                WHERE i.id_seccion = ?
                GROUP BY e.id_estudiante, mat.id_materia
            `;
        }

        const [rows] = await pool.query(sql, params);
        res.json(rows);
    } catch (err) {
        console.error("Error:", err);
        res.status(500).json({ error: 'Error al obtener calificaciones' });
    }
});


// Delete de calificaciones
// Eliminar calificaciones
app.delete('/api/calificaciones/:id', async (req, res) => {
    try {
        const id = req.params.id;
        const query = "DELETE FROM calificaciones WHERE id_calificacion = ?";
        
        await pool.query(query, [id]);
        
        res.status(200).json({ message: 'Calificación eliminada correctamente' });
    } catch (error) {
        console.error("Error al eliminar:", error);
        res.status(500).json({ error: 'Error al eliminar la calificación' });
    }
});

// Put de las calificaciones
// Actualizar calificaciones
app.put('/api/calificaciones/:id', async (req, res) => {
    try {
        const id = req.params.id;
        const { periodo, calificacion, literal, observacion } = req.body;
        
        const query = `UPDATE calificaciones 
                       SET periodo = ?, calificacion = ?, literal = ?, observacion = ? 
                       WHERE id_calificacion = ?`;
        
        await pool.query(query, [periodo, calificacion, literal, observacion, id]);
        
        res.status(200).json({ message: 'Calificación actualizada correctamente' });
    } catch (error) {
        console.error("Error al actualizar:", error);
        res.status(500).json({ error: 'Error al actualizar la calificación' });
    }
});

// || CONEXION CON EL PUERTO ||

const PORT = process.env.PORT || 3000;
app.listen(PORT, '0.0.0.0', () => {
    console.log(`Servidor corriendo en http://localhost:${PORT}`);
});


