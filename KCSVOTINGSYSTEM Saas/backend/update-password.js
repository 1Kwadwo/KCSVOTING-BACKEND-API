const { createConnection } = require('typeorm');
const bcrypt = require('bcrypt');

async function updatePassword() {
  let connection;
  
  try {
    // Use the same config as the application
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

    // Get the User entity
    const { User } = require('./dist/database/entities/user.entity');
    const userRepository = connection.getRepository(User);
    
    // Find the user
    const user = await userRepository.findOne({ where: { email: 'kwadwocode7@gmail.com' } });
    
    if (!user) {
      console.log('❌ User not found with email: kwadwocode7@gmail.com');
      return;
    }

    console.log('✅ User found:');
    console.log('Email:', user.email);
    console.log('Role:', user.role);
    console.log('Is Verified:', user.isVerified);
    
    // Update password
    const newPassword = 'password123';
    const hashedPassword = await bcrypt.hash(newPassword, 10);
    
    user.passwordHash = hashedPassword;
    user.isVerified = true;
    
    await userRepository.save(user);
    console.log('✅ Password updated successfully!');
    
    console.log('\n🎉 Login Credentials:');
    console.log('Email: kwadwocode7@gmail.com');
    console.log('Password: password123');
    console.log('\nYou can now login to the system!');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('Stack:', error.stack);
  } finally {
    if (connection) {
      await connection.close();
    }
  }
}

updatePassword();
