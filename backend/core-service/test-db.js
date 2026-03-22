const mysql = require('mysql2');

const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'root@123'
});

connection.connect((err) => {
  if (err) {
    console.error('AUTH_ERROR:', err.code, err.message);
    process.exit(1);
  }
  console.log('SUCCESS_CONNECTED');
  connection.end();
});
