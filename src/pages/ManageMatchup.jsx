import React, { useState, useEffect, useCallback } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import FullScreenLoader from '@/components/FullScreenLoader';
import { defaultTeamLogo, defaultAvatar } from '@/lib/images';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Upload, Check, Swords, Info, Eye, ShieldOff, MessageSquare, Send, Loader2 } from 'lucide-react';
import Seo from '@/components/Seo';
import MatchupView from '@/components/matchups/MatchupView';

const MatchChat = ({ matchupId }) => {
    const { toast } = useToast();
    const handleSendMessage = () => {
        toast({ title: 'Función en desarrollo', description: 'El chat del enfrentamiento estará disponible pronto.' });
    };

    return (
        <Card>
            <CardHeader><CardTitle className="flex items-center"><MessageSquare className="mr-2"/>Chat del Enfrentamiento</CardTitle></CardHeader>
            <CardContent>
                <div className="h-48 bg-muted/50 rounded-lg p-3 overflow-y-auto mb-4">
                    <p className="text-xs text-muted-foreground text-center">Aquí pueden acordar horarios y detalles.</p>
                </div>
                <div className="flex gap-2">
                    <Input placeholder="Escribe tu mensaje..." />
                    <Button onClick={handleSendMessage}><Send className="w-4 h-4"/></Button>
                </div>
            </CardContent>
        </Card>
    );
};

