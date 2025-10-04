// Test script to debug Google OAuth 500 error
const mongoose = require('mongoose');
require('dotenv').config();

const User = require('./models/User');
const { verifyFirebaseIdToken } = require('./config/firebase-admin');
const { generateToken } = require('./middleware/auth');

const testGoogleOAuthDebug = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('✅ Connected to MongoDB');

    console.log('\n🧪 Test: Google OAuth Debug');

    // Test 1: Mock Firebase token verification
    console.log('\n1. Testing Firebase token verification...');
    const mockToken = 'mock-token-for-testing';
    const decodedToken = await verifyFirebaseIdToken(mockToken);
    console.log('✅ Firebase token decoded:', decodedToken);

    // Test 2: Extract data from token
    console.log('\n2. Extracting data from token...');
    const { uid, email, name, displayName, picture } = decodedToken;
    const googleDisplayName = displayName || name || 'Google User';
    
    console.log('📋 Extracted data:', {
      uid,
      email,
      name,
      displayName,
      googleDisplayName,
      picture
    });

    // Test 3: Test user creation/update
    console.log('\n3. Testing user creation/update...');
    
    try {
      const user = await User.findOneAndUpdate(
        { email: email },
        {
          $set: {
            lastLogin: new Date(),
            avatar: picture || '',
            name: googleDisplayName // Always update with the latest Google name
          },
          $setOnInsert: {
            email: email,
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

      // Test 4: Generate JWT token
      console.log('\n4. Testing JWT token generation...');
      const jwtToken = generateToken(user._id);
      console.log('✅ JWT token generated:', jwtToken ? 'SUCCESS' : 'FAILED');

      // Test 5: Determine if new user
      console.log('\n5. Testing new user detection...');
      const isNewUser = user.createdAt && user.updatedAt && 
                       (user.createdAt.getTime() === user.updatedAt.getTime());
      console.log('📋 Is new user:', isNewUser);

      // Test 6: Prepare response data
      console.log('\n6. Testing response data preparation...');
      const responseData = {
        success: true,
        message: isNewUser ? 'Google signup successful' : 'Google login successful',
        token: jwtToken,
        user: {
          id: user._id,
          name: user.name,
          email: user.email,
          role: user.role,
          avatar: user.avatar
        }
      };
      
      console.log('✅ Response data prepared:', {
        success: responseData.success,
        message: responseData.message,
        token: responseData.token ? 'PRESENT' : 'MISSING',
        user: {
          id: responseData.user.id,
          name: responseData.user.name,
          email: responseData.user.email,
          role: responseData.user.role
        }
      });

      console.log('\n🎉 All Google OAuth steps completed successfully!');

    } catch (userError) {
      console.error('❌ User creation/update failed:', userError);
    }

  } catch (error) {
    console.error('❌ Test failed:', error);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Disconnected from MongoDB');
  }
};

testGoogleOAuthDebug();
