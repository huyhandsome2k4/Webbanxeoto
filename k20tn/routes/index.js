var express = require('express');
var router = express.Router();

const mysql = require('mysql2')
const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'Huybeo08032@@4',
  database: 'banxe'
})

/* GET home page. */
router.get('/', function(req, res, next) {
  
  connection.connect()
  let khachhangs;
  connection.query('SELECT * from nguoi_dung', (err, rows, fields) => {
    if (err) throw err
    else{
      khachhangs = rows;
      console.log(rows)
      res.json({ datas: khachhangs });
      
    }
    
  })

  connection.end()
  
});

module.exports = router;
