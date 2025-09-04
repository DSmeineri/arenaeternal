import React, { useState, useEffect, useCallback } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogClose } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Checkbox } from '@/components/ui/checkbox';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import { Loader2, Plus } from 'lucide-react';
import { defaultTeamLogo, defaultAvatar } from '@/lib/images';

const ManageMatchesModal = ({ isOpen, setIsOpen, tournament, onUpdate }) => {
    const { toast } = useToast();
    const [matches, setMatches] = useState([]);
    const [stages, setStages] = useState([]);
    const [activeStageId, setActiveStageId] = useState(null);
    const [participantDetails, setParticipantDetails] = useState({});
    const [loading, setLoading] = useState(false);
    const [stageLoading, setStageLoading] = useState(false);

    const fetchData = useCallback(async () => {
        if (!tournament) return;
        setLoading(true);
        
        const { data: stagesData } = await supabase.from('tournament_stages').select('*').eq('tournament_id', tournament.id).order('stage_order');
        setStages(stagesData || []);
        
        const currentStage = stagesData?.find(s => s.is_active) || stagesData?.[0];
        if (currentStage) {
            setActiveStageId(currentStage.id);
        }

        const { data: pData } = await supabase.from('tournament_participants').select('*').eq('tournament_id', tournament.id);
        const teamIds = (pData || []).filter(p => p.participant_type === 'team').map(p => p.team_participant_id);
        const userIds = (pData || []).filter(p => p.participant_type === 'user').map(p => p.user_participant_id);

        const details = {};
        if (teamIds.length > 0) {
            const { data: teamData } = await supabase.from('teams').select('id, name, logo_url').in('id', teamIds);
            teamData?.forEach(t => { details[t.id] = { name: t.name, logo: t.logo_url || defaultTeamLogo }; });
        }
        if (userIds.length > 0) {
            const { data: userData } = await supabase.from('profiles').select('id, username, avatar_url').in('id', userIds);
            userData?.forEach(u => { details[u.id] = { name: u.username, logo: u.avatar_url || defaultAvatar }; });
        }
        setParticipantDetails(details);
        
        const { data: matchesData } = await supabase.from('matches').select('*').eq('tournament_id', tournament.id).order('round').order('match_number');
        setMatches(matchesData || []);

        setLoading(false);
    }, [tournament]);

    useEffect(() => { if (isOpen) fetchData(); }, [isOpen, fetchData]);

    const handleSetWinner = async (matchId, winnerId) => {
        const { error } = await supabase.from('matches').update({ winner_id: winnerId, status: 'completed' }).eq('id', matchId);
        if (error) toast({ variant: 'destructive', title: 'Error' });
        else {
            toast({ title: 'Ganador asignado' });
            fetchData();
            onUpdate();
        }
    };

    const handleAddStage = async () => {
        setStageLoading(true);
        const newStageOrder = stages.length + 1;
        const { data, error } = await supabase
            .from('tournament_stages')
            .insert({
                tournament_id: tournament.id,
                stage_name: `Etapa ${newStageOrder}`,
                stage_order: newStageOrder,
                is_active: false
            })
            .select()
            .single();

        if (error) {
            toast({ variant: 'destructive', title: 'Error al crear etapa', description: error.message });
        } else {
            toast({ title: 'Etapa creada', description: `Se ha añadido la Etapa ${newStageOrder}.` });
            setStages([...stages, data]);
        }
        setStageLoading(false);
    };

    const filteredMatches = matches.filter(m => m.stage_id === activeStageId);

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogContent className="sm:max-w-4xl">
                <DialogHeader><DialogTitle>Gestionar Partidos: {tournament?.name}</DialogTitle></DialogHeader>
                <div className="py-4 max-h-[70vh] overflow-y-auto space-y-4">
                    <div className="flex gap-2 border-b pb-2 items-center">
                        {stages.map(stage => (
                            <Button key={stage.id} variant={activeStageId === stage.id ? 'default' : 'outline'} onClick={() => setActiveStageId(stage.id)}>
                                {stage.stage_name}
                            </Button>
                        ))}
                        <Button size="sm" variant="outline" onClick={handleAddStage} disabled={stageLoading}>
                            {stageLoading ? <Loader2 className="w-4 h-4 animate-spin" /> : <Plus className="w-4 h-4" />}
                        </Button>
                    </div>
                    {loading ? <Loader2 className="animate-spin mx-auto" /> : filteredMatches.length === 0 ? (
                        <div className="text-center"><p className="mb-4">No hay partidos para esta etapa.</p></div>
                    ) : (
                        filteredMatches.map(match => {
                            const p1 = participantDetails[match.participant1_id] || { name: match.metadata?.p1_placeholder?.replace(/_/g, ' ') || 'No Registrado' };
                            const p2 = participantDetails[match.participant2_id] || { name: match.metadata?.p2_placeholder?.replace(/_/g, ' ') || 'No Registrado' };
                            return (
                            <div key={match.id} className="bg-muted/30 p-3 rounded-lg space-y-2">
                                <p className="text-sm font-semibold">Ronda {match.round} - Partido {match.match_number}</p>
                                <div className="flex items-center justify-between gap-2">
                                    <div className="flex items-center gap-2 w-5/12">
                                        <Checkbox id={`p1-${match.id}`} checked={match.winner_id === match.participant1_id} onCheckedChange={() => handleSetWinner(match.id, match.participant1_id)} disabled={!match.participant1_id} />
                                        <label htmlFor={`p1-${match.id}`} className="truncate">{p1.name}</label>
                                    </div>
                                    <span className="font-bold">VS</span>
                                    <div className="flex items-center justify-end gap-2 w-5/12">
                                        <label htmlFor={`p2-${match.id}`} className="truncate">{p2.name}</label>
                                        <Checkbox id={`p2-${match.id}`} checked={match.winner_id === match.participant2_id} onCheckedChange={() => handleSetWinner(match.id, match.participant2_id)} disabled={!match.participant2_id} />
                                    </div>
                                </div>
                            </div>
                        )})
                    )}
                </div>
                <DialogFooter><DialogClose asChild><Button type="button" variant="secondary">Cerrar</Button></DialogClose></DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default ManageMatchesModal;