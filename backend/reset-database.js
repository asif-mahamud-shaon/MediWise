import sequelize from './config/database.js';
import models from './models/index.js';

const resetDatabase = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully.\n');

    console.log('⚠️  WARNING: This will DROP all tables and recreate them!');
    console.log('⚠️  All existing data will be lost!\n');
    
    // Force sync to drop and recreate all tables
    console.log('🔄 Dropping and recreating all tables...');
    await sequelize.sync({ force: true });
    console.log('✅ Database tables recreated successfully!');
    console.log('');

    // Create default admin user
    const { User, Department } = models;
    const adminUser = await User.create({
      name: 'Admin User',
      email: 'admin@mediwise.com',
      password: 'admin123',
      role: 'admin',
      phone: '+1234567890',
    });
    console.log('✅ Default admin user created: admin@mediwise.com / admin123');

    // Create default departments
    await Department.bulkCreate([
      { name: 'Cardiology', description: 'Heart and cardiovascular system', icon: '❤️' },
      { name: 'Neurology', description: 'Brain and nervous system', icon: '🧠' },
      { name: 'Orthopedics', description: 'Bones and joints', icon: '🦴' },
      { name: 'Pediatrics', description: 'Children health care', icon: '👶' },
      { name: 'Dermatology', description: 'Skin conditions', icon: '🧴' },
      { name: 'General Medicine', description: 'General health care', icon: '🩺' },
    ]);
    console.log('✅ Default departments created.');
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

    console.log('\n✅ Database reset completed!');
    console.log('💡 Now you can add users and doctors, and they will be saved properly.');
    console.log('💡 Admin login: admin@mediwise.com / admin123');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error resetting database:', error.message);
    if (error.original) {
      console.error('❌ Original error:', error.original.message);
    }
    console.error('Full error:', error);
    process.exit(1);
  }
};

resetDatabase();






