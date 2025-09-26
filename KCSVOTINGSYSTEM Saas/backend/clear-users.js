const { Client } = require('pg');

async function clearAllUsers() {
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

    // First, let's see what users exist
    console.log('\n📋 Current users in database:');
    const usersResult = await client.query('SELECT id, email, full_name, is_verified FROM users');
    console.table(usersResult.rows);

    // Clear audit logs first (to avoid foreign key constraints)
    console.log('\n🗑️ Clearing audit logs...');
    const auditResult = await client.query('DELETE FROM audit_logs');
    console.log(`✅ Deleted ${auditResult.rowCount} audit log entries`);

    // Clear OTP records
    console.log('\n🗑️ Clearing OTP records...');
    const otpResult = await client.query('DELETE FROM otps');
    console.log(`✅ Deleted ${otpResult.rowCount} OTP records`);

    // Clear votes (if any)
    console.log('\n🗑️ Clearing votes...');
    const votesResult = await client.query('DELETE FROM votes');
    console.log(`✅ Deleted ${votesResult.rowCount} vote records`);

    // Clear transactions (if any)
    console.log('\n🗑️ Clearing transactions...');
    const transactionsResult = await client.query('DELETE FROM transactions');
    console.log(`✅ Deleted ${transactionsResult.rowCount} transaction records`);

    // Clear payouts (if any)
    console.log('\n🗑️ Clearing payouts...');
    const payoutsResult = await client.query('DELETE FROM payouts');
    console.log(`✅ Deleted ${payoutsResult.rowCount} payout records`);

    // Finally, clear all users
    console.log('\n🗑️ Clearing all users...');
    const usersDeleteResult = await client.query('DELETE FROM users');
    console.log(`✅ Deleted ${usersDeleteResult.rowCount} user records`);

    // Verify the database is clean
    console.log('\n✅ Verification - checking remaining records:');
    const remainingUsers = await client.query('SELECT COUNT(*) as count FROM users');
    const remainingAudits = await client.query('SELECT COUNT(*) as count FROM audit_logs');
    const remainingOtps = await client.query('SELECT COUNT(*) as count FROM otps');
    
    console.log(`Users: ${remainingUsers.rows[0].count}`);
    console.log(`Audit logs: ${remainingAudits.rows[0].count}`);
    console.log(`OTPs: ${remainingOtps.rows[0].count}`);

    console.log('\n🎉 Database cleared successfully!');
    console.log('You can now register with any email address.');

  } catch (error) {
    console.error('❌ Error:', error.message);
  } finally {
    await client.end();
  }
}

clearAllUsers();
