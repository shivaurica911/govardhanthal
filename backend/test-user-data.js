// Test script to check user data structure
const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./models/User');
const Order = require('./models/Order');

const testUserData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Get all users
    const users = await User.find({});
    console.log(`\n🔍 Found ${users.length} users:`);
    
    users.forEach((user, index) => {
      console.log(`\nUser ${index + 1}:`);
      console.log(`  ID: ${user._id}`);
      console.log(`  Name: "${user.name}"`);
      console.log(`  Email: "${user.email}"`);
      console.log(`  Phone: "${user.phone}"`);
      console.log(`  Provider: "${user.provider}"`);
      console.log(`  Role: "${user.role}"`);
    });

    // Get recent orders
    const orders = await Order.find({}).populate('user', 'name email phone').sort({ createdAt: -1 }).limit(5);
    console.log(`\n🔍 Recent orders:`);
    
    orders.forEach((order, index) => {
      console.log(`\nOrder ${index + 1}:`);
      console.log(`  Order Number: ${order.orderNumber}`);
      console.log(`  Customer Info Name: "${order.customerInfo.name}"`);
      console.log(`  Customer Info Email: "${order.customerInfo.email}"`);
      console.log(`  User Name: "${order.user?.name || 'N/A'}"`);
      console.log(`  User Email: "${order.user?.email || 'N/A'}"`);
    });

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Disconnected from MongoDB');
  }
};

testUserData();
