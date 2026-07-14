const mongoose = require('mongoose');

console.log('\n🔍 Testing MongoDB Connection...\n');

// Connect to local MongoDB
mongoose.connect('mongodb://localhost:27017/studentdb')
.then(() => {
    console.log('✅ Connected to MongoDB successfully!\n');
    console.log('📦 Database:', mongoose.connection.name);
    console.log('🔌 Host:', mongoose.connection.host);
    console.log('📊 Port:', mongoose.connection.port);
    console.log('\n🎉 Ready to use!\n');
    process.exit(0);
})
.catch(err => {
    console.error('❌ Connection failed:', err.message);
    console.log('\n💡 Make sure MongoDB is running:');
    console.log('   net start MongoDB\n');
    process.exit(1);
});