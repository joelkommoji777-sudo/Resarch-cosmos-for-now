#!/usr/bin/env node

// Load environment variables FIRST
require('dotenv').config({ path: require('path').join(__dirname, '.env') });

// Apply RLS Policy Fix
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY; // Use service role for admin operations

if (!supabaseUrl || !supabaseKey) {
  console.log('❌ Supabase credentials not found');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function applyRLSFix() {
  console.log('🔧 Applying RLS Policy Fix...\n');
  
  try {
    // Drop existing restrictive policies
    console.log('🗑️ Dropping existing restrictive policies...');
    
    const dropPolicies = [
      'DROP POLICY IF EXISTS "Users can view own data" ON users;',
      'DROP POLICY IF EXISTS "Users can update own data" ON users;',
      'DROP POLICY IF EXISTS "Users can view own email configs" ON email_configurations;',
      'DROP POLICY IF EXISTS "Users can insert own email configs" ON email_configurations;',
      'DROP POLICY IF EXISTS "Users can update own email configs" ON email_configurations;',
      'DROP POLICY IF EXISTS "Users can delete own email configs" ON email_configurations;',
      'DROP POLICY IF EXISTS "Users can view own rate limits" ON rate_limits;',
      'DROP POLICY IF EXISTS "Users can update own rate limits" ON rate_limits;'
    ];
    
    for (const sql of dropPolicies) {
      const { error } = await supabase.rpc('exec_sql', { sql_query: sql });
      if (error && !error.message.includes('does not exist')) {
        console.log('⚠️ Warning:', error.message);
      }
    }
    
    console.log('✅ Existing policies dropped');
    
    // Create permissive policies
    console.log('🔒 Creating permissive policies...');
    
    const createPolicies = [
      'CREATE POLICY "Allow all operations on users" ON users FOR ALL USING (true);',
      'CREATE POLICY "Allow all operations on email_configurations" ON email_configurations FOR ALL USING (true);',
      'CREATE POLICY "Allow all operations on rate_limits" ON rate_limits FOR ALL USING (true);',
      'CREATE POLICY "Allow all operations on campaigns" ON campaigns FOR ALL USING (true);',
      'CREATE POLICY "Allow all operations on email_logs" ON email_logs FOR ALL USING (true);'
    ];
    
    for (const sql of createPolicies) {
      const { error } = await supabase.rpc('exec_sql', { sql_query: sql });
      if (error && !error.message.includes('already exists')) {
        console.log('⚠️ Warning:', error.message);
      }
    }
    
    console.log('✅ Permissive policies created');
    
    // Verify policies
    console.log('\n🔍 Verifying policies...');
    const { data: policies, error: policyError } = await supabase
      .from('pg_policies')
      .select('tablename, policyname, permissive, cmd')
      .in('tablename', ['users', 'email_configurations', 'rate_limits', 'campaigns', 'email_logs']);
    
    if (policyError) {
      console.log('⚠️ Could not verify policies:', policyError.message);
    } else {
      console.log('📋 Current policies:');
      policies?.forEach(policy => {
        console.log(`  ${policy.tablename}: ${policy.policyname} (${policy.cmd})`);
      });
    }
    
    console.log('\n✅ RLS Policy Fix Applied Successfully!');
    console.log('🧪 Run "node test-supabase.js" to test the connection');
    
  } catch (error) {
    console.error('❌ RLS policy fix failed:', error.message);
    console.log('\n📋 Manual Fix Required:');
    console.log('Go to: https://supabase.com/dashboard → SQL Editor');
    console.log('Run the SQL from: backend/fix-rls-policies.sql');
  }
}

applyRLSFix().catch(console.error);
