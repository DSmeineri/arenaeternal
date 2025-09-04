import React, { useState, useEffect, useCallback } from 'react';
import { useSearchParams, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Loader2, ArrowLeft, Filter, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import AdminMatchupView from '@/components/admin/AdminMatchupView';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';

const AdminMatchups = () => {
    const [searchParams] = useSearchParams();
    const navigate = useNavigate();
    const tournamentIdFromUrl = searchParams.get('tournament_id');
    const { toast } = useToast();

    const [matchups, setMatchups] = useState([]);
    const [participants, setParticipants] = useState({});
    const [loading, setLoading] = useState(false);
    const [filters, setFilters] = useState({
        type: tournamentIdFromUrl ? 'tournament' : 'all',
        status: 'all',
        search: ''
    });

    const fetchMatchups = useCallback(async () => {
        setLoading(true);
        let query = supabase.from('matchups').select(`*,
            participant1:participant1_id(id, type, user:user_id(username, avatar_url), team:team_id(name, logo_url)),
            participant2:participant2_id(id, type, user:user_id(username, avatar_url), team:team_id(name, logo_url)),
            challenge:context_id(game_id),
            tournament:context_id(game)
        `).order('created_at', { ascending: false });

        if (tournamentIdFromUrl) {
            query = query.eq('context_id', tournamentIdFromUrl);
        }

        if (filters.type !== 'all') {
            query = query.eq('context_type', filters.type);
        }
        if (filters.status !== 'all') {
            query = query.eq('status', filters.status);
        }
        
        const { data, error } = await query;
        
        if (error) {
            toast({ variant: 'destructive', title: 'Error', description: 'No se pudieron cargar los enfrentamientos.' });
        } else {
            setMatchups(data || []);
        }
        setLoading(false);
    }, [toast, filters.type, filters.status, tournamentIdFromUrl]);

    useEffect(() => {
        fetchMatchups();
    }, [fetchMatchups]);

    const handleFilterChange = (key, value) => {
        setFilters(prev => ({ ...prev, [key]: value }));
    };

    const getParticipantDetails = (participant) => {
        if (!participant) return null;
        if (participant.type === 'user') return participant.user;
        if (participant.type === 'team') return participant.team;
        return null;
    };
    
    const filteredMatchups = matchups.filter(m => {
        const p1 = getParticipantDetails(m.participant1);
        const p2 = getParticipantDetails(m.participant2);
        const searchTerm = filters.search.toLowerCase();
        
        const p1Name = p1?.name?.toLowerCase() || p1?.username?.toLowerCase() || '';
        const p2Name = p2?.name?.toLowerCase() || p2?.username?.toLowerCase() || '';
        
        return p1Name.includes(searchTerm) || p2Name.includes(searchTerm);
    });

    return (
        <div>
            <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex justify-between items-center mb-8"
            >
                <div>
                     <Button onClick={() => navigate('/admin/tournaments')} variant="ghost" className="mb-2"><ArrowLeft className="w-4 h-4 mr-2" />Volver a Torneos</Button>
                    <h1 className="text-3xl font-bold">Gestión de Encuentros</h1>
                </div>
            </motion.div>

            <div className="glass-effect p-4 rounded-xl mb-6 flex flex-col md:flex-row gap-4">
                <div className="relative flex-grow">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5"/>
                    <Input placeholder="Buscar por participante..." value={filters.search} onChange={(e) => handleFilterChange('search', e.target.value)} className="w-full pl-10"/>
                </div>
                <div className="flex gap-4">
                    <Select value={filters.type} onValueChange={(v) => handleFilterChange('type', v)}>
                        <SelectTrigger className="w-[180px]"><SelectValue placeholder="Tipo" /></SelectTrigger>
                        <SelectContent><SelectItem value="all">Todos</SelectItem><SelectItem value="tournament">Torneo</SelectItem><SelectItem value="challenge">Desafío</SelectItem></SelectContent>
                    </Select>
                     <Select value={filters.status} onValueChange={(v) => handleFilterChange('status', v)}>
                        <SelectTrigger className="w-[180px]"><SelectValue placeholder="Estado" /></SelectTrigger>
                        <SelectContent>
                           <SelectItem value="all">Todos</SelectItem>
                           <SelectItem value="pending">Pendiente</SelectItem>
                           <SelectItem value="pending_opponent">Esperando Oponente</SelectItem>
                           <SelectItem value="pending_results">Esperando Resultados</SelectItem>
                           <SelectItem value="completed">Completado</SelectItem>
                           <SelectItem value="disputed">En Disputa</SelectItem>
                        </SelectContent>
                    </Select>
                </div>
            </div>

            {loading ? (
                <div className="flex justify-center items-center py-16"><Loader2 className="w-8 h-8 animate-spin" /></div>
            ) : filteredMatchups.length === 0 ? (
                <div className="text-center py-16">No se encontraron enfrentamientos con los filtros actuales.</div>
            ) : (
                <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
                    {filteredMatchups.map(matchup => (
                        <AdminMatchupView 
                            key={matchup.id} 
                            matchup={matchup}
                            participant1={getParticipantDetails(matchup.participant1)}
                            participant2={getParticipantDetails(matchup.participant2)}
                            onUpdate={fetchMatchups}
                        />
                    ))}
                </div>
            )}
        </div>
    );
};

export default AdminMatchups;