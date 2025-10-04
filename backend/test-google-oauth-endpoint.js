// Test script to check Google OAuth endpoint
const axios = require('axios');

const testGoogleOAuthEndpoint = async () => {
  try {
    console.log('🧪 Testing Google OAuth Endpoint...');
    
    // Test 1: Check if server is running
    console.log('\n1. Checking server health...');
    try {
      const healthResponse = await axios.get('http://localhost:5000/api/menu');
      console.log('✅ Server is running:', healthResponse.status === 200 ? 'SUCCESS' : 'FAILED');
    } catch (error) {
      console.log('❌ Server not responding:', error.message);
      return;
    }

    // Test 2: Test Google OAuth endpoint with mock token
    console.log('\n2. Testing Google OAuth endpoint...');
    try {
      const response = await axios.post('http://localhost:5000/api/auth/google', {
        token: 'mock-token-for-testing'
      });
      
      console.log('✅ Google OAuth endpoint working:', response.data.success ? 'SUCCESS' : 'FAILED');
      console.log('📋 Response:', {
        success: response.data.success,
        message: response.data.message,
        token: response.data.token ? 'PRESENT' : 'MISSING',
        user: response.data.user ? 'PRESENT' : 'MISSING'
      });
      
    } catch (error) {
      console.log('❌ Google OAuth endpoint failed:', error.response?.status || error.message);
      if (error.response?.data) {
        console.log('📋 Error details:', error.response.data);
      }
    }

    // Test 3: Test with empty token
    console.log('\n3. Testing with empty token...');
    try {
      const response = await axios.post('http://localhost:5000/api/auth/google', {
        token: ''
      });
      console.log('❌ Should have failed with empty token');
    } catch (error) {
      if (error.response?.status === 400) {
        console.log('✅ Correctly rejected empty token');
      } else {
        console.log('❌ Unexpected error:', error.response?.status || error.message);
      }
    }

    // Test 4: Test with no token
    console.log('\n4. Testing with no token...');
    try {
      const response = await axios.post('http://localhost:5000/api/auth/google', {});
      console.log('❌ Should have failed with no token');
    } catch (error) {
      if (error.response?.status === 400) {
        console.log('✅ Correctly rejected missing token');
      } else {
        console.log('❌ Unexpected error:', error.response?.status || error.message);
      }
    }

  } catch (error) {
    console.error('❌ Test failed:', error.message);
  }
};

testGoogleOAuthEndpoint();
