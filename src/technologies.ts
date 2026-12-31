export type Technology = { name: string; slug: string };
export type TechnologyGroup = { name: string; items: Technology[] };

// The five categories follow Ravindu's public GitHub profile README.
export const technologyGroups: TechnologyGroup[] = [
  { name: 'Languages', items: [
    { name: 'C', slug: 'c' }, { name: 'C++', slug: 'cplusplus' }, { name: 'Java', slug: 'java' },
    { name: 'JavaScript', slug: 'javascript' }, { name: 'Python', slug: 'python' },
    { name: 'PHP', slug: 'php' }, { name: 'HTML5', slug: 'html5' }, { name: 'CSS3', slug: 'css3' },
  ] },
  { name: 'Frameworks & libraries', items: [
    { name: 'Spring Boot', slug: 'springboot' }, { name: 'React', slug: 'react' },
    { name: 'React Native', slug: 'reactnative' }, { name: 'Express.js', slug: 'express' },
    { name: 'Node.js', slug: 'nodejs' }, { name: 'FastAPI', slug: 'fastapi' },
    { name: 'Bootstrap', slug: 'bootstrap' }, { name: 'Vite', slug: 'vite' },
    { name: 'Apache Kafka', slug: 'kafka' }, { name: 'Keycloak', slug: 'keycloak' },
    { name: 'Microservices', slug: 'microservices' }, { name: 'JWT', slug: 'jwt' },
  ] },
  { name: 'AI & machine learning', items: [
    { name: 'PyTorch', slug: 'pytorch' }, { name: 'TensorFlow', slug: 'tensorflow' },
    { name: 'Scikit-learn', slug: 'scikitlearn' }, { name: 'Pandas', slug: 'pandas' },
    { name: 'NumPy', slug: 'numpy' }, { name: 'Matplotlib', slug: 'matplotlib' },
    { name: 'Plotly', slug: 'plotly' }, { name: 'n8n', slug: 'n8n' },
  ] },
  { name: 'Databases & cloud', items: [
    { name: 'MongoDB', slug: 'mongodb' }, { name: 'MySQL', slug: 'mysql' },
    { name: 'Firebase', slug: 'firebase' }, { name: 'Supabase', slug: 'supabase' },
    { name: 'Vercel', slug: 'vercel' }, { name: 'Apache', slug: 'apache' }, { name: 'AWS', slug: 'aws' },
  ] },
  { name: 'Tools', items: [
    { name: 'Git', slug: 'git' }, { name: 'GitHub', slug: 'github' },
    { name: 'Postman', slug: 'postman' }, { name: 'Docker', slug: 'docker' },
    { name: 'Kubernetes', slug: 'kubernetes' }, { name: 'Canva', slug: 'canva' },
  ] },
];

const bySlug = new Map(technologyGroups.flatMap(group => group.items).map(technology => [technology.slug, technology]));
export const circuitTechnologies = [
  'java', 'springboot', 'react', 'javascript',
  'python', 'pytorch', 'tensorflow', 'n8n',
  'mysql', 'mongodb', 'nodejs', 'kafka',
  'cplusplus', 'docker', 'kubernetes', 'aws',
].map(slug => bySlug.get(slug)!);
