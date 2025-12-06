'use client';

import { useState } from 'react';
import { Users, UserPlus, Shield, Mail, MoreVertical, Edit, Trash2, Lock } from 'lucide-react';

interface TeamMember {
  id: string;
  name: string;
  email: string;
  role: 'owner' | 'admin' | 'member';
  avatar: string;
  status: 'active' | 'pending' | 'inactive';
  joined: string;
  lastActive: string;
}

const roleConfig = {
  owner: { label: 'Owner', color: 'bg-purple-500/10 text-purple-400 border-purple-500/20', icon: Shield },
  admin: { label: 'Admin', color: 'bg-blue-500/10 text-blue-400 border-blue-500/20', icon: Shield },
  member: { label: 'Member', color: 'bg-slate-500/10 text-slate-400 border-slate-500/20', icon: Users },
};

const statusConfig = {
  active: { label: 'Active', color: 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20' },
  pending: { label: 'Pending', color: 'bg-yellow-500/10 text-yellow-400 border-yellow-500/20' },
  inactive: { label: 'Inactive', color: 'bg-slate-500/10 text-slate-400 border-slate-500/20' },
};

export default function TeamPage() {
  const [showInviteModal, setShowInviteModal] = useState(false);
  const [inviteEmail, setInviteEmail] = useState('');
  const [inviteRole, setInviteRole] = useState<'admin' | 'member'>('member');

  // Mock team members
  const teamMembers: TeamMember[] = [
    {
      id: '1',
      name: 'Faner Agency',
      email: 'fanerlink@gmail.com',
      role: 'owner',
      avatar: 'FA',
      status: 'active',
      joined: '2024-01-15',
      lastActive: '2 min ago',
    },
    {
      id: '2',
      name: 'Marie Claire',
      email: 'marie@faner.agency',
      role: 'admin',
      avatar: 'MC',
      status: 'active',
      joined: '2024-02-10',
      lastActive: '1 hour ago',
    },
    {
      id: '3',
      name: 'Jean Baptiste',
      email: 'jean@faner.agency',
      role: 'member',
      avatar: 'JB',
      status: 'active',
      joined: '2024-03-05',
      lastActive: '3 hours ago',
    },
    {
      id: '4',
      name: 'Sophie Duval',
      email: 'sophie@faner.agency',
      role: 'member',
      avatar: 'SD',
      status: 'pending',
      joined: '2024-12-06',
      lastActive: 'Never',
    },
  ];

  const handleInvite = () => {
    console.log('Inviting:', inviteEmail, 'as', inviteRole);
    // API call to send invitation
    setShowInviteModal(false);
    setInviteEmail('');
  };

  return (
    <div className="min-h-screen bg-slate-950 p-6">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-slate-50 flex items-center gap-2">
          <Users className="w-6 h-6 text-purple-400" />
          Ekip & Kolaborasyon
        </h1>
        <p className="text-sm text-slate-400 mt-1">Jere manm ekip ou ak pèmisyon yo</p>
      </div>

      {/* Stats */}
      <div className="grid gap-4 md:grid-cols-4 mb-6">
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <p className="text-xs text-slate-400">Total Manm</p>
          <p className="text-2xl font-bold text-slate-50 mt-1">{teamMembers.length}</p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <p className="text-xs text-slate-400">Aktif</p>
          <p className="text-2xl font-bold text-emerald-400 mt-1">
            {teamMembers.filter(m => m.status === 'active').length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <p className="text-xs text-slate-400">Pending</p>
          <p className="text-2xl font-bold text-yellow-400 mt-1">
            {teamMembers.filter(m => m.status === 'pending').length}
          </p>
        </div>
        <div className="rounded-xl border border-slate-800 bg-slate-900/70 p-4">
          <p className="text-xs text-slate-400">Admins</p>
          <p className="text-2xl font-bold text-blue-400 mt-1">
            {teamMembers.filter(m => m.role === 'admin' || m.role === 'owner').length}
          </p>
        </div>
      </div>

      {/* Invite Button */}
      <div className="mb-6">
        <button
          onClick={() => setShowInviteModal(true)}
          className="rounded-lg bg-purple-500 px-6 py-3 text-sm font-semibold text-white hover:bg-purple-400 transition-colors flex items-center gap-2"
        >
          <UserPlus className="w-5 h-5" />
          Envite Manm
        </button>
      </div>

      {/* Team Members List */}
      <div className="rounded-2xl border border-slate-800 bg-slate-900/70 overflow-hidden">
        <div className="border-b border-slate-800 p-4">
          <h2 className="text-lg font-semibold text-slate-50">Manm Ekip</h2>
        </div>

        <div className="divide-y divide-slate-800">
          {teamMembers.map((member) => {
            const RoleIcon = roleConfig[member.role].icon;
            
            return (
              <div key={member.id} className="p-4 hover:bg-slate-800/30 transition-colors">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    {/* Avatar */}
                    <div className="w-12 h-12 rounded-full bg-gradient-to-br from-purple-500 to-cyan-500 flex items-center justify-center text-white font-semibold">
                      {member.avatar}
                    </div>

                    {/* Info */}
                    <div>
                      <div className="flex items-center gap-2">
                        <h3 className="text-sm font-semibold text-slate-50">{member.name}</h3>
                        <span className={`px-2 py-0.5 rounded text-xs font-medium border ${roleConfig[member.role].color}`}>
                          {roleConfig[member.role].label}
                        </span>
                        <span className={`px-2 py-0.5 rounded text-xs font-medium border ${statusConfig[member.status].color}`}>
                          {statusConfig[member.status].label}
                        </span>
                      </div>
                      <div className="flex items-center gap-4 mt-1 text-xs text-slate-400">
                        <span className="flex items-center gap-1">
                          <Mail className="w-3 h-3" />
                          {member.email}
                        </span>
                        <span>Joined: {new Date(member.joined).toLocaleDateString('fr-FR')}</span>
                        <span>Last active: {member.lastActive}</span>
                      </div>
                    </div>
                  </div>

                  {/* Actions */}
                  {member.role !== 'owner' && (
                    <div className="flex items-center gap-2">
                      <button className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-blue-400 hover:bg-slate-700 transition-colors">
                        <Edit className="w-4 h-4" />
                      </button>
                      <button className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-red-400 hover:bg-slate-700 transition-colors">
                        <Trash2 className="w-4 h-4" />
                      </button>
                      <button className="p-2 rounded-lg bg-slate-800 text-slate-400 hover:text-slate-300 hover:bg-slate-700 transition-colors">
                        <MoreVertical className="w-4 h-4" />
                      </button>
                    </div>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      </div>

      {/* Permissions Guide */}
      <div className="mt-6 rounded-2xl border border-slate-800 bg-slate-900/70 p-6">
        <h2 className="text-lg font-semibold text-slate-50 mb-4 flex items-center gap-2">
          <Lock className="w-5 h-5 text-yellow-400" />
          Pèmisyon & Wòl
        </h2>

        <div className="space-y-4 text-sm">
          <div className="rounded-lg border border-purple-500/20 bg-purple-500/5 p-4">
            <h3 className="font-semibold text-purple-400 mb-2">Owner (Propriétaire)</h3>
            <ul className="text-slate-400 space-y-1 text-xs">
              <li>• Aksè total nan tout</li>
              <li>• Jere billing ak subscription</li>
              <li>• Efase workspace</li>
              <li>• Kreye ak efase admins</li>
            </ul>
          </div>

          <div className="rounded-lg border border-blue-500/20 bg-blue-500/5 p-4">
            <h3 className="font-semibold text-blue-400 mb-2">Admin</h3>
            <ul className="text-slate-400 space-y-1 text-xs">
              <li>• Jere manm yo</li>
              <li>• Aksè nan tout features</li>
              <li>• Wè analytics</li>
              <li>• Pa ka efase workspace</li>
            </ul>
          </div>

          <div className="rounded-lg border border-slate-500/20 bg-slate-500/5 p-4">
            <h3 className="font-semibold text-slate-400 mb-2">Member (Manm)</h3>
            <ul className="text-slate-400 space-y-1 text-xs">
              <li>• Kreye kontni</li>
              <li>• Gade pwodwi yo</li>
              <li>• Wè leads</li>
              <li>• Pa ka chanje settings</li>
            </ul>
          </div>
        </div>
      </div>

      {/* Invite Modal */}
      {showInviteModal && (
        <>
          <div
            className="fixed inset-0 bg-slate-950/80 backdrop-blur-sm z-40"
            onClick={() => setShowInviteModal(false)}
          />
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
            <div className="w-full max-w-md rounded-2xl border border-slate-800 bg-slate-900 p-6">
              <h3 className="text-lg font-semibold text-slate-50 mb-4">Envite Nouvo Manm</h3>

              <div className="space-y-4">
                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Email</label>
                  <input
                    type="email"
                    value={inviteEmail}
                    onChange={(e) => setInviteEmail(e.target.value)}
                    placeholder="email@example.com"
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none focus:border-purple-400 focus:ring focus:ring-purple-500/20"
                  />
                </div>

                <div>
                  <label className="block text-sm font-medium text-slate-300 mb-2">Wòl</label>
                  <select
                    value={inviteRole}
                    onChange={(e) => setInviteRole(e.target.value as any)}
                    className="w-full rounded-lg border border-slate-700 bg-slate-950 px-3 py-2 text-sm text-slate-100 outline-none focus:border-purple-400 focus:ring focus:ring-purple-500/20"
                  >
                    <option value="member">Member</option>
                    <option value="admin">Admin</option>
                  </select>
                </div>

                <div className="flex gap-3 pt-4">
                  <button
                    onClick={() => setShowInviteModal(false)}
                    className="flex-1 rounded-lg border border-slate-700 px-4 py-2 text-sm font-medium text-slate-300 hover:bg-slate-800 transition-colors"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleInvite}
                    disabled={!inviteEmail}
                    className="flex-1 rounded-lg bg-purple-500 px-4 py-2 text-sm font-semibold text-white hover:bg-purple-400 disabled:opacity-50 transition-colors"
                  >
                    Voye Envitasyon
                  </button>
                </div>
              </div>
            </div>
          </div>
        </>
      )}
    </div>
  );
}

