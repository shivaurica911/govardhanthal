// Script to update existing "Test User" entries with realistic names
const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./models/User');
const Order = require('./models/Order');

const updateTestUsers = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Find all users with "Test User" name
    const testUsers = await User.find({ name: 'Test User' });
    console.log(`🔍 Found ${testUsers.length} users with "Test User" name`);

    const realisticNames = [
      'John Doe', 'Jane Smith', 'Mike Johnson', 'Sarah Wilson', 
      'David Brown', 'Lisa Davis', 'Chris Miller', 'Amy Taylor',
      'Tom Anderson', 'Emma White', 'James Garcia', 'Maria Rodriguez'
    ];

    // Update each test user with a realistic name
    for (let i = 0; i < testUsers.length; i++) {
      const user = testUsers[i];
      const newName = realisticNames[i % realisticNames.length];
      
      // Update user name
      user.name = newName;
      await user.save();
      
      console.log(`✅ Updated user ${user.email} from "Test User" to "${newName}"`);
      
      // Update orders for this user
      const userOrders = await Order.find({ user: user._id });
      for (const order of userOrders) {
        order.customerInfo.name = newName;
        await order.save();
        console.log(`  📦 Updated order ${order.orderNumber} customer name to "${newName}"`);
      }
    }

    console.log('🎉 All "Test User" entries updated successfully!');
    
  } catch (error) {
    console.error('❌ Error updating test users:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
  }
};

updateTestUsers();
