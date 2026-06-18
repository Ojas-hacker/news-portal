const sequelize = require('./config/database');
const Article = require('./models/Article');

// For simplicity, we just import mock data and seed it.
// In Node.js, we can't easily require a TS file directly without ts-node,
// so we'll just write a short raw JSON mock here or assume the user will create articles via admin.
// Since the frontend still uses `mockData.ts` mostly, let's just make a standalone seed array.

const seedData = [
  {
    title_en: "Welcome to Garhwal Post",
    title_hi: "गढ़वाल पोस्ट में आपका स्वागत है",
    excerpt_en: "This is the first article from our new database.",
    excerpt_hi: "यह हमारे नए डेटाबेस से पहला लेख है।",
    content_en: "Full content of the first article.",
    content_hi: "पहले लेख की पूरी सामग्री।",
    category: "uttarakhand",
    image: "https://images.unsplash.com/photo-1542281286-9e0a16bb7366?auto=format&fit=crop&q=80&w=800",
    isTrending: true,
  }
];

async function seed() {
  try {
    await sequelize.sync({ force: true });
    console.log('Database synced');
    
    await Article.bulkCreate(seedData);
    console.log('Database seeded with initial articles!');
    process.exit(0);
  } catch (err) {
    console.error('Failed to seed database:', err);
    process.exit(1);
  }
}

seed();
