const { createConnection } = require('typeorm');
const bcrypt = require('bcrypt');

async function debugAuth() {
  let connection;
  
  try {
    const config = {
      type: 'postgres',
      host: process.env.DB_HOST || 'localhost',
      port: parseInt(process.env.DB_PORT || '5432'),
      username: process.env.DB_USER || 'harrisonessuakwadwobraimah',
      password: process.env.DB_PASSWORD || '',
      database: process.env.DB_NAME || 'kcsvoting',
      entities: ['./dist/database/entities/*.entity.js'],
      synchronize: false,
    };

    console.log('Connecting to database...');
    connection = await createConnection(config);
    console.log('✅ Connected to database');

    const { User } = require('./dist/database/entities/user.entity');
    const userRepository = connection.getRepository(User);
    
    // Test the exact same logic as the auth service
    const email = 'kwadwocode7@gmail.com';
    const password = 'password123';
    
    console.log('Looking for user with email:', email);
    const user = await userRepository.findOne({ where: { email } });
    
    if (!user) {
      console.log('❌ User not found');
      return;
    }
    
    console.log('✅ User found:');
    console.log('ID:', user.id);
    console.log('Email:', user.email);
    console.log('Role:', user.role);
    console.log('Is Verified:', user.isVerified);
    console.log('Password Hash:', user.passwordHash);
    
    console.log('\nTesting password comparison...');
    const match = await bcrypt.compare(password, user.passwordHash);
    console.log('Password match:', match);
    
    if (!match) {
      console.log('❌ Password does not match');
      return;
    }
    
    if (!user.isVerified) {
      console.log('❌ User is not verified');
      return;
    }
    
    console.log('✅ All checks passed! User should be able to login.');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('Stack:', error.stack);
  } finally {
    if (connection) {
      await connection.close();
    }
  }
}

debugAuth();
