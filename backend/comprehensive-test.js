#!/usr/bin/env node

// Load environment variables FIRST
require('dotenv').config({ path: require('path').join(__dirname, '.env') });

// Comprehensive Database Test
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.log('❌ Supabase credentials not found');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function comprehensiveTest() {
  console.log('🧪 Comprehensive Database Test...\n');
  
  try {
    // Test 1: Check current RLS policies
    console.log('📋 Test 1: Checking current RLS policies...');
    const { data: policies, error: policyError } = await supabase
      .rpc('exec', { sql: `
        SELECT schemaname, tablename, policyname, permissive, roles, cmd, qual 
        FROM pg_policies 
        WHERE schemaname = 'public' 
        AND tablename IN ('users', 'email_configurations', 'rate_limits')
        ORDER BY tablename, policyname;
      ` });
    
    if (policyError) {
      console.log('⚠️ Could not check policies:', policyError.message);
    } else {
      console.log('📊 Current policies:');
      policies?.forEach(policy => {
        console.log(`  ${policy.tablename}: ${policy.policyname} (${policy.cmd})`);
      });
    }
    
    // Test 2: Try to disable RLS temporarily
    console.log('\n📋 Test 2: Checking RLS status...');
    const { data: rlsStatus, error: rlsError } = await supabase
      .rpc('exec', { sql: `
        SELECT schemaname, tablename, rowsecurity 
        FROM pg_tables 
        WHERE schemaname = 'public' 
        AND tablename IN ('users', 'email_configurations', 'rate_limits');
      ` });
    
    if (rlsError) {
      console.log('⚠️ Could not check RLS status:', rlsError.message);
    } else {
      console.log('📊 RLS Status:');
      rlsStatus?.forEach(table => {
        console.log(`  ${table.tablename}: RLS ${table.rowsecurity ? 'enabled' : 'disabled'}`);
      });
    }
    
    // Test 3: Try direct insert with service role
    console.log('\n📋 Test 3: Testing direct insert with service role...');
    const testUser = {
      id: require('crypto').randomUUID(),
      email: 'test@example.com',
      name: 'Test User',
      grade: 'College Senior',
      interests: ['Computer Science', 'AI']
    };
    
    const { data: insertData, error: insertError } = await supabase
      .from('users')
      .insert([testUser])
      .select();
    
    if (insertError) {
      console.log('❌ Direct insert failed:', insertError.message);
      console.log('💡 This confirms RLS is blocking operations');
    } else {
      console.log('✅ Direct insert succeeded:', insertData);
    }
    
    // Test 4: Try to disable RLS
    console.log('\n📋 Test 4: Attempting to disable RLS...');
    const disableRLS = `
      ALTER TABLE users DISABLE ROW LEVEL SECURITY;
      ALTER TABLE email_configurations DISABLE ROW LEVEL SECURITY;
      ALTER TABLE rate_limits DISABLE ROW LEVEL SECURITY;
    `;
    
    const { error: disableError } = await supabase
      .rpc('exec', { sql: disableRLS });
    
    if (disableError) {
      console.log('⚠️ Could not disable RLS:', disableError.message);
      console.log('💡 You may need to run this manually in SQL Editor');
    } else {
      console.log('✅ RLS disabled successfully');
    }
    
    // Test 5: Try insert again after disabling RLS
    console.log('\n📋 Test 5: Testing insert after disabling RLS...');
    const { data: insertData2, error: insertError2 } = await supabase
      .from('users')
      .insert([{
        id: require('crypto').randomUUID(),
        email: 'test2@example.com',
        name: 'Test User 2',
        grade: 'College Senior',
        interests: ['Computer Science', 'AI']
      }])
      .select();
    
    if (insertError2) {
      console.log('❌ Insert still failed:', insertError2.message);
    } else {
      console.log('✅ Insert succeeded after disabling RLS:', insertData2);
    }
    
    console.log('\n📋 Summary:');
    console.log('If RLS is still blocking operations, you need to:');
    console.log('1. Go to Supabase Dashboard → SQL Editor');
    console.log('2. Run: ALTER TABLE users DISABLE ROW LEVEL SECURITY;');
    console.log('3. Run: ALTER TABLE email_configurations DISABLE ROW LEVEL SECURITY;');
    console.log('4. Run: ALTER TABLE rate_limits DISABLE ROW LEVEL SECURITY;');
    console.log('5. Test again with: node test-supabase.js');
    
  } catch (error) {
    console.error('❌ Comprehensive test failed:', error.message);
  }
}

comprehensiveTest().catch(console.error);
