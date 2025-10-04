// Script to clean up Google user test data and ensure proper names
const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./models/User');
const Order = require('./models/Order');
const Reservation = require('./models/Reservation');

const cleanupGoogleUsers = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Find Google users with test/dummy names
    const testGoogleUsers = await User.find({
      provider: 'google',
      $or: [
        { name: 'New User 3' },
        { name: 'Test User' },
        { name: 'Google User' },
        { email: { $regex: /test|example|dummy/i } }
      ]
    });

    console.log(`🔍 Found ${testGoogleUsers.length} Google users with test names:`);
    
    testGoogleUsers.forEach((user, index) => {
      console.log(`\nTest Google User ${index + 1}:`);
      console.log(`  ID: ${user._id}`);
      console.log(`  Name: "${user.name}"`);
      console.log(`  Email: "${user.email}"`);
      console.log(`  Provider: "${user.provider}"`);
    });

    if (testGoogleUsers.length > 0) {
      console.log('\n🧹 Cleaning up test Google users...');
      
      for (const user of testGoogleUsers) {
        // Delete associated orders
        const userOrders = await Order.find({ user: user._id });
        console.log(`  📦 Deleting ${userOrders.length} orders for user ${user.email}`);
        await Order.deleteMany({ user: user._id });
        
        // Delete associated reservations
        const userReservations = await Reservation.find({ email: user.email });
        console.log(`  📅 Deleting ${userReservations.length} reservations for user ${user.email}`);
        await Reservation.deleteMany({ email: user.email });
        
        // Delete the user
        await User.findByIdAndDelete(user._id);
        console.log(`  👤 Deleted user: ${user.email}`);
      }
      
      console.log('✅ Test Google users cleaned up successfully!');
    } else {
      console.log('✅ No test Google users found - database is clean!');
    }

    // Verify remaining Google users
    console.log('\n🔍 Remaining Google users:');
    const remainingGoogleUsers = await User.find({ provider: 'google' });
    
    remainingGoogleUsers.forEach((user, index) => {
      console.log(`\nGoogle User ${index + 1}:`);
      console.log(`  Name: "${user.name}"`);
      console.log(`  Email: "${user.email}"`);
      console.log(`  Provider: "${user.provider}"`);
    });

    console.log(`\n📊 Summary:`);
    console.log(`  - Total Google users: ${remainingGoogleUsers.length}`);
    console.log(`  - Test users cleaned: ${testGoogleUsers.length}`);
    console.log(`  - All remaining users have proper names: ${remainingGoogleUsers.every(user => 
      !['Test User', 'Google User', 'New User'].includes(user.name)
    ) ? '✅' : '❌'}`);

  } catch (error) {
    console.error('❌ Cleanup failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Disconnected from MongoDB');
  }
};

cleanupGoogleUsers();
