'use client';

import { useState, useEffect } from 'react';
import { createClient } from '@/lib/supabase-browser';

interface UserData {
  id: string;
  email: string;
  full_name: string | null;
  role: string;
  workspace_id: string | null;
  workspace_name: string | null;
}

export function useUser() {
  const [user, setUser] = useState<UserData | null>(null);
  const [loading, setLoading] = useState(true);
  const supabase = createClient();

  useEffect(() => {
    loadUser();
  }, []);

  const loadUser = async () => {
    try {
      // Get current auth user
      const { data: { user: authUser } } = await supabase.auth.getUser();
      
      if (!authUser) {
        setUser(null);
        setLoading(false);
        return;
      }

      // Get user data with workspace
      const { data: userData, error } = await supabase
        .from('users')
        .select(`
          id,
          email,
          full_name,
          role,
          workspace_id,
          workspaces (
            name
          )
        `)
        .eq('id', authUser.id)
        .single();

      if (error) {
        console.error('Error loading user:', error);
        setUser(null);
      } else {
        setUser({
          id: userData.id,
          email: userData.email,
          full_name: userData.full_name,
          role: userData.role,
          workspace_id: userData.workspace_id,
          workspace_name: (userData as any).workspaces?.name || null,
        });
      }
    } catch (error) {
      console.error('Error in loadUser:', error);
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  return { user, loading, reload: loadUser };
}

