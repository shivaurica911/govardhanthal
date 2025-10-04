// Script to clean up "Test User" entries in the database
// Run this script to update existing orders and reservations with proper user data

const mongoose = require('mongoose');
require('dotenv').config();

// Import models
const Order = require('./backend/models/Order');
const Reservation = require('./backend/models/Reservation');
const User = require('./backend/models/User');

const cleanupTestUsers = async () => {
  try {
    // Connect to MongoDB
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Find orders with "Test User" or "Guest" in customerInfo.name
    const testOrders = await Order.find({
      $or: [
        { 'customerInfo.name': 'Test User' },
        { 'customerInfo.name': 'Guest' },
        { 'customerInfo.name': 'Unknown User' }
      ]
    });

    console.log(`🔍 Found ${testOrders.length} orders with test user names`);

    // Update orders to use the actual user's name and email
    for (const order of testOrders) {
      try {
        // Find the user who created this order
        const user = await User.findById(order.user);
        if (user) {
          // Update the customerInfo with real user data
          order.customerInfo.name = user.name || user.fullName || 'User';
          order.customerInfo.email = user.email || 'user@example.com';
          order.customerInfo.phone = user.phone || '0000000000';
          
          await order.save();
          console.log(`✅ Updated order ${order.orderNumber} with user: ${user.name}`);
        } else {
          console.log(`⚠️ User not found for order ${order.orderNumber}`);
        }
      } catch (error) {
        console.error(`❌ Error updating order ${order.orderNumber}:`, error.message);
      }
    }

    // Find reservations with "Test User" or similar names
    const testReservations = await Reservation.find({
      $or: [
        { name: 'Test User' },
        { name: 'Guest' },
        { name: 'Unknown User' }
      ]
    });

    console.log(`🔍 Found ${testReservations.length} reservations with test user names`);

    // Update reservations to use proper names
    for (const reservation of testReservations) {
      try {
        // Try to find a user with matching email
        const user = await User.findOne({ email: reservation.email });
        if (user) {
          reservation.name = user.name || user.fullName || 'User';
          await reservation.save();
          console.log(`✅ Updated reservation ${reservation._id} with user: ${user.name}`);
        } else {
          // If no user found, update to a generic name
          reservation.name = 'Customer';
          await reservation.save();
          console.log(`✅ Updated reservation ${reservation._id} to generic name`);
        }
      } catch (error) {
        console.error(`❌ Error updating reservation ${reservation._id}:`, error.message);
      }
    }

    console.log('🎉 Cleanup completed successfully!');
    
  } catch (error) {
    console.error('❌ Cleanup failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('🔌 Disconnected from MongoDB');
  }
};

// Run the cleanup
cleanupTestUsers();
