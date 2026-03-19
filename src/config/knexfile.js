require('dotenv').config({ path: require('path').resolve(__dirname, '../../.env') });

module.exports = {
  development: {
    client: 'pg',
    connection: {
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 5432,
      database: process.env.DB_NAME || 'swimtrack',
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD || '',
    },
    migrations: {
      directory: '../../db/migrations',
    },
    seeds: {
      directory: '../../db/seeds',
    },
    pool: { min: 2, max: 10 },
  },
  test: {
    client: 'pg',
    connection: {
      host: process.env.DB_HOST || 'localhost',
      port: process.env.DB_PORT || 5432,
      database: (process.env.DB_NAME || 'swimtrack') + '_test',
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD || '',
    },
    migrations: {
      directory: '../../db/migrations',
    },
    seeds: {
      directory: '../../db/seeds',
    },
    pool: { min: 2, max: 10 },
  },
  production: {
    client: 'pg',
    connection: {
      host: process.env.DB_HOST,
      port: process.env.DB_PORT,
      database: process.env.DB_NAME,
      user: process.env.DB_USER,
      password: process.env.DB_PASSWORD,
      ssl: { rejectUnauthorized: false },
    },
    migrations: {
      directory: '../../db/migrations',
    },
    seeds: {
      directory: '../../db/seeds',
    },
    pool: { min: 2, max: 20 },
  },
};
