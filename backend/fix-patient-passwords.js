import sequelize from './config/database.js';
import models from './models/index.js';
import bcrypt from 'bcryptjs';
import dotenv from 'dotenv';

dotenv.config();

const { User } = models;

const fixPatientPasswords = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully.\n');

    // Get all patients
    const patients = await User.findAll({
      where: { role: 'patient' },
      attributes: ['id', 'name', 'email', 'password']
    });

    console.log(`📊 Found ${patients.length} patients\n`);

    if (patients.length === 0) {
      console.log('⚠️  No patients found. Run seed-demo script first.');
      process.exit(0);
    }

    console.log('🔧 Fixing patient passwords...\n');
    const correctPassword = 'patient123';
    let fixed = 0;
    let alreadyCorrect = 0;
    let errors = 0;

    for (const patient of patients) {
      try {
        // Check if password is already correct
        const isCorrect = await bcrypt.compare(correctPassword, patient.password);
        
        if (isCorrect) {
          console.log(`  ✅ ${patient.name} (${patient.email}) - Password already correct`);
          alreadyCorrect++;
        } else {
          // Fix the password - use raw update to bypass hooks
          const hashedPassword = await bcrypt.hash(correctPassword, 10);
          await sequelize.query(
            'UPDATE users SET password = $1, "updatedAt" = NOW() WHERE id = $2',
            {
              bind: [hashedPassword, patient.id],
              type: sequelize.QueryTypes.UPDATE
            }
          );
          console.log(`  🔧 Fixed: ${patient.name} (${patient.email})`);
          fixed++;
        }
      } catch (error) {
        console.error(`  ❌ Error fixing ${patient.name}:`, error.message);
        errors++;
      }
    }

    console.log('\n📊 Summary:');
    console.log(`  ✅ Already correct: ${alreadyCorrect}`);
    console.log(`  🔧 Fixed: ${fixed}`);
    console.log(`  ❌ Errors: ${errors}`);

    // Verify all passwords are correct - reload from database
    console.log('\n🔍 Verifying all passwords...');
    const reloadedPatients = await User.findAll({
      where: { role: 'patient' },
      attributes: ['id', 'name', 'email', 'password']
    });
    
    let verified = 0;
    let failed = 0;

    for (const patient of reloadedPatients) {
      try {
        const isCorrect = await bcrypt.compare(correctPassword, patient.password);
        if (isCorrect) {
          verified++;
        } else {
          console.log(`  ⚠️  Password verification failed for: ${patient.name} (${patient.email})`);
          failed++;
        }
      } catch (error) {
        console.error(`  ❌ Verification error for ${patient.name}:`, error.message);
        failed++;
      }
    }

    console.log(`\n✅ Verified: ${verified}/${patients.length} passwords are correct`);
    if (failed > 0) {
      console.log(`  ⚠️  Failed: ${failed} passwords need attention`);
    }

    console.log('\n✅ Patient password fix completed!');
    console.log('\n💡 Test login with:');
    console.log(`   Email: ${patients[0]?.email || 'any patient email'}`);
    console.log(`   Password: ${correctPassword}`);
    
    process.exit(0);
  } catch (error) {
    console.error('❌ Error fixing patient passwords:', error.message);
    if (error.original) {
      console.error('❌ Original error:', error.original.message);
    }
    console.error('Full error:', error);
    process.exit(1);
  }
};

fixPatientPasswords();

