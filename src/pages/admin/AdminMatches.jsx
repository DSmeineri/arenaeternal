import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Loader2, Search, Shield, Swords } from 'lucide-react';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import AdminMatchView from '@/components/admin/AdminMatchView';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';

const MatchList = ({ matches, onUpdate, type }) => {
    const getParticipantDetails = (participant) => {
        if (!participant) return null;
        if (participant.type === 'user') return participant.user;
        if (participant.type === 'team') return participant.team;
        return null;
    };
    
    return (
        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
            {matches.map(match => (
                <AdminMatchView 
                    key={match.id} 
                    match={match}
                    type={type}
                    participant1={getParticipantDetails(match.p1)}
                    participant2={getParticipantDetails(match.p2)}
                    onUpdate={onUpdate}
                />
            ))}
        </div>
    );
}

const AdminMatches = () => {
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const [searchTerm, setSearchTerm] = useState('');
    const [tournamentMatches, setTournamentMatches] = useState([]);
    const [challengeMatches, setChallengeMatches] = useState([]);

    const fetchMatches = useCallback(async () => {
        setLoading(true);
        // Fetch Tournament Matches
        const { data: tmData, error: tmError } = await supabase.from('tournament_matches').select(`*,
            p1:participant1_id(id, type, user:user_id(username, avatar_url), team:team_id(name, logo_url)),
            p2:participant2_id(id, type, user:user_id(username, avatar_url), team:team_id(name, logo_url)),
            tournament:tournament_id(name)
        `).order('created_at', { ascending: false });

        if (tmError) {
            toast({ variant: 'destructive', title: 'Error', description: 'No se pudieron cargar los encuentros de torneo.' });
        } else {
            setTournamentMatches(tmData || []);
        }

        // Fetch Challenge Matches
        const { data: cmData, error: cmError } = await supabase.from('challenge_matches').select(`*,
            p1:participant1_id(id, type, user:user_id(username, avatar_url), team:team_id(name, logo_url)),
            p2:participant2_id(id, type, user:user_id(username, avatar_url), team:team_id(name, logo_url)),
            challenge:challenge_id(games(name))
        `).order('created_at', { ascending: false });
        
        if (cmError) {
            toast({ variant: 'destructive', title: 'Error', description: 'No se pudieron cargar los encuentros de desafío.' });
        } else {
            setChallengeMatches(cmData || []);
        }


        setLoading(false);
    }, [toast]);

    useEffect(() => {
        fetchMatches();
    }, [fetchMatches]);

    const filterMatches = (matches) => {
        if (!searchTerm) return matches;
        return matches.filter(m => {
            const p1 = m.p1?.user || m.p1?.team;
            const p2 = m.p2?.user || m.p2?.team;
            const term = searchTerm.toLowerCase();
            const p1Name = (p1?.name || p1?.username || '').toLowerCase();
            const p2Name = (p2?.name || p2?.username || '').toLowerCase();
            return p1Name.includes(term) || p2Name.includes(term);
        });
    };

    const filteredTournamentMatches = filterMatches(tournamentMatches);
    const filteredChallengeMatches = filterMatches(challengeMatches);

    return (
        <div>
            <div className="glass-effect p-4 rounded-xl mb-6 flex flex-col md:flex-row gap-4">
                <div className="relative flex-grow">
                    <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5"/>
                    <Input placeholder="Buscar por participante..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10"/>
                </div>
            </div>

            <Tabs defaultValue="tournaments">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="tournaments"><Swords className="w-4 h-4 mr-2" />Torneos</TabsTrigger>
                    <TabsTrigger value="challenges"><Shield className="w-4 h-4 mr-2" />Desafíos</TabsTrigger>
                </TabsList>
                <TabsContent value="tournaments" className="mt-4">
                     {loading ? (
                        <div className="flex justify-center items-center py-16"><Loader2 className="w-8 h-8 animate-spin" /></div>
                    ) : filteredTournamentMatches.length === 0 ? (
                        <div className="text-center py-16">No se encontraron encuentros de torneo.</div>
                    ) : (
                        <MatchList matches={filteredTournamentMatches} onUpdate={fetchMatches} type="tournament" />
                    )}
                </TabsContent>
                 <TabsContent value="challenges" className="mt-4">
                    {loading ? (
                        <div className="flex justify-center items-center py-16"><Loader2 className="w-8 h-8 animate-spin" /></div>
                    ) : filteredChallengeMatches.length === 0 ? (
                        <div className="text-center py-16">No se encontraron encuentros de desafío.</div>
                    ) : (
                        <MatchList matches={filteredChallengeMatches} onUpdate={fetchMatches} type="challenge" />
                    )}
                </TabsContent>
            </Tabs>
        </div>
    );
};

export default AdminMatches;