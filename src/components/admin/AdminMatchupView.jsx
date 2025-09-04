import React, { useState } from 'react';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import { Button } from '@/components/ui/button';
import { Loader2, Eye, ShieldCheck, ShieldX } from 'lucide-react';
import { defaultTeamLogo, defaultAvatar } from '@/lib/images';
import { Dialog, DialogTrigger, DialogContent } from '@/components/ui/dialog';

const ProofViewer = ({ proofs }) => {
    return (
        <DialogContent className="max-w-4xl">
            <h2 className="text-lg font-bold">Pruebas del Enfrentamiento</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 max-h-[70vh] overflow-y-auto">
                {proofs.map(proof => (
                    <div key={proof.id}>
                        <img src={proof.publicUrl} alt="Prueba de resultado" className="rounded-lg w-full" />
                        <p className="text-xs text-muted-foreground mt-1">Subido por: {proof.owner_id.substring(0,8)}</p>
                    </div>
                ))}
            </div>
        </DialogContent>
    );
};

const AdminMatchupView = ({ matchup, participant1, participant2, onUpdate }) => {
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const [proofs, setProofs] = useState([]);

    const handleSetWinner = async (winnerParticipantId) => {
        setLoading(true);
        const { error } = await supabase.rpc('declare_match_winner', {
            p_matchup_id: matchup.id,
            p_winner_participant_id: winnerParticipantId
        });
        if (error) {
            toast({ variant: 'destructive', title: 'Error', description: error.message });
        } else {
            toast({ title: 'Ganador asignado', description: 'El enfrentamiento ha sido actualizado.' });
            onUpdate();
        }
        setLoading(false);
    };
    
    const handleViewProofs = async () => {
        const { data, error } = await supabase.storage.from('match_proofs').list(`${matchup.id}`);
        if(error || !data) {
            toast({variant: 'destructive', title: 'Error', description: 'No se pudieron cargar las pruebas'});
            return;
        }

        const proofUrls = data.map(file => {
            const { data: { publicUrl } } = supabase.storage.from('match_proofs').getPublicUrl(`${matchup.id}/${file.name}`);
            return { id: file.id, publicUrl, owner_id: file.owner };
        });
        setProofs(proofUrls);
    };

    const p1 = participant1 || { name: 'Pendiente', username: 'Pendiente' };
    const p2 = participant2 || { name: 'Pendiente', username: 'Pendiente' };

    const p1Logo = p1.logo_url || p1.avatar_url || defaultAvatar;
    const p2Logo = p2.logo_url || p2.avatar_url || defaultAvatar;

    return (
        <div className="bg-card p-4 rounded-xl space-y-3 border border-border">
            <div className="flex items-center justify-between text-xs text-muted-foreground">
                <span className="font-mono">{matchup.id.substring(0, 8)}</span>
                <span className="capitalize px-2 py-1 bg-muted rounded-full">{matchup.status.replace('_', ' ')}</span>
            </div>
            <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-1 truncate">
                        <img src={p1Logo} alt={p1.name || p1.username} className="w-6 h-6 rounded-full" />
                        <span className="truncate font-medium">{p1.name || p1.username}</span>
                    </div>
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 
                        <Button size="icon" variant="ghost" className="h-8 w-8 text-green-500" onClick={() => handleSetWinner(matchup.participant1_id)} disabled={!matchup.participant1_id || matchup.status === 'completed'}>
                            <ShieldCheck />
                        </Button>
                    }
                </div>
                <div className="flex items-center justify-center text-xs font-bold text-muted-foreground">VS</div>
                 <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2 flex-1 truncate">
                        <img src={p2Logo} alt={p2.name || p2.username} className="w-6 h-6 rounded-full" />
                        <span className="truncate font-medium">{p2.name || p2.username}</span>
                    </div>
                    {loading ? <Loader2 className="w-4 h-4 animate-spin" /> : 
                        <Button size="icon" variant="ghost" className="h-8 w-8 text-green-500" onClick={() => handleSetWinner(matchup.participant2_id)} disabled={!matchup.participant2_id || matchup.status === 'completed'}>
                           <ShieldCheck />
                        </Button>
                    }
                </div>
            </div>
             <div className="flex items-center justify-between pt-2 border-t border-border/50 text-xs">
                <Dialog>
                    <DialogTrigger asChild>
                        <Button variant="outline" size="sm" className="h-7 text-xs" onClick={handleViewProofs}>
                            <Eye className="w-3 h-3 mr-1" /> Ver Pruebas
                        </Button>
                    </DialogTrigger>
                    <ProofViewer proofs={proofs} />
                </Dialog>
                <Button variant="outline" size="sm" className="h-7 text-xs text-destructive border-destructive/50">
                    <ShieldX className="w-3 h-3 mr-1" /> Descalificar
                </Button>
             </div>
        </div>
    );
};

export default AdminMatchupView;