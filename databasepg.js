const express = require('express');
const fs = require('fs');
const chokidar = require('chokidar');
const { Client } = require('pg');
const cors = require('cors');

const app = express();
const PORT = 3000;

app.use(cors());
app.use(express.json());

const client = new Client({
    user: 'postgres',     
    host: 'localhost',     
    database: 'demo',    
    password: '2025', 
    port: 5432,
  });

  const watcher = chokidar.watch('db.json', {
    persistent: true
  });

  // async function listenToDbChanges() {
  //   await client.connect();
  
  //   client.on('notification', async (msg) => {
  //     if (msg.channel === 'registration_updated') {
  //       console.log('Database change detected, syncing to JSON...');
  //       await syncDbToJson();
  //     }
  //   });
  
  //   await client.query('LISTEN registration_updated');
  // }

  async function migrateRegistrationData() {
    const client = new Client({
      user: 'postgres',
      host: 'localhost',
      database: 'demo',
      password: '2025',
      port: 5432,
    });
  
    try {
      await client.connect();
  
      
      const rawData = fs.readFileSync('db.json');
      const data = JSON.parse(rawData);
  
      const registrations = data.registration;
  
      
      for (const reg of registrations) {
        await client.query(
          `INSERT INTO registration 
          (id, first_name, last_name, sgid, mailid, valid_from, valid_to, user_profile, status) 
          VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
          ON CONFLICT (id) DO UPDATE SET
            first_name = EXCLUDED.first_name,
            last_name = EXCLUDED.last_name,
            sgid = EXCLUDED.sgid,
            mailid = EXCLUDED.mailid,
            valid_from = EXCLUDED.valid_from,
            valid_to = EXCLUDED.valid_to,
            user_profile = EXCLUDED.user_profile,
            status = EXCLUDED.status`, 
          [
            reg.id,
            reg.firstName,
            reg.lastName,
            reg.sgid,
            reg.mailid,
            reg.validFrom,
            reg.validTo,
            reg.userProfile,
            reg.status

          ]
        );
      }
  
      console.log(' Registration data migrated to PostgreSQL!');
    } catch (err) {
      console.error(' Error migrating data:', err.message);
    } finally {
      await client.end();  
    }
  }

  migrateRegistrationData();
  syncDbToJson();
  // listenToDbChanges();

  watcher.on('change', (path) => {
    console.log(`File changed: ${path}`);
    migrateRegistrationData();  
    syncDbToJson();
  });
  

  console.log('Watching db.json for changes...');

  async function syncDbToJson() {
    // const client = new Client({
    //   user: 'postgres',
    //   host: 'localhost',
    //   database: 'demo',
    //   password: '2025',
    //   port: 5432,
    // });

    try {
      await client.connect();
  
      const res = await client.query('SELECT * FROM registration' );
      
      const registrations = res.rows.map(row => ({
        id: row.id,
        firstName: row.first_name,
        lastName: row.last_name,
        sgid: row.sgid,
        mailid: row.mailid,
        validFrom: formatDate (row.valid_from),
        validTo: formatDate (row.valid_to),
        userProfile: row.user_profile,
        status: row.status
      }));
  
      const data = { registration: registrations };
      fs.writeFileSync('db.json', JSON.stringify(data, null, 2));
      console.log('Database changes written to db.json!');
    } catch (err) {
      console.error('Failed to sync DB to JSON:', err.message);
    } finally {
      await client.end();
    }
  }
 


  
  app.post('/updateUser', async (req, res) => {
    const updatedUser = req.body;
  
    const client = new Client({ /* connection config */ });
    await client.connect();
  
    try {
      await client.query(`
        UPDATE registration SET
          first_name = $1,
          last_name = $2,
          sgid = $3,
          mailid = $4,
          valid_from = $5,
          valid_to = $6,
          user_profile = $7,
          status = $8
        WHERE id = $9
      `, [
        updatedUser.firstName,
        updatedUser.lastName,
        updatedUser.sgid,
        updatedUser.mailid,
        updatedUser.validFrom,
        updatedUser.validTo,
        updatedUser.userProfile,
        updatedUser.status,
        updatedUser.id
      ]);
  
      
      await syncDbToJson();
  
      res.send('User updated and db.json synced');
    } catch (err) {
      console.error(err);
      res.status(500).send('Update failed');
    } finally {
      await client.end();
    }
  });
 function formatDate(dateStr) {
    const date = new Date(dateStr);
    return date.toISOString().split('T')[0]; 
  }
  
 

  
  

  
  