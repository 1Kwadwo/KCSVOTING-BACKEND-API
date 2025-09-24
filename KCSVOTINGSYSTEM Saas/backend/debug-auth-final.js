const { createConnection } = require('typeorm');
const bcrypt = require('bcrypt');

async function debugAuthFinal() {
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
    
    // Try both with and without the notDeleted filter
    const userWithFilter = await userRepository.findOne({ 
      where: { email, isDeleted: false } 
    });
    
    const userWithoutFilter = await userRepository.findOne({ 
      where: { email } 
    });
    
    console.log('User with isDeleted filter:', userWithFilter ? 'FOUND' : 'NOT FOUND');
    console.log('User without isDeleted filter:', userWithoutFilter ? 'FOUND' : 'NOT FOUND');
    
    if (userWithoutFilter) {
      console.log('User details:');
      console.log('- ID:', userWithoutFilter.id);
      console.log('- Email:', userWithoutFilter.email);
      console.log('- Role:', userWithoutFilter.role);
      console.log('- Is Verified:', userWithoutFilter.isVerified);
      console.log('- Is Deleted:', userWithoutFilter.isDeleted);
      console.log('- Password Hash:', userWithoutFilter.passwordHash);
      
      // Test password
      const isMatch = await bcrypt.compare(password, userWithoutFilter.passwordHash);
      console.log('Password match:', isMatch);
      
      if (!isMatch) {
        console.log('Updating password...');
        const newHash = await bcrypt.hash(password, 10);
        userWithoutFilter.passwordHash = newHash;
        userWithoutFilter.isVerified = true;
        userWithoutFilter.isDeleted = false;
        await userRepository.save(userWithoutFilter);
        console.log('✅ Password updated and user activated');
      }
    } else {
      console.log('❌ User not found at all');
    }
    
  } catch (error) {
    console.error('❌ Error:', error.message);
    console.error('Stack:', error.stack);
  } finally {
    if (connection) {
      await connection.close();
    }
  }
}

debugAuthFinal();
