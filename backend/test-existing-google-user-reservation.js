// Test script to create reservation for existing Google user
const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./models/User');
const Reservation = require('./models/Reservation');

const testExistingGoogleUserReservation = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Find the existing Google user
    console.log('\n🧪 Test: Creating Reservation for Existing Google User');
    
    const googleUser = await User.findOne({ 
      provider: 'google',
      email: 'elliegoulding7717@gmail.com'
    });
    
    if (!googleUser) {
      console.log('❌ Google user not found');
      return;
    }
    
    console.log('📋 Found Google User:', {
      id: googleUser._id,
      name: googleUser.name,
      email: googleUser.email,
      provider: googleUser.provider
    });

    // Create a reservation for the Google user
    const reservation = new Reservation({
      name: googleUser.name, // This should be "Ellie Goulding"
      phone: googleUser.phone || '9999999999',
      email: googleUser.email,
      date: new Date(Date.now() + 24 * 60 * 60 * 1000), // Tomorrow
      time: '19:00',
      partySize: 4,
      specialRequests: 'Reservation from existing Google user',
      isVerified: true,
      status: 'confirmed'
    });

    await reservation.save();
    
    console.log('✅ Reservation created for Google user:', {
      name: reservation.name,
      email: reservation.email,
      phone: reservation.phone,
      date: reservation.date,
      time: reservation.time,
      partySize: reservation.partySize,
      nameConsistent: reservation.name === googleUser.name ? '✅ YES' : '❌ NO'
    });

    // Verify all Google user reservations
    console.log('\n🧪 Test: All Google User Reservations');
    
    const allGoogleUsers = await User.find({ provider: 'google' });
    const googleUserEmails = allGoogleUsers.map(u => u.email);
    const allGoogleReservations = await Reservation.find({
      email: { $in: googleUserEmails }
    }).sort({ createdAt: -1 });
    
    console.log(`📊 Found ${allGoogleReservations.length} reservations from ${allGoogleUsers.length} Google users:`);
    
    allGoogleReservations.forEach((reservation, index) => {
      const matchingUser = allGoogleUsers.find(u => u.email === reservation.email);
      console.log(`\nGoogle Reservation ${index + 1}:`);
      console.log(`  Name: "${reservation.name}"`);
      console.log(`  Email: "${reservation.email}"`);
      console.log(`  Phone: "${reservation.phone}"`);
      console.log(`  Date: ${reservation.date}`);
      console.log(`  Time: ${reservation.time}`);
      console.log(`  Party Size: ${reservation.partySize}`);
      console.log(`  User Name: "${matchingUser?.name || 'N/A'}"`);
      console.log(`  User Provider: "${matchingUser?.provider || 'N/A'}"`);
      console.log(`  Name Consistent: ${reservation.name === matchingUser?.name ? '✅' : '❌'}`);
    });

    console.log('\n🎉 Google user reservation test completed!');

  } catch (error) {
    console.error('❌ Test failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Disconnected from MongoDB');
  }
};

testExistingGoogleUserReservation();
