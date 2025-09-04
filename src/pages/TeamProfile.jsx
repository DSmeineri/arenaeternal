import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { useToast } from '@/components/ui/use-toast';
import { Loader2, Users, UserPlus, Check, X, Settings as SettingsIcon } from 'lucide-react';
import { Button } from '@/components/ui/button';
import TeamHeader from '@/components/team-profile/TeamHeader';
import TeamInfo from '@/components/team-profile/TeamInfo';
import TeamMembers from '@/components/team-profile/TeamMembers';
import TeamSettings from '@/components/team-profile/TeamSettings';
import { defaultAvatar } from '@/lib/images';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import Seo from '@/components/Seo';

const JoinRequests = ({ teamId, isTeamLeader, onUpdate }) => {
    const [requests, setRequests] = useState([]);
    const { toast } = useToast();

    const fetchRequests = useCallback(async () => {
        const { data, error } = await supabase
            .from('team_join_requests')
            .select('*, user:user_id(id, username, avatar_url)')
            .eq('team_id', teamId)
            .eq('status', 'pending');
        if (!error) setRequests(data);
    }, [teamId]);

    useEffect(() => {
        if (isTeamLeader) fetchRequests();
    }, [isTeamLeader, fetchRequests]);

    const handleRequest = async (requestId, userId, accept = true) => {
        const newStatus = accept ? 'accepted' : 'rejected';
        const { error: updateError } = await supabase.from('team_join_requests').update({ status: newStatus }).eq('id', requestId);

        if (updateError) {
            toast({ variant: 'destructive', title: 'Error', description: 'No se pudo procesar la solicitud.' });
            return;
        }

        if (accept) {
            const { error: memberError } = await supabase.from('team_members').insert({ team_id: teamId, profile_id: userId, role: 'member' });
            const { error: profileError } = await supabase.from('profiles').update({ team_id: teamId }).eq('id', userId);
            if (memberError || profileError) {
                toast({ variant: 'destructive', title: 'Error', description: 'No se pudo añadir al miembro.' });
                return;
            }
        }
        toast({ title: `Solicitud ${accept ? 'aceptada' : 'rechazada'}` });
        fetchRequests();
        onUpdate();
    };

    if (!isTeamLeader || requests.length === 0) return null;

    return (
        <div className="glass-effect rounded-2xl p-6 mt-8">
            <h3 className="text-xl font-bold mb-4 flex items-center"><UserPlus className="w-5 h-5 mr-2 text-blue-400" /> Solicitudes para Unirse</h3>
            <div className="space-y-3">
                {requests.map(req => (
                    <div key={req.id} className="flex items-center justify-between p-2 rounded-lg bg-card/50">
                        <div className="flex items-center space-x-3">
                            <img src={req.user.avatar_url || defaultAvatar} alt={req.user.username} className="w-8 h-8 rounded-full" />
                            <span className="font-semibold">{req.user.username}</span>
                        </div>
                        <div className="space-x-2">
                            <Button size="icon" variant="outline" className="h-8 w-8 bg-green-500/20 text-green-400 hover:bg-green-500/30" onClick={() => handleRequest(req.id, req.user.id, true)}><Check className="w-4 h-4" /></Button>
                            <Button size="icon" variant="outline" className="h-8 w-8 bg-red-500/20 text-red-400 hover:bg-red-500/30" onClick={() => handleRequest(req.id, req.user.id, false)}><X className="w-4 h-4" /></Button>
                        </div>
                    </div>
                ))}
            </div>
        </div>
    );
};

