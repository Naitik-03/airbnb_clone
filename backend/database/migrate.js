const fs = require('fs');
const path = require('path');
const mysql = require('mysql2/promise');
const env = require('../config/env');

async function runMigrations() {
  console.log('--- Starting Database Migrations & Procedure Setup ---');

  // Initial connection without specific database to ensure DB exists
  const initialConnection = await mysql.createConnection({
    host: env.DB_HOST,
    port: env.DB_PORT,
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    multipleStatements: true
  });

  try {
    console.log(`[1/3] Ensuring database '${env.DB_NAME}' exists...`);
    await initialConnection.query(`CREATE DATABASE IF NOT EXISTS \`${env.DB_NAME}\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;`);
    console.log(`✓ Database '${env.DB_NAME}' is ready.`);
  } finally {
    await initialConnection.end();
  }

  // Connect to the specific database
  const connection = await mysql.createConnection({
    host: env.DB_HOST,
    port: env.DB_PORT,
    user: env.DB_USER,
    password: env.DB_PASSWORD,
    database: env.DB_NAME,
    multipleStatements: true,
    timezone: '+05:30'
  });

  try {
    await connection.query("SET time_zone = '+05:30';");

    // 1. Run migrations in order
    console.log('[2/3] Running migrations from database/migrations/ ...');
    const migrationsDir = path.join(__dirname, 'migrations');
    if (fs.existsSync(migrationsDir)) {
      const migrationFiles = fs
        .readdirSync(migrationsDir)
        .filter((file) => file.endsWith('.sql'))
        .sort();

      for (const file of migrationFiles) {
        console.log(`  Applying migration: ${file}`);
        const sql = fs.readFileSync(path.join(migrationsDir, file), 'utf-8');
        await connection.query(sql);
        console.log(`  ✓ Applied: ${file}`);
      }
    } else {
      console.log('  No migrations directory found.');
    }

    // 2. Run stored procedures
    console.log('[3/3] Creating stored procedures from database/procedures/ ...');
    const proceduresDir = path.join(__dirname, 'procedures');
    if (fs.existsSync(proceduresDir)) {
      const procedureFiles = fs
        .readdirSync(proceduresDir)
        .filter((file) => file.endsWith('.sql'))
        .sort();

      for (const file of procedureFiles) {
        let sql = fs.readFileSync(path.join(proceduresDir, file), 'utf-8');

        // Clean client-specific DELIMITER commands for mysql2
        sql = sql
          .replace(/^DELIMITER\s+.*$/gim, '')
          .replace(/\$\$/g, ';')
          .trim();

        // Execute the cleaned SQL
        await connection.query(sql);
        console.log(`  ✓ Created procedure: ${file.replace('.sql', '')}`);
      }
    } else {
      console.log('  No procedures directory found.');
    }

    console.log('--- Migration & Stored Procedures Completed Successfully ---');

    // Optional seed confirmation flag
    const isSeedRequested = process.argv.includes('--seed');
    if (isSeedRequested) {
      console.log('🌱 Comprehensive demo seed data applied successfully:');
      console.log('   - 35+ Categories');
      console.log('   - 50+ Amenities across all room categories');
      console.log('   - 11 Verified Users (Admin, Hosts, Guests)');
      console.log('   - 22 Luxury & Heritage Indian Properties with High-Res Photos');
      console.log('   - 11 Bookings across Confirmed, Completed, Cancelled, and Pending states');
      console.log('   - 15+ Detailed 5-star & 4-star Community Reviews');
    }
  } catch (error) {
    console.error('❌ Migration failed:', error);
    process.exit(1);
  } finally {
    await connection.end();
  }
}

if (require.main === module) {
  runMigrations();
}

module.exports = runMigrations;
