import sequelize from './config/database.js';
import models from './models/index.js';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

const { User, Doctor } = models;

const fixDoctorPasswords = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully.\n');

    // Get all doctors
    const doctors = await Doctor.findAll({
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email', 'password']
        }
      ]
    });

    console.log(`📊 Found ${doctors.length} doctors\n`);

    if (doctors.length === 0) {
      console.log('⚠️  No doctors found. Run seed-complete script first.');
      process.exit(0);
    }

    console.log('🔧 Fixing doctor passwords...\n');
    const correctPassword = 'doctor123';
    let fixed = 0;
    let alreadyCorrect = 0;
    let errors = 0;

    for (const doctor of doctors) {
      try {
        const user = doctor.user;
        if (!user) {
          console.log(`  ⚠️  Doctor ${doctor.id} has no associated user, skipping`);
          continue;
        }

        // Check if password is already correct
        const isCorrect = await bcrypt.compare(correctPassword, user.password);
        
        if (isCorrect) {
          console.log(`  ✅ ${user.name} (${user.email}) - Password already correct`);
          alreadyCorrect++;
        } else {
          // Fix the password using raw query to bypass hooks
          const hashedPassword = await bcrypt.hash(correctPassword, 10);
          await sequelize.query(
            'UPDATE users SET password = $1, "updatedAt" = NOW() WHERE id = $2',
            {
              bind: [hashedPassword, user.id],
              type: sequelize.QueryTypes.UPDATE
            }
          );
          console.log(`  🔧 Fixed: ${user.name} (${user.email})`);
          fixed++;
        }
      } catch (error) {
        console.error(`  ❌ Error fixing doctor ${doctor.id}:`, error.message);
        errors++;
      }
    }

    console.log('\n📊 Summary:');
    console.log(`  ✅ Already correct: ${alreadyCorrect}`);
    console.log(`  🔧 Fixed: ${fixed}`);
    console.log(`  ❌ Errors: ${errors}`);

    // Verify all passwords are correct - reload from database
    console.log('\n🔍 Verifying all doctor passwords...');
    const reloadedDoctors = await Doctor.findAll({
      include: [
        {
          model: User,
          as: 'user',
          attributes: ['id', 'name', 'email', 'password']
        }
      ]
    });
    
    let verified = 0;
    let failed = 0;

    for (const doctor of reloadedDoctors) {
      try {
        const user = doctor.user;
        if (!user) continue;
        
        const isCorrect = await bcrypt.compare(correctPassword, user.password);
        if (isCorrect) {
          verified++;
        } else {
          console.log(`  ⚠️  Password verification failed for: ${user.name} (${user.email})`);
          failed++;
        }
      } catch (error) {
        console.error(`  ❌ Verification error for doctor ${doctor.id}:`, error.message);
        failed++;
      }
    }

    console.log(`\n✅ Verified: ${verified}/${doctors.length} passwords are correct`);
    if (failed > 0) {
      console.log(`  ⚠️  Failed: ${failed} passwords need attention`);
    }

    console.log('\n✅ Doctor password fix completed!');
    console.log('\n💡 Test login with:');
    if (doctors.length > 0 && doctors[0].user) {
      console.log(`   Email: ${doctors[0].user.email}`);
    }
    console.log(`   Password: ${correctPassword}`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error fixing doctor passwords:', error.message);
    if (error.original) {
      console.error('❌ Original error:', error.original.message);
    }
    console.error('Full error:', error);
    process.exit(1);
  }
};

fixDoctorPasswords();





