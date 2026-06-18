const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const mysql = require('mysql2/promise');
const multer = require('multer');
const path = require('path');
const fs = require('fs');
const articleRoutes = require('./routes/articles');
const authRoutes = require('./routes/auth');
const authMiddleware = require('./middleware/auth');

dotenv.config();

const app = express();

// Ensure uploads directory exists
const uploadsDir = path.join(__dirname, 'public', 'uploads');
if (!fs.existsSync(uploadsDir)) {
  fs.mkdirSync(uploadsDir, { recursive: true });
}

// Multer Storage Configuration
const storage = multer.diskStorage({
  destination: function (req, file, cb) {
    cb(null, uploadsDir);
  },
  filename: function (req, file, cb) {
    const uniqueSuffix = Date.now() + '-' + Math.round(Math.random() * 1E9);
    cb(null, uniqueSuffix + path.extname(file.originalname));
  }
});

const upload = multer({ storage: storage });

// Middleware
app.use(cors());
app.use(express.json());
// Serve uploaded files statically
app.use('/uploads', express.static(path.join(__dirname, 'public', 'uploads')));

const categoriesRoutes = require('./routes/categories');
const dashboardRoutes = require('./routes/dashboard');
const trackRoutes = require('./routes/track');
const settingsRoutes = require('./routes/settings');
const messagesRoutes = require('./routes/messages');

// Routes
app.use('/api/auth', authRoutes);
app.use('/api/categories', categoriesRoutes);
app.use('/api/articles', articleRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/track', trackRoutes);
app.use('/api/settings', settingsRoutes);
app.use('/api/messages', messagesRoutes);

app.post('/api/upload', authMiddleware, upload.single('image'), (req, res) => {
  if (!req.file) {
    return res.status(400).json({ message: 'No file uploaded' });
  }
  // Return the URL to the uploaded image
  const imageUrl = `http://localhost:5000/uploads/${req.file.filename}`;
  res.status(200).json({ url: imageUrl });
});

app.get('/api', (req, res) => {
  res.json({ message: 'Welcome to News Portal API' });
});

const PORT = process.env.PORT || 5000;

// Initialize Database and Server
async function initialize() {
  try {
    // 1. Connect without database to create it if it doesn't exist
    const connection = await mysql.createConnection({
      host: process.env.DB_HOST || 'localhost',
      user: process.env.DB_USER || 'root',
      password: process.env.DB_PASSWORD || '',
    });
    
    const dbName = process.env.DB_NAME || 'news_portal';
    await connection.query(`CREATE DATABASE IF NOT EXISTS \`${dbName}\`;`);
    console.log(`Database "${dbName}" created or already exists.`);
    await connection.end();

    // 2. Now that DB exists, initialize Sequelize
    const sequelize = require('./config/database');
    const Admin = require('./models/Admin');
    const Category = require('./models/Category');
    const Article = require('./models/Article');
    const Visitor = require('./models/Visitor');
    const DailyStat = require('./models/DailyStat');
    const Setting = require('./models/Setting');
    const Message = require('./models/Message');
    
    await sequelize.sync({ force: false }); // Sync models
    console.log('Database connected & models synced');
    
    // Seed default settings if empty
    const settingsCount = await Setting.count();
    if (settingsCount === 0) {
      await Setting.bulkCreate([
        { key: 'site_name', value: 'GlobalNews' },
        { key: 'seo_title', value: 'Global News Portal' },
        { key: 'seo_description', value: 'Bilingual news portal offering the latest updates.' },
        { key: 'seo_keywords', value: 'news, global, updates' },
        { key: 'contact_email', value: 'info@globalnews.in' },
        { key: 'logo_url', value: '' },
        { key: 'favicon_url', value: '' },
        { key: 'social_facebook', value: 'https://facebook.com' },
        { key: 'social_twitter', value: 'https://twitter.com' },
        { key: 'social_youtube', value: 'https://youtube.com' },
        { key: 'page_about', value: '<h1>About Us</h1><p>Welcome to our news portal.</p>' },
        { key: 'page_privacy', value: '<h1>Privacy Policy</h1><p>We respect your privacy.</p>' }
      ]);
      console.log('Default settings seeded.');
    }

    // Create default admin if none exists
    const bcrypt = require('bcryptjs');
    const adminCount = await Admin.count();
    if (adminCount === 0) {
      const hashedPassword = await bcrypt.hash('admin123', 10);
      await Admin.create({ username: 'admin', password: hashedPassword });
      console.log('Default admin created: admin / admin123');
    }
    
    // 3. Start Express
    app.listen(PORT, () => {
      console.log(`Backend server running on port ${PORT}`);
    });
  } catch (err) {
    console.error('Failed to initialize database. Please check your MySQL credentials in .env file!');
    console.error(err.message);
  }
}

initialize();
