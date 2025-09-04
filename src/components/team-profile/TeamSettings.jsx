import React from 'react';
import { useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LogOut, Trash2, ShieldAlert, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/SupabaseAuthContext';

const TeamSettings = ({ team, isTeamLeader, onManageRoles }) => {
    const { user } = useAuth();
    const { toast } = useToast();
    const navigate = useNavigate();

    const handleLeaveTeam = async () => {
        if (!user) return;
        if (window.confirm('¿Estás seguro de que quieres abandonar este equipo?')) {
            if (isTeamLeader) {
                const { error: rpcError } = await supabase.rpc('handle_leader_departure', {
                    team_id_param: team.id,
                    old_leader_id: user.id
                });
                if (rpcError) {
                    toast({ variant: 'destructive', title: 'Error', description: 'No se pudo transferir el liderazgo.' });
                    return;
                }
            }

            const { error: deleteError } = await supabase.from('team_members').delete().match({ team_id: team.id, profile_id: user.id });
            const { error: updateError } = await supabase.from('profiles').update({ team_id: null }).eq('id', user.id);

            if (deleteError || updateError) {
                toast({ variant: 'destructive', title: 'Error', description: 'No se pudo abandonar el equipo.' });
            } else {
                toast({ title: 'Has abandonado el equipo.' });
                navigate('/teams');
            }
        }
    };

    const handleDeleteTeam = async () => {
        if (!isTeamLeader) return;
        if (window.confirm('¿Estás seguro de que quieres eliminar este equipo? Esta acción es irreversible y eliminará a todos los miembros.')) {
            const { error } = await supabase.from('teams').delete().eq('id', team.id);
            if (error) {
                toast({ variant: 'destructive', title: 'Error', description: 'No se pudo eliminar el equipo.' });
            } else {
                toast({ title: 'Equipo eliminado exitosamente.' });
                navigate('/teams');
            }
        }
    };

    return (
        <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="space-y-6"
        >
            <div className="glass-effect rounded-2xl p-6">
                <h3 className="text-xl font-bold mb-4">Zona de Peligro</h3>
                <div className="space-y-4">
                    <Button variant="outline" className="w-full justify-start" onClick={handleLeaveTeam}>
                        <LogOut className="w-4 h-4 mr-2" /> Abandonar Equipo
                    </Button>
                    {isTeamLeader && (
                        <Button variant="destructive" className="w-full justify-start" onClick={handleDeleteTeam}>
                            <Trash2 className="w-4 h-4 mr-2" /> Eliminar Equipo
                        </Button>
                    )}
                </div>
            </div>

            {isTeamLeader && (
                <div className="glass-effect rounded-2xl p-6">
                    <h3 className="text-xl font-bold mb-4">Gestión de Roles</h3>
                    <p className="text-muted-foreground text-sm mb-4">Asigna roles de co-líder a otros miembros del equipo.</p>
                    <Button variant="outline" className="w-full justify-start" onClick={onManageRoles}>
                        <Users className="w-4 h-4 mr-2" /> Gestionar Roles de Miembros
                    </Button>
                </div>
            )}
        </motion.div>
    );
};

export default TeamSettings;