# MongoDB Backend Setup Guide

This guide will help you set up the MongoDB backend for your Online Auction Bidding System.

## 🚀 Quick Start

### 1. Install Dependencies
```bash
cd backend
npm install
```

### 2. Setup MongoDB Database
```bash
npm run setup
```

### 3. Start the Server
```bash
npm start
```

The server will run on `http://localhost:5000`

## 📋 Prerequisites

### Option A: Local MongoDB Installation

1. **Download MongoDB Community Server**
   - Visit: https://www.mongodb.com/try/download/community
   - Download for your operating system
   - Install following the installation wizard

2. **Start MongoDB Service**
   - **Windows**: MongoDB should start automatically as a service
   - **macOS**: `brew services start mongodb-community`
   - **Linux**: `sudo systemctl start mongod`

3. **Verify Installation**
   ```bash
   mongosh --version
   ```

### Option B: MongoDB Atlas (Cloud)

1. **Create MongoDB Atlas Account**
   - Visit: https://www.mongodb.com/atlas
   - Sign up for free account

2. **Create Cluster**
   - Click "Build a Database"
   - Choose "FREE" tier
   - Select your preferred region
   - Create cluster

3. **Get Connection String**
   - Click "Connect" on your cluster
   - Choose "Connect your application"
   - Copy the connection string
   - Replace `<password>` with your database password

4. **Update Configuration**
   - Open `backend/config.js`
   - Update `mongodb.uri` with your Atlas connection string

## 🔧 Configuration

### Update Backend Configuration

Edit `backend/config.js`:

```javascript
module.exports = {
  mongodb: {
    // For local MongoDB
    uri: 'mongodb://localhost:27017/auction_system',
    
    // For MongoDB Atlas (replace with your connection string)
    // uri: 'mongodb+srv://username:password@cluster.mongodb.net/auction_system',
  },
  
  jwt: {
    secret: 'your_super_secret_jwt_key_here_change_this_in_production',
    expiresIn: '7d'
  },
  
  server: {
    port: 5000,
    env: 'development'
  },
  
  cors: {
    origin: 'http://localhost:3000', // Update with your frontend URL
    credentials: true
  }
};
```

## 🏃‍♂️ Running the Application

### 1. Start MongoDB Backend
```bash
cd backend
npm install
npm run setup  # First time only
npm start
```

### 2. Start Frontend
```bash
# In the main project directory
npm start
# or
python -m http.server 3000
```

### 3. Test the Application
- Open `http://localhost:3000` in your browser
- Try registering a new user
- Test login functionality
- Check dashboard

## 🔍 Testing API Endpoints

### Using curl:
```bash
# Test health check
curl http://localhost:5000/health

# Test user registration
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"fullName":"Test User","email":"test@example.com","password":"Test123!"}'

# Test login
curl -X POST http://localhost:5000/api/login/bidding \
  -H "Content-Type: application/json" \
  -d '{"email":"test@example.com","password":"Test123!"}'
```

### Using Postman:
1. Import the collection from `backend/postman_collection.json`
2. Set base URL to `http://localhost:5000`
3. Test all endpoints

## 🐛 Troubleshooting

### Common Issues:

1. **MongoDB Connection Error**
   ```
   Error: connect ECONNREFUSED 127.0.0.1:27017
   ```
   **Solution**: Make sure MongoDB is running
   - Windows: Check Services for MongoDB
   - macOS: `brew services start mongodb-community`
   - Linux: `sudo systemctl start mongod`

2. **Port Already in Use**
   ```
   Error: listen EADDRINUSE :::5000
   ```
   **Solution**: Change port in `config.js` or kill existing process
   ```bash
   # Find process using port 5000
   lsof -i :5000
   # Kill process
   kill -9 <PID>
   ```

3. **CORS Errors**
   ```
   Access to fetch at 'http://localhost:5000' from origin 'http://localhost:3000' has been blocked by CORS policy
   ```
   **Solution**: Update CORS origin in `config.js`

4. **JWT Token Errors**
   ```
   Error: jwt malformed
   ```
   **Solution**: Check JWT secret in `config.js`

### Database Issues:

1. **Index Creation Failed**
   - Check MongoDB permissions
   - Ensure database exists
   - Run `npm run setup` again

2. **Connection Timeout**
   - Check network connectivity
   - Verify MongoDB is accessible
   - Check firewall settings

## 📊 Database Structure

### Collections Created:
- `users` - User accounts and profiles
- `products` - Auction products and listings

### Indexes Created:
- User email (unique)
- Product seller, status, category
- Auction end time, bid amounts

## 🔐 Security Features

- **Password Hashing**: bcrypt with salt rounds
- **JWT Authentication**: Secure token-based auth
- **Rate Limiting**: Prevent API abuse
- **Input Validation**: Comprehensive data validation
- **CORS Protection**: Cross-origin security

## 📈 Performance Optimization

- **Database Indexes**: Optimized for common queries
- **Connection Pooling**: Efficient database connections
- **Caching**: JWT token caching
- **Compression**: Response compression

## 🚀 Production Deployment

### Environment Variables:
```bash
NODE_ENV=production
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/auction_system
JWT_SECRET=your_super_secure_secret_key
PORT=5000
CORS_ORIGIN=https://yourdomain.com
```

### Security Checklist:
- [ ] Change default JWT secret
- [ ] Use HTTPS in production
- [ ] Set up proper CORS origins
- [ ] Enable MongoDB authentication
- [ ] Set up monitoring and logging
- [ ] Regular security updates

## 📞 Support

If you encounter issues:

1. **Check the logs** in the terminal
2. **Verify MongoDB connection** with `mongosh`
3. **Test API endpoints** with curl or Postman
4. **Check browser console** for frontend errors
5. **Verify all dependencies** are installed

### Useful Commands:
```bash
# Check MongoDB status
mongosh --eval "db.runCommand('ping')"

# List databases
mongosh --eval "show dbs"

# Check collections
mongosh auction_system --eval "show collections"

# View users
mongosh auction_system --eval "db.users.find().pretty()"
```

## 🎉 Success!

Once everything is running:
- ✅ MongoDB backend is running on port 5000
- ✅ Frontend is accessible on port 3000
- ✅ Database is set up with indexes
- ✅ Default admin user is created
- ✅ API endpoints are working
- ✅ Frontend can communicate with backend

You can now use your Online Auction Bidding System with MongoDB backend!


