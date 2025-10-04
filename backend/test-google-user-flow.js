// Test script to verify Google user authentication and data flow
const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./models/User');
const Order = require('./models/Order');
const Reservation = require('./models/Reservation');
const { verifyFirebaseIdToken } = require('./config/firebase-admin');

const testGoogleUserFlow = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Test 1: Mock Firebase token verification
    console.log('\n🧪 Test 1: Firebase Token Verification');
    try {
      const mockToken = 'mock-token-for-testing';
      const decodedToken = await verifyFirebaseIdToken(mockToken);
      console.log('✅ Mock Firebase token decoded:', {
        uid: decodedToken.uid,
        email: decodedToken.email,
        name: decodedToken.name,
        displayName: decodedToken.displayName
      });
    } catch (error) {
      console.log('❌ Firebase token verification failed:', error.message);
    }

    // Test 2: Check existing Google users
    console.log('\n🧪 Test 2: Existing Google Users');
    const googleUsers = await User.find({ provider: 'google' });
    console.log(`Found ${googleUsers.length} Google users:`);
    
    googleUsers.forEach((user, index) => {
      console.log(`\nGoogle User ${index + 1}:`);
      console.log(`  ID: ${user._id}`);
      console.log(`  Name: "${user.name}"`);
      console.log(`  Email: "${user.email}"`);
      console.log(`  Provider: "${user.provider}"`);
      console.log(`  Last Login: ${user.lastLogin}`);
    });

    // Test 3: Check Google user orders
    console.log('\n🧪 Test 3: Google User Orders');
    const googleUserIds = googleUsers.map(user => user._id);
    const googleUserOrders = await Order.find({ 
      user: { $in: googleUserIds } 
    }).populate('user', 'name email phone provider').sort({ createdAt: -1 });
    
    console.log(`Found ${googleUserOrders.length} orders from Google users:`);
    
    googleUserOrders.forEach((order, index) => {
      console.log(`\nGoogle User Order ${index + 1}:`);
      console.log(`  Order Number: ${order.orderNumber}`);
      console.log(`  Customer Info Name: "${order.customerInfo.name}"`);
      console.log(`  Customer Info Email: "${order.customerInfo.email}"`);
      console.log(`  User Name: "${order.user?.name || 'N/A'}"`);
      console.log(`  User Email: "${order.user?.email || 'N/A'}"`);
      console.log(`  User Provider: "${order.user?.provider || 'N/A'}"`);
    });

    // Test 4: Check Google user reservations
    console.log('\n🧪 Test 4: Google User Reservations');
    const googleUserReservations = await Reservation.find({
      email: { $in: googleUsers.map(user => user.email) }
    }).sort({ createdAt: -1 });
    
    console.log(`Found ${googleUserReservations.length} reservations from Google users:`);
    
    googleUserReservations.forEach((reservation, index) => {
      console.log(`\nGoogle User Reservation ${index + 1}:`);
      console.log(`  Name: "${reservation.name}"`);
      console.log(`  Email: "${reservation.email}"`);
      console.log(`  Phone: "${reservation.phone}"`);
      console.log(`  Date: ${reservation.date}`);
      console.log(`  Time: ${reservation.time}`);
    });

    // Test 5: Verify name consistency
    console.log('\n🧪 Test 5: Name Consistency Check');
    const ordersWithMismatch = googleUserOrders.filter(order => 
      order.customerInfo.name !== order.user?.name
    );
    
    if (ordersWithMismatch.length > 0) {
      console.log(`⚠️ Found ${ordersWithMismatch.length} orders with name mismatches:`);
      ordersWithMismatch.forEach(order => {
        console.log(`  Order ${order.orderNumber}: customerInfo="${order.customerInfo.name}" vs user="${order.user?.name}"`);
      });
    } else {
      console.log('✅ All Google user orders have consistent names');
    }

    console.log('\n🎉 Google user flow test completed!');

  } catch (error) {
    console.error('❌ Test failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Disconnected from MongoDB');
  }
};

testGoogleUserFlow();
