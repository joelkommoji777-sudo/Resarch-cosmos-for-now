// API service functions for communicating with the backend

const API_BASE_URL = '/api';

// Types for API responses
export interface User {
  id: string;
  email: string;
  name: string;
  grade?: string;
  interests?: string[];
  preferences?: {
    emailProvider: string;
    notifications: boolean;
    theme: string;
  };
  resume?: any;
  created_at?: string;
  last_login?: string;
}

export interface Professor {
  name: string;
  title: string;
  department: string;
  university: string;
  email: string;
  researchAreas: string[];
  matchingReason: string;
  personalizationScore?: number;
}

export interface EmailData {
  subject: string;
  body: string;
  to: string;
  fromName: string;
  fromEmail: string;
}

export interface ResumeData {
  personal_info: {
    name: string;
    linkedin?: string;
    phone?: string;
    email: string;
    gpa?: string;
    location?: string;
    website?: string;
    github?: string;
    portfolio?: string;
  };
  education: Array<{
    degree: string;
    school: string;
    location: string;
    start_date: string;
    end_date: string;
    gpa?: string;
    relevant_coursework?: string[];
    honors?: string[];
    thesis?: string;
  }>;
  experience: Array<{
    title: string;
    company: string;
    location: string;
    start_date: string;
    end_date: string;
    description: string[];
    technologies: string[];
    achievements: string[];
  }>;
  projects: Array<{
    name: string;
    description: string;
    technologies: string[];
    start_date: string;
    end_date: string;
    url?: string;
    github?: string;
    achievements: string[];
    role: string;
  }>;
  skills: {
    programming_languages: string[];
    frameworks: string[];
    tools: string[];
    databases: string[];
    cloud_platforms: string[];
    languages: string[];
    certifications: string[];
  };
  school_involvement: Array<{
    organization: string;
    role: string;
    description: string;
    start_date: string;
    end_date: string;
    achievements: string[];
  }>;
  volunteering: Array<{
    organization: string;
    role: string;
    description: string;
    start_date: string;
    end_date: string;
    achievements: string[];
  }>;
  publications: Array<{
    title: string;
    authors: string;
    journal: string;
    date: string;
    url?: string;
  }>;
  awards: Array<{
    name: string;
    organization: string;
    date: string;
    description: string;
  }>;
  research: Array<{
    title: string;
    institution: string;
    advisor: string;
    description: string;
    start_date: string;
    end_date: string;
  }>;
}

// Generic API request function
async function apiRequest<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<T> {
  const url = `${API_BASE_URL}${endpoint}`;
  
  // Get session token from localStorage
  const sessionToken = localStorage.getItem('simpleAuth_token');
  console.log('🔑 API Request - Session token:', sessionToken ? `${sessionToken.substring(0, 8)}...` : 'None');
  console.log('🔑 API Request - Full session token:', sessionToken);
  console.log('🔑 API Request - Token length:', sessionToken ? sessionToken.length : 0);
  
  const defaultOptions: RequestInit = {
    headers: {
      'Content-Type': 'application/json',
      ...(sessionToken && { 'Authorization': `Bearer ${sessionToken}` }),
      ...(sessionToken && { 'session-token': sessionToken }),
    },
    credentials: 'include', // Include cookies for authentication
  };

  console.log('🔑 API Request headers:', defaultOptions.headers);
  console.log('🔑 API Request - Authorization header:', defaultOptions.headers['Authorization']);
  console.log('🔑 API Request - session-token header:', defaultOptions.headers['session-token']);
  const response = await fetch(url, { ...defaultOptions, ...options });

  if (!response.ok) {
    const errorData = await response.json().catch(() => ({}));
    
    // Handle 401 errors gracefully - don't throw for unauthenticated requests
    if (response.status === 401) {
      console.log('🔐 API request requires authentication - user not logged in');
      throw new Error('Authentication required');
    }
    
    throw new Error(errorData.message || `HTTP error! status: ${response.status}`);
  }

  return response.json();
}

// Auth API functions
export const authApi = {
  signup: async (email: string, password: string, name?: string, grade?: string, interests?: string[]) => {
    return apiRequest<{
      success: boolean;
      message: string;
      user: User;
      session: {
        token: string;
        expiresAt: string;
      };
    }>('/auth/signup', {
      method: 'POST',
      body: JSON.stringify({ email, password, name, grade, interests }),
    });
  },

  signin: async (email: string, password: string) => {
    return apiRequest<{
      success: boolean;
      message: string;
      user: User;
      session: {
        token: string;
        expiresAt: string;
      };
    }>('/auth/signin', {
      method: 'POST',
      body: JSON.stringify({ email, password }),
    });
  },

  login: async (email: string, name?: string, grade?: string, interests?: string[], password?: string) => {
    return apiRequest<{
      success: boolean;
      message: string;
      user: User;
      session: {
        token: string;
        expiresAt: string;
      };
    }>('/auth/login', {
      method: 'POST',
      body: JSON.stringify({ email, name, grade, interests, password }),
    });
  },

  logout: async () => {
    return apiRequest<{
      success: boolean;
      message: string;
    }>('/auth/logout', {
      method: 'POST',
    });
  },

  getMe: async () => {
    return apiRequest<{
      success: boolean;
      user: User;
      session: {
        token: string;
        expiresAt: string;
        lastActivity: string;
      };
    }>('/auth/me');
  },

  updateProfile: async (updates: Partial<User>) => {
    return apiRequest<{
      success: boolean;
      message: string;
      user: User;
    }>('/auth/profile', {
      method: 'PUT',
      body: JSON.stringify(updates),
    });
  },

  getStatus: async () => {
    return apiRequest<{
      success: boolean;
      authenticated: boolean;
      user?: {
        id: string;
        email: string;
        name: string;
      };
      message?: string;
    }>('/auth/status');
  }
};

