import React, { createContext, useContext, useEffect, useState } from 'react';
import { 
  User, 
  onAuthStateChanged, 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut as firebaseSignOut, 
  sendPasswordResetEmail 
} from 'firebase/auth';
import { doc, getDoc, setDoc, serverTimestamp } from 'firebase/firestore';
import { auth, db } from '../firebase/config';

interface UserProfile {
  uid: string;
  name: string;
  email: string;
  role: 'candidate' | 'admin';
  status: 'active' | 'suspended';
  createdAt: any;
  profileImage: string;
  lastLogin: any;
  permissions: string[];
}

interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  role: 'candidate' | 'admin' | null;
  signIn: (email: string, password: string) => Promise<UserProfile>;
  signUp: (email: string, password: string, name: string, role?: 'candidate' | 'admin') => Promise<UserProfile>;
  signOut: () => Promise<void>;
  sendPasswordReset: (email: string) => Promise<void>;
}

export const AuthContext = createContext<AuthContextType>({
  user: null,
  profile: null,
  loading: true,
  role: null,
  signIn: async () => { throw new Error('Not implemented'); },
  signUp: async () => { throw new Error('Not implemented'); },
  signOut: async () => {},
  sendPasswordReset: async () => {},
});

export function AuthProvider({ children }: { children: React.ReactNode }) {
  const [user, setUser] = useState<User | null>(null);
  const [profile, setProfile] = useState<UserProfile | null>(null);
  const [loading, setLoading] = useState(true);
  const [role, setRole] = useState<'candidate' | 'admin' | null>(null);

  useEffect(() => {
    // MOCK PERSISTENCE (Bypass Firebase for now until keys are provided)
    const savedUser = localStorage.getItem('mockUser');
    if (savedUser) {
      try {
        const parsed = JSON.parse(savedUser);
        setUser({ uid: parsed.uid, email: parsed.email } as any);
        setProfile(parsed);
        setRole(parsed.role);
      } catch (e) {
        console.error(e);
      }
    }
    setLoading(false);
    return;
  }, []);

  const signIn = async (email: string, password: string): Promise<UserProfile> => {
    setLoading(true);
    try {
      const lowerEmail = email.toLowerCase().trim();
      
      // Hardcode admin access unconditionally
      if (lowerEmail === 'thinkerplaceadmin@gmail.com') {
        if (password !== 'Thinkerplace@123') {
          import('../../lib/auditHelper').then(m => m.auditService.logSecurityEvent({ actor: 'Anonymous', actorRole: 'Unknown', action: 'Failed Admin Login', severity: 'critical', success: false }));
          throw new Error("Invalid email or password. Please check your credentials and try again.");
        }
        
        const adminProfile: UserProfile = {
          uid: `admin-system`,
          name: 'System Admin',
          email: lowerEmail,
          role: 'admin',
          status: 'active',
          createdAt: new Date(),
          profileImage: `https://api.dicebear.com/7.x/initials/svg?seed=Admin`,
          lastLogin: new Date(),
          permissions: []
        };
        
        localStorage.setItem('mockUser', JSON.stringify(adminProfile));
        setUser({ uid: adminProfile.uid, email: adminProfile.email } as any);
        setProfile(adminProfile);
        setRole(adminProfile.role);
        setLoading(false);
        import('../../lib/auditHelper').then(m => m.auditService.logSecurityEvent({ actorName: 'System Admin', actorRole: 'Admin', action: 'Login Success', severity: 'info', success: true }));
        return adminProfile;
      }

      const mockUsersList = JSON.parse(localStorage.getItem('mockUsersList') || '[]');
      
      let userProfile = mockUsersList.find((u: any) => u.email === lowerEmail);

      if (!userProfile) {
        import('../../lib/auditHelper').then(m => m.auditService.logSecurityEvent({ actor: 'Anonymous', actorRole: 'Unknown', action: 'Failed Login', severity: 'medium', success: false }));
        throw new Error("Invalid email or password. Please check your credentials and try again.");
      }

      // We still need a password check for normal users if you had one, but the mock doesn't currently check passwords for normal users.
      // (Added for completeness if it did have passwords but currently it throws invalid if not found).

      localStorage.setItem('mockUser', JSON.stringify(userProfile));
      setUser({ uid: userProfile.uid, email: userProfile.email } as any);
      setProfile(userProfile);
      setRole(userProfile.role);
      
      setLoading(false);
      import('../../lib/auditHelper').then(m => m.auditService.logSecurityEvent({ actorName: userProfile.name, actorRole: userProfile.role, action: 'Login Success', severity: 'info', success: true }));
      return userProfile;
    } catch (err) {
      setLoading(false);
      throw err;
    }
  };

  const signUp = async (
    email: string, 
    password: string, 
    name: string, 
    _ignoredRole?: 'candidate' | 'admin'
  ): Promise<UserProfile> => {
    setLoading(true);
    try {
      const lowerEmail = email.toLowerCase().trim();
      const mockUsersList = JSON.parse(localStorage.getItem('mockUsersList') || '[]');

      if (mockUsersList.find((u: any) => u.email === lowerEmail)) {
        throw new Error("Email is already in use.");
      }

      // MOCK SIGN UP IMPLEMENTATION
      let assignedRole: 'candidate' | 'admin' = 'candidate';
      
      if (lowerEmail === 'thinkerplaceadmin@gmail.com') {
        assignedRole = 'admin';
      }

      const mockProfile: UserProfile = {
        uid: `mock-uid-${Date.now()}`,
        name,
        email: lowerEmail,
        role: assignedRole,
        status: 'active',
        createdAt: new Date(),
        profileImage: `https://api.dicebear.com/7.x/initials/svg?seed=${encodeURIComponent(name)}`,
        lastLogin: new Date(),
        permissions: ['read:jobs', 'apply:jobs', 'read:own_profile']
      };

      mockUsersList.push(mockProfile);
      localStorage.setItem('mockUsersList', JSON.stringify(mockUsersList));
      localStorage.setItem('mockUser', JSON.stringify(mockProfile));

      setUser({ uid: mockProfile.uid, email: mockProfile.email } as any);
      setProfile(mockProfile);
      setRole(assignedRole);
      
      setLoading(false);
      import('../../lib/auditHelper').then(m => m.auditService.logSecurityEvent({ actorName: name, actorRole: assignedRole, action: 'Candidate Registered', severity: 'low', success: true }));
      return mockProfile;
    } catch (err) {
      setLoading(false);
      throw err;
    }
  };

  const signOut = async () => {
    setLoading(true);
    if (profile) {
       import('../../lib/auditHelper').then(m => m.auditService.logSecurityEvent({ actorName: profile.name, actorRole: profile.role, action: 'Logout', severity: 'info', success: true }));
    }
    try {
      localStorage.removeItem('mockUser');
      setUser(null);
      setProfile(null);
      setRole(null);
      setLoading(false);
      return;
    } finally {
      setLoading(false);
    }
  };

  const sendPasswordReset = async (email: string) => {
    console.log("Mock password reset for:", email);
    return Promise.resolve();
  };

  return (
    <AuthContext.Provider value={{ user, profile, loading, role, signIn, signUp, signOut, sendPasswordReset }}>
      {children}
    </AuthContext.Provider>
  );
}
