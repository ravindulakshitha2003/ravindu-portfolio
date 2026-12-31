export const profile = {
  name: 'Ravindu Lakshitha',
  firstName: 'Ravindu',
  email: 'ravindulakshitha20032411@gmail.com',
  phone: '076 700 4874',
  phoneInternational: '+94767004874',
  whatsapp: 'https://wa.me/94767004874',
  location: 'Sri Lanka',
  university: 'University of Ruhuna',
  degree: 'Computer Science',
  photo: '/profile.png',
  github: 'https://github.com/ravindulakshitha2003',
  linkedin: 'https://www.linkedin.com/in/ravindu-lakshitha-233479369',
  resume: '',
};

export type Project = {
  id: string;
  name: string;
  category: string;
  description: string;
  detail: string;
  tags: string[];
  cover: string;
  coverAlt: string;
  links: { label: string; url: string }[];
  featured?: boolean;
  status?: string;
};

export const projects: Project[] = [
  {
    id: 'tuskernet',
    name: 'Tuskernet',
    category: 'Conservation & community safety',
    description: 'A community-powered elephant sighting and alert platform that helps people stay informed about nearby wildlife activity.',
    detail: 'Tuskernet combines a mobile app for reporting elephant sightings, adding photos, viewing live alerts and tracking safety zones with a web dashboard for monitoring reports, village zones and sensor data.',
    tags: ['React Native', 'React', 'Expo', 'Supabase', 'Leaflet'],
    cover: '/projects/tuskernet.jpg',
    coverAlt: 'An Asian elephant at a green forest and paddy-field boundary in Sri Lanka',
    links: [
      { label: 'Mobile app', url: 'https://github.com/ravindulakshitha2003/Cursor-colombo/tree/main/Tuskernet' },
      { label: 'Web dashboard', url: 'https://github.com/ravindulakshitha2003/Cursor-colombo/tree/main/ElephantH' },
    ],
    featured: true,
  },
  {
    id: 'eleguard',
    name: 'EleGuard',
    category: 'IoT & wildlife protection',
    description: 'An early-warning prototype that uses simulated ground vibration data to detect elephant activity and alert farmers.',
    detail: 'EleGuard explores how seismic sensors could help reduce human-elephant conflict. In the prototype, Firebase simulates sensor data, a Spring Boot backend classifies threat levels, and a React Native app displays alerts. Real-world sensor deployment is a future step.',
    tags: ['React Native', 'Spring Boot', 'Firebase', 'IoT'],
    cover: '/projects/eleguard.jpg',
    coverAlt: 'Illustrative ground vibration sensor beside a field with a distant elephant',
    links: [{ label: 'GitHub repository', url: 'https://github.com/ravindulakshitha2003/EleGuard-LK' }],
    status: 'Prototype',
  },
  {
    id: 'bloom-and-bliss',
    name: 'Bloom & Bliss',
    category: 'Full-stack e-commerce',
    description: 'An online flower store built for a business, with product browsing, checkout, order tracking and an admin dashboard.',
    detail: 'A complete flower bouquet e-commerce experience for Sri Lanka. The React frontend includes a product catalog, shopping cart, customer accounts and order tracking, with an Express and MongoDB backend for authentication and application data.',
    tags: ['React', 'Express.js', 'MongoDB', 'JWT'],
    cover: '/projects/bloom-and-bliss.jpg',
    coverAlt: 'A carefully arranged bouquet of pink and white flowers in ivory wrapping',
    links: [{ label: 'GitHub repository', url: 'https://github.com/ravindulakshitha2003/Flowere-Bokky-' }],
  },
  {
    id: 'agrishare',
    name: 'AgriShare',
    category: 'Mobile marketplace',
    description: 'A fruit marketplace where farmers set a minimum price for their produce, and buyers compete through bidding or make purchases.',
    detail: 'AgriShare connects farmers with buyers through a React Native mobile app. Its backend includes authentication, supplier, auction and notification services, supported by Spring Boot, Kafka, MongoDB and MySQL.',
    tags: ['React Native', 'Expo', 'Spring Boot', 'Kafka', 'MongoDB'],
    cover: '/projects/agrishare.jpg',
    coverAlt: 'Fresh tropical fruit arranged in crates at a Sri Lankan farm collection market',
    links: [
      { label: 'Mobile app', url: 'https://github.com/ravindulakshitha2003/agri-share-app' },
      { label: 'Backend', url: 'https://github.com/ravindulakshitha2003/agri_share_backend' },
    ],
  },
  {
    id: 'seravo-ai',
    name: 'Seravo AI',
    category: 'Agentic AI & travel',
    description: 'An AI-powered travel planner that suggests Sri Lankan trips based on your budget, dates and personal preferences.',
    detail: 'Seravo AI collects details about a traveler’s destination, budget, group size and travel style, then sends the preferences to an n8n-powered AI workflow to support personalized travel planning.',
    tags: ['React', 'n8n', 'AI Agents', 'Vite'],
    cover: '/projects/seravo-ai.jpg',
    coverAlt: 'A train winding through lush tea-covered hills in Sri Lanka',
    links: [{ label: 'GitHub repository', url: 'https://github.com/ravindulakshitha2003/NTravelingWebAutomationN8N' }],
  },
];

export type Achievement = {
  id: string;
  title: string;
  role: string;
  organizer: string;
  year: string;
  description: string;
  link?: string;
  image?: string;
  imageAlt?: string;
};

export const achievements: Achievement[] = [
  {
    id: 'animus-1',
    title: 'ANIMUS 1.0',
    role: 'Competition winner & organizing team',
    organizer: 'University of Ruhuna · Cybersecurity CTF',
    year: '2026',
    description: 'Helped organize the university’s cybersecurity Capture the Flag competition and won as part of the team. The experience strengthened my teamwork, coordination and problem-solving skills.',
    link: profile.linkedin,
  },
];

export const skills = [
  { number: '01', title: 'Agentic AI', description: 'AI assistants that can plan, use tools and automate everyday work.', tools: ['LLMs', 'n8n', 'RAG'], icon: 'brain' },
  { number: '02', title: 'Machine Learning', description: 'Using data to find patterns and make useful predictions.', tools: ['Python', 'Scikit-learn', 'Pandas'], icon: 'activity' },
  { number: '03', title: 'Full-stack Development', description: 'Building complete web and mobile applications, from design to backend.', tools: ['React', 'React Native', 'Spring Boot', 'Node.js'], icon: 'code' },
  { number: '04', title: 'Cloud & AWS', description: 'Building and deploying applications in the cloud.', tools: ['AWS', 'EC2', 'S3', 'Docker'], icon: 'cloud' },
];

