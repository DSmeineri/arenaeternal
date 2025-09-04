import React from 'react';
import { motion } from 'framer-motion';
import { Users, Crown, Edit, UserPlus, Calendar, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { defaultAvatar } from '@/lib/images';
import { supabase } from '@/lib/customSupabaseClient';

const TeamMembers = ({ team, isTeamLeader, onMembersUpdate }) => {
  const { toast } = useToast();
  const members = team.team_members.map(m => m.profile);

  const handleRemoveMember = async (memberId) => {
    if (memberId === team.leader_id) {
        toast({ variant: 'destructive', title: 'Acción no permitida', description: 'No puedes eliminar al líder del equipo.' });
        return;
    }
    if (window.confirm('¿Estás seguro de que quieres eliminar a este miembro?')) {
        const { error: deleteError } = await supabase.from('team_members').delete().match({ team_id: team.id, profile_id: memberId });
        const { error: updateError } = await supabase.from('profiles').update({ team_id: null }).eq('id', memberId);

        if (deleteError || updateError) {
            toast({ variant: 'destructive', title: 'Error', description: 'No se pudo eliminar al miembro.' });
        } else {
            toast({ title: 'Miembro eliminado' });
            onMembersUpdate();
        }
    }
  };

  return (
    <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} className="lg:col-span-2 space-y-6">
      <div className="glass-effect rounded-2xl p-6">
        <div className="flex items-center justify-between mb-6">
          <h3 className="text-2xl font-bold text-foreground flex items-center"><Users className="w-6 h-6 mr-2 text-purple-400" />Miembros del Equipo</h3>
        </div>
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {members.length > 0 ? (
            members.map((member) => (
              <motion.div key={member.id} initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="bg-card p-4 rounded-xl hover:bg-accent transition-all">
                <div className="flex items-center space-x-4">
                  <img src={member.avatar_url || defaultAvatar} alt={member.username} className="w-12 h-12 rounded-full object-cover border-2 border-primary/50" />
                  <div className="flex-1">
                    <div className="flex items-center space-x-2">
                      <h4 className="font-semibold text-foreground">{member.username}</h4>
                      {team.leader_id === member.id && <Crown className="w-4 h-4 text-yellow-400" title="Líder del equipo" />}
                    </div>
                    <p className="text-sm text-muted-foreground">{member.role || 'Miembro'}</p>
                  </div>
                  {isTeamLeader && member.id !== team.leader_id && (
                      <Button variant="destructive" size="icon" className="h-8 w-8" onClick={() => handleRemoveMember(member.id)}>
                          <Trash2 className="w-4 h-4" />
                      </Button>
                  )}
                </div>
              </motion.div>
            ))
          ) : (
            <p className="text-muted-foreground col-span-full">Este equipo no tiene miembros aún.</p>
          )}
        </div>
      </div>
      <div className="glass-effect rounded-2xl p-6">
        <h3 className="text-xl font-bold text-foreground mb-4 flex items-center"><Calendar className="w-5 h-5 mr-2 text-blue-400" />Actividad Reciente</h3>
        <p className="text-muted-foreground">No hay actividad reciente registrada para este equipo.</p>
      </div>
    </motion.div>
  );
};

export default TeamMembers;