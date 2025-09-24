const { createConnection } = require('typeorm');
const bcrypt = require('bcrypt');

async function resetPassword() {
  let connection;
  
  try {
    // Try different database configurations
    const configs = [
      {
        type: 'postgres',
        host: 'localhost',
        port: 5432,
        username: 'postgres',
        password: 'password',
        database: 'kcs_voting_system',
        entities: ['./dist/database/entities/*.entity.js'],
        synchronize: false,
      },
      {
        type: 'postgres',
        host: 'localhost',
        port: 5432,
        username: 'postgres',
        password: 'password',
        database: 'postgres',
        entities: ['./dist/database/entities/*.entity.js'],
        synchronize: false,
      }
    ];

    let connected = false;
    for (const config of configs) {
      try {
        console.log(`Trying to connect to database: ${config.database}`);
        connection = await createConnection(config);
        connected = true;
        console.log(`✅ Connected to database: ${config.database}`);
        break;
      } catch (error) {
        console.log(`❌ Failed to connect to ${config.database}: ${error.message}`);
      }
    }

    if (!connected) {
      throw new Error('Could not connect to any database');
    }

    // Get the User entity
    const { User } = require('./dist/database/entities/user.entity');
    const userRepository = connection.getRepository(User);
    
    // Check if user exists
    const user = await userRepository.findOne({ where: { email: 'kwadwocode7@gmail.com' } });
    
    if (!user) {
      console.log('❌ User not found with email: kwadwocode7@gmail.com');
      console.log('Creating new user...');
      
      // Create new user
      const newUser = userRepository.create({
        email: 'kwadwocode7@gmail.com',
        password: '$2b$10$W.K0barueKi1teGnBhWkxePnSJnVuPIhBiVeYvx861om4pWDAXDDC', // password123
        role: 'admin',
        isVerified: true,
        firstName: 'Kwadwo',
        lastName: 'Code'
      });
      
      await userRepository.save(newUser);
      console.log('✅ New user created successfully!');
    } else {
      console.log('✅ User found, updating password...');
      
      // Update password
      user.password = '$2b$10$W.K0barueKi1teGnBhWkxePnSJnVuPIhBiVeYvx861om4pWDAXDDC'; // password123
      user.isVerified = true;
      
      await userRepository.save(user);
      console.log('✅ Password updated successfully!');
    }
    
    console.log('\n🎉 Login Credentials:');
    console.log('Email: kwadwocode7@gmail.com');
    console.log('Password: password123');
    console.log('\nYou can now login to the system!');
    
  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    if (connection) {
      await connection.close();
    }
  }
}

resetPassword();
