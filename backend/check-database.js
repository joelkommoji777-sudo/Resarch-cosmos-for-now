#!/usr/bin/env node

// Load environment variables FIRST
require('dotenv').config({ path: require('path').join(__dirname, '.env') });

// Check Database Tables
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_ANON_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.log('❌ Supabase credentials not found');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function checkDatabase() {
  console.log('🔍 Checking Supabase Database Tables...\n');
  
  try {
    // Check if users table exists
    console.log('📋 Checking users table...');
    const { data: usersData, error: usersError } = await supabase
      .from('users')
      .select('count', { count: 'exact', head: true });
    
    if (usersError) {
      console.log('❌ Users table error:', usersError.message);
      if (usersError.code === 'PGRST116') {
        console.log('💡 Users table does not exist - need to create tables');
      }
    } else {
      console.log('✅ Users table exists, count:', usersData);
    }
    
    // Check if email_configurations table exists
    console.log('\n📋 Checking email_configurations table...');
    const { data: emailData, error: emailError } = await supabase
      .from('email_configurations')
      .select('count', { count: 'exact', head: true });
    
    if (emailError) {
      console.log('❌ Email configurations table error:', emailError.message);
      if (emailError.code === 'PGRST116') {
        console.log('💡 Email configurations table does not exist - need to create tables');
      }
    } else {
      console.log('✅ Email configurations table exists, count:', emailData);
    }
    
    // Check if rate_limits table exists
    console.log('\n📋 Checking rate_limits table...');
    const { data: rateData, error: rateError } = await supabase
      .from('rate_limits')
      .select('count', { count: 'exact', head: true });
    
    if (rateError) {
      console.log('❌ Rate limits table error:', rateError.message);
      if (rateError.code === 'PGRST116') {
        console.log('💡 Rate limits table does not exist - need to create tables');
      }
    } else {
      console.log('✅ Rate limits table exists, count:', rateData);
    }
    
    console.log('\n📋 Summary:');
    console.log('If any tables show errors, you need to run the SQL setup script in your Supabase dashboard.');
    console.log('Go to: https://supabase.com/dashboard → SQL Editor');
    console.log('Copy and paste the SQL from: backend/database/migrations/setup-tables.sql');
    
  } catch (error) {
    console.error('❌ Database check failed:', error.message);
  }
}

checkDatabase().catch(console.error);
