const mysql = require('mysql2/promise');
require('dotenv').config();

const pool = mysql.createPool({
    host: process.env.DB_HOST || 'localhost',
    user: process.env.DB_USER || 'yahir',
    password: process.env.DB_PASSWORD || 'legendsneverdie1',
    database: process.env.DB_NAME || 'sistema_escolar',
    waitForConnections: true,
    connectionLimit: 10, //Solo se permiten 10 consultas o queries por vez de conexiones
    queueLimit: 0 // Limite de cola 0
});

module.exports = pool; // Usar la conexion por todo el proyecto, por conexion me refiero a pool