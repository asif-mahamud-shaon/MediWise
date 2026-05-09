import sequelize from './config/database.js';
import models from './models/index.js';

const { User, Doctor, Department } = models;

const checkDatabase = async () => {
  try {
    // Test database connection
    await sequelize.authenticate();
    console.log('✅ Database connection successful!\n');

    // Check Users
    console.log('📊 Checking Users...');
    const users = await User.findAll({
      attributes: ['id', 'name', 'email', 'role', 'createdAt'],
      order: [['createdAt', 'DESC']],
      limit: 20
    });
    console.log(`Total Users: ${users.length}`);
    if (users.length > 0) {
      console.log('Recent Users:');
      users.forEach((user, index) => {
        console.log(`  ${index + 1}. ${user.name} (${user.email}) - Role: ${user.role} - Created: ${user.createdAt}`);
      });
    } else {
      console.log('⚠️  No users found in database!');
    }
    console.log('');

    // Check Doctors
    console.log('📊 Checking Doctors...');
    const doctors = await Doctor.findAll({
      include: [
        { model: User, as: 'user', attributes: ['name', 'email'] },
        { model: Department, as: 'department', attributes: ['name'] }
      ],
      order: [['createdAt', 'DESC']],
      limit: 20
    });
    console.log(`Total Doctors: ${doctors.length}`);
    if (doctors.length > 0) {
      console.log('Recent Doctors:');
      doctors.forEach((doctor, index) => {
        const userName = doctor.user?.name || 'N/A';
        const deptName = doctor.department?.name || 'N/A';
        console.log(`  ${index + 1}. ${userName} - Status: ${doctor.status} - Department: ${deptName} - Created: ${doctor.createdAt}`);
      });
    } else {
      console.log('⚠️  No doctors found in database!');
    }
    console.log('');

    // Check Doctors by Status
    console.log('📊 Doctors by Status:');
    const pendingDoctors = await Doctor.count({ where: { status: 'pending' } });
    const approvedDoctors = await Doctor.count({ where: { status: 'approved' } });
    const rejectedDoctors = await Doctor.count({ where: { status: 'rejected' } });
    console.log(`  Pending: ${pendingDoctors}`);
    console.log(`  Approved: ${approvedDoctors}`);
    console.log(`  Rejected: ${rejectedDoctors}`);
    console.log('');

    // Check Departments
    console.log('📊 Checking Departments...');
    const departments = await Department.findAll({
      attributes: ['id', 'name', 'description', 'createdAt'],
      order: [['createdAt', 'DESC']]
    });
    console.log(`Total Departments: ${departments.length}`);
    if (departments.length > 0) {
      console.log('Departments:');
      departments.forEach((dept, index) => {
        console.log(`  ${index + 1}. ${dept.name} - ${dept.description || 'No description'}`);
      });
    } else {
      console.log('⚠️  No departments found in database!');
    }
    console.log('');

    // Check if there are doctors without users
    console.log('📊 Checking for orphaned records...');
    const doctorsWithoutUsers = await Doctor.findAll({
      include: [
        {
          model: User,
          as: 'user',
          required: false
        }
      ],
      where: {
        '$user.id$': null
      }
    });
    if (doctorsWithoutUsers.length > 0) {
      console.log(`⚠️  Found ${doctorsWithoutUsers.length} doctors without associated users!`);
    } else {
      console.log('✅ No orphaned doctor records found.');
    }
    console.log('');

    // Check database tables
    console.log('📊 Checking database tables...');
    const [results] = await sequelize.query(`
      SELECT table_name 
      FROM information_schema.tables 
      WHERE table_schema = 'public' 
      AND table_type = 'BASE TABLE'
      ORDER BY table_name;
    `);
    console.log(`Total Tables: ${results.length}`);
    results.forEach((row, index) => {
      console.log(`  ${index + 1}. ${row.table_name}`);
    });

    console.log('\n✅ Database check completed!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error checking database:', error.message);
    if (error.original) {
      console.error('❌ Original error:', error.original.message);
    }
    console.error('Full error:', error);
    process.exit(1);
  }
};

checkDatabase();