const ManageMatchup = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { toast } = useToast();
    const { user, profile } = useAuth();
    const [matchup, setMatchup] = useState(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [participant1, setParticipant1] = useState(null);
    const [participant2, setParticipant2] = useState(null);
    const [challenge, setChallenge] = useState(null);
    const [isParticipant, setIsParticipant] = useState(false);
    const [screenshotFiles, setScreenshotFiles] = useState([]);

    const fetchMatchup = useCallback(async () => {
        setLoading(true);
        const { data, error } = await supabase.from('matchups').select(`*,
            p1:participant1_id(type, user:user_id(*), team:team_id(*)),
            p2:participant2_id(type, user:user_id(*), team:team_id(*)),
            challenge:context_id(best_of, is_team_challenge, game:game_id(name)),
            tournament:context_id(best_of, game)
        `).eq('id', id).single();

        if (error || !data) {
            toast({ variant: 'destructive', title: 'Error', description: 'No se pudo encontrar el enfrentamiento.' });
            navigate('/');
            return;
        }
        setMatchup(data);
        
        const p1Details = data.p1 ? (data.p1.type === 'team' ? data.p1.team : data.p1.user) : null;
        const p2Details = data.p2 ? (data.p2.type === 'team' ? data.p2.team : data.p2.user) : null;
        setParticipant1(p1Details);
        setParticipant2(p2Details);
        
        if (user && p1Details) {
            const isUserP1 = data.p1.type === 'user' ? p1Details.id === user.id : p1Details.leader_id === user.id;
            const isUserP2 = p2Details ? (data.p2.type === 'user' ? p2Details.id === user.id : p2Details.leader_id === user.id) : false;
            setIsParticipant(isUserP1 || isUserP2);
        }
        
        if (data.context_type === 'challenge') {
             setChallenge(data.challenge);
        } else if (data.context_type === 'tournament') {
             setChallenge({ game: { name: data.tournament.game }, best_of: data.tournament.best_of });
        }
        setLoading(false);
    }, [id, user, toast, navigate]);

    useEffect(() => {
        if(user) fetchMatchup();
    }, [user, fetchMatchup]);

    const handleAcceptChallenge = async () => {
        // This function needs to be rewritten to use the new participant structure
        toast({ title: "Función en desarrollo", description: "La lógica para aceptar desafíos está siendo actualizada." });
    };

    const handleScreenshotUpload = async (e, index) => {
        if (!e.target.files || e.target.files.length === 0) return;
        const file = e.target.files[0];
        const newFiles = [...screenshotFiles];
        newFiles[index] = file;
        setScreenshotFiles(newFiles);
    };
    
    const handleConfirmResults = async () => {
        if (screenshotFiles.filter(Boolean).length === 0) {
            toast({variant: 'destructive', title: 'Error', description: 'Debes subir al menos una captura de pantalla.'});
            return;
        }
        setActionLoading(true);
        for (const file of screenshotFiles) {
            if (file) {
                const filePath = `${id}/${user.id}-${Date.now()}-${file.name}`;
                await supabase.storage.from('match_proofs').upload(filePath, file);
            }
        }
        // Logic to notify admin or auto-detect winner is needed here.
        toast({title: 'Resultados enviados', description: 'Tus pruebas han sido enviadas para verificación.'});
        setActionLoading(false);
    };

    if (loading) return <FullScreenLoader />;
    if (!matchup) return null;
    
    const userIsCreator = user && participant1 && ((matchup.p1.type === 'user' && participant1.id === user.id) || (matchup.p1.type === 'team' && participant1.leader_id === user.id));
    const canAccept = matchup.status === 'pending_opponent' && !userIsCreator;
    const requiredScreenshots = challenge?.best_of ? Math.ceil(challenge.best_of / 2) : 1;

    return (
        <>
            <Seo title={`Gestionar Enfrentamiento`} />
            <div className="container mx-auto p-4 md:p-8">
                <div className="text-center mb-12">
                    <h1 className="text-4xl font-bold gradient-text">Gestionar Enfrentamiento</h1>
                    <p className="text-muted-foreground">{matchup.context_type === 'challenge' ? 'Desafío' : 'Partida de Torneo'}</p>
                </div>
                
                <MatchupView matchup={matchup} participant1={participant1} participant2={participant2} />

                {canAccept && (
                    <div className="text-center my-8">
                        <Button size="lg" onClick={handleAcceptChallenge} disabled={actionLoading}>
                            {actionLoading ? <Loader2 className="w-4 h-4 mr-2 animate-spin"/> : <Check className="w-4 h-4 mr-2"/>}
                            Aceptar Desafío
                        </Button>
                    </div>
                )}
                <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 mt-12">
                    <Card>
                        <CardHeader><CardTitle className="flex items-center"><Info className="mr-2"/>Detalles</CardTitle></CardHeader>
                        <CardContent className="space-y-3">
                            <div className="flex justify-between"><span>Estado:</span> <Badge>{matchup.status.replace('_', ' ')}</Badge></div>
                            <div className="flex justify-between"><span>Juego:</span> <span className="font-semibold">{challenge?.game?.name || '...'}</span></div>
                            <div className="flex justify-between"><span>Formato:</span> <span className="font-semibold">Mejor de {challenge?.best_of || 1}</span></div>
                            <div className="flex justify-between"><span>Fecha:</span> <span className="font-semibold">{matchup.scheduled_time ? new Date(matchup.scheduled_time).toLocaleString() : 'Por acordar'}</span></div>
                        </CardContent>
                    </Card>
                    {isParticipant && <MatchChat matchupId={id} />}
                    {isParticipant && matchup.status === 'pending_results' && (
                        <Card className="md:col-span-2">
                            <CardHeader><CardTitle className="flex items-center"><Upload className="mr-2"/>Subir Resultados</CardTitle></CardHeader>
                            <CardContent className="space-y-4">
                                <p className="text-sm text-muted-foreground">Sube {requiredScreenshots} captura(s) del resultado final. Deben verse los nombres de los participantes.</p>
                                <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4">
                                  {Array.from({ length: requiredScreenshots }).map((_, index) => (
                                    <div key={index}>
                                      <label className="text-xs font-medium">Partida {index + 1}</label>
                                      <Input type="file" accept="image/png, image/jpeg, image/webp" onChange={(e) => handleScreenshotUpload(e, index)} className="mt-1"/>
                                    </div>
                                  ))}
                                </div>
                            </CardContent>
                            <CardFooter>
                                <Button className="w-full" onClick={handleConfirmResults} disabled={actionLoading}>
                                   {actionLoading ? <Loader2 className="w-4 h-4 animate-spin"/> : <Check className="mr-2"/>}
                                   Confirmar Resultado
                                </Button>
                            </CardFooter>
                        </Card>
                    )}
                </div>
            </div>
        </>
    );
};

export default ManageMatchup;