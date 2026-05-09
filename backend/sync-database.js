import sequelize from './config/database.js';
import models from './models/index.js';

const syncDatabase = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully.');

    // Force sync to create all tables
    console.log('🔄 Syncing database (creating/updating tables)...');
    await sequelize.sync({ alter: true });
    console.log('✅ Database models synchronized successfully!');

    // Check what tables exist
    const [results] = await sequelize.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_type = 'BASE TABLE'
      ORDER BY table_name;
    `);
    
    console.log('\n📊 Database Tables:');
    results.forEach((row, index) => {
      console.log(`  ${index + 1}. ${row.table_name}`);
    });

    console.log('\n✅ Database sync completed!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error syncing database:', error.message);
    if (error.original) {
      console.error('❌ Original error:', error.original.message);
    }
    console.error('Full error:', error);
    process.exit(1);
  }
};

syncDatabase();






