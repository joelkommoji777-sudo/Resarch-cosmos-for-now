#!/usr/bin/env node

// Load environment variables FIRST
require('dotenv').config({ path: require('path').join(__dirname, '.env') });

// Apply RLS Policy Fix using direct SQL
const { createClient } = require('@supabase/supabase-js');

const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

if (!supabaseUrl || !supabaseKey) {
  console.log('❌ Supabase credentials not found');
  process.exit(1);
}

const supabase = createClient(supabaseUrl, supabaseKey);

async function applyRLSFix() {
  console.log('🔧 Applying RLS Policy Fix...\n');
  
  try {
    // Test if we can execute SQL directly
    console.log('🧪 Testing database access...');
    
    // Try to create a simple test policy
    const testSQL = `
      -- Drop existing restrictive policies
      DROP POLICY IF EXISTS "Users can view own data" ON users;
      DROP POLICY IF EXISTS "Users can update own data" ON users;
      DROP POLICY IF EXISTS "Users can view own email configs" ON email_configurations;
      DROP POLICY IF EXISTS "Users can insert own email configs" ON email_configurations;
      DROP POLICY IF EXISTS "Users can update own email configs" ON email_configurations;
      DROP POLICY IF EXISTS "Users can delete own email configs" ON email_configurations;
      DROP POLICY IF EXISTS "Users can view own rate limits" ON rate_limits;
      DROP POLICY IF EXISTS "Users can update own rate limits" ON rate_limits;
      
      -- Create permissive policies
      CREATE POLICY "Allow all operations on users" ON users FOR ALL USING (true);
      CREATE POLICY "Allow all operations on email_configurations" ON email_configurations FOR ALL USING (true);
      CREATE POLICY "Allow all operations on rate_limits" ON rate_limits FOR ALL USING (true);
      CREATE POLICY "Allow all operations on campaigns" ON campaigns FOR ALL USING (true);
      CREATE POLICY "Allow all operations on email_logs" ON email_logs FOR ALL USING (true);
    `;
    
    console.log('📄 SQL to execute:');
    console.log('─'.repeat(50));
    console.log(testSQL);
    console.log('─'.repeat(50));
    
    console.log('\n📋 Please run this SQL in your Supabase SQL Editor:');
    console.log('1. Go to: https://supabase.com/dashboard');
    console.log('2. Go to: SQL Editor');
    console.log('3. Copy and paste the SQL above');
    console.log('4. Click "Run" to execute');
    
    // Test current database access
    console.log('\n🧪 Testing current database access...');
    const { data: testData, error: testError } = await supabase
      .from('users')
      .select('count', { count: 'exact', head: true });
    
    if (testError) {
      console.log('❌ Database access test failed:', testError.message);
      console.log('💡 This confirms RLS policies need to be fixed');
    } else {
      console.log('✅ Database access test passed');
    }
    
    console.log('\n✅ After running the SQL, your database will be ready!');
    console.log('🧪 Run "node test-supabase.js" to test the connection');
    
  } catch (error) {
    console.error('❌ RLS policy fix failed:', error.message);
  }
}

applyRLSFix().catch(console.error);
