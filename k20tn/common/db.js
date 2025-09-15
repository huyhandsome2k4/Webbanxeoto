const mysql = require('mysql2')
const db = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'Huybeo08032@@4',
  database: 'banxe'
})

module.exports = db;