// Test script to create order with real Google user name
const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./models/User');
const Order = require('./models/Order');
const Menu = require('./models/Menu');

const testOrderWithRealGoogleName = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    console.log('\n🧪 Test: Creating Order with Real Google User Name');

    // Find or create the Google user with real name
    let googleUser = await User.findOne({ 
      email: 'ellie.goulding@gmail.com'
    });
    
    if (!googleUser) {
      console.log('📋 Creating Google user with real name...');
      googleUser = new User({
        name: 'Ellie Goulding',
        email: 'ellie.goulding@gmail.com',
        phone: undefined,
        password: '',
        isVerified: true,
        provider: 'google',
        avatar: 'https://example.com/avatar.jpg'
      });
      await googleUser.save();
      console.log('✅ Google user created:', googleUser.name);
    } else {
      console.log('📋 Found existing Google user:', googleUser.name);
    }

    // Find a menu item
    const menuItem = await Menu.findOne();
    if (!menuItem) {
      console.log('❌ No menu items found');
      return;
    }
    
    console.log('📋 Using Menu Item:', menuItem.name);

    // Create an order for the Google user
    const order = new Order({
      orderNumber: Order.generateOrderNumber(),
      user: googleUser._id,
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
        name: googleUser.name, // This should be "Ellie Goulding"
        email: googleUser.email,
        phone: googleUser.phone || '9999999999'
      },
      specialInstructions: 'Order from real Google user',
      status: 'pending'
    });

    await order.save();
    
    console.log('✅ Order created for Google user:', {
      orderNumber: order.orderNumber,
      customerInfoName: order.customerInfo.name,
      customerInfoEmail: order.customerInfo.email,
      userEmail: googleUser.email,
      userName: googleUser.name,
      nameConsistent: order.customerInfo.name === googleUser.name ? '✅ YES' : '❌ NO'
    });

    // Verify all Google user orders
    console.log('\n🧪 Test: All Google User Orders');
    
    const allGoogleUsers = await User.find({ provider: 'google' });
    const googleUserIds = allGoogleUsers.map(u => u._id);
    const allGoogleOrders = await Order.find({ 
      user: { $in: googleUserIds } 
    }).populate('user', 'name email provider').sort({ createdAt: -1 });
    
    console.log(`📊 Found ${allGoogleOrders.length} orders from ${allGoogleUsers.length} Google users:`);
    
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

    console.log('\n🎉 Order creation with real Google name test completed!');

  } catch (error) {
    console.error('❌ Test failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Disconnected from MongoDB');
  }
};

testOrderWithRealGoogleName();
