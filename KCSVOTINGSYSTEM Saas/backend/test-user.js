const { createConnection } = require('typeorm');
const bcrypt = require('bcrypt');

async function testUser() {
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
    
    const user = await userRepository.findOne({ where: { email: 'kwadwocode7@gmail.com' } });
    
    if (!user) {
      console.log('❌ User not found');
      return;
    }

    console.log('✅ User found:');
    console.log('Email:', user.email);
    console.log('Role:', user.role);
    console.log('Is Verified:', user.isVerified);
    console.log('Password Hash:', user.passwordHash);
    
    // Test password
    const testPassword = 'password123';
    const isMatch = await bcrypt.compare(testPassword, user.passwordHash);
    console.log('Password match:', isMatch);
    
    if (!isMatch) {
      console.log('Updating password...');
      const newHash = await bcrypt.hash(testPassword, 10);
      user.passwordHash = newHash;
      user.isVerified = true;
      await userRepository.save(user);
      console.log('✅ Password updated');
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    if (connection) {
      await connection.close();
    }
  }
}

testUser();
