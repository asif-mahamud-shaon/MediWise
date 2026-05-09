import sequelize from './config/database.js';
import ContactMessage from './models/ContactMessage.js';

async function sync() {
  try {
    await sequelize.authenticate();
    console.log('Connected to database.');
    await ContactMessage.sync({ alter: true });
    console.log('ContactMessage table synced.');
    process.exit(0);
  } catch (error) {
    console.error('Error syncing:', error);
    process.exit(1);
  }
}

sync();
