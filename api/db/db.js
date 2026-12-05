// db.js
require('dotenv').config(); // This line loads the variables from your .env file
const { Pool } = require('pg');

// We map the variables from the .env file using process.env
const pool = new Pool({
  host: process.env.DB_HOST,
  port: process.env.DB_PORT,
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  database: process.env.DB_NAME,
});

// Test the connection to ensure it works
pool.connect((err, client, release) => {
  if (err) {
    console.error('Error connecting to the database:', err.stack);
  } else {
    console.log('Successfully connected to the fitai_DB database!');
  }
  if (client) release();
});

// Export the pool so you can use it in your API routes
module.exports = pool;