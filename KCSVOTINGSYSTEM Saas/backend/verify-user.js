const { Client } = require('pg');

async function verifyUser() {
  const client = new Client({
    host: 'localhost',
    port: 5432,
    database: 'kcsvoting',
    user: 'harrisonessuakwadwobraimah',
    password: 'Braimah2022'
  });

  try {
    await client.connect();
    console.log('✅ Connected to database');

    const email = 'test@example.com';
    
    // Set user as verified
    const result = await client.query(
      'UPDATE users SET is_verified = true WHERE email = $1 RETURNING id, email, full_name, is_verified',
      [email]
    );

    if (result.rows.length > 0) {
      console.log('✅ User verified successfully!');
      console.log('User:', result.rows[0]);
    } else {
      console.log('❌ User not found');
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await client.end();
  }
}

verifyUser();
