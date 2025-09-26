const { Client } = require('pg');
const bcrypt = require('bcrypt');

async function fixUserPassword() {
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

    // Get a user to fix
    const email = 'test@example.com';
    const newPassword = 'password123';
    
    // Hash the new password
    const hashedPassword = await bcrypt.hash(newPassword, 12);
    
    // Update the user's password and set as verified
    const result = await client.query(
      'UPDATE users SET password_hash = $1, is_verified = true WHERE email = $2 RETURNING id, email, full_name, is_verified',
      [hashedPassword, email]
    );

    if (result.rows.length > 0) {
      console.log('✅ Password updated successfully!');
      console.log('User:', result.rows[0]);
      console.log('New password:', newPassword);
    } else {
      console.log('❌ User not found');
    }

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await client.end();
  }
}

fixUserPassword();
