/**
 * testimonials.ts — LinkedIn recommendations for the new site (v2).
 *
 * Carried over unchanged from src/data/testimonials.ts. These are real
 * recommendations: do not edit the wording, names, titles or dates.
 * The only addition is the exported Testimonial type, which is unchanged too.
 */

export interface Testimonial {
  name: string;
  title: string;
  relationship: string;
  date: string;
  linkedin: string;
  quote: string;
}

export const TESTIMONIALS: Testimonial[] = [
  {
    name: 'Wael Naamah',
    title: 'Senior Software Engineer · MOHRE',
    relationship: 'Worked on the same team',
    date: 'May 2026',
    linkedin: 'https://www.linkedin.com/in/wael-naamah-4a8816192',
    quote: `I had the pleasure of working with Mazhar at Fuze, where he consistently demonstrated strong leadership, ownership, and technical expertise. He has the ability to guide teams effectively, support team members, and maintain a positive and collaborative work environment. Mazhar is dependable, proactive, and always focused on delivering high-quality results. I would confidently recommend him for any team.`,
  },
  {
    name: 'Khaleel Mughal',
    title: 'VP Engineering · Fuze Holdings',
    relationship: 'Managed Mazhar directly',
    date: 'May 2025',
    linkedin: 'https://www.linkedin.com/in/k77eel',
    quote: `I had the pleasure of managing and promoting Mazhar during a key growth phase of our team, and watching him evolve into a standout tech lead has been incredibly rewarding. He's the kind of person you want in the room when things get complex — calm under pressure, sharp with data, and always thinking about long-term impact.\n\nHe consistently challenged me (respectfully!) with fresh perspectives, brought a product mindset to everything he touched, and pushed for MVP clarity without ever losing sight of customer value. When I wasn't around, he stepped up without hesitation — leading the team, unblocking issues, and ensuring delivery stayed on track.\n\nWhat sets him apart is his blend of technical depth and leadership maturity. He cares deeply about the work, the people, and the outcome — and that combination is rare. I'm grateful for his support, ownership, and the way he helped shape our culture. Any team would be lucky to have him.`,
  },
  {
    name: 'Cassio Pereira',
    title: 'Fullstack Developer · Carde.io',
    relationship: 'Reported to Mazhar',
    date: 'Nov 2023',
    linkedin: 'https://www.linkedin.com/in/cassio-rodrigues-pereira',
    quote: `I had the pleasure of collaborating with Mazhar on the Mobile team, where his leadership was integral to our success. He spearheaded the development of a dynamic white-label application for trading card game events, showcasing expertise in React Native, Expo, and TypeScript.\n\nMazhar not only engineered a robust solution for score management but also demonstrated a commitment to best practices, ensuring maintainability and reliability across diverse brands. Their ability to coordinate with our team and foster a culture of excellence made a significant impact on our user-centric platform.\n\nIn summary, Mazhar is a skilled leader who seamlessly navigates complex projects, ensuring cutting-edge solutions and fostering a collaborative and innovative team environment. Working alongside them was both enriching and inspiring.`,
  },
  {
    name: 'Aleksandra Hayes',
    title: 'UX Designer · Apple',
    relationship: 'Worked on the same team',
    date: 'Nov 2023',
    linkedin: 'https://www.linkedin.com/in/aleksandra-hayes',
    quote: `I had the pleasure of working alongside Mazhar for 7 months at Carde.io. He is an exceptionally talented developer with a keen eye for detail and a strong ability to problem-solve. His contributions to our team were invaluable, especially when it came to tackling complex coding challenges and delivering high-quality results within tight deadlines.\n\nMazhar is not only highly skilled in various programming languages and frameworks but also an excellent team player, always ready to lend a helping hand and share his knowledge with others. His positive attitude and dedication to excellence make him a valuable asset to any organization.`,
  },
  {
    name: 'Barani Dharan',
    title: 'Senior Engineering Manager · VueData',
    relationship: 'Managed Mazhar directly',
    date: 'Jun 2021',
    linkedin: 'https://www.linkedin.com/in/barani-r-dharan',
    quote: `Maz is one of the great talents I worked with at VueData. We first collaborated in 2016, his initial years, to enhance a search feature for a movie streaming portal. He neither had the required experience nor took any help from seniors — figured it all out himself and delivered an amazing result. That feature is still being used in 2021.\n\nIn 2020, when I got to work with him again on a mobile app I could easily notice he had elevated himself to a different level — excellent app development skills, web development skills, and his code review skills were truly impressive. Always humble and willing to help.`,
  },
  {
    name: 'Packiyanath SK (Packy)',
    title: 'Co-Founder · VueData Technologies',
    relationship: 'Managed Mazhar directly',
    date: 'Jul 2021',
    linkedin: 'https://www.linkedin.com/in/packysk',
    quote: `Like he called out in his title: "❤️ to Code" — that's what he is all about. He was one of the best polyglot developers I have on my team. It's so darn easy to get him excited... just talk about tech problems. You wouldn't know where the next hour went talking to him... and end of day you will have a POC ready to go.\n\nI've seen him grow from being an out-of-college dev to this level of confidence in 5 years. He will always be a great strength to depend on.`,
  },
  {
    name: 'Rashid Shaikh',
    title: 'Ex-Founding Engineer (acq. 2021) · AI Agents',
    relationship: 'Managed Mazhar directly',
    date: 'Aug 2020',
    linkedin: 'https://www.linkedin.com/in/rashidalishaikh',
    quote: `I had the pleasure to work with Mazhar when we hired him to speed up our Android development. He turned out to be one of our best hires — hardworking with great work ethics. One quality I admired was he was always ready to learn new technologies to improve the product.\n\nHe maintained our core app in parallel to building an additional COVID-specific app and prototyping new features single-handedly. Despite juggling multiple projects, he always delivered before deadline — sometimes with more functionality than expected.`,
  },
  {
    name: 'Amit Ojha',
    title: 'VP Engineering & Data · Curology',
    relationship: 'Managed Mazhar directly',
    date: 'Sep 2019',
    linkedin: 'https://www.linkedin.com/in/aamitojha',
    quote: `Mazhar is a highly talented software engineer who is well versed in software architecture and development. I worked with him through an agency at a couple of companies and managed him directly. He is very inquisitive and his attention to detail makes him a great asset to the team. I highly recommend him for any software development positions.`,
  },
  {
    name: 'Vadivkarasi Mani',
    title: 'Strategic Consultant',
    relationship: 'Managed Mazhar directly',
    date: 'Sep 2021',
    linkedin: 'https://www.linkedin.com/in/vadivkarasi-mani-022a80114',
    quote: `Mazhar has been exceptionally talented when it comes to technology and the usage of the same. His thought process on any new architecture has added value in terms of time and effort.\n\nVery observant, self-driven, and highly motivating team player. Team players like him can make any PM job smooth.`,
  },
  {
    name: 'Sam Bender',
    title: 'Software Engineer',
    relationship: 'Managed Mazhar directly',
    date: 'May 2021',
    linkedin: 'https://www.linkedin.com/in/-sam-bender-',
    quote: `Mazhar is a hardworking and skilled full stack developer who is able to work independently and collect requirements in order to implement features effectively. He is a pleasure to work with.`,
  },
  {
    name: 'Rakesh Kadamur',
    title: 'Senior Software Engineer · Crowe',
    relationship: "Mazhar's mentor",
    date: 'Aug 2019',
    linkedin: 'https://www.linkedin.com/in/rakesh-kadamur-2a5ba831',
    quote: `I know Mazhar since the time he was a fresher. The one thing I could notice during that time, which is pretty evident in him, is his dedication and commitment towards the tasks he picks up. Even after 2.5+ years I could see no change — in fact, he has grown to the level of leading a team with his technical and team management skills successfully. I am sure he will be an asset to any organisation.`,
  },
  {
    name: 'Nivedhitha Arumugam',
    title: 'Manager, Marketing & Recruitment',
    relationship: 'Worked with Mazhar',
    date: 'Aug 2019',
    linkedin: 'https://www.linkedin.com/in/nivedhitha-arumugam',
    quote: `Mazhar is one of the most diligent, hardworking employees I have come across. He is agile and versatile. I wish him luck for his future endeavours.`,
  },
  {
    name: 'Prasad Mariappan',
    title: 'Project Manager · MC Medisoft',
    relationship: 'External collaborator',
    date: 'May 2019',
    linkedin: 'https://www.linkedin.com/in/prasad-mariappan-555bb033',
    quote: `Mazhar is committed and energetic — he understands requirements well and proved himself to be very talented and reliable. A fast learner and a very good team player who is always available to help anyone. He is a valuable resource to any organisation.`,
  },
];
