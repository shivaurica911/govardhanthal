// Test script to verify Firebase token parsing
const { verifyFirebaseIdToken } = require('./config/firebase-admin');

const testFirebaseTokenParsing = async () => {
  try {
    console.log('🧪 Testing Firebase Token Parsing...\n');

    // Test 1: Test token (should work as before)
    console.log('1. Testing with test token...');
    const testResult = await verifyFirebaseIdToken('mock-token-for-testing');
    console.log('✅ Test token result:', {
      uid: testResult.uid,
      email: testResult.email,
      name: testResult.name,
      displayName: testResult.displayName
    });

    // Test 2: Mock Firebase token with realistic data
    console.log('\n2. Testing with mock Firebase token...');
    
    // Create a mock JWT token with realistic Google user data
    const mockPayload = {
      sub: 'google-uid-123456789',
      email: 'ellie.goulding@gmail.com',
      name: 'Ellie Goulding',
      picture: 'https://lh3.googleusercontent.com/a/example',
      email_verified: true,
      iss: 'https://securetoken.google.com/govardhan-a98c0',
      aud: 'govardhan-a98c0',
      auth_time: Math.floor(Date.now() / 1000),
      exp: Math.floor(Date.now() / 1000) + 3600,
      iat: Math.floor(Date.now() / 1000)
    };

    // Create a simple JWT-like token (header.payload.signature)
    const header = Buffer.from(JSON.stringify({alg: 'HS256', typ: 'JWT'})).toString('base64url');
    const payload = Buffer.from(JSON.stringify(mockPayload)).toString('base64url');
    const signature = 'mock-signature';
    const mockToken = `${header}.${payload}.${signature}`;

    const mockResult = await verifyFirebaseIdToken(mockToken);
    console.log('✅ Mock Firebase token result:', {
      uid: mockResult.uid,
      email: mockResult.email,
      name: mockResult.name,
      displayName: mockResult.displayName,
      picture: mockResult.picture
    });

    // Test 3: Test with invalid token
    console.log('\n3. Testing with invalid token...');
    try {
      await verifyFirebaseIdToken('invalid-token');
      console.log('❌ Should have failed with invalid token');
    } catch (error) {
      console.log('✅ Correctly rejected invalid token:', error.message);
    }

    console.log('\n🎉 Firebase token parsing test completed!');

  } catch (error) {
    console.error('❌ Test failed:', error);
  }
};

testFirebaseTokenParsing();
