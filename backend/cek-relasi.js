require('dotenv').config()
const pool = require('./src/config/db')

const sql = `
SELECT table_name, column_name, data_type
FROM information_schema.columns
WHERE table_name IN ('booking', 'pelanggan', 'paket')
ORDER BY table_name, ordinal_position
`

pool.query(sql)
  .then(result => console.table(result.rows))
  .catch(error => console.error(error))
  .finally(() => pool.end())