const ManageRolesModal = ({ team, isOpen, setIsOpen, onUpdate }) => {
    const { toast } = useToast();
    const [members, setMembers] = useState([]);
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (isOpen) {
            const teamMembers = team.team_members
                .filter(m => m.profile_id !== team.leader_id)
                .map(m => ({ ...m.profile, member_role: m.role }));
            setMembers(teamMembers);
        }
    }, [isOpen, team]);

    const handleRoleChange = async (memberId, newRole) => {
        setLoading(true);
        const { error } = await supabase
            .from('team_members')
            .update({ role: newRole })
            .match({ team_id: team.id, profile_id: memberId });
        
        if (error) {
            toast({ variant: 'destructive', title: 'Error', description: 'No se pudo actualizar el rol.' });
        } else {
            toast({ title: 'Rol actualizado' });
            onUpdate();
        }
        setLoading(false);
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogContent>
                <DialogHeader><DialogTitle>Gestionar Roles</DialogTitle></DialogHeader>
                <div className="space-y-4 py-4">
                    {members.map(member => (
                        <div key={member.id} className="flex items-center justify-between">
                            <div className="flex items-center gap-3">
                                <img src={member.avatar_url || defaultAvatar} alt={member.username} className="w-8 h-8 rounded-full" />
                                <span>{member.username}</span>
                            </div>
                            <select 
                                value={member.member_role} 
                                onChange={(e) => handleRoleChange(member.id, e.target.value)}
                                className="p-2 bg-input rounded-lg border"
                                disabled={loading}
                            >
                                <option value="member">Miembro</option>
                                <option value="co-leader">Co-Líder</option>
                            </select>
                        </div>
                    ))}
                </div>
                <DialogFooter>
                    <Button onClick={() => setIsOpen(false)}>Cerrar</Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

const TeamProfile = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const { toast } = useToast();
  const { user } = useAuth();

  const [team, setTeam] = useState(null);
  const [loading, setLoading] = useState(true);
  const [isTeamLeader, setIsTeamLeader] = useState(false);
  const [isMember, setIsMember] = useState(false);
  const [activeTab, setActiveTab] = useState('members');
  const [isRolesModalOpen, setIsRolesModalOpen] = useState(false);

  const fetchTeamData = useCallback(async () => {
    if (!id) {
      navigate('/teams');
      return;
    }
    setLoading(true);
    
    const { data: teamData, error: teamError } = await supabase
      .from('teams')
      .select(`*, leader:leader_id(id, username, avatar_url), team_members(*, profile:profile_id(id, username, avatar_url, role))`)
      .eq('id', id)
      .single();

    if (teamError) {
      toast({ variant: 'destructive', title: 'Error', description: 'No se pudo cargar el equipo.' });
      navigate('/teams');
      setLoading(false);
      return;
    }

    setTeam(teamData);
    if (user) {
        setIsTeamLeader(teamData.leader_id === user.id);
        setIsMember(teamData.team_members.some(m => m.profile_id === user.id));
    }
    setLoading(false);
  }, [id, user, toast, navigate]);

  useEffect(() => {
    fetchTeamData();
  }, [fetchTeamData]);

  const handleTeamUpdate = (updatedData) => {
    setTeam(prev => ({ ...prev, ...updatedData }));
  };

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center"><Loader2 className="w-16 h-16 text-primary animate-spin" /></div>
    );
  }

  if (!team) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <Users className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
          <h2 className="text-2xl font-bold text-foreground mb-2">Equipo no encontrado</h2>
        </div>
      </div>
    );
  }

  return (
    <>
      <Seo title={`${team.name} - Perfil de Equipo`} description={team.description || `Perfil del equipo ${team.name} en Arena Eternal.`}/>
      <div className="min-h-screen p-4 sm:p-6">
        <ManageRolesModal team={team} isOpen={isRolesModalOpen} setIsOpen={setIsRolesModalOpen} onUpdate={fetchTeamData} />
        <div className="max-w-7xl mx-auto">
          <TeamHeader team={team} isTeamLeader={isTeamLeader} onTeamUpdate={handleTeamUpdate} />
          <JoinRequests teamId={team.id} isTeamLeader={isTeamLeader} onUpdate={fetchTeamData} />
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 mt-8">
            <div className="lg:col-span-3"><TeamInfo team={team} /></div>
            <div className="lg:col-span-9">
              <div className="flex border-b mb-6">
                  <button onClick={() => setActiveTab('members')} className={`py-2 px-4 text-sm font-medium ${activeTab === 'members' ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground'}`}>Miembros</button>
                  {(isTeamLeader || isMember) && (<button onClick={() => setActiveTab('settings')} className={`py-2 px-4 text-sm font-medium ${activeTab === 'settings' ? 'border-b-2 border-primary text-primary' : 'text-muted-foreground'}`}>Ajustes</button>)}
              </div>
              {activeTab === 'members' && <TeamMembers team={team} isTeamLeader={isTeamLeader} onMembersUpdate={fetchTeamData} />}
              {activeTab === 'settings' && (isTeamLeader || isMember) && <TeamSettings team={team} isTeamLeader={isTeamLeader} onManageRoles={() => setIsRolesModalOpen(true)} />}
            </div>
          </div>
        </div>
      </div>
    </>
  );
};

export default TeamProfile;