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
import { Upload, Check, Swords, Info, MessageSquare, Send, Loader2 } from 'lucide-react';
import Seo from '@/components/Seo';

const MatchChat = ({ matchId }) => {
    const { toast } = useToast();
    const handleSendMessage = () => {
        toast({ title: 'Función en desarrollo', description: 'El chat del enfrentamiento estará disponible pronto.' });
    };

    return (
        <Card>
            <CardHeader><CardTitle className="flex items-center"><MessageSquare className="mr-2"/>Chat del Encuentro</CardTitle></CardHeader>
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

const ParticipantCard = ({ participant, type }) => {
    if (!participant) {
        return (
            <div className="flex-1 glass-effect rounded-2xl p-6 flex flex-col items-center justify-center text-center">
                <p className="text-muted-foreground">Esperando Oponente</p>
            </div>
        );
    }
    const logo = participant.logo_url || participant.avatar_url || (type === 'team' ? defaultTeamLogo : defaultAvatar);
    return (
        <div className="flex-1 glass-effect rounded-2xl p-6 flex flex-col items-center text-center">
            <img 
                src={logo} 
                alt={participant.name || participant.username} 
                className="w-24 h-24 rounded-full object-cover mb-4 border-4 border-primary/30"
            />
            <h3 className="text-2xl font-bold">{participant.name || participant.username}</h3>
        </div>
    );
};

const ManageMatch = () => {
    const { id } = useParams();
    const navigate = useNavigate();
    const { toast } = useToast();
    const { user, profile } = useAuth();
    const [match, setMatch] = useState(null);
    const [loading, setLoading] = useState(true);
    const [actionLoading, setActionLoading] = useState(false);
    const [participant1, setParticipant1] = useState(null);
    const [participant2, setParticipant2] = useState(null);
    const [context, setContext] = useState(null);
    const [isParticipant, setIsParticipant] = useState(false);
    const [screenshotFiles, setScreenshotFiles] = useState([]);

    const fetchMatch = useCallback(async () => {
        setLoading(true);

        const { data: matchData, error } = await supabase.from('tournament_matches').select(`*, 
            tournament:tournament_id(name, best_of, game),
            p1:participant1_id(id, type, user:user_id(*), team:team_id(*)),
            p2:participant2_id(id, type, user:user_id(*), team:team_id(*))
        `).eq('id', id).single();
            
        if (error || !matchData) {
            toast({ variant: 'destructive', title: 'Error', description: 'No se pudo encontrar el encuentro.' });
            navigate('/');
            return;
        }

        setMatch(matchData);
        
        const p1Details = matchData.p1 ? (matchData.p1.type === 'team' ? matchData.p1.team : matchData.p1.user) : null;
        const p2Details = matchData.p2 ? (matchData.p2.type === 'team' ? matchData.p2.team : matchData.p2.user) : null;
        setParticipant1(p1Details);
        setParticipant2(p2Details);
        
        if (user && profile) {
             const userParticipantId = profile.participant_id;
             const userIsP1 = matchData.p1 ? matchData.p1.id === userParticipantId : false;
             const userIsP2 = matchData.p2 ? matchData.p2.id === userParticipantId : false;
             setIsParticipant(userIsP1 || userIsP2);
        }
        
        setContext({ game: { name: matchData.tournament.game }, best_of: matchData.tournament.best_of });
        
        setLoading(false);
    }, [id, user, toast, navigate, profile]);

    useEffect(() => {
        if(user && profile) fetchMatch();
    }, [user, profile, fetchMatch]);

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
                const filePath = `match_proofs/${id}/${user.id}-${Date.now()}-${file.name}`;
                await supabase.storage.from('match_proofs').upload(filePath, file);
            }
        }
        toast({title: 'Resultados enviados', description: 'Tus pruebas han sido enviadas para verificación.'});
        setActionLoading(false);
    };

    if (loading) return <FullScreenLoader />;
    if (!match) return null;
    
    const requiredScreenshots = context?.best_of ? Math.ceil(context.best_of / 2) : 1;

    return (
        <>
            <Seo title={`Gestionar Encuentro`} />
            <div className="container mx-auto p-4 md:p-8">
                <div className="text-center mb-12">
                    <h1 className="text-4xl font-bold gradient-text">Gestionar Encuentro</h1>
                    <p className="text-muted-foreground">Partida de Torneo</p>
                </div>
                
                <div 
                    className="flex flex-col md:flex-row items-center justify-center gap-8"
                >
                    <ParticipantCard participant={participant1} type={match.p1?.type} />
                    <div className="text-5xl font-bold text-primary my-4 md:my-0">
                        <Swords />
                    </div>
                    <ParticipantCard participant={participant2} type={match.p2?.type} />
                </div>

                <div className="max-w-4xl mx-auto grid grid-cols-1 md:grid-cols-2 gap-8 mt-12">
                    <Card>
                        <CardHeader><CardTitle className="flex items-center"><Info className="mr-2"/>Detalles</CardTitle></CardHeader>
                        <CardContent className="space-y-3">
                            <div className="flex justify-between"><span>Estado:</span> <Badge>{match.status.replace(/_/g, ' ')}</Badge></div>
                            <div className="flex justify-between"><span>Juego:</span> <span className="font-semibold">{context?.game?.name || '...'}</span></div>
                            <div className="flex justify-between"><span>Formato:</span> <span className="font-semibold">Mejor de {context?.best_of || 1}</span></div>
                            <div className="flex justify-between"><span>Fecha:</span> <span className="font-semibold">{match.scheduled_time ? new Date(match.scheduled_time).toLocaleString() : 'Por acordar'}</span></div>
                        </CardContent>
                    </Card>
                    {isParticipant && <MatchChat matchId={id} />}
                    {isParticipant && match.status === 'pending' && (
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

export default ManageMatch;