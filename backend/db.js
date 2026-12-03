const fs = require('fs/promises');
const path = require('path');
const bcrypt = require('bcryptjs');

const databaseFolder = path.join(__dirname, '..', 'database');

const fileNames = {
  users: 'users.json',
  jobs: 'jobs.json',
  internships: 'internships.json',
  applications: 'applications.json',
  companies: 'companies.json',
  messages: 'messages.json',
  sessions: 'sessions.json'
};

async function readData(collection) {
  const file = path.join(databaseFolder, fileNames[collection]);
  const text = await fs.readFile(file, 'utf8');
  return JSON.parse(text);
}

async function writeData(collection, records) {
  const file = path.join(databaseFolder, fileNames[collection]);
  await fs.writeFile(file, JSON.stringify(records, null, 2));
  return records;
}

async function createRecord(collection, record) {
  const records = await readData(collection);

  const newRecord = {
    id: `${collection.slice(0, 3)}-${Date.now()}-${Math.floor(Math.random() * 10000)}`,
    createdAt: new Date().toISOString(),
    ...record
  };

  records.push(newRecord);
  await writeData(collection, records);

  return newRecord;
}

async function updateRecord(collection, id, changes) {
  const records = await readData(collection);

  const index = records.findIndex(record => record.id === id);

  if (index === -1) return null;

  records[index] = {
    ...records[index],
    ...changes,
    updatedAt: new Date().toISOString()
  };

  await writeData(collection, records);

  return records[index];
}

async function deleteRecord(collection, id) {
  const records = await readData(collection);

  const filtered = records.filter(record => record.id !== id);

  if (filtered.length === records.length) return false;

  await writeData(collection, filtered);

  return true;
}

async function findRecord(collection, id) {
  const records = await readData(collection);

  return records.find(record => record.id === id) || null;
}

async function addMissingDemoRecords(collection, demoRecords) {
  const existing = await readData(collection);

  const existingIds = new Set(existing.map(record => record.id));

  const newRecords = demoRecords.filter(
    record => !existingIds.has(record.id)
  );

  if (newRecords.length) {
    await writeData(collection, [...existing, ...newRecords]);
  }
}

