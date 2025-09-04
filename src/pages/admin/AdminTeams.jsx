import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Trash2, Users, Ticket } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import { Link } from 'react-router-dom';

const AdminTeams = () => {
    const { toast } = useToast();
    const [teams, setTeams] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchTeams();
    }, []);

    const fetchTeams = async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from('teams')
            .select(`
                id,
                name,
                team_tickets,
                created_at,
                leader:leader_id ( username ),
                team_members ( count )
            `);

        if (error) {
            toast({ variant: "destructive", title: "Error", description: `No se pudieron cargar los equipos: ${error.message}` });
        } else {
            setTeams(data);
        }
        setLoading(false);
    };

    const handleDelete = async (teamId) => {
         if (window.confirm('¿Estás seguro de que quieres eliminar este equipo? Esta acción es irreversible.')) {
            const { error } = await supabase.from('teams').delete().eq('id', teamId);
             if (error) {
                toast({ variant: "destructive", title: "Error", description: `No se pudo eliminar el equipo: ${error.message}` });
            } else {
                toast({ title: "Equipo eliminado", description: "El equipo ha sido borrado exitosamente." });
                fetchTeams();
            }
        }
    };
    
    const filteredTeams = teams.filter(t => 
        (t.name && t.name.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (t.leader?.username && t.leader.username.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return (
        <div>
            <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex justify-between items-center mb-8"
            >
                <h1 className="text-3xl font-bold flex items-center"><Users className="w-8 h-8 mr-3 text-primary" />Gestionar Equipos</h1>
            </motion.div>

            <div className="mb-6 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
                <input 
                    type="text" 
                    placeholder="Buscar por nombre de equipo o líder..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-card border rounded-xl"
                />
            </div>

            <motion.div 
                className="bg-card rounded-xl shadow-lg overflow-hidden"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
            >
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-muted/50">
                            <tr>
                                <th className="p-4 font-semibold">Nombre del Equipo</th>
                                <th className="p-4 font-semibold">Líder</th>
                                <th className="p-4 font-semibold">Miembros</th>
                                <th className="p-4 font-semibold">Tickets</th>
                                <th className="p-4 font-semibold">Fecha de Creación</th>
                                <th className="p-4 font-semibold">Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="6" className="text-center p-4">Cargando...</td></tr>
                            ) : (
                                filteredTeams.map(team => (
                                    <tr key={team.id} className="border-b last:border-b-0">
                                        <td className="p-4 font-medium">
                                            <Link to={`/team/${team.id}`} className="hover:underline text-primary">{team.name}</Link>
                                        </td>
                                        <td className="p-4 text-muted-foreground">{team.leader?.username || 'N/A'}</td>
                                        <td className="p-4">{team.team_members[0]?.count || 0}</td>
                                        <td className="p-4 flex items-center">
                                            <Ticket className="w-4 h-4 mr-2 text-yellow-400" />
                                            {team.team_tickets || 0}
                                        </td>
                                        <td className="p-4">{new Date(team.created_at).toLocaleDateString()}</td>
                                        <td className="p-4">
                                            <div className="flex space-x-2">
                                                <Button variant="destructive" size="icon" onClick={() => handleDelete(team.id)}>
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </motion.div>
        </div>
    );
};

export default AdminTeams;