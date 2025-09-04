import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Plus, Edit, Trash2, Search, Loader2, Eye, Users } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import { Input } from '@/components/ui/input';
import { useNavigate } from 'react-router-dom';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogTrigger,
} from "@/components/ui/dialog";

const ParticipantsModal = ({ tournamentId, tournamentName, gameName }) => {
    const [participants, setParticipants] = useState([]);
    const [loading, setLoading] = useState(false);
    const [isOpen, setIsOpen] = useState(false);
    const { toast } = useToast();

    const fetchParticipants = async () => {
        if (!isOpen || !tournamentId) return;
        setLoading(true);
        const { data, error } = await supabase
            .from('tournament_participants')
            .select(`
                participant:participant_id (
                    type,
                    user:user_id ( id, username, email, phone_number, game_identities ),
                    team:team_id ( id, name, leader:leader_id(id, username, email, phone_number), game_identities )
                )
            `)
            .eq('tournament_id', tournamentId);
        
        if (error) {
            console.error("Error fetching participants:", error);
            toast({ variant: 'destructive', title: 'Error', description: 'No se pudieron cargar los participantes.'})
        } else {
            setParticipants(data);
        }
        setLoading(false);
    };

    const handleOpenChange = (open) => {
        setIsOpen(open);
        if (open) {
            fetchParticipants();
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={handleOpenChange}>
            <DialogTrigger asChild>
                <Button variant="outline" size="icon" title="Ver Participantes"><Users className="h-4 w-4" /></Button>
            </DialogTrigger>
            <DialogContent className="max-w-4xl">
                <DialogHeader>
                    <DialogTitle>Participantes del Torneo</DialogTitle>
                    <DialogDescription>Inscritos en "{tournamentName}".</DialogDescription>
                </DialogHeader>
                <div className="max-h-[60vh] overflow-y-auto">
                    {loading ? (
                        <div className="flex justify-center p-8"><Loader2 className="w-8 h-8 animate-spin" /></div>
                    ) : (
                        <table className="w-full text-left text-sm">
                            <thead className="bg-muted/50 sticky top-0">
                                <tr>
                                    <th className="p-2">Nombre</th>
                                    <th className="p-2">Contacto (Email)</th>
                                    <th className="p-2">Teléfono</th>
                                    <th className="p-2">ID de Juego ({gameName})</th>
                                </tr>
                            </thead>
                            <tbody>
                                {participants.map(({ participant }, index) => {
                                    if (!participant) return null;
                                    const entity = participant.type === 'team' ? participant.team : participant.user;
                                    if (!entity) return null;

                                    const contact = participant.type === 'team' ? entity.leader : entity;
                                    const gameIdentities = entity.game_identities ? entity.game_identities[gameName] || 'N/A' : 'N/A';
                                    
                                    return (
                                        <tr key={index} className="border-b last:border-b-0">
                                            <td className="p-2 font-medium">{entity.name || entity.username}</td>
                                            <td className="p-2 text-muted-foreground">{contact?.email || 'N/A'}</td>
                                            <td className="p-2 text-muted-foreground">{contact?.phone_number || 'N/A'}</td>
                                            <td className="p-2 text-muted-foreground font-mono text-xs">{gameIdentities}</td>
                                        </tr>
                                    );
                                })}
                            </tbody>
                        </table>
                    )}
                     {!loading && participants.length === 0 && <p className="text-center p-8 text-muted-foreground">No hay participantes inscritos.</p>}
                </div>
            </DialogContent>
        </Dialog>
    );
};


const AdminTournaments = () => {
    const [tournaments, setTournaments] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);
    const { toast } = useToast();
    const navigate = useNavigate();

    const fetchTournaments = useCallback(async () => {
        setLoading(true);
        const { data, error } = await supabase.from('tournaments').select('*').order('created_at', { ascending: false });
        if (error) {
            toast({ variant: "destructive", title: "Error", description: "No se pudieron cargar los torneos." });
        } else {
            setTournaments(data);
        }
        setLoading(false);
    }, [toast]);

    useEffect(() => {
        fetchTournaments();
    }, [fetchTournaments]);

    const handleDelete = async (id) => {
        if (window.confirm('¿Estás seguro de que quieres eliminar este torneo?')) {
            const { error } = await supabase.from('tournaments').delete().eq('id', id);
            if (error) {
                toast({ variant: "destructive", title: "Error", description: "No se pudo eliminar el torneo." });
            } else {
                toast({ title: "Torneo eliminado" });
                fetchTournaments();
            }
        }
    };
    
    const handleStatusChange = async (id, status) => {
        const { error } = await supabase.from('tournaments').update({ status }).eq('id', id);
        if (error) {
             toast({ variant: "destructive", title: "Error", description: `No se pudo cambiar el estado: ${error.message}` });
        } else {
             toast({ title: "Estado actualizado" });
             fetchTournaments();
        }
    }

    const filteredTournaments = tournaments.filter(t => 
        t.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        t.game.toLowerCase().includes(searchTerm.toLowerCase())
    );
    
    const handleCreateNew = () => {
        navigate('/admin/tournaments/create');
    };

    return (
        <div>
            <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex justify-between items-center mb-8"
            >
                <h2 className="text-2xl font-bold">Gestión de Torneos</h2>
                <Button onClick={handleCreateNew}>
                    <Plus className="mr-2 h-4 w-4" /> Crear Torneo
                </Button>
            </motion.div>

            <div className="mb-6 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
                <Input type="text" placeholder="Buscar torneo..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-3 bg-card border rounded-xl" />
            </div>

            <motion.div className="bg-card rounded-xl shadow-lg overflow-hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-muted/50">
                            <tr>
                                <th className="p-4 font-semibold">Nombre</th>
                                <th className="p-4 font-semibold">Juego</th>
                                <th className="p-4 font-semibold">Estado</th>
                                <th className="p-4 font-semibold">Formato</th>
                                <th className="p-4 font-semibold">Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="5" className="text-center p-4"><Loader2 className="w-6 h-6 animate-spin mx-auto"/></td></tr>
                            ) : (
                                filteredTournaments.map(tournament => (
                                    <tr key={tournament.id} className="border-b last:border-b-0">
                                        <td className="p-4">{tournament.name}</td>
                                        <td className="p-4">{tournament.game}</td>
                                        <td className="p-4">
                                            <DropdownMenu>
                                                <DropdownMenuTrigger asChild>
                                                    <Button variant="outline">{tournament.status}</Button>
                                                </DropdownMenuTrigger>
                                                <DropdownMenuContent>
                                                    <DropdownMenuItem onClick={() => handleStatusChange(tournament.id, 'Próximamente')}>Próximamente</DropdownMenuItem>
                                                    <DropdownMenuItem onClick={() => handleStatusChange(tournament.id, 'Inscripciones')}>Inscripciones</DropdownMenuItem>
                                                    <DropdownMenuItem onClick={() => handleStatusChange(tournament.id, 'Activo')}>Activo</DropdownMenuItem>
                                                    <DropdownMenuItem onClick={() => handleStatusChange(tournament.id, 'Finalizado')}>Finalizado</DropdownMenuItem>
                                                </DropdownMenuContent>
                                            </DropdownMenu>
                                        </td>
                                        <td className="p-4 capitalize">{tournament.format.replace('-', ' ')}</td>
                                        <td className="p-4">
                                            <div className="flex space-x-2">
                                                <ParticipantsModal tournamentId={tournament.id} tournamentName={tournament.name} gameName={tournament.game} />
                                                <Button variant="outline" size="icon" onClick={() => navigate(`/tournaments/${tournament.id}`)} title="Ver Torneo">
                                                    <Eye className="h-4 w-4" />
                                                </Button>
                                                <Button variant="outline" size="icon" onClick={() => navigate(`/admin/tournaments/edit/${tournament.id}`)} title="Editar Torneo">
                                                    <Edit className="h-4 w-4" />
                                                </Button>
                                                <Button variant="destructive" size="icon" onClick={() => handleDelete(tournament.id)} title="Eliminar Torneo">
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

export default AdminTournaments;