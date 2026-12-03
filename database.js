
const mysql = require("mysql2");

const db = mysql.createPool({
    host: "localhost",
    user: "root",
    password: "",
    database: "student_db2",
    waitForConnections: true,
    connectionLimit: 10,
    queueLimit: 0
});

// Test database connection
db.getConnection(function(error, connection) {

    if (error) {
        console.log("MySQL Connection Failed:", error.message);
        return;
    }

    console.log("MySQL Database Connected Successfully!");

    connection.release();
});

module.exports = db;
