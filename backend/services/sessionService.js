const crypto = require('crypto');
const supabaseService = require('./supabaseService');
const { createClient } = require('@supabase/supabase-js');

// Create Supabase client for session operations
const supabaseUrl = process.env.SUPABASE_URL;
const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY;
const supabase = supabaseUrl && supabaseKey ? createClient(supabaseUrl, supabaseKey) : null;

class SessionService {
  constructor() {
    this.sessions = new Map(); // In-memory session cache
    this.useDatabase = supabaseService.isConnected;
    
    console.log(`🔄 SessionService initialized with ${this.useDatabase ? 'Supabase database' : 'in-memory storage'}`);
    
    // Check database connection after a short delay to update if needed
    setTimeout(() => {
      const wasUsingDatabase = this.useDatabase;
      this.useDatabase = supabaseService.isConnected;
      if (wasUsingDatabase !== this.useDatabase) {
        console.log(`🔄 SessionService database connection changed to ${this.useDatabase ? 'Supabase database' : 'in-memory storage'}`);
      }
    }, 1000);
  }

  // Generate a secure session token
  generateSessionToken() {
    return crypto.randomBytes(32).toString('hex');
  }

  // Create a new user session
  async createSession(userId, expiresInHours = 24) {
    try {
      const sessionToken = this.generateSessionToken();
      const expiresAt = new Date(Date.now() + (expiresInHours * 60 * 60 * 1000));
      
      console.log('🔑 Creating session for user:', userId);
      console.log('🔑 Generated session token:', sessionToken);
      console.log('🔑 Session token length:', sessionToken.length);
      console.log('🔑 Session expires at:', expiresAt.toISOString());
      
      const sessionData = {
        id: crypto.randomUUID(),
        user_id: userId,
        session_token: sessionToken,
        expires_at: expiresAt.toISOString(),
        created_at: new Date().toISOString(),
        last_activity: new Date().toISOString()
      };

      // Store in database if available
      console.log('🔑 Database connection status:', this.useDatabase);
      console.log('🔑 Supabase service connected:', supabaseService.isConnected);
      
      if (this.useDatabase) {
        console.log('🔑 Storing session in database...');
        try {
          const { data, error } = await supabase
            .from('user_sessions')
            .insert([sessionData])
            .select()
            .single();

          if (error) throw error;
          
          // Cache in memory
          this.sessions.set(sessionToken, data);
          console.log(`✅ Session created in database for user ${userId}`);
          console.log('🔑 Session data:', data);
          return data;
        } catch (dbError) {
          console.error('Database session creation failed:', dbError);
          // Fall through to in-memory storage
        }
      }

      // Fallback to in-memory storage
      console.log('🔑 Storing session in memory...');
      this.sessions.set(sessionToken, sessionData);
      console.log(`📝 Session created in-memory for user ${userId}`);
      console.log('🔑 Session data:', sessionData);
      console.log('🔑 Sessions map size:', this.sessions.size);
      return sessionData;

    } catch (error) {
      console.error('Session creation failed:', error);
      throw new Error(`Failed to create session: ${error.message}`);
    }
  }

  // Validate and get session data
  async getSession(sessionToken) {
    try {
      console.log('🔍 SessionService.getSession called with token:', sessionToken ? `${sessionToken.substring(0, 8)}...` : 'None');
      console.log('🔍 SessionService.getSession - token length:', sessionToken ? sessionToken.length : 0);
      
      // First check in-memory cache
      let session = this.sessions.get(sessionToken);
      console.log('🔍 SessionService.getSession - found in cache:', !!session);

      // If not in cache and database is available, try database
      if (!session && this.useDatabase) {
        console.log('🔍 SessionService.getSession - checking database...');
        try {
          const { data, error } = await supabase
            .from('user_sessions')
            .select('*')
            .eq('session_token', sessionToken)
            .single();

          if (error && error.code !== 'PGRST116') throw error; // PGRST116 = not found
          
          if (data) {
            session = data;
            // Cache in memory
            this.sessions.set(sessionToken, session);
            console.log('🔍 SessionService.getSession - found in database and cached');
          } else {
            console.log('🔍 SessionService.getSession - not found in database');
          }
        } catch (dbError) {
          console.error('Database session retrieval failed:', dbError);
        }
      }

      if (!session) {
        console.log('🔍 SessionService.getSession - session not found');
        return null;
      }

      // Check if session is expired
      const now = new Date();
      const expiresAt = new Date(session.expires_at);
      
      if (now > expiresAt) {
        console.log(`Session expired for token: ${sessionToken.substring(0, 8)}...`);
        await this.deleteSession(sessionToken);
        return null;
      }

      // Update last activity
      await this.updateLastActivity(sessionToken);
      
      return session;

    } catch (error) {
      console.error('Session validation failed:', error);
      return null;
    }
  }

