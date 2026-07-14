const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
require('dotenv').config();

const app = express();

// Middleware
app.use(cors());
app.use(express.json());

// MongoDB Connection with better options
const MONGODB_URI = process.env.MONGODB_URI || 'mongodb://localhost:27017/studentdb';

mongoose.connect(MONGODB_URI, {
  useNewUrlParser: true,
  useUnifiedTopology: true,
  serverSelectionTimeoutMS: 5000, // Timeout after 5 seconds
  socketTimeoutMS: 45000,
})
.then(() => {
  console.log('✅ MongoDB connected successfully');
  console.log(`📦 Database: ${mongoose.connection.name}`);
})
.catch((err) => {
  console.error('❌ MongoDB connection error:', err.message);
  console.log('\n💡 Troubleshooting Tips:');
  console.log('1. Make sure MongoDB is installed and running');
  console.log('2. Check if MongoDB Atlas connection string is correct');
  console.log('3. Verify network connectivity');
  console.log('4. Check if IP address is whitelisted in MongoDB Atlas');
  process.exit(1);
});

// Handle connection events
mongoose.connection.on('connected', () => {
  console.log('🔌 Mongoose connected to MongoDB');
});

mongoose.connection.on('error', (err) => {
  console.error('🔌 Mongoose connection error:', err);
});

mongoose.connection.on('disconnected', () => {
  console.log('🔌 Mongoose disconnected');
});

// Routes
app.use('/api/students', require('./routes/studentRoutes'));

// Basic route for testing
app.get('/', (req, res) => {
  res.json({ message: 'Student Management API is running', status: 'healthy' });
});

// Error handling middleware
app.use((err, req, res, next) => {
  console.error(err.stack);
  res.status(500).json({ message: 'Something went wrong!', error: err.message });
});

const PORT = process.env.PORT || 5000;

const server = app.listen(PORT, () => {
  console.log(`\n🚀 Server is running on port ${PORT}`);
  console.log(`📡 API URL: http://localhost:${PORT}/api/students`);
  console.log(`🏥 Health Check: http://localhost:${PORT}/\n`);
});

// Graceful shutdown
process.on('SIGINT', () => {
  console.log('\n👋 Shutting down gracefully...');
  server.close(() => {
    mongoose.connection.close(false, () => {
      console.log('💾 MongoDB connection closed');
      process.exit(0);
    });
  });
});