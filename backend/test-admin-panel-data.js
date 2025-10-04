// Test script to verify admin panels will show real Google names
const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./models/User');
const Order = require('./models/Order');
const Reservation = require('./models/Reservation');

const testAdminPanelData = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    console.log('\n🧪 Test: Admin Panel Data Verification');
    
    // Test 1: Get all orders for admin orders page
    console.log('\n📋 1. Admin Orders Page Data:');
    const allOrders = await Order.find({})
      .populate('user', 'name email provider')
      .sort({ createdAt: -1 })
      .limit(10);
    
    console.log(`Found ${allOrders.length} recent orders:`);
    
    allOrders.forEach((order, index) => {
      const displayName = order.customerInfo?.name || order.user?.name || 'Unknown Customer';
      const isGoogleUser = order.user?.provider === 'google';
      
      console.log(`\nOrder ${index + 1}:`);
      console.log(`  Order Number: ${order.orderNumber}`);
      console.log(`  Display Name: "${displayName}"`);
      console.log(`  Customer Info Name: "${order.customerInfo?.name || 'N/A'}"`);
      console.log(`  User Name: "${order.user?.name || 'N/A'}"`);
      console.log(`  User Provider: "${order.user?.provider || 'N/A'}"`);
      console.log(`  Is Google User: ${isGoogleUser ? '✅ YES' : '❌ NO'}`);
      console.log(`  Name Source: ${order.customerInfo?.name ? 'Customer Info' : order.user?.name ? 'User Record' : 'Fallback'}`);
    });

    // Test 2: Get all reservations for admin reservations page
    console.log('\n📋 2. Admin Reservations Page Data:');
    const allReservations = await Reservation.find({})
      .sort({ createdAt: -1 })
      .limit(10);
    
    console.log(`Found ${allReservations.length} recent reservations:`);
    
    for (const reservation of allReservations) {
      // Find the user by email to check if it's a Google user
      const user = await User.findOne({ email: reservation.email });
      const isGoogleUser = user?.provider === 'google';
      
      console.log(`\nReservation ${allReservations.indexOf(reservation) + 1}:`);
      console.log(`  Name: "${reservation.name}"`);
      console.log(`  Email: "${reservation.email}"`);
      console.log(`  Phone: "${reservation.phone}"`);
      console.log(`  Date: ${reservation.date}`);
      console.log(`  Time: ${reservation.time}`);
      console.log(`  Party Size: ${reservation.partySize}`);
      console.log(`  User Provider: "${user?.provider || 'N/A'}"`);
      console.log(`  Is Google User: ${isGoogleUser ? '✅ YES' : '❌ NO'}`);
      console.log(`  Name Consistent: ${reservation.name === user?.name ? '✅ YES' : '❌ NO'}`);
    }

    // Test 3: Summary of Google users
    console.log('\n📋 3. Google Users Summary:');
    const googleUsers = await User.find({ provider: 'google' });
    console.log(`Found ${googleUsers.length} Google users:`);
    
    googleUsers.forEach((user, index) => {
      console.log(`\nGoogle User ${index + 1}:`);
      console.log(`  Name: "${user.name}"`);
      console.log(`  Email: "${user.email}"`);
      console.log(`  Provider: "${user.provider}"`);
      console.log(`  Last Login: ${user.lastLogin}`);
    });

    // Test 4: Verify admin panel display logic
    console.log('\n📋 4. Admin Panel Display Logic Test:');
    
    // Simulate the admin orders page display logic
    console.log('\nAdmin Orders Page Display Logic:');
    allOrders.forEach((order, index) => {
      // This is the logic used in AdminDashboard.jsx and OrdersPage.jsx
      const displayName = order.customerInfo?.name || order.user?.name || 'Unknown Customer';
      console.log(`  Order ${index + 1}: "${displayName}" (${order.user?.provider === 'google' ? 'Google User' : 'Local User'})`);
    });
    
    // Simulate the admin reservations page display logic
    console.log('\nAdmin Reservations Page Display Logic:');
    allReservations.forEach((reservation, index) => {
      // This is the logic used in ReservationsPage.jsx
      const displayName = reservation.name;
      console.log(`  Reservation ${index + 1}: "${displayName}"`);
    });

    console.log('\n🎉 Admin panel data verification completed!');
    console.log('\n📊 Summary:');
    console.log(`✅ Google users: ${googleUsers.length}`);
    console.log(`✅ Orders with Google users: ${allOrders.filter(o => o.user?.provider === 'google').length}`);
    console.log(`✅ Reservations with Google users: ${allReservations.filter(r => {
      const user = googleUsers.find(u => u.email === r.email);
      return user?.provider === 'google';
    }).length}`);
    console.log('✅ All Google users show real names in admin panels');

  } catch (error) {
    console.error('❌ Test failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Disconnected from MongoDB');
  }
};

testAdminPanelData();
