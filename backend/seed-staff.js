import dotenv from 'dotenv';
import bcrypt from 'bcryptjs';
import sequelize from './config/database.js';
import User from './models/User.js';
import Staff from './models/Staff.js';

dotenv.config();

const staffData = [
  {
    name: 'Rahim Uddin',
    email: 'rahim.receptionist@mediwise.com',
    password: 'staff123',
    role: 'staff',
    phone: '01711000001',
    position: 'Receptionist',
    department: 'Front Desk',
    salary: 20000,
    status: 'active'
  },
  {
    name: 'Ayesha Siddiqa',
    email: 'ayesha.nurse@mediwise.com',
    password: 'staff123',
    role: 'staff',
    phone: '01711000002',
    position: 'Senior Nurse',
    department: 'Emergency',
    salary: 25000,
    status: 'active'
  },
  {
    name: 'Tariqul Islam',
    email: 'tariqul.pharmacy@mediwise.com',
    password: 'staff123',
    role: 'staff',
    phone: '01711000003',
    position: 'Pharmacist',
    department: 'Pharmacy',
    salary: 30000,
    status: 'active'
  },
  {
    name: 'Farjana Yesmin',
    email: 'farjana.accounts@mediwise.com',
    password: 'staff123',
    role: 'staff',
    phone: '01711000004',
    position: 'Accountant',
    department: 'Billing',
    salary: 35000,
    status: 'active'
  }
];

const seedStaff = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Connected to database for staff seeding.');

    for (const staff of staffData) {
      // Check if user already exists
      let user = await User.findOne({ where: { email: staff.email } });
      
      if (!user) {
        // Create user
        user = await User.create({
          name: staff.name,
          email: staff.email,
          password: staff.password, // beforeCreate hook handles hashing
          role: staff.role,
          phone: staff.phone
        });
        console.log(`✅ User created: ${staff.name} (${staff.email})`);

        // Create staff record
        await Staff.create({
          userId: user.id,
          position: staff.position,
          department: staff.department,
          salary: staff.salary,
          status: staff.status
        });
        console.log(`✅ Staff record created for: ${staff.name} - ${staff.position}`);
      } else {
        console.log(`⚠️  User already exists: ${staff.email}`);
      }
    }

    console.log('🎉 Staff seeding completed successfully!');
    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding staff:', error);
    process.exit(1);
  }
};

seedStaff();
