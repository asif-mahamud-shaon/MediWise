import sequelize from './config/database.js';
import models from './models/index.js';
import bcrypt from 'bcryptjs';

const { User } = models;

const fixDatabase = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully.\n');

    // Fix users with NULL passwords
    console.log('🔧 Fixing users with NULL passwords...');
    const usersWithNullPassword = await User.findAll({
      where: {
        password: null
      }
    });

    if (usersWithNullPassword.length > 0) {
      console.log(`Found ${usersWithNullPassword.length} users with NULL passwords.`);
      for (const user of usersWithNullPassword) {
        const defaultPassword = await bcrypt.hash('password123', 10);
        await user.update({ password: defaultPassword });
        console.log(`  ✅ Fixed password for user: ${user.email} (default password: password123)`);
      }
    } else {
      console.log('✅ No users with NULL passwords found.');
    }
    console.log('');

    // Now sync the database
    console.log('🔄 Syncing database (creating/updating tables)...');
    await sequelize.sync({ alter: true });
    console.log('✅ Database models synchronized successfully!');
    console.log('');

    // Check what tables exist
    const [results] = await sequelize.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_type = 'BASE TABLE'
      ORDER BY table_name;
    `);
    
    console.log('📊 Database Tables:');
    results.forEach((row, index) => {
      console.log(`  ${index + 1}. ${row.table_name}`);
    });

    // Check users and doctors
    console.log('\n📊 Data Summary:');
    const userCount = await User.count();
    console.log(`  Users: ${userCount}`);
    
    try {
      const { Doctor } = models;
      const doctorCount = await Doctor.count();
      console.log(`  Doctors: ${doctorCount}`);
    } catch (err) {
      console.log(`  Doctors: Table not created yet (will be created on next server start)`);
    }

    console.log('\n✅ Database fix completed!');
    console.log('💡 Now restart your server to ensure all tables are properly synced.');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error fixing database:', error.message);
    if (error.original) {
      console.error('❌ Original error:', error.original.message);
    }
    console.error('Full error:', error);
    process.exit(1);
  }
};

fixDatabase();