  // Update last activity timestamp
  async updateLastActivity(sessionToken) {
    try {
      const now = new Date().toISOString();
      
      // Update in-memory cache
      const session = this.sessions.get(sessionToken);
      if (session) {
        session.last_activity = now;
        this.sessions.set(sessionToken, session);
      }

      // Update in database if available
      if (this.useDatabase) {
        try {
          await supabaseService.supabase
            .from('user_sessions')
            .update({ last_activity: now })
            .eq('session_token', sessionToken);
        } catch (dbError) {
          console.error('Database last activity update failed:', dbError);
        }
      }

    } catch (error) {
      console.error('Last activity update failed:', error);
    }
  }

  // Delete a session
  async deleteSession(sessionToken) {
    try {
      // Remove from in-memory cache
      this.sessions.delete(sessionToken);

      // Remove from database if available
      if (this.useDatabase) {
        try {
          await supabaseService.supabase
            .from('user_sessions')
            .delete()
            .eq('session_token', sessionToken);
        } catch (dbError) {
          console.error('Database session deletion failed:', dbError);
        }
      }

      console.log(`Session deleted: ${sessionToken.substring(0, 8)}...`);

    } catch (error) {
      console.error('Session deletion failed:', error);
      throw new Error(`Failed to delete session: ${error.message}`);
    }
  }

  // Delete all sessions for a user
  async deleteUserSessions(userId) {
    try {
      // Remove from in-memory cache
      for (const [token, session] of this.sessions.entries()) {
        if (session.user_id === userId) {
          this.sessions.delete(token);
        }
      }

      // Remove from database if available
      if (this.useDatabase) {
        try {
          await supabaseService.supabase
            .from('user_sessions')
            .delete()
            .eq('user_id', userId);
        } catch (dbError) {
          console.error('Database user sessions deletion failed:', dbError);
        }
      }

      console.log(`All sessions deleted for user: ${userId}`);

    } catch (error) {
      console.error('User sessions deletion failed:', error);
      throw new Error(`Failed to delete user sessions: ${error.message}`);
    }
  }

  // Clean up expired sessions
  async cleanupExpiredSessions() {
    try {
      const now = new Date();
      let cleanedCount = 0;

      // Clean in-memory cache
      for (const [token, session] of this.sessions.entries()) {
        const expiresAt = new Date(session.expires_at);
        if (now > expiresAt) {
          this.sessions.delete(token);
          cleanedCount++;
        }
      }

      // Clean database if available
      if (this.useDatabase) {
        try {
          const { error } = await supabaseService.supabase
            .from('user_sessions')
            .delete()
            .lt('expires_at', now.toISOString());

          if (error) throw error;
        } catch (dbError) {
          console.error('Database session cleanup failed:', dbError);
        }
      }

      console.log(`Cleaned up ${cleanedCount} expired sessions`);
      return cleanedCount;

    } catch (error) {
      console.error('Session cleanup failed:', error);
      return 0;
    }
  }

  // Get user's active sessions
  async getUserSessions(userId) {
    try {
      const userSessions = [];

      // Get from in-memory cache
      for (const [token, session] of this.sessions.entries()) {
        if (session.user_id === userId) {
          userSessions.push(session);
        }
      }

      // Get from database if available
      if (this.useDatabase) {
        try {
          const { data, error } = await supabase
            .from('user_sessions')
            .select('*')
            .eq('user_id', userId)
            .order('last_activity', { ascending: false });

          if (error) throw error;
          
          // Merge with in-memory data (avoid duplicates)
          if (data) {
            for (const dbSession of data) {
              const exists = userSessions.some(s => s.id === dbSession.id);
              if (!exists) {
                userSessions.push(dbSession);
              }
            }
          }
        } catch (dbError) {
          console.error('Database user sessions retrieval failed:', dbError);
        }
      }

      return userSessions;

    } catch (error) {
      console.error('Get user sessions failed:', error);
      return [];
    }
  }

  // Health check
  async healthCheck() {
    try {
      const activeSessions = this.sessions.size;
      const expiredCount = await this.cleanupExpiredSessions();

      return {
        status: 'healthy',
        activeSessions: activeSessions,
        expiredCleaned: expiredCount,
        useDatabase: this.useDatabase,
        timestamp: new Date().toISOString()
      };
    } catch (error) {
      return {
        status: 'unhealthy',
        error: error.message,
        timestamp: new Date().toISOString()
      };
    }
  }
}

module.exports = new SessionService();



