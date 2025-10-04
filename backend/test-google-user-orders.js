// Test script to check Google user orders specifically
const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./models/User');
const Order = require('./models/Order');

const testGoogleUserOrders = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Get all Google users
    const googleUsers = await User.find({ provider: 'google' });
    console.log(`\n🔍 Found ${googleUsers.length} Google users:`);
    
    googleUsers.forEach((user, index) => {
      console.log(`\nGoogle User ${index + 1}:`);
      console.log(`  ID: ${user._id}`);
      console.log(`  Name: "${user.name}"`);
      console.log(`  Email: "${user.email}"`);
      console.log(`  Provider: "${user.provider}"`);
    });

    // Get orders from Google users
    const googleUserIds = googleUsers.map(user => user._id);
    const googleUserOrders = await Order.find({ 
      user: { $in: googleUserIds } 
    }).populate('user', 'name email phone provider').sort({ createdAt: -1 });
    
    console.log(`\n🔍 Found ${googleUserOrders.length} orders from Google users:`);
    
    googleUserOrders.forEach((order, index) => {
      console.log(`\nGoogle User Order ${index + 1}:`);
      console.log(`  Order Number: ${order.orderNumber}`);
      console.log(`  Customer Info Name: "${order.customerInfo.name}"`);
      console.log(`  Customer Info Email: "${order.customerInfo.email}"`);
      console.log(`  User Name: "${order.user?.name || 'N/A'}"`);
      console.log(`  User Email: "${order.user?.email || 'N/A'}"`);
      console.log(`  User Provider: "${order.user?.provider || 'N/A'}"`);
      console.log(`  Created: ${order.createdAt}`);
    });

    // Check if there are any discrepancies
    const ordersWithMismatch = googleUserOrders.filter(order => 
      order.customerInfo.name !== order.user?.name
    );
    
    if (ordersWithMismatch.length > 0) {
      console.log(`\n⚠️ Found ${ordersWithMismatch.length} orders with name mismatches:`);
      ordersWithMismatch.forEach(order => {
        console.log(`  Order ${order.orderNumber}: customerInfo="${order.customerInfo.name}" vs user="${order.user?.name}"`);
      });
    } else {
      console.log(`\n✅ All Google user orders have matching names`);
    }

  } catch (error) {
    console.error('❌ Error:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Disconnected from MongoDB');
  }
};

testGoogleUserOrders();
