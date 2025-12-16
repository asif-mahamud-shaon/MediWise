import sequelize from './config/database.js';
import models from './models/index.js';
import bcrypt from 'bcryptjs';

const { User, Doctor, Department } = models;

const seedDemoData = async () => {
  try {
    await sequelize.authenticate();
    console.log('✅ Database connection established successfully.\n');

    // Get departments
    const departments = await Department.findAll();
    if (departments.length === 0) {
      console.log('❌ No departments found. Please run server first to create default departments.');
      process.exit(1);
    }

    console.log('📊 Found departments:', departments.map(d => d.name).join(', '));
    console.log('');

    // Sample Doctors Data
    const doctorsData = [
      {
        name: 'Dr. Ahmed Rahman',
        email: 'ahmed.rahman@mediwise.com',
        password: 'doctor123',
        phone: '+8801712345678',
        role: 'doctor',
        doctorInfo: {
          departmentId: departments[0]?.id, // Cardiology
          specialization: 'Cardiologist',
          experience: 15,
          qualification: 'MBBS, FCPS (Cardiology), MD',
          bio: 'Senior Cardiologist with 15 years of experience in treating heart diseases.',
          consultationFee: 1500,
          availableFrom: '09:00',
          availableTo: '17:00',
          status: 'approved'
        }
      },
      {
        name: 'Dr. Fatima Khan',
        email: 'fatima.khan@mediwise.com',
        password: 'doctor123',
        phone: '+8801712345679',
        role: 'doctor',
        doctorInfo: {
          departmentId: departments[1]?.id, // Neurology
          specialization: 'Neurologist',
          experience: 12,
          qualification: 'MBBS, MD (Neurology), DM',
          bio: 'Expert in treating neurological disorders and brain-related conditions.',
          consultationFee: 1800,
          availableFrom: '10:00',
          availableTo: '18:00',
          status: 'approved'
        }
      },
      {
        name: 'Dr. Hasan Ali',
        email: 'hasan.ali@mediwise.com',
        password: 'doctor123',
        phone: '+8801712345680',
        role: 'doctor',
        doctorInfo: {
          departmentId: departments[2]?.id, // Orthopedics
          specialization: 'Orthopedic Surgeon',
          experience: 20,
          qualification: 'MBBS, MS (Orthopedics), FRCS',
          bio: 'Specialized in bone and joint surgeries with 20 years of experience.',
          consultationFee: 2000,
          availableFrom: '08:00',
          availableTo: '16:00',
          status: 'approved'
        }
      },
      {
        name: 'Dr. Ayesha Begum',
        email: 'ayesha.begum@mediwise.com',
        password: 'doctor123',
        phone: '+8801712345681',
        role: 'doctor',
        doctorInfo: {
          departmentId: departments[3]?.id, // Pediatrics
          specialization: 'Pediatrician',
          experience: 10,
          qualification: 'MBBS, DCH, MD (Pediatrics)',
          bio: 'Caring pediatrician specializing in children\'s health and development.',
          consultationFee: 1200,
          availableFrom: '09:00',
          availableTo: '17:00',
          status: 'approved'
        }
      },
      {
        name: 'Dr. Karim Uddin',
        email: 'karim.uddin@mediwise.com',
        password: 'doctor123',
        phone: '+8801712345682',
        role: 'doctor',
        doctorInfo: {
          departmentId: departments[4]?.id, // Dermatology
          specialization: 'Dermatologist',
          experience: 8,
          qualification: 'MBBS, DDV, MD (Dermatology)',
          bio: 'Expert in skin conditions and cosmetic dermatology.',
          consultationFee: 1400,
          availableFrom: '11:00',
          availableTo: '19:00',
          status: 'approved'
        }
      },
      {
        name: 'Dr. Salma Akter',
        email: 'salma.akter@mediwise.com',
        password: 'doctor123',
        phone: '+8801712345683',
        role: 'doctor',
        doctorInfo: {
          departmentId: departments[5]?.id, // General Medicine
          specialization: 'General Physician',
          experience: 18,
          qualification: 'MBBS, FCPS (Medicine)',
          bio: 'Experienced general physician providing comprehensive healthcare.',
          consultationFee: 1000,
          availableFrom: '08:00',
          availableTo: '16:00',
          status: 'approved'
        }
      }
    ];

    // Demo Patients Data
    const patientsData = [
      {
        name: 'Rashid Ahmed',
        email: 'rashid.ahmed@example.com',
        password: 'patient123',
        phone: '+8801912345678',
        role: 'patient',
        address: 'Dhanmondi, Dhaka',
        dateOfBirth: '1990-05-15'
      },
      {
        name: 'Sultana Begum',
        email: 'sultana.begum@example.com',
        password: 'patient123',
        phone: '+8801912345679',
        role: 'patient',
        address: 'Gulshan, Dhaka',
        dateOfBirth: '1985-08-22'
      },
      {
        name: 'Mohammad Ali',
        email: 'mohammad.ali@example.com',
        password: 'patient123',
        phone: '+8801912345680',
        role: 'patient',
        address: 'Banani, Dhaka',
        dateOfBirth: '1992-11-10'
      },
      {
        name: 'Nusrat Jahan',
        email: 'nusrat.jahan@example.com',
        password: 'patient123',
        phone: '+8801912345681',
        role: 'patient',
        address: 'Mirpur, Dhaka',
        dateOfBirth: '1988-03-25'
      },
      {
        name: 'Kamal Hossain',
        email: 'kamal.hossain@example.com',
        password: 'patient123',
        phone: '+8801912345682',
        role: 'patient',
        address: 'Uttara, Dhaka',
        dateOfBirth: '1995-07-18'
      },
      {
        name: 'Fatema Khatun',
        email: 'fatema.khatun@example.com',
        password: 'patient123',
        phone: '+8801912345683',
        role: 'patient',
        address: 'Wari, Dhaka',
        dateOfBirth: '1993-12-05'
      },
      {
        name: 'Iqbal Hossain',
        email: 'iqbal.hossain@example.com',
        password: 'patient123',
        phone: '+8801912345684',
        role: 'patient',
        address: 'Mohakhali, Dhaka',
        dateOfBirth: '1991-09-30'
      },
      {
        name: 'Rokeya Begum',
        email: 'rokeya.begum@example.com',
        password: 'patient123',
        phone: '+8801912345685',
        role: 'patient',
        address: 'Dhanmondi, Dhaka',
        dateOfBirth: '1987-04-12'
      }
    ];

    console.log('🌱 Seeding demo data...\n');

    // Create Doctors
    console.log('👨‍⚕️ Creating sample doctors...');
    let doctorsCreated = 0;
    for (const doctorData of doctorsData) {
      try {
        // Check if user already exists
        const existingUser = await User.findOne({ where: { email: doctorData.email } });
        if (existingUser) {
          console.log(`  ⚠️  Doctor already exists: ${doctorData.name}`);
          continue;
        }

        // Create user (password will be hashed by beforeCreate hook)
        const user = await User.create({
          name: doctorData.name,
          email: doctorData.email,
          password: doctorData.password, // Hook will hash this
          role: doctorData.role,
          phone: doctorData.phone,
        });

        // Create doctor record
        await Doctor.create({
          userId: user.id,
          departmentId: doctorData.doctorInfo.departmentId,
          specialization: doctorData.doctorInfo.specialization,
          experience: doctorData.doctorInfo.experience,
          qualification: doctorData.doctorInfo.qualification,
          bio: doctorData.doctorInfo.bio,
          consultationFee: doctorData.doctorInfo.consultationFee,
          availableFrom: doctorData.doctorInfo.availableFrom,
          availableTo: doctorData.doctorInfo.availableTo,
          status: doctorData.doctorInfo.status,
        });

        console.log(`  ✅ Created: ${doctorData.name} (${doctorData.doctorInfo.specialization})`);
        doctorsCreated++;
      } catch (error) {
        console.error(`  ❌ Error creating doctor ${doctorData.name}:`, error.message);
      }
    }
    console.log(`\n✅ Created ${doctorsCreated} doctors.\n`);

    // Create Patients
    console.log('👥 Creating demo patients...');
    let patientsCreated = 0;
    for (const patientData of patientsData) {
      try {
        // Check if user already exists
        const existingUser = await User.findOne({ where: { email: patientData.email } });
        if (existingUser) {
          console.log(`  ⚠️  Patient already exists: ${patientData.name}`);
          continue;
        }

        // Create user (password will be hashed by beforeCreate hook)
        await User.create({
          name: patientData.name,
          email: patientData.email,
          password: patientData.password, // Hook will hash this
          role: patientData.role,
          phone: patientData.phone,
          address: patientData.address,
          dateOfBirth: patientData.dateOfBirth,
        });

        console.log(`  ✅ Created: ${patientData.name}`);
        patientsCreated++;
      } catch (error) {
        console.error(`  ❌ Error creating patient ${patientData.name}:`, error.message);
      }
    }
    console.log(`\n✅ Created ${patientsCreated} patients.\n`);

    // Summary
    const totalDoctors = await Doctor.count();
    const totalPatients = await User.count({ where: { role: 'patient' } });
    const approvedDoctors = await Doctor.count({ where: { status: 'approved' } });

    console.log('📊 Summary:');
    console.log(`  Total Doctors: ${totalDoctors} (${approvedDoctors} approved)`);
    console.log(`  Total Patients: ${totalPatients}`);
    console.log(`  Total Departments: ${departments.length}`);
    console.log('\n✅ Demo data seeding completed!');
    console.log('\n💡 Login Credentials:');
    console.log('  Doctors: Use email and password "doctor123"');
    console.log('  Patients: Use email and password "patient123"');
    console.log('  Admin: admin@mediwise.com / admin123');

    process.exit(0);
  } catch (error) {
    console.error('❌ Error seeding demo data:', error.message);
    if (error.original) {
      console.error('❌ Original error:', error.original.message);
    }
    console.error('Full error:', error);
    process.exit(1);
  }
};

seedDemoData();


