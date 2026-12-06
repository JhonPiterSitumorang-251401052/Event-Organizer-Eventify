require('dotenv').config()
const pool = require('./src/config/db')

pool.query(
  'SELECT DISTINCT status FROM jadwal ORDER BY status'
)
  .then(result => console.table(result.rows))
  .catch(error => console.error(error))
  .finally(() => pool.end())
