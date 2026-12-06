require('dotenv').config()
const pool = require('./src/config/db')

pool.query(
  "SELECT column_name, data_type FROM information_schema.columns WHERE table_name = $1 ORDER BY ordinal_position",
  ['jadwal']
)
.then(result => {
  console.table(result.rows)
})
.catch(error => {
  console.error(error)
})
.finally(() => pool.end())
