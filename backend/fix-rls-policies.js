#!/usr/bin/env node

// Load environment variables FIRST
require('dotenv').config({ path: require('path').join(__dirname, '.env') });

// Fix RLS Policies
const { createClient } = require('@supabase/supabase-js');
const fs = require('fs');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY; // Use service role for admin operations

if (!supabaseUrl || !supabaseKey) {
  console.log('❌ Supabase credentials not found');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function fixRLSPolicies() {
  console.log('🔧 Fixing RLS Policies for Custom Authentication...\n');
  
  try {
    // Read the SQL file
    const sqlPath = require('path').join(__dirname, 'fix-rls-policies.sql');
    const sqlContent = fs.readFileSync(sqlPath, 'utf8');
    
    console.log('📄 RLS Policy Fix SQL:');
    console.log('─'.repeat(50));
    console.log(sqlContent);
    console.log('─'.repeat(50));
    
    console.log('\n📋 Please run this SQL in your Supabase SQL Editor:');
    console.log('1. Go to: https://supabase.com/dashboard');
    console.log('2. Go to: SQL Editor');
    console.log('3. Copy and paste the SQL above');
    console.log('4. Click "Run" to execute');
    
    console.log('\n✅ After running the SQL, your database will allow operations!');
    console.log('🧪 Run "node test-supabase.js" to test the connection');
    
  } catch (error) {
    console.error('❌ RLS policy fix failed:', error.message);
  }
}

fixRLSPolicies().catch(console.error);
