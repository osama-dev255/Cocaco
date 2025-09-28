# 🥤 Coca-Cola Kwanza POS System

A secure, modern Point of Sale (POS) system for Coca-Cola Kwanza Ltd, featuring real-time sales analytics and customer management integrated with Google Sheets.

## ✨ Features

- **Real-time Sales Dashboard** - Live sales data visualization
- **Customer Management** - Comprehensive customer form tracking
- **Smart Analytics** - Detailed customer purchase history and insights
- **Secure Authentication** - Environment-based credential management
- **Responsive Design** - Mobile-friendly interface
- **Rate Limiting** - API protection against abuse
- **Error Handling** - Robust error management and logging

## 🔒 Security Improvements (Recently Applied)

### ✅ Critical Security Fixes
- **Removed exposed credentials** - Service account JSON file removed from codebase
- **Environment variables** - All sensitive data moved to `.env` file
- **Security headers** - Helmet.js for comprehensive security headers
- **Rate limiting** - Protection against API abuse
- **CORS configuration** - Restricted to allowed origins
- **Input validation** - Enhanced error handling and data validation

### 🛡️ Security Middleware
- Content Security Policy (CSP)
- XSS Protection
- CORS with origin restrictions
- Rate limiting (100 requests per 15 minutes)
- Request size limits

## 🚀 Quick Start

### Prerequisites
- Node.js (v14 or higher)
- Google Sheets API access
- Service account credentials

### Installation

1. **Clone and install dependencies:**
```bash
npm install
```

2. **Environment Setup:**
   - Copy your service account credentials to `.env` file
   - Configure your Google Sheet ID
   - Set allowed origins for CORS

3. **Start the server:**
```bash
# Development
npm run dev

# Production
npm start
```

4. **Access the application:**
   Open http://localhost:3000 in your browser

## 📁 Project Structure

```
cocacolaKwanza-LtdV3/
├── frontend/
│   ├── index.html          # Main application interface
│   └── script.js           # Frontend JavaScript logic
├── .env                    # Environment variables (not in repo)
├── .gitignore             # Git ignore rules
├── package.json           # Project dependencies
├── server.js              # Express server with security
└── README.md              # This file
```

## 🔧 Configuration

### Environment Variables (.env)
```env
# Google Sheets Configuration
GOOGLE_SHEET_ID=your_sheet_id_here

# Google Service Account
GOOGLE_SERVICE_ACCOUNT_TYPE=service_account
GOOGLE_PROJECT_ID=your_project_id
GOOGLE_PRIVATE_KEY_ID=your_private_key_id
GOOGLE_PRIVATE_KEY="-----BEGIN PRIVATE KEY-----..."
GOOGLE_CLIENT_EMAIL=your_service_account_email
GOOGLE_CLIENT_ID=your_client_id

# Server Configuration
PORT=3000
NODE_ENV=development

# Security
ALLOWED_ORIGINS=http://localhost:3000
```

## 📊 API Endpoints

### Sales Data
- `GET /sales` - Retrieve sales transactions from "Mauzo" sheet
- `GET /form-ya-mauzo` - Retrieve customer forms data
- `GET /health` - Health check endpoint

### Security Features
- All endpoints include rate limiting
- Enhanced error handling with proper HTTP status codes
- Input validation and sanitization
- Development vs production error messages

## 🔍 Monitoring & Logging

- Structured console logging
- Error tracking with stack traces
- Performance monitoring ready
- Health check endpoint for uptime monitoring

## 🚨 Security Recommendations

### Immediate Actions Taken:
✅ Removed service-account.json from repository  
✅ Added comprehensive .gitignore  
✅ Implemented environment variables  
✅ Added security middleware (Helmet)  
✅ Configured rate limiting  
✅ Enhanced error handling  
✅ Added CORS restrictions  

### Additional Recommendations:
- [ ] Implement user authentication
- [ ] Add HTTPS in production
- [ ] Set up logging service (e.g., Winston)
- [ ] Implement database backup strategy
- [ ] Add unit and integration tests
- [ ] Set up CI/CD pipeline
- [ ] Implement caching layer

## 🐛 Troubleshooting

### Common Issues

1. **Google Sheets Access Error**
   - Verify service account credentials in `.env`
   - Check Google Sheets permissions
   - Ensure sheet ID is correct

2. **CORS Errors**
   - Update `ALLOWED_ORIGINS` in `.env`
   - Check frontend domain configuration

3. **Rate Limiting**
   - Default: 100 requests per 15 minutes
   - Adjust in server.js if needed

### Error Codes
- `404` - Sheet data not found
- `500` - Server error (check logs)
- `429` - Rate limit exceeded

## 📈 Performance

- Optimized Google Sheets API calls
- Client-side caching of form data
- Efficient data filtering and search
- Responsive UI with smooth animations

## 🤝 Contributing

1. Follow security best practices
2. Update environment variables documentation
3. Test thoroughly before deployment
4. Follow existing code style

## 📞 Support

For technical issues or questions:
- Check the troubleshooting section
- Review error logs in console
- Verify environment configuration

---

## 🔒 Security Notice

**Important:** Never commit the `.env` file or any credential files to version control. The `.gitignore` file is configured to prevent this, but always double-check before pushing changes.

## 📝 Version History

### v1.0.0 (Current)
- ✅ Comprehensive security improvements
- ✅ Environment-based configuration
- ✅ Enhanced error handling
- ✅ Security middleware implementation
- ✅ Rate limiting and CORS protection

---

*Last updated: December 2024*