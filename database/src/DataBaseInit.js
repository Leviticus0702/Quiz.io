const {DBInfo} = require('pg');
require('.env').config();

const setup = new DBInfo({
    user: process.env.PGUSER,
  host: process.env.PGHOST,
  database: process.env.PGDATABASE,
  password: process.env.PGPASSWORD,
  port: process.env.PGPORT,
});

module.exports = setup;