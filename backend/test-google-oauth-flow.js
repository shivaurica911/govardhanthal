// Test script to simulate Google OAuth flow and order creation
const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./models/User');
const Order = require('./models/Order');
const { verifyFirebaseIdToken } = require('./config/firebase-admin');

const testGoogleOAuthFlow = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    // Test 1: Simulate Google OAuth with mock token
    console.log('\n🧪 Test 1: Simulating Google OAuth Flow');
    
    const mockFirebaseToken = 'mock-token-for-testing';
    const decodedToken = await verifyFirebaseIdToken(mockFirebaseToken);
    
    console.log('📋 Mock Firebase Token Data:');
    console.log('  UID:', decodedToken.uid);
    console.log('  Email:', decodedToken.email);
    console.log('  Name:', decodedToken.name);
    console.log('  DisplayName:', decodedToken.displayName);

    // Test 2: Simulate user creation/update
    console.log('\n🧪 Test 2: Simulating User Creation/Update');
    
    const { uid, email, name, displayName, picture } = decodedToken;
    const googleDisplayName = displayName || name || 'Google User';
    
    console.log('📋 Google Display Name:', googleDisplayName);
    
    // Use a unique email for testing to avoid conflicts
    const testEmail = `test.google.${Date.now()}@gmail.com`;
    console.log('📋 Using test email:', testEmail);
    
    // Simulate the findOneAndUpdate operation
    const user = await User.findOneAndUpdate(
      { email: testEmail },
      {
        $set: {
          lastLogin: new Date(),
          avatar: picture || '',
          name: googleDisplayName // Always update with the latest Google name
        },
        $setOnInsert: {
          email: testEmail,
          phone: undefined, // Don't set empty string for Google users
          password: '', // No password for Google users
          isVerified: true, // Google users are pre-verified
          provider: 'google'
        }
      },
      { 
        new: true, 
        upsert: true,
        runValidators: false // Skip validation for upsert
      }
    );

    console.log('✅ User created/updated:', {
      id: user._id,
      name: user.name,
      email: user.email,
      provider: user.provider,
      lastLogin: user.lastLogin
    });

    // Test 3: Simulate order creation with Google user
    console.log('\n🧪 Test 3: Simulating Order Creation');
    
    // Find a menu item to use in the order
    const Menu = require('./models/Menu');
    const menuItem = await Menu.findOne();
    
    if (!menuItem) {
      console.log('❌ No menu items found. Creating a test menu item...');
      const testMenuItem = new Menu({
        name: 'Test Google Order Item',
        description: 'A test item for Google user orders',
        price: 15.99,
        category: 'Main Course',
        isAvailable: true
      });
      await testMenuItem.save();
      console.log('✅ Test menu item created');
    }

    // Create an order for the Google user
    const order = new Order({
      orderNumber: Order.generateOrderNumber(),
      user: user._id,
      items: [{
        menuItem: menuItem._id,
        name: menuItem.name,
        price: menuItem.price,
        quantity: 1,
        total: menuItem.price
      }],
      orderType: 'DINE-IN',
      subtotal: menuItem.price,
      serviceCharge: menuItem.price * 0.10,
      gst: menuItem.price * 0.09,
      totalAmount: menuItem.price * 1.19,
      customerInfo: {
        name: user.name, // This should be the Google display name
        email: user.email,
        phone: user.phone || '9999999999'
      },
      specialInstructions: 'Test order from Google user',
      status: 'pending'
    });

    await order.save();
    console.log('✅ Order created for Google user:', {
      orderNumber: order.orderNumber,
      customerInfoName: order.customerInfo.name,
      customerInfoEmail: order.customerInfo.email,
      userEmail: user.email,
      userName: user.name
    });

    // Test 4: Verify name consistency
    console.log('\n🧪 Test 4: Verifying Name Consistency');
    
    const nameConsistent = order.customerInfo.name === user.name;
    console.log('📋 Name Consistency Check:');
    console.log('  Order Customer Name:', order.customerInfo.name);
    console.log('  User Name:', user.name);
    console.log('  Names Match:', nameConsistent ? '✅ YES' : '❌ NO');

    // Test 5: Check all Google user orders
    console.log('\n🧪 Test 5: All Google User Orders');
    
    const googleUsers = await User.find({ provider: 'google' });
    const googleUserIds = googleUsers.map(u => u._id);
    const allGoogleOrders = await Order.find({ 
      user: { $in: googleUserIds } 
    }).populate('user', 'name email provider').sort({ createdAt: -1 });
    
    console.log(`Found ${allGoogleOrders.length} orders from Google users:`);
    
    allGoogleOrders.forEach((order, index) => {
      console.log(`\nGoogle Order ${index + 1}:`);
      console.log(`  Order Number: ${order.orderNumber}`);
      console.log(`  Customer Info Name: "${order.customerInfo.name}"`);
      console.log(`  Customer Info Email: "${order.customerInfo.email}"`);
      console.log(`  User Name: "${order.user?.name || 'N/A'}"`);
      console.log(`  User Email: "${order.user?.email || 'N/A'}"`);
      console.log(`  User Provider: "${order.user?.provider || 'N/A'}"`);
      console.log(`  Name Consistent: ${order.customerInfo.name === order.user?.name ? '✅' : '❌'}`);
    });

    console.log('\n🎉 Google OAuth flow test completed!');

  } catch (error) {
    console.error('❌ Test failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Disconnected from MongoDB');
  }
};

testGoogleOAuthFlow();
