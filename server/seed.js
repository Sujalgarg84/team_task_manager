require('dotenv').config();
const { connectDB } = require('./config/db');
const { sequelize, User, Project, Task } = require('./models');

const seed = async () => {
  try {
    await connectDB();

    // Drop and recreate all tables
    await sequelize.sync({ force: true });
    console.log('Tables recreated.');

    // Create users
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@taskflow.com',
      password: 'admin123',
      role: 'admin',
    });

    const member1 = await User.create({
      name: 'Alice Johnson',
      email: 'alice@taskflow.com',
      password: 'alice123',
      role: 'member',
    });

    const member2 = await User.create({
      name: 'Bob Smith',
      email: 'bob@taskflow.com',
      password: 'bob123',
      role: 'member',
    });

    console.log('Created users.');

    // Create projects
    const project1 = await Project.create({
      name: 'Website Redesign',
      description: 'Complete overhaul of the company website with modern design and improved UX.',
      createdById: admin.id,
    });
    await project1.addMembers([admin.id, member1.id, member2.id]);

    const project2 = await Project.create({
      name: 'Mobile App Development',
      description: 'Build a cross-platform mobile application for iOS and Android.',
      createdById: admin.id,
    });
    await project2.addMembers([admin.id, member1.id]);

    const project3 = await Project.create({
      name: 'API Integration',
      description: 'Integrate third-party APIs for payment processing and analytics.',
      createdById: admin.id,
    });
    await project3.addMembers([admin.id, member2.id]);

    console.log('Created projects.');

    // Create tasks
    const now = new Date();
    await Task.bulkCreate([
      // Website Redesign tasks
      {
        title: 'Design homepage mockup',
        description: 'Create wireframes and high-fidelity mockups for the new homepage.',
        projectId: project1.id,
        assignedToId: member1.id,
        status: 'done',
        dueDate: new Date(now.getTime() - 2 * 24 * 60 * 60 * 1000),
        createdById: admin.id,
      },
      {
        title: 'Implement responsive navigation',
        description: 'Build a mobile-first responsive navigation bar with dropdown menus.',
        projectId: project1.id,
        assignedToId: member2.id,
        status: 'in-progress',
        dueDate: new Date(now.getTime() + 3 * 24 * 60 * 60 * 1000),
        createdById: admin.id,
      },
      {
        title: 'Set up CI/CD pipeline',
        description: 'Configure automated deployment pipeline with GitHub Actions.',
        projectId: project1.id,
        assignedToId: member1.id,
        status: 'todo',
        dueDate: new Date(now.getTime() + 7 * 24 * 60 * 60 * 1000),
        createdById: admin.id,
      },
      {
        title: 'Write unit tests for components',
        description: 'Add Jest and React Testing Library tests for all new components.',
        projectId: project1.id,
        assignedToId: member2.id,
        status: 'todo',
        dueDate: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000),
        createdById: admin.id,
      },
      // Mobile App tasks
      {
        title: 'Set up React Native project',
        description: 'Initialize the React Native project with Expo and configure dependencies.',
        projectId: project2.id,
        assignedToId: member1.id,
        status: 'done',
        dueDate: new Date(now.getTime() - 5 * 24 * 60 * 60 * 1000),
        createdById: admin.id,
      },
      {
        title: 'Build login screen',
        description: 'Create the login UI with form validation and API integration.',
        projectId: project2.id,
        assignedToId: member1.id,
        status: 'in-progress',
        dueDate: new Date(now.getTime() + 2 * 24 * 60 * 60 * 1000),
        createdById: admin.id,
      },
      {
        title: 'Design app icon and splash screen',
        description: 'Create branded app icon and animated splash screen.',
        projectId: project2.id,
        assignedToId: null,
        status: 'todo',
        dueDate: new Date(now.getTime() + 10 * 24 * 60 * 60 * 1000),
        createdById: admin.id,
      },
      // API Integration tasks
      {
        title: 'Research payment gateway APIs',
        description: 'Compare Stripe, PayPal, and Square for payment integration.',
        projectId: project3.id,
        assignedToId: member2.id,
        status: 'done',
        dueDate: new Date(now.getTime() - 3 * 24 * 60 * 60 * 1000),
        createdById: admin.id,
      },
      {
        title: 'Implement Stripe checkout',
        description: 'Set up Stripe checkout flow with webhook handlers.',
        projectId: project3.id,
        assignedToId: member2.id,
        status: 'in-progress',
        dueDate: new Date(now.getTime() + 5 * 24 * 60 * 60 * 1000),
        createdById: admin.id,
      },
      {
        title: 'Add analytics tracking',
        description: 'Integrate Google Analytics and Mixpanel for user behavior tracking.',
        projectId: project3.id,
        assignedToId: member2.id,
        status: 'todo',
        dueDate: new Date(now.getTime() - 1 * 24 * 60 * 60 * 1000),
        createdById: admin.id,
      },
    ]);

    console.log('Created tasks.');
    console.log('\n✅ Seed completed successfully!\n');
    console.log('Demo accounts:');
    console.log('  Admin:  admin@taskflow.com  / admin123');
    console.log('  Member: alice@taskflow.com  / alice123');
    console.log('  Member: bob@taskflow.com    / bob123');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seed();
