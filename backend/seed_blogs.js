import sequelize from './config/database.js';
import User from './models/User.js';
import Doctor from './models/Doctor.js';
import Blog from './models/Blog.js';

async function seedBlogs() {
  try {
    await sequelize.authenticate();
    console.log('Connected to database.');

    // Get admin user for approval
    const admin = await User.findOne({ where: { role: 'admin' } });
    if (!admin) {
      console.log('No admin found. Aborting.');
      process.exit(1);
    }

    // Get all doctors
    const doctors = await Doctor.findAll({
      include: [{ model: User, as: 'user' }]
    });

    if (!doctors || doctors.length === 0) {
      console.log('No doctors found. Cannot create demo blogs.');
      process.exit(1);
    }

    // Define some demo blogs
    const demoBlogs = [
      {
        title: 'Understanding High Blood Pressure: Causes and Prevention',
        excerpt: 'High blood pressure is a common condition that affects the bodys arteries. Learn about the causes, symptoms, and how to prevent it.',
        content: `<h3>What is High Blood Pressure?</h3><p>High blood pressure, also known as hypertension, is a common condition in which the long-term force of the blood against your artery walls is high enough that it may eventually cause health problems, such as heart disease.</p><br><h3>Causes</h3><ul><li>Age</li><li>Family history</li><li>Being overweight or obese</li><li>Not being physically active</li><li>Using tobacco</li><li>Too much salt in your diet</li></ul><br><h3>Prevention</h3><p>Eating a healthy diet, exercising regularly, and avoiding smoking and excessive alcohol consumption are key steps in preventing high blood pressure.</p>`,
        category: 'Cardiology',
        image: 'https://images.unsplash.com/photo-1505506874110-6a7a6c9924cb?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        tags: ['Hypertension', 'Heart Health', 'Diet'],
      },
      {
        title: 'The Importance of Sleep for Mental Health',
        excerpt: 'Sleep and mental health are closely connected. Discover how getting enough rest can improve your mood and cognitive function.',
        content: `<h3>The Connection Between Sleep and Mental Health</h3><p>Sleep is essential for maintaining good mental health. Chronic sleep deprivation can lead to mood swings, irritability, and an increased risk of developing mental health disorders such as depression and anxiety.</p><br><h3>How Much Sleep Do You Need?</h3><p>Most adults need between 7 and 9 hours of sleep per night. However, individual needs may vary.</p><br><h3>Tips for Better Sleep</h3><ul><li>Stick to a sleep schedule</li><li>Create a restful environment</li><li>Limit screen time before bed</li><li>Watch what you eat and drink</li></ul>`,
        category: 'Mental Health',
        image: 'https://images.unsplash.com/photo-1511295742362-92c96b124e41?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        tags: ['Sleep', 'Wellness', 'Psychology'],
      },
      {
        title: 'Healthy Eating Habits for a Stronger Immune System',
        excerpt: 'Your diet plays a crucial role in supporting your immune system. Find out which foods can help you stay healthy.',
        content: `<h3>Nutrition and Immunity</h3><p>A well-balanced diet rich in vitamins and minerals is essential for a robust immune system. Proper nutrition helps the body fight off infections and recover more quickly from illnesses.</p><br><h3>Key Nutrients</h3><ul><li>Vitamin C (Citrus fruits, bell peppers)</li><li>Vitamin E (Nuts, seeds)</li><li>Zinc (Meat, shellfish, legumes)</li><li>Antioxidants (Berries, dark leafy greens)</li></ul><br><h3>Foods to Avoid</h3><p>Limit your intake of processed foods, refined sugars, and excessive alcohol, as these can weaken your immune response.</p>`,
        category: 'Nutrition',
        image: 'https://images.unsplash.com/photo-1490645935967-10de6ba17061?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        tags: ['Diet', 'Immunity', 'Healthy Lifestyle'],
      },
      {
        title: 'Managing Diabetes: Tips for Everyday Life',
        excerpt: 'Living with diabetes requires careful management, but with the right strategies, you can lead a healthy and active life.',
        content: `<h3>Living with Diabetes</h3><p>Diabetes is a chronic condition that affects how your body turns food into energy. Proper management is key to preventing complications and maintaining a high quality of life.</p><br><h3>Daily Management Strategies</h3><ul><li>Monitor your blood sugar levels regularly</li><li>Follow a healthy eating plan</li><li>Stay physically active</li><li>Take your medications as prescribed</li></ul><br><h3>When to See a Doctor</h3><p>Always consult with your healthcare provider if you experience unexplained changes in your blood sugar levels or if you have any concerns about your treatment plan.</p>`,
        category: 'Endocrinology',
        image: 'https://images.unsplash.com/photo-1579684385127-1ef15d508118?ixlib=rb-4.0.3&auto=format&fit=crop&w=800&q=80',
        tags: ['Diabetes', 'Chronic Care', 'Blood Sugar'],
      }
    ];

    // Assign blogs to doctors
    let doctorIndex = 0;
    for (let i = 0; i < demoBlogs.length; i++) {
      const blog = demoBlogs[i];
      const doctor = doctors[doctorIndex]; // get a doctor
      
      // Try to match the blog category with the doctor's specialization, or just use round-robin
      let selectedDoctor = doctor;
      const matchedDoctor = doctors.find(d => 
        (d.specialization && d.specialization.toLowerCase().includes(blog.category.toLowerCase())) ||
        (d.department && typeof d.department === 'string' && d.department.toLowerCase().includes(blog.category.toLowerCase()))
      );
      if (matchedDoctor) {
        selectedDoctor = matchedDoctor;
      } else {
        doctorIndex = (doctorIndex + 1) % doctors.length;
      }

      await Blog.create({
        ...blog,
        status: 'approved',
        authorId: selectedDoctor.userId, // Doctor's User ID
        approvedBy: admin.id,
        approvedAt: new Date(),
        views: Math.floor(Math.random() * 500) + 50,
        comments: Math.floor(Math.random() * 20) + 2
      });

      console.log(`Created blog: "${blog.title}" by Dr. ${selectedDoctor.user.name}`);
    }

    console.log('Successfully seeded demo blogs.');
    process.exit(0);

  } catch (error) {
    console.error('Error seeding blogs:', error);
    process.exit(1);
  }
}

seedBlogs();
