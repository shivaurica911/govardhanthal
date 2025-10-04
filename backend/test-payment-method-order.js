const mongoose = require('mongoose');
const Order = require('./models/Order');

// Connect to MongoDB
mongoose.connect('mongodb://localhost:27017/govardhanthal', {
  useNewUrlParser: true,
  useUnifiedTopology: true,
});

async function testPaymentMethodOrder() {
  try {
    console.log('🧪 Testing payment method order creation...');
    
    // Create a test order with card payment
    const testOrder = new Order({
      orderNumber: 'TEST' + Date.now(),
      user: new mongoose.Types.ObjectId(), // Mock user ID
      items: [{
        menuItem: new mongoose.Types.ObjectId(), // Mock menu item ID
        name: 'Test Item',
        price: 10.00,
        quantity: 1,
        total: 10.00
      }],
      orderType: 'DINE-IN',
      paymentMethod: 'card', // Test with card payment
      subtotal: 10.00,
      serviceCharge: 1.00,
      gst: 0.90,
      totalAmount: 11.90,
      customerInfo: {
        name: 'Test User',
        email: 'test@example.com',
        phone: '9999999999'
      }
    });
    
    await testOrder.save();
    console.log('✅ Test order created with card payment method');
    console.log('📊 Order details:', {
      orderNumber: testOrder.orderNumber,
      paymentMethod: testOrder.paymentMethod,
      totalAmount: testOrder.totalAmount
    });
    
    // Find the order and verify payment method
    const foundOrder = await Order.findOne({ orderNumber: testOrder.orderNumber });
    console.log('🔍 Retrieved order payment method:', foundOrder.paymentMethod);
    
    if (foundOrder.paymentMethod === 'card') {
      console.log('✅ Payment method correctly saved and retrieved!');
    } else {
      console.log('❌ Payment method not saved correctly!');
    }
    
    // Clean up test order
    await Order.deleteOne({ orderNumber: testOrder.orderNumber });
    console.log('🧹 Test order cleaned up');
    
  } catch (error) {
    console.error('❌ Test failed:', error);
  } finally {
    mongoose.connection.close();
  }
}

testPaymentMethodOrder();

