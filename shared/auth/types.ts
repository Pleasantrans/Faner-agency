// Authentication and authorization types

export type UserRole = 'super_admin' | 'admin' | 'client';

export interface User {
  id: string;
  email: string;
  full_name: string | null;
  role: UserRole;
  workspace_id: string | null;
  created_at: string;
  updated_at: string;
}

export interface Workspace {
  id: string;
  name: string;
  owner_user_id: string;
  subscription_status: 'trial' | 'active' | 'cancelled' | 'expired';
  subscription_plan: 'starter' | 'pro' | 'enterprise';
  created_at: string;
  updated_at: string;
}

export interface AdminWorkspaceAssignment {
  id: string;
  admin_user_id: string;
  workspace_id: string;
  assigned_at: string;
  assigned_by: string;
  notes: string | null;
}

export interface UserProfile {
  id: string;
  email: string;
  fullName: string | null;
  role: UserRole;
  workspaceId: string | null;
  workspaceName: string | null;
}

export interface AuthContextType {
  user: User | null;
  profile: UserProfile | null;
  loading: boolean;
  isSuperAdmin: boolean;
  isAdmin: boolean;
  isClient: boolean;
  signIn: (email: string, password: string) => Promise<void>;
  signOut: () => Promise<void>;
}
