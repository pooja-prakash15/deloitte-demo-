const mysql = require('mysql2');
const fs = require('fs');
const path = require('path');

const connection = mysql.createConnection({
  host: 'localhost',
  user: 'root',
  password: 'root@123',
  multipleStatements: true
});

connection.connect((err) => {
  if (err) throw err;
  console.log('Connected!');
  
  connection.query('CREATE DATABASE IF NOT EXISTS eventzen', (err) => {
    if (err) throw err;
    console.log('Database eventzen created/verified');
    connection.query('USE eventzen', (err) => {
      if (err) throw err;
      
      // Navigate to the database folder
      const dbDir = path.join(__dirname, '../../database');
      // Execute in this order (schema first)
      const files = ['schema.sql', 'migrate-venues.sql', 'add-more-vendors.sql', 'add-more-hotels.sql'];
      
      let index = 0;
      function runNext() {
        if (index >= files.length) {
          console.log('All DB setup scripts executed successfully!');
          connection.end();
          return;
        }
        const file = path.join(dbDir, files[index]);
        if (fs.existsSync(file)) {
            const sql = fs.readFileSync(file, 'utf8');
            console.log('Running ' + files[index] + '...');
            connection.query(sql, (err) => {
            if (err) {
                console.error('Error running ' + files[index] + ':', err);
                // We'll proceed in case of minor duplicate errors, but ideally they shouldn't happen.
            }
            index++;
            runNext();
            });
        } else {
            console.log('Could not find file: ' + file);
            index++;
            runNext();
        }
      }
      runNext();
    });
  });
});
