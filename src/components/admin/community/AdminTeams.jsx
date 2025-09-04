import React, { useState, useEffect } from 'react';
import { Loader2, Eye, Mail, Phone, Trash2, Search } from 'lucide-react';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const AdminTeams = () => {
    const [teams, setTeams] = useState([]);
    const [loading, setLoading] = useState(true);
    const { toast } = useToast();
    const [searchTerm, setSearchTerm] = useState('');

    const fetchTeams = async () => {
        setLoading(true);
        const { data, error } = await supabase.from('teams').select('*, leader:leader_id(username, email, phone_number), members:team_members(profile:profile_id(username))').order('created_at', { ascending: false });
        if (error) toast({ variant: 'destructive', title: 'Error', description: 'No se pudieron cargar los equipos.' });
        else setTeams(data);
        setLoading(false);
    };

    useEffect(() => {
        fetchTeams();
    }, []);

    const handleDeleteTeam = async (teamId) => {
        if (window.confirm('¿Estás seguro de que quieres eliminar este equipo? Esta acción es irreversible.')) {
            const { error } = await supabase.from('teams').delete().eq('id', teamId);
            if (error) {
                toast({ variant: 'destructive', title: 'Error', description: `No se pudo eliminar el equipo: ${error.message}` });
            } else {
                toast({ title: 'Equipo eliminado', description: 'El equipo ha sido borrado exitosamente.' });
                fetchTeams();
            }
        }
    };

    const filteredTeams = teams.filter(team =>
        team.name.toLowerCase().includes(searchTerm.toLowerCase())
    );
    
    return (
        <div className="glass-effect p-6 rounded-2xl">
             <div className="mb-6 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
                <Input type="text" placeholder="Buscar por nombre de equipo..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-3 bg-input border rounded-xl" />
            </div>
            {loading ? <Loader2 className="animate-spin" /> : (
                 <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="text-xs text-muted-foreground uppercase">
                            <tr><th className="py-3 px-6">Equipo</th><th className="py-3 px-6">Líder</th><th className="py-3 px-6">Miembros</th><th className="py-3 px-6">Tickets</th><th className="py-3 px-6">Acciones</th></tr>
                        </thead>
                        <tbody>
                            {filteredTeams.map(team => (
                                <tr key={team.id} className="border-b border-border hover:bg-accent">
                                    <td className="py-4 px-6 font-medium">{team.name}</td>
                                    <td className="py-4 px-6">{team.leader.username}</td>
                                    <td className="py-4 px-6">{team.members.length}</td>
                                    <td className="py-4 px-6">{team.team_tickets || 0}</td>
                                    <td className="py-4 px-6 flex items-center space-x-2">
                                        <TeamDetailsModal team={team} />
                                        <Button variant="destructive" size="icon" onClick={() => handleDeleteTeam(team.id)}><Trash2 className="w-4 h-4" /></Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

const TeamDetailsModal = ({ team }) => (
    <Dialog>
        <DialogTrigger asChild><Button variant="outline" size="icon"><Eye className="w-4 h-4" /></Button></DialogTrigger>
        <DialogContent>
            <DialogHeader><DialogTitle>{team.name}</DialogTitle></DialogHeader>
            <div className="space-y-4 py-4">
                <div>
                    <h4 className="font-semibold mb-2">Líder: {team.leader.username}</h4>
                    <p className="flex items-center text-sm"><Mail className="w-4 h-4 mr-3 text-muted-foreground" /> {team.leader.email || 'No disponible'}</p>
                    <p className="flex items-center text-sm"><Phone className="w-4 h-4 mr-3 text-muted-foreground" /> {team.leader.phone_number || 'No disponible'}</p>
                </div>
                <div>
                    <h4 className="font-semibold pt-2">Miembros:</h4>
                    <ul className="list-disc list-inside text-sm text-muted-foreground">
                        {team.members.map(m => <li key={m.profile.username}>{m.profile.username}</li>)}
                    </ul>
                </div>
            </div>
        </DialogContent>
    </Dialog>
);

export default AdminTeams;