// Resume API functions
export const resumeApi = {
  extract: async (file: File) => {
    const formData = new FormData();
    formData.append('resume', file);

    // Add timeout to prevent hanging
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 60000); // 60 second timeout

    try {
      const result = await apiRequest<{
        success: boolean;
        personal_info: ResumeData['personal_info'];
        education: ResumeData['education'];
        experience: ResumeData['experience'];
        projects: ResumeData['projects'];
        skills: ResumeData['skills'];
        school_involvement: ResumeData['school_involvement'];
        volunteering: ResumeData['volunteering'];
        publications: ResumeData['publications'];
        awards: ResumeData['awards'];
        research: ResumeData['research'];
        message?: string;
      }>('/resume/extract', {
        method: 'POST',
        body: formData,
        headers: {}, // Remove Content-Type header to let browser set it with boundary
        signal: controller.signal,
      });
      
      clearTimeout(timeoutId);
      return result;
    } catch (error) {
      clearTimeout(timeoutId);
      if (error.name === 'AbortError') {
        throw new Error('Resume processing timed out. Please try again with a smaller file.');
      }
      throw error;
    }
  },
};

// Professor API functions
export const professorApi = {
  research: async (resumeData: ResumeData, collegeName: string, researchField: string) => {
    return apiRequest<{
      success: boolean;
      data: {
        professors: Professor[];
        summary: {
          totalFound: number;
          averageMatchScore: number;
          searchCriteria: {
            college: string;
            researchField: string;
            resumeSkills: number;
            resumeProjects: number;
          };
        };
      };
      timestamp: string;
      searchCriteria: {
        college: string;
        researchField: string;
        resumeSkills: number;
        resumeProjects: number;
      };
    }>('/research-professors', {
      method: 'POST',
      body: JSON.stringify({ resumeData, collegeName, researchField }),
    });
  },

  health: async () => {
    return apiRequest<{
      status: string;
      service: string;
      geminiConfigured: boolean;
      timestamp: string;
    }>('/research-professors/health');
  },
};

// Email API functions
export const emailApi = {
  generate: async (resumeData: ResumeData, professors: Professor[]) => {
    return apiRequest<{
      success: boolean;
      data: {
        emails: Array<{
          professor: Professor;
          subject: string;
          body: string;
          personalizationScore: number;
        }>;
        summary: {
          totalEmails: number;
          averagePersonalizationScore: number;
        };
      };
      timestamp: string;
      summary: {
        totalEmails: number;
        totalProfessors: number;
        averagePersonalizationScore: number;
      };
    }>('/generate-emails', {
      method: 'POST',
      body: JSON.stringify({ resumeData, professors }),
    });
  },

  generateSingle: async (resumeData: ResumeData, professor: Professor) => {
    return apiRequest<{
      success: boolean;
      email: {
        professor: Professor;
        subject: string;
        body: string;
        personalizationScore: number;
      };
      timestamp: string;
    }>('/generate-single-email', {
      method: 'POST',
      body: JSON.stringify({ resumeData, professor }),
    });
  },

  send: async (emailData: EmailData, professorEmail: string, userId?: string, preferredProvider?: string) => {
    return apiRequest<{
      success: boolean;
      message: string;
      result?: any;
      mailtoLink?: string;
      emailContent?: EmailData;
      timestamp: string;
    }>('/send-email', {
      method: 'POST',
      body: JSON.stringify({ emailData, professorEmail, userId, preferredProvider }),
    });
  },

  sendSimple: async (
    to: string,
    professorName: string,
    professorTitle?: string,
    professorDepartment?: string,
    researchAreas?: string[],
    studentName?: string,
    studentEmail?: string,
    studentBackground?: string,
    matchingReason?: string
  ) => {
    return apiRequest<{
      success: boolean;
      message: string;
      result?: any;
      mailtoLink?: string;
      emailContent?: EmailData;
      timestamp: string;
    }>('/emails/send', {
      method: 'POST',
      body: JSON.stringify({
        to,
        professorName,
        professorTitle,
        professorDepartment,
        researchAreas,
        studentName,
        studentEmail,
        studentBackground,
        matchingReason,
      }),
    });
  },

  getConfig: async () => {
    return apiRequest<{
      gmail: {
        configured: boolean;
        clientId: string;
        clientSecret: string;
      };
      timestamp: string;
    }>('/emails/config');
  },

  test: async (to: string, subject?: string, body?: string) => {
    return apiRequest<{
      success: boolean;
      message: string;
      result?: any;
      error?: string;
    }>('/emails/test', {
      method: 'POST',
      body: JSON.stringify({ to, subject, body }),
    });
  }
};

// Health check API
export const healthApi = {
  check: async () => {
    return apiRequest<{
      status: string;
      timestamp: string;
      services: {
        resumeProcessing: boolean;
        professorResearch: boolean;
        emailGeneration: boolean;
        userManagement: boolean;
        emailService: boolean;
      };
      configuration: {
        openai: boolean;
        gemini: boolean;
        emailjs: boolean;
        encryption: boolean;
      };
      stats: {
        users: number;
        emailConfigs: number;
        emailProviders: number;
      };
      message: string;
    }>('/health');
  },
};
