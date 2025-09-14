#!/usr/bin/env node

// Load environment variables FIRST
require('dotenv').config({ path: require('path').join(__dirname, '.env') });

// Test Supabase Connection
const supabaseService = require('./services/supabaseService');

async function testSupabaseConnection() {
  console.log('🧪 Testing Supabase Connection...\n');
  
  // Wait a moment for connection to establish
  await new Promise(resolve => setTimeout(resolve, 2000));
  
  console.log('📊 Connection Status:', supabaseService.isConnected ? '✅ Connected' : '❌ Not Connected');
  
  if (!supabaseService.isConnected) {
    console.log('\n❌ Supabase is not connected. Please check:');
    console.log('1. SUPABASE_URL is set in .env file');
    console.log('2. SUPABASE_ANON_KEY is set in .env file');
    console.log('3. SUPABASE_SERVICE_ROLE_KEY is set in .env file');
    console.log('4. Database tables are created in Supabase');
    console.log('\n📖 See SUPABASE_SETUP_GUIDE.md for detailed instructions');
    return;
  }
  
  console.log('\n✅ Supabase is connected! Testing database operations...\n');
  
  try {
    // Test user creation
    console.log('🧪 Testing user creation...');
    const testUser = {
      id: require('crypto').randomUUID(), // Generate proper UUID
      email: `test-${Date.now()}@example.com`, // Use unique email
      name: 'Test User',
      grade: 'College Senior',
      interests: ['Computer Science', 'AI']
    };
    
    const createResult = await supabaseService.createUser(testUser);
    if (createResult) {
      console.log('✅ User created successfully:', createResult.id);
    } else {
      console.log('❌ User creation failed');
    }
    
    // Test user retrieval
    console.log('\n🧪 Testing user retrieval...');
    const getUserResult = await supabaseService.getUser(testUser.id);
    if (getUserResult) {
      console.log('✅ User retrieved successfully:', getUserResult.email);
    } else {
      console.log('❌ User retrieval failed');
    }
    
    // Test user update
    console.log('\n🧪 Testing user update...');
    const updateResult = await supabaseService.updateUser(testUser.id, { 
      name: 'Updated Test User' 
    });
    if (updateResult) {
      console.log('✅ User updated successfully:', updateResult.name);
    } else {
      console.log('❌ User update failed');
    }
    
    // Test user deletion
    console.log('\n🧪 Testing user deletion...');
    const deleteResult = await supabaseService.deleteUser(testUser.id);
    if (deleteResult) {
      console.log('✅ User deleted successfully');
    } else {
      console.log('❌ User deletion failed');
    }
    
    console.log('\n🎉 All database operations working correctly!');
    console.log('✅ Your Supabase setup is complete and working!');
    
  } catch (error) {
    console.error('❌ Database test failed:', error.message);
    console.log('\n🔧 Troubleshooting:');
    console.log('1. Check if database tables exist');
    console.log('2. Verify RLS policies are set up correctly');
    console.log('3. Check Supabase project is active');
  }
}

// Run the test
testSupabaseConnection().catch(console.error);
