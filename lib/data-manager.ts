import fs from 'fs';
import path from 'path';

// Database types
export interface Project {
  id: string;
  title: string;
  category: string;
  location: string;
  year: string;
  description: string;
  details: string;
  client: string;
  area: string;
  duration: string;
  featured: boolean;
  main_image: string;
  additional_images?: string[];
  created_at: string;
  updated_at: string;
  project_images?: ProjectImage[];
}

export interface ProjectImage {
  id: string;
  image_url: string;
  alt_text?: string;
  sort_order: number;
}

export interface TeamMember {
  id: string;
  name: string;
  position: string;
  bio?: string;
  image_url: string;
  email?: string;
  linkedin_url?: string;
  sort_order: number;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface Testimonial {
  id: string;
  client_name: string;
  client_position: string;
  testimonial_text: string;
  rating: number;
  project_id?: string;
  active: boolean;
  created_at: string;
  updated_at: string;
}

export interface AdminUser {
  id: string;
  username: string;
  password_hash: string;
  role: 'admin' | 'super_admin';
  permissions: Record<string, boolean>;
  active: boolean;
  created_at: string;
  updated_at: string;
  last_login?: string;
}

export interface WebsiteData {
  projects: Project[];
  team_members: TeamMember[];
  testimonials: Testimonial[];
  site_settings: {
    stats: {
      projectsCompleted: number;
      yearsExperience: number;
      happyClients: number;
      successRate: number;
    };
    contact_info: {
      address: string;
      phone: string;
      email: string;
    };
    social_links: {
      facebook: string;
      instagram: string;
      twitter: string;
      youtube: string;
      behance: string;
    };
    hero_slides: Array<{
      image: string;
      title: string;
      subtitle: string;
    }>;
  };
  admin_users: AdminUser[];
}

const DATA_FILE_PATH = path.join(process.cwd(), 'data', 'website-data.json');

// In-memory cache
let dataCache: WebsiteData | null = null;
let lastModified: number = 0;

// Helper function to check if cache is valid
function isCacheValid(): boolean {
  try {
    const stats = fs.statSync(DATA_FILE_PATH);
    return dataCache !== null && stats.mtimeMs === lastModified;
  } catch (error) {
    return false;
  }
}

// Helper function to read data from JSON file with caching
function readDataFile(): WebsiteData {
  try {
    // Check if cache is valid
    if (isCacheValid()) {
      return dataCache!;
    }

    // Read fresh data
    const fileContent = fs.readFileSync(DATA_FILE_PATH, 'utf-8');
    const data = JSON.parse(fileContent);
    
    // Update cache
    const stats = fs.statSync(DATA_FILE_PATH);
    dataCache = data;
    lastModified = stats.mtimeMs;
    
    return data;
  } catch (error) {
    console.error('Error reading data file:', error);
    throw new Error('Failed to read website data');
  }
}

// Helper function to write data to JSON file
function writeDataFile(data: WebsiteData): void {
  try {
    console.log('Writing data to file:', DATA_FILE_PATH);
    const dataDir = path.dirname(DATA_FILE_PATH);
    if (!fs.existsSync(dataDir)) {
      fs.mkdirSync(dataDir, { recursive: true });
    }
    fs.writeFileSync(DATA_FILE_PATH, JSON.stringify(data, null, 2));
    console.log('Data written successfully');
    
    // Invalidate cache
    dataCache = null;
    lastModified = 0;
    console.log('Cache invalidated');
  } catch (error) {
    console.error('Error writing data file:', error);
    throw new Error('Failed to write website data');
  }
}

// Generate unique ID
function generateId(): string {
  return Date.now().toString() + Math.random().toString(36).substr(2, 9);
}

// Projects API
export const projectsApi = {
  async getAll(): Promise<Project[]> {
    const data = readDataFile();
    return data.projects.sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },

  async getById(id: string): Promise<Project | null> {
    const data = readDataFile();
    return data.projects.find(project => project.id === id) || null;
  },

  async getFeatured(): Promise<Project[]> {
    const data = readDataFile();
    return data.projects
      .filter(project => project.featured)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },

  async create(project: Omit<Project, 'id' | 'created_at' | 'updated_at'>): Promise<Project> {
    const data = readDataFile();
    const newProject: Project = {
      ...project,
      id: generateId(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    data.projects.push(newProject);
    writeDataFile(data);
    return newProject;
  },

  async update(id: string, updates: Partial<Project>): Promise<Project> {
    const data = readDataFile();
    const projectIndex = data.projects.findIndex(project => project.id === id);
    if (projectIndex === -1) {
      throw new Error('Project not found');
    }
    
    data.projects[projectIndex] = {
      ...data.projects[projectIndex],
      ...updates,
      updated_at: new Date().toISOString()
    };
    
    writeDataFile(data);
    return data.projects[projectIndex];
  },

  async delete(id: string): Promise<void> {
    const data = readDataFile();
    data.projects = data.projects.filter(project => project.id !== id);
    writeDataFile(data);
  }
};

// Team Members API
export const teamMembersApi = {
  async getAll(): Promise<TeamMember[]> {
    const data = readDataFile();
    console.log('Data manager - Raw team members from file:', data.team_members?.length || 0);
    console.log('Data manager - Full data structure keys:', Object.keys(data));
    console.log('Data manager - Team members array:', JSON.stringify(data.team_members, null, 2));
    
    if (!data.team_members || data.team_members.length === 0) {
      console.log('Data manager - No team members found in data');
      return [];
    }
    
    // Filter active members
    const activeMembers = data.team_members.filter(member => member.active !== false);
    console.log('Data manager - Active team members:', activeMembers.length);
    console.log('Data manager - Active members data:', JSON.stringify(activeMembers, null, 2));
    
    const sortedMembers = activeMembers.sort((a, b) => (a.sort_order || 0) - (b.sort_order || 0));
    console.log('Data manager - Sorted team members:', sortedMembers.length);
    
    return sortedMembers;
  },

  async create(member: Omit<TeamMember, 'id' | 'created_at' | 'updated_at'>): Promise<TeamMember> {
    const data = readDataFile();
    const newMember: TeamMember = {
      ...member,
      id: generateId(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    data.team_members.push(newMember);
    writeDataFile(data);
    return newMember;
  },

  async update(id: string, updates: Partial<TeamMember>): Promise<TeamMember> {
    const data = readDataFile();
    const memberIndex = data.team_members.findIndex(member => member.id === id);
    if (memberIndex === -1) {
      throw new Error('Team member not found');
    }
    
    data.team_members[memberIndex] = {
      ...data.team_members[memberIndex],
      ...updates,
      updated_at: new Date().toISOString()
    };
    
    writeDataFile(data);
    return data.team_members[memberIndex];
  },

  async delete(id: string): Promise<void> {
    const data = readDataFile();
    data.team_members = data.team_members.filter(member => member.id !== id);
    writeDataFile(data);
  }
};

// Testimonials API
export const testimonialsApi = {
  async getAll(): Promise<Testimonial[]> {
    const data = readDataFile();
    return data.testimonials
      .filter(testimonial => testimonial.active)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },

  async create(testimonial: Omit<Testimonial, 'id' | 'created_at' | 'updated_at'>): Promise<Testimonial> {
    const data = readDataFile();
    const newTestimonial: Testimonial = {
      ...testimonial,
      id: generateId(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    data.testimonials.push(newTestimonial);
    writeDataFile(data);
    return newTestimonial;
  },

  async update(id: string, updates: Partial<Testimonial>): Promise<Testimonial> {
    const data = readDataFile();
    const testimonialIndex = data.testimonials.findIndex(testimonial => testimonial.id === id);
    if (testimonialIndex === -1) {
      throw new Error('Testimonial not found');
    }
    
    data.testimonials[testimonialIndex] = {
      ...data.testimonials[testimonialIndex],
      ...updates,
      updated_at: new Date().toISOString()
    };
    
    writeDataFile(data);
    return data.testimonials[testimonialIndex];
  },

  async delete(id: string): Promise<void> {
    const data = readDataFile();
    data.testimonials = data.testimonials.filter(testimonial => testimonial.id !== id);
    writeDataFile(data);
  }
};

// Site Settings API
export const siteSettingsApi = {
  async get(key: keyof WebsiteData['site_settings']): Promise<any> {
    console.log('Getting site setting:', key);
    const data = readDataFile();
    console.log('Current data for key:', key, '=', data.site_settings[key]);
    return data.site_settings[key];
  },

  async set(key: keyof WebsiteData['site_settings'], value: any): Promise<void> {
    console.log('Setting site setting:', key, 'to:', value);
    const data = readDataFile();
    (data.site_settings as any)[key] = value;
    console.log('Updated site_settings object:', data.site_settings);
    writeDataFile(data);
    console.log('Site setting saved to file');
  }
};

// Admin Users API
export const adminUsersApi = {
  async getAll(): Promise<AdminUser[]> {
    const data = readDataFile();
    return data.admin_users
      .filter(user => user.active)
      .sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
  },

  async authenticate(username: string, password: string): Promise<AdminUser | null> {
    try {
      console.log('Authenticating user:', username, 'with password:', password);
      const data = readDataFile();
      console.log('Available users:', data.admin_users.map(u => ({ username: u.username, password: u.password_hash, active: u.active })));
      
      const user = data.admin_users.find(u => u.username === username && u.active);
      console.log('Found user:', user ? 'Yes' : 'No');
      
      if (!user) {
        console.log('User not found or inactive');
        return null;
      }
      
      // For demo purposes, use simple password check
      // In production, use bcrypt.compare(password, user.password_hash)
      const validPasswords = {
        'superadmin': 'super123',
        'admin': 'admin123'
      };
      
      if (validPasswords[username as keyof typeof validPasswords] !== password) {
        console.log('Password mismatch. Expected:', user.password_hash, 'Got:', password);
        return null;
      }
      
      console.log('Authentication successful');
      // Update last login
      const updatedData = readDataFile();
      const userIndex = updatedData.admin_users.findIndex(u => u.id === user.id);
      if (userIndex !== -1) {
        updatedData.admin_users[userIndex].last_login = new Date().toISOString();
        writeDataFile(updatedData);
      }
      
      return user;
    } catch (error) {
      console.error('Authentication error:', error);
      return null;
    }
  },

  async create(user: Omit<AdminUser, 'id' | 'created_at' | 'updated_at'>): Promise<AdminUser> {
    const data = readDataFile();
    const newUser: AdminUser = {
      ...user,
      id: generateId(),
      created_at: new Date().toISOString(),
      updated_at: new Date().toISOString()
    };
    data.admin_users.push(newUser);
    writeDataFile(data);
    return newUser;
  },

  async update(id: string, updates: Partial<AdminUser>): Promise<AdminUser> {
    const data = readDataFile();
    const userIndex = data.admin_users.findIndex(user => user.id === id);
    if (userIndex === -1) {
      throw new Error('Admin user not found');
    }
    
    data.admin_users[userIndex] = {
      ...data.admin_users[userIndex],
      ...updates,
      updated_at: new Date().toISOString()
    };
    
    writeDataFile(data);
    return data.admin_users[userIndex];
  },

  async delete(id: string): Promise<void> {
    const data = readDataFile();
    data.admin_users = data.admin_users.filter(user => user.id !== id);
    writeDataFile(data);
  }
};