async function seedDatabase() {
  await fs.mkdir(databaseFolder, { recursive: true });

  for (const collection of Object.keys(fileNames)) {
    const file = path.join(databaseFolder, fileNames[collection]);

    try {
      await fs.access(file);
    } catch {
      await fs.writeFile(file, '[]');
    }
  }

  const demoUsers = [
    {
      id: 'user-demo-1',
      name: 'Demo Student',
      email: 'student@careerbridge.com',
      password: await bcrypt.hash('Student@123', 10),
      role: 'student',
      active: true,
      skills: ['Java', 'HTML', 'CSS']
    },
    {
      id: 'user-demo-2',
      name: 'Demo Recruiter',
      email: 'recruiter@careerbridge.com',
      password: await bcrypt.hash('Recruiter@123', 10),
      role: 'recruiter',
      active: true,
      company: 'TechNova'
    },
    {
      id: 'user-demo-3',
      name: 'Portal Admin',
      email: 'admin@careerbridge.com',
      password: await bcrypt.hash('Admin@123', 10),
      role: 'admin',
      active: true
    },
    {
      id: 'user-demo-4',
      name: 'Aarav Sharma',
      email: 'aarav.student@gmail.com',
      password: await bcrypt.hash('Student@123', 10),
      role: 'student',
      active: true,
      skills: ['Java', 'SQL', 'Git']
    },
    {
      id: 'user-demo-5',
      name: 'Priya Verma',
      email: 'priya.student@gmail.com',
      password: await bcrypt.hash('Student@123', 10),
      role: 'student',
      active: true,
      skills: ['Python', 'Excel', 'Power BI']
    },
    {
      id: 'user-demo-6',
      name: 'Neha Singh',
      email: 'neha.student@gmail.com',
      password: await bcrypt.hash('Student@123', 10),
      role: 'student',
      active: true,
      skills: ['HTML', 'CSS', 'JavaScript']
    },
    {
      id: 'user-demo-7',
      name: 'Rohan Gupta',
      email: 'rohan.student@gmail.com',
      password: await bcrypt.hash('Student@123', 10),
      role: 'student',
      active: true,
      skills: ['React', 'JavaScript']
    },
    {
      id: 'user-demo-8',
      name: 'Ananya Rao',
      email: 'ananya.student@gmail.com',
      password: await bcrypt.hash('Student@123', 10),
      role: 'student',
      active: true,
      skills: ['Python', 'Machine Learning']
    },
    {
      id: 'user-demo-9',
      name: 'Recruiter BrightLabs',
      email: 'brightlabs.recruiter@gmail.com',
      password: await bcrypt.hash('Recruiter@123', 10),
      role: 'recruiter',
      active: true,
      company: 'BrightLabs'
    },
    {
      id: 'user-demo-10',
      name: 'Recruiter DataWorks',
      email: 'dataworks.recruiter@gmail.com',
      password: await bcrypt.hash('Recruiter@123', 10),
      role: 'recruiter',
      active: true,
      company: 'DataWorks'
    }
  ].map(user => ({
    createdAt: new Date().toISOString(),
    ...user
  }));

  await addMissingDemoRecords('users', demoUsers);

  const companies = [
    {
      id: 'company-1',
      name: 'TechNova',
      industry: 'Software Development',
      location: 'Delhi',
      description: 'Product engineering and software solutions.'
    },
    {
      id: 'company-2',
      name: 'BrightLabs',
      industry: 'Web Technology',
      location: 'Noida',
      description: 'Builds modern web and mobile applications.'
    },
    {
      id: 'company-3',
      name: 'DataWorks',
      industry: 'Data Analytics',
      location: 'Bengaluru',
      description: 'Data engineering, analytics and business intelligence.'
    },
    {
      id: 'company-4',
      name: 'CloudSprint',
      industry: 'Cloud Computing',
      location: 'Remote',
      description: 'Cloud platforms and DevOps services.'
    },
    {
      id: 'company-5',
      name: 'PixelCraft',
      industry: 'Design',
      location: 'Pune',
      description: 'Digital product design and user experience.'
    },
    {
      id: 'company-6',
      name: 'FinEdge',
      industry: 'FinTech',
      location: 'Mumbai',
      description: 'Technology for digital financial services.'
    },
    {
      id: 'company-7',
      name: 'CodeSphere',
      industry: 'IT Services',
      location: 'Hyderabad',
      description: 'Software consulting and application development.'
    },
    {
      id: 'company-8',
      name: 'GreenByte',
      industry: 'Technology',
      location: 'Jaipur',
      description: 'Technology solutions for sustainable businesses.'
    },
    {
      id: 'company-9',
      name: 'MarketMinds',
      industry: 'Digital Marketing',
      location: 'Gurugram',
      description: 'Marketing analytics and digital campaigns.'
    },
    {
      id: 'company-10',
      name: 'NextGen AI',
      industry: 'Artificial Intelligence',
      location: 'Remote',
      description: 'AI products and machine learning solutions.'
    }
  ].map(company => ({
    createdAt: new Date().toISOString(),
    ...company
  }));

  await addMissingDemoRecords('companies', companies);

  const jobData = [
    ['job-1', 'Junior Java Developer', 'TechNova', 'Delhi', 'Full-time', '₹4–6 LPA', 'Work on Java applications, APIs and database features.', ['Java', 'SQL'], 'user-demo-2'],
    ['job-2', 'Frontend Developer', 'BrightLabs', 'Noida', 'Full-time', '₹3–5 LPA', 'Create responsive websites and reusable UI components.', ['HTML', 'CSS', 'JavaScript'], 'user-demo-9'],
    ['job-3', 'Data Analyst', 'DataWorks', 'Bengaluru', 'Full-time', '₹4–7 LPA', 'Analyze business data and prepare useful reports.', ['SQL', 'Excel', 'Python'], 'user-demo-10'],
    ['job-4', 'Backend Developer', 'CodeSphere', 'Hyderabad', 'Full-time', '₹5–8 LPA', 'Develop backend services and REST APIs.', ['Node.js', 'Express', 'MongoDB'], 'user-demo-2'],
    ['job-5', 'Python Developer', 'NextGen AI', 'Remote', 'Full-time', '₹5–9 LPA', 'Build Python tools and support AI product development.', ['Python', 'REST API'], 'user-demo-10'],
    ['job-6', 'Cloud Support Engineer', 'CloudSprint', 'Remote', 'Full-time', '₹4–6 LPA', 'Support cloud deployments and troubleshoot services.', ['AWS', 'Linux', 'Networking'], 'user-demo-9'],
    ['job-7', 'UI/UX Designer', 'PixelCraft', 'Pune', 'Full-time', '₹3–5 LPA', 'Design user-friendly interfaces and prototypes.', ['Figma', 'UI', 'UX'], 'user-demo-2'],
    ['job-8', 'QA Engineer', 'TechNova', 'Delhi', 'Full-time', '₹3–5 LPA', 'Test web applications and report software defects.', ['Testing', 'Java', 'SQL'], 'user-demo-2'],
    ['job-9', 'React Developer', 'BrightLabs', 'Noida', 'Full-time', '₹5–8 LPA', 'Build frontend features using React.', ['React', 'JavaScript', 'CSS'], 'user-demo-9'],
    ['job-10', 'Business Analyst', 'FinEdge', 'Mumbai', 'Full-time', '₹4–6 LPA', 'Understand requirements and prepare business reports.', ['Excel', 'SQL', 'Communication'], 'user-demo-10'],
    ['job-11', 'Digital Marketing Executive', 'MarketMinds', 'Gurugram', 'Full-time', '₹3–4 LPA', 'Plan campaigns and review digital marketing metrics.', ['SEO', 'Content', 'Analytics'], 'user-demo-9'],
    ['job-12', 'Software Engineer', 'GreenByte', 'Jaipur', 'Full-time', '₹4–7 LPA', 'Contribute to software products and team projects.', ['Java', 'Git', 'Problem Solving'], 'user-demo-2']
  ];

  const jobs = jobData.map(
    ([id, title, company, location, type, salary, description, skills, recruiterId]) => ({
      id,
      title,
      company,
      location,
      type,
      salary,
      description,
      skills,
      recruiterId,
      active: true,
      createdAt: new Date().toISOString()
    })
  );

  await addMissingDemoRecords('jobs', jobs);

  const internshipData = [
    ['intern-1', 'Web Development Intern', 'BrightLabs', 'Remote', '3 months', '₹10,000/month', 'Build and test web pages with the development team.', ['HTML', 'CSS', 'JavaScript'], 'user-demo-9'],
    ['intern-2', 'Data Analyst Intern', 'DataWorks', 'Bengaluru', '2 months', '₹8,000/month', 'Clean datasets and create reports for the analytics team.', ['Excel', 'SQL'], 'user-demo-10'],
    ['intern-3', 'Java Developer Intern', 'TechNova', 'Delhi', '3 months', '₹12,000/month', 'Practice Java and work on backend modules.', ['Java', 'OOP', 'SQL'], 'user-demo-2'],
    ['intern-4', 'Python Intern', 'NextGen AI', 'Remote', '3 months', '₹10,000/month', 'Assist with Python scripts and ML experiments.', ['Python', 'Pandas'], 'user-demo-10'],
    ['intern-5', 'UI/UX Design Intern', 'PixelCraft', 'Pune', '2 months', '₹7,000/month', 'Create mockups and improve user flows.', ['Figma', 'UI/UX'], 'user-demo-2'],
    ['intern-6', 'Cloud Intern', 'CloudSprint', 'Remote', '3 months', '₹10,000/month', 'Learn cloud deployment and infrastructure basics.', ['AWS', 'Linux'], 'user-demo-9'],
    ['intern-7', 'Frontend Intern', 'CodeSphere', 'Hyderabad', '3 months', '₹9,000/month', 'Develop responsive components for web apps.', ['HTML', 'CSS', 'React'], 'user-demo-2'],
    ['intern-8', 'QA Testing Intern', 'TechNova', 'Delhi', '2 months', '₹8,000/month', 'Test features and write clear bug reports.', ['Testing', 'Manual QA'], 'user-demo-2'],
    ['intern-9', 'Marketing Intern', 'MarketMinds', 'Gurugram', '2 months', '₹6,000/month', 'Help with social media and campaign analysis.', ['SEO', 'Content'], 'user-demo-9'],
    ['intern-10', 'Business Analyst Intern', 'FinEdge', 'Mumbai', '3 months', '₹9,000/month', 'Assist with requirements and data reports.', ['Excel', 'Communication'], 'user-demo-10'],
    ['intern-11', 'React Intern', 'BrightLabs', 'Noida', '3 months', '₹12,000/month', 'Learn React and contribute to frontend tasks.', ['React', 'JavaScript'], 'user-demo-9'],
    ['intern-12', 'Software Intern', 'GreenByte', 'Jaipur', '3 months', '₹8,000/month', 'Work on beginner-friendly software tasks.', ['Java', 'Git'], 'user-demo-2']
  ];

  const internships = internshipData.map(
    ([id, title, company, location, duration, stipend, description, skills, recruiterId]) => ({
      id,
      title,
      company,
      location,
      type: duration,
      duration,
      stipend,
      description,
      skills,
      recruiterId,
      active: true,
      createdAt: new Date().toISOString()
    })
  );

  await addMissingDemoRecords('internships', internships);

  const applications = [
    {
      id: 'application-demo-1',
      studentId: 'user-demo-1',
      studentName: 'Demo Student',
      studentEmail: 'student@careerbridge.com',
      opportunityId: 'job-1',
      opportunityType: 'job',
      opportunityTitle: 'Junior Java Developer',
      company: 'TechNova',
      recruiterId: 'user-demo-2',
      coverLetter: 'I am interested in this Java developer role.',
      status: 'Applied'
    },
    {
      id: 'application-demo-2',
      studentId: 'user-demo-4',
      studentName: 'Aarav Sharma',
      studentEmail: 'aarav.student@gmail.com',
      opportunityId: 'job-3',
      opportunityType: 'job',
      opportunityTitle: 'Data Analyst',
      company: 'DataWorks',
      recruiterId: 'user-demo-10',
      coverLetter: 'I have practiced SQL and Excel.',
      status: 'Under Review'
    },
    {
      id: 'application-demo-3',
      studentId: 'user-demo-5',
      studentName: 'Priya Verma',
      studentEmail: 'priya.student@gmail.com',
      opportunityId: 'intern-2',
      opportunityType: 'internship',
      opportunityTitle: 'Data Analyst Intern',
      company: 'DataWorks',
      recruiterId: 'user-demo-10',
      coverLetter: 'I want to learn data analysis.',
      status: 'Shortlisted'
    },
    {
      id: 'application-demo-4',
      studentId: 'user-demo-6',
      studentName: 'Neha Singh',
      studentEmail: 'neha.student@gmail.com',
      opportunityId: 'intern-1',
      opportunityType: 'internship',
      opportunityTitle: 'Web Development Intern',
      company: 'BrightLabs',
      recruiterId: 'user-demo-9',
      coverLetter: 'I have frontend basics and project experience.',
      status: 'Applied'
    },
    {
      id: 'application-demo-5',
      studentId: 'user-demo-7',
      studentName: 'Rohan Gupta',
      studentEmail: 'rohan.student@gmail.com',
      opportunityId: 'job-9',
      opportunityType: 'job',
      opportunityTitle: 'React Developer',
      company: 'BrightLabs',
      recruiterId: 'user-demo-9',
      coverLetter: 'I have built React practice projects.',
      status: 'Interview'
    },
    {
      id: 'application-demo-6',
      studentId: 'user-demo-8',
      studentName: 'Ananya Rao',
      studentEmail: 'ananya.student@gmail.com',
      opportunityId: 'intern-4',
      opportunityType: 'internship',
      opportunityTitle: 'Python Intern',
      company: 'NextGen AI',
      recruiterId: 'user-demo-10',
      coverLetter: 'I am interested in Python and machine learning.',
      status: 'Rejected'
    }
  ].map(application => ({
    createdAt: new Date().toISOString(),
    ...application
  }));

  await addMissingDemoRecords('applications', applications);

  const messages = [
    {
      id: 'message-demo-1',
      name: 'Demo Visitor',
      email: 'visitor@gmail.com',
      subject: 'Portal question',
      message: 'How can I apply for an internship?',
      status: 'New',
      createdAt: new Date().toISOString()
    },
    {
      id: 'message-demo-2',
      name: 'Student User',
      email: 'student.help@gmail.com',
      subject: 'Account help',
      message: 'I need help with my student account.',
      status: 'New',
      createdAt: new Date().toISOString()
    }
  ];

  await addMissingDemoRecords('messages', messages);
}

module.exports = {
  readData,
  writeData,
  createRecord,
  updateRecord,
  deleteRecord,
  findRecord,
  seedDatabase
};