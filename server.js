require('dotenv').config();
const express = require("express");
const cors = require("cors");
const helmet = require("helmet");
const rateLimit = require("express-rate-limit");
const session = require("express-session");
const bcrypt = require("bcryptjs");
const path = require("path");
const { google } = require("googleapis");

const app = express();
const PORT = process.env.PORT || 3000;

// Security middleware
app.use(helmet({
  contentSecurityPolicy: {
    directives: {
      defaultSrc: ["'self'"],
      styleSrc: ["'self'", "'unsafe-inline'"],
      scriptSrc: ["'self'"],
      imgSrc: ["'self'", "data:"],
    },
  },
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: "Too many requests from this IP, please try again later."
});
app.use(limiter);

// CORS configuration
const corsOptions = {
  origin: process.env.ALLOWED_ORIGINS?.split(',') || ['http://localhost:3000'],
  credentials: true,
  optionsSuccessStatus: 200
};
app.use(cors(corsOptions));

// Body parsing middleware
app.use(express.json({ limit: '10mb' }));
app.use(express.urlencoded({ extended: true, limit: '10mb' }));

// Session configuration
app.use(session({
  secret: process.env.SESSION_SECRET || 'cocacola-kwanza-pos-secret-key-2024',
  resave: false,
  saveUninitialized: false,
  cookie: {
    secure: process.env.NODE_ENV === 'production',
    httpOnly: true,
    maxAge: 24 * 60 * 60 * 1000 // 24 hours
  },
  name: 'cocacola.session'
}));

// Serve static frontend files
app.use(express.static(path.join(__dirname, "frontend")));

// Google Sheets auth with environment variables
const serviceAccount = {
  type: process.env.GOOGLE_SERVICE_ACCOUNT_TYPE,
  project_id: process.env.GOOGLE_PROJECT_ID,
  private_key_id: process.env.GOOGLE_PRIVATE_KEY_ID,
  private_key: process.env.GOOGLE_PRIVATE_KEY?.replace(/\\n/g, '\n'),
  client_email: process.env.GOOGLE_CLIENT_EMAIL,
  client_id: process.env.GOOGLE_CLIENT_ID,
  auth_uri: process.env.GOOGLE_AUTH_URI,
  token_uri: process.env.GOOGLE_TOKEN_URI,
  auth_provider_x509_cert_url: process.env.GOOGLE_AUTH_PROVIDER_CERT_URL,
  client_x509_cert_url: process.env.GOOGLE_CLIENT_CERT_URL,
  universe_domain: process.env.GOOGLE_UNIVERSE_DOMAIN
};

const auth = new google.auth.GoogleAuth({
  credentials: serviceAccount,
  scopes: ["https://www.googleapis.com/auth/spreadsheets.readonly"],
});

const spreadsheetId = process.env.GOOGLE_SHEET_ID;

// Default admin credentials (in production, these should be in a database)
const DEFAULT_USERS = [
  {
    id: 1,
    username: 'admin',
    password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // 'password'
    role: 'admin',
    name: 'System Administrator'
  },
  {
    id: 2,
    username: 'sales',
    password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // 'password'
    role: 'sales',
    name: 'Sales Representative'
  },
  {
    id: 3,
    username: 'manager',
    password: '$2a$10$92IXUNpkjO0rOQ5byMi.Ye4oKoEa3Ro9llC/.og/at2.uheWG/igi', // 'password'
    role: 'manager',
    name: 'Sales Manager'
  }
];

// Authentication middleware
function requireAuth(req, res, next) {
  if (req.session && req.session.user) {
    return next();
  } else {
    // For API requests, return JSON error
    if (req.xhr || req.headers.accept.indexOf('json') > -1) {
      return res.status(401).json({ 
        error: 'Authentication required',
        message: 'Please log in to access this resource'
      });
    }
    // For page requests, redirect to login
    return res.redirect('/login.html');
  }
}

// Role-based authorization middleware
function requireRole(roles) {
  return (req, res, next) => {
    if (!req.session || !req.session.user) {
      return res.status(401).json({ 
        error: 'Authentication required',
        message: 'Please log in to access this resource'
      });
    }
    
    if (!roles.includes(req.session.user.role)) {
      return res.status(403).json({ 
        error: 'Insufficient permissions',
        message: 'You do not have permission to access this resource'
      });
    }
    
    next();
  };
}

// Helper function to find user by username
function findUserByUsername(username) {
  return DEFAULT_USERS.find(user => user.username === username);
}

// Helper function to validate password
async function validatePassword(password, hashedPassword) {
  return await bcrypt.compare(password, hashedPassword);
}

// Helper function to get data from a sheet with enhanced error handling
async function getSheetData(range) {
  try {
    if (!spreadsheetId) {
      throw new Error('Google Sheet ID not configured');
    }
    
    const client = await auth.getClient();
    const sheets = google.sheets({ version: "v4", auth: client });
    
    const response = await sheets.spreadsheets.values.get({
      spreadsheetId,
      range,
    });
    
    return response.data.values || [];
  } catch (error) {
    console.error(`Error fetching data from range ${range}:`, error.message);
    throw error;
  }
}

// Authentication routes
app.post('/auth/login', async (req, res) => {
  try {
    const { username, password } = req.body;
    
    // Validate input
    if (!username || !password) {
      return res.status(400).json({ 
        error: 'Validation error',
        message: 'Username and password are required'
      });
    }
    
    // Find user
    const user = findUserByUsername(username.toLowerCase());
    if (!user) {
      return res.status(401).json({ 
        error: 'Invalid credentials',
        message: 'Invalid username or password'
      });
    }
    
    // Validate password
    const isValidPassword = await validatePassword(password, user.password);
    if (!isValidPassword) {
      return res.status(401).json({ 
        error: 'Invalid credentials',
        message: 'Invalid username or password'
      });
    }
    
    // Create session
    req.session.user = {
      id: user.id,
      username: user.username,
      role: user.role,
      name: user.name,
      loginTime: new Date().toISOString()
    };
    
    console.log(`✅ User logged in: ${user.username} (${user.role})`);
    
    res.json({ 
      success: true,
      message: 'Login successful',
      user: {
        id: user.id,
        username: user.username,
        role: user.role,
        name: user.name
      },
      redirectUrl: '/'
    });
    
  } catch (err) {
    console.error('Login error:', err);
    res.status(500).json({ 
      error: 'Internal server error',
      message: 'Login failed. Please try again.'
    });
  }
});

app.post('/auth/logout', (req, res) => {
  const username = req.session?.user?.username;
  
  req.session.destroy((err) => {
    if (err) {
      console.error('Logout error:', err);
      return res.status(500).json({ 
        error: 'Logout failed',
        message: 'Failed to log out. Please try again.'
      });
    }
    
    console.log(`👋 User logged out: ${username || 'unknown'}`);
    
    res.clearCookie('cocacola.session');
    res.json({ 
      success: true,
      message: 'Logged out successfully',
      redirectUrl: '/login.html'
    });
  });
});

app.get('/auth/check-session', (req, res) => {
  if (req.session && req.session.user) {
    res.json({ 
      authenticated: true,
      user: req.session.user
    });
  } else {
    res.json({ 
      authenticated: false
    });
  }
});

app.get('/auth/user-info', requireAuth, (req, res) => {
  res.json({ 
    user: req.session.user
  });
});
// API to get Mauzo with enhanced error handling
app.get("/sales", requireAuth, async (req, res) => {
  try {
    const data = await getSheetData("Mauzo!A1:J");
    
    if (!data || data.length === 0) {
      return res.status(404).json({ 
        error: 'No sales data found',
        message: 'The sales sheet appears to be empty or inaccessible'
      });
    }
    
    res.json(data);
  } catch (err) {
    console.error('Sales API Error:', err);
    res.status(500).json({ 
      error: 'Failed to fetch sales data',
      message: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
    });
  }
});

// API to get Form Ya Mauzo with enhanced error handling
// API to get Form Ya Mauzo with enhanced error handling
app.get("/form-ya-mauzo", requireAuth, async (req, res) => {
  try {
    const data = await getSheetData("Form Ya Mauzo!A1:L");
    
    if (!data || data.length === 0) {
      return res.status(404).json({ 
        error: 'No customer form data found',
        message: 'The customer forms sheet appears to be empty or inaccessible'
      });
    }
    
    res.json(data);
  } catch (err) {
    console.error('Form Ya Mauzo API Error:', err);
    res.status(500).json({ 
      error: 'Failed to fetch customer form data',
      message: process.env.NODE_ENV === 'development' ? err.message : 'Internal server error'
    });
  }
});

// Serve frontend index.html
app.get("/", requireAuth, (req, res) => {
  res.sendFile(path.join(__dirname, "frontend/index.html"));
});

// Serve login page (no authentication required)
app.get("/login.html", (req, res) => {
  // If user is already logged in, redirect to main app
  if (req.session && req.session.user) {
    return res.redirect('/');
  }
  res.sendFile(path.join(__dirname, "frontend/login.html"));
});

// Health check endpoint
app.get("/health", (req, res) => {
  res.json({ 
    status: 'OK', 
    timestamp: new Date().toISOString(),
    version: '1.0.0'
  });
});

// 404 handler
app.use((req, res) => {
  res.status(404).json({ 
    error: 'Not Found',
    message: 'The requested resource was not found'
  });
});

// Global error handler
app.use((err, req, res, next) => {
  console.error('Unhandled error:', err);
  res.status(500).json({
    error: 'Internal Server Error',
    message: process.env.NODE_ENV === 'development' ? err.message : 'Something went wrong'
  });
});

// Graceful startup with configuration validation
async function startServer() {
  try {
    // Validate required environment variables
    const requiredVars = ['GOOGLE_SHEET_ID', 'GOOGLE_CLIENT_EMAIL', 'GOOGLE_PRIVATE_KEY'];
    const missingVars = requiredVars.filter(varName => !process.env[varName]);
    
    if (missingVars.length > 0) {
      throw new Error(`Missing required environment variables: ${missingVars.join(', ')}`);
    }
    
    // Test Google Sheets connection
    console.log('🔍 Testing Google Sheets connection...');
    await getSheetData('Mauzo!A1:A1'); // Simple test query
    console.log('✅ Google Sheets connection successful');
    
    app.listen(PORT, () => {
      console.log(`✅ Server running at http://localhost:${PORT}`);
      console.log(`🔒 Security middleware enabled`);
      console.log(`📊 Google Sheets integration active`);
      console.log(`🌍 Environment: ${process.env.NODE_ENV || 'development'}`);
    });
  } catch (error) {
    console.error('❌ Failed to start server:', error.message);
    process.exit(1);
  }
}

startServer();
