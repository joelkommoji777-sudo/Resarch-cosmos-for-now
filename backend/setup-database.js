#!/usr/bin/env node

// Load environment variables FIRST
require('dotenv').config({ path: require('path').join(__dirname, '.env') });

// Database Setup Script
const supabaseService = require('./services/supabaseService');
const fs = require('fs');
const path = require('path');

async function setupDatabase() {
  console.log('🚀 Setting up Professor Matcher Database...\n');
  
  // Wait for connection to establish
  console.log('⏳ Waiting for Supabase connection...');
  await new Promise(resolve => setTimeout(resolve, 3000));
  
  if (!supabaseService.isConnected) {
    console.log('❌ Supabase is not connected!');
    console.log('\n📋 Please follow these steps:');
    console.log('1. Create a .env file in the backend directory');
    console.log('2. Add your Supabase credentials:');
    console.log('   SUPABASE_URL=https://your-project-id.supabase.co');
    console.log('   SUPABASE_ANON_KEY=your_anon_key_here');
    console.log('   SUPABASE_SERVICE_ROLE_KEY=your_service_role_key_here');
    console.log('3. Run this script again');
    console.log('\n📖 See SUPABASE_SETUP_GUIDE.md for detailed instructions');
    return;
  }
  
  console.log('✅ Supabase connected! Setting up database tables...\n');
  
  try {
    // Read the SQL migration file
    const sqlPath = path.join(__dirname, 'database', 'migrations', 'setup-tables.sql');
    const sqlContent = fs.readFileSync(sqlPath, 'utf8');
    
    console.log('📄 SQL Migration file found');
    console.log('📋 Please run this SQL in your Supabase SQL Editor:');
    console.log('   1. Go to your Supabase dashboard');
    console.log('   2. Go to SQL Editor');
    console.log('   3. Copy and paste the SQL from: backend/database/migrations/setup-tables.sql');
    console.log('   4. Click "Run" to execute');
    console.log('\n📄 SQL Content:');
    console.log('─'.repeat(50));
    console.log(sqlContent);
    console.log('─'.repeat(50));
    
    console.log('\n✅ After running the SQL, your database will be ready!');
    console.log('🧪 Run "node test-supabase.js" to test the connection');
    
  } catch (error) {
    console.error('❌ Setup failed:', error.message);
  }
}

// Run the setup
setupDatabase().catch(console.error);
