import sequelize from './config/database.js';
import models from './models/index.js';
import dotenv from 'dotenv';

dotenv.config();

const { User, Doctor, Department } = models;

const verifyData = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection successful!\n');

    // Count all users by role
    console.log('📊 USER STATISTICS:');
    const totalUsers = await User.count();
    const adminCount = await User.count({ where: { role: 'admin' } });
    const doctorCount = await User.count({ where: { role: 'doctor' } });
    const patientCount = await User.count({ where: { role: 'patient' } });
    const staffCount = await User.count({ where: { role: 'staff' } });
    
    console.log(`  Total Users: ${totalUsers}`);
    console.log(`  - Admin: ${adminCount}`);
    console.log(`  - Doctors: ${doctorCount}`);
    console.log(`  - Patients: ${patientCount}`);
    console.log(`  - Staff: ${staffCount}`);
    console.log('');

    // List all patients
    console.log('👥 PATIENTS IN DATABASE:');
    const patients = await User.findAll({
      where: { role: 'patient' },
      attributes: ['id', 'name', 'email', 'phone', 'address', 'dateOfBirth', 'createdAt'],
      order: [['createdAt', 'DESC']]
    });
    
    if (patients.length > 0) {
      console.log(`  Total: ${patients.length} patients\n`);
      patients.forEach((patient, index) => {
        const dob = patient.dateOfBirth ? new Date(patient.dateOfBirth).toISOString().split('T')[0] : 'N/A';
        console.log(`  ${index + 1}. ${patient.name}`);
        console.log(`     Email: ${patient.email}`);
        console.log(`     Phone: ${patient.phone || 'N/A'}`);
        console.log(`     Address: ${patient.address || 'N/A'}`);
        console.log(`     DOB: ${dob}`);
        console.log('');
      });
    } else {
      console.log('  ⚠️  No patients found in database!');
      console.log('  💡 Run: npm run seed-demo (to add demo patients)\n');
    }

    // Count doctors
    console.log('👨‍⚕️ DOCTORS IN DATABASE:');
    const totalDoctors = await Doctor.count();
    const approvedDoctors = await Doctor.count({ where: { status: 'approved' } });
    const pendingDoctors = await Doctor.count({ where: { status: 'pending' } });
    const rejectedDoctors = await Doctor.count({ where: { status: 'rejected' } });
    
    console.log(`  Total Doctors: ${totalDoctors}`);
    console.log(`  - Approved: ${approvedDoctors}`);
    console.log(`  - Pending: ${pendingDoctors}`);
    console.log(`  - Rejected: ${rejectedDoctors}`);
    console.log('');

    // List all doctors with details
    if (totalDoctors > 0) {
      const doctors = await Doctor.findAll({
        include: [
          { model: User, as: 'user', attributes: ['name', 'email', 'phone'] },
          { model: Department, as: 'department', attributes: ['name'] }
        ],
        order: [['createdAt', 'DESC']],
        limit: 20
      });
      
      console.log('  Recent Doctors (showing first 20):');
      doctors.forEach((doctor, index) => {
        const userName = doctor.user?.name || 'N/A';
        const userEmail = doctor.user?.email || 'N/A';
        const deptName = doctor.department?.name || 'N/A';
        console.log(`  ${index + 1}. ${userName}`);
        console.log(`     Email: ${userEmail}`);
        console.log(`     Specialization: ${doctor.specialization || 'N/A'}`);
        console.log(`     Department: ${deptName}`);
        console.log(`     Status: ${doctor.status}`);
        console.log(`     Fee: ${doctor.consultationFee || 'N/A'} BDT`);
        console.log('');
      });
      
      if (totalDoctors > 20) {
        console.log(`  ... and ${totalDoctors - 20} more doctors\n`);
      }
    } else {
      console.log('  ⚠️  No doctors found in database!');
      console.log('  💡 Run: npm run seed-complete (to add all doctors)\n');
    }

    // Count departments
    console.log('🏥 DEPARTMENTS IN DATABASE:');
    const totalDepartments = await Department.count();
    console.log(`  Total Departments: ${totalDepartments}`);
    
    if (totalDepartments > 0) {
      const departments = await Department.findAll({
        attributes: ['name', 'description'],
        order: [['name', 'ASC']]
      });
      
      console.log('\n  Department List:');
      departments.forEach((dept, index) => {
        console.log(`  ${index + 1}. ${dept.name} - ${dept.description || 'No description'}`);
      });
    } else {
      console.log('  ⚠️  No departments found in database!');
      console.log('  💡 Run: npm run seed-complete (to add all departments)\n');
    }

    // Summary
    console.log('\n📋 SUMMARY:');
    console.log('─'.repeat(50));
    console.log(`✅ Total Users: ${totalUsers}`);
    console.log(`✅ Total Patients: ${patientCount}`);
    console.log(`✅ Total Doctors: ${totalDoctors} (${approvedDoctors} approved)`);
    console.log(`✅ Total Departments: ${totalDepartments}`);
    console.log('─'.repeat(50));

    // Expected vs Actual
    console.log('\n📊 EXPECTED vs ACTUAL:');
    const expectedPatients = 8;
    const expectedDoctors = 98;
    const expectedDepartments = 44;
    
    console.log(`  Patients: Expected ${expectedPatients}, Found ${patientCount} ${patientCount === expectedPatients ? '✅' : '❌'}`);
    console.log(`  Doctors: Expected ${expectedDoctors}, Found ${totalDoctors} ${totalDoctors === expectedDoctors ? '✅' : '❌'}`);
    console.log(`  Departments: Expected ${expectedDepartments}, Found ${totalDepartments} ${totalDepartments === expectedDepartments ? '✅' : '❌'}`);
    
    if (patientCount < expectedPatients) {
      console.log('\n  💡 To add patients, run: npm run seed-demo');
    }
    if (totalDoctors < expectedDoctors) {
      console.log('  💡 To add all doctors, run: npm run seed-complete');
    }
    if (totalDepartments < expectedDepartments) {
      console.log('  💡 To add all departments, run: npm run seed-complete');
    }

    console.log('\n✅ Data verification completed!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error verifying data:', error.message);
    if (error.original) {
      console.error('❌ Original error:', error.original.message);
    }
    console.error('Full error:', error);
    process.exit(1);
  }
};

verifyData();





