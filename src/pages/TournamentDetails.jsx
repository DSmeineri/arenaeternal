import React, { useState, useEffect, useMemo, useCallback } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Trophy, Users, Calendar, ArrowLeft, Info, Shield, LayoutList as ListCollapse, Ticket, Loader2, DollarSign } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import TournamentBracket from '@/components/tournaments/TournamentBracket';
import TournamentGroups from '@/components/tournaments/TournamentGroups';
import { getGameImage, defaultTeamLogo, defaultAvatar } from '@/lib/images';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import FullScreenLoader from '@/components/FullScreenLoader';
import Seo from '@/components/Seo';

const TournamentDetails = () => {
    const { id } = useParams();
    const { toast } = useToast();
    const { user, profile } = useAuth();
    const [tournament, setTournament] = useState(null);
    const [participants, setParticipants] = useState([]);
    const [matches, setMatches] = useState([]);
    const [groups, setGroups] = useState([]);
    const [groupParticipants, setGroupParticipants] = useState([]);
    const [participantDetails, setParticipantDetails] = useState({});
    const [loading, setLoading] = useState(true);
    const [isRegistering, setIsRegistering] = useState(false);
    const [isRegistered, setIsRegistered] = useState(false);

    const fetchTournamentData = useCallback(async () => {
        if (!id) return;
        setLoading(true);
        
        const { data, error } = await supabase.from('tournaments').select('*').eq('id', id).single();

        if (error || !data) {
            toast({ variant: 'destructive', title: 'Error', description: `No se pudo cargar el torneo. ${error?.message}` });
            setLoading(false);
            return;
        }
        setTournament(data);

        const { data: participantsData, error: pError } = await supabase
          .from('tournament_participants')
          .select('*, participant:participant_id(*, user:user_id(username, avatar_url), team:team_id(name, logo_url))')
          .eq('tournament_id', id);

        if (pError) console.error("Participant fetch error: ", pError);

        setParticipants(participantsData || []);
        
        const details = {};
        (participantsData || []).forEach(p => {
            if (p.participant) {
                const detail = p.participant.type === 'team' ? p.participant.team : p.participant.user;
                if(detail) details[p.participant.id] = { name: detail.name || detail.username, logo: detail.logo_url || detail.avatar_url || (p.participant.type === 'team' ? defaultTeamLogo : defaultAvatar) };
            }
        });
        setParticipantDetails(details);
        
        const { data: matchesData } = await supabase.from('tournament_matches').select('*').eq('tournament_id', id);
        setMatches(matchesData || []);

        if (data.format === 'group-stage') {
            const { data: groupsData } = await supabase.from('tournament_groups').select('*').eq('tournament_id', id);
            setGroups(groupsData || []);
            if (groupsData && groupsData.length > 0) {
                const { data: gpData } = await supabase.from('group_participants').select('*').in('group_id', (groupsData || []).map(g => g.id));
                setGroupParticipants(gpData || []);
            }
        }

        if (user && profile && data) {
            const participantIdToCheck = data.type === 'team' ? profile.team_participant_id : profile.participant_id;
            if (participantIdToCheck) {
                setIsRegistered((participantsData || []).some(p => p.participant_id === participantIdToCheck));
            } else {
                setIsRegistered(false);
            }
        }
        
        setLoading(false);
    }, [id, toast, user, profile]);


    useEffect(() => {
        fetchTournamentData();
    }, [fetchTournamentData]);
    
    const handleRegister = async () => {
        setIsRegistering(true);
        if (!user || !profile) {
            toast({ variant: 'destructive', title: 'Error', description: 'Debes iniciar sesión para inscribirte.' });
            setIsRegistering(false);
            return;
        }

        const isTeamTournament = tournament.type === 'team';
        if (isTeamTournament && !profile.team_id) {
             toast({ variant: 'destructive', title: 'Error', description: 'Debes pertenecer a un equipo para inscribirte en este torneo.' });
             setIsRegistering(false);
             return;
        }

        const participantIdToRegister = isTeamTournament ? profile.team_participant_id : profile.participant_id;

        if (!participantIdToRegister) {
             toast({ variant: 'destructive', title: 'Error', description: 'No se pudo identificar tu ID de participante.' });
             setIsRegistering(false);
             return;
        }
        
        const { error: rpcError } = await supabase.rpc('register_for_tournament', {
            p_tournament_id: tournament.id,
            p_participant_id: participantIdToRegister
        });

        if (rpcError) {
             toast({ variant: 'destructive', title: 'Error de inscripción', description: rpcError.message });
        } else {
             toast({ title: '¡Inscripción exitosa!', description: 'Tu lugar en el torneo está asegurado.' });
             fetchTournamentData(); // Refetch to update registered status
        }
        setIsRegistering(false);
    };

    const getStatusColor = (status) => {
        switch (status?.toLowerCase()) {
          case 'activo': return 'bg-green-500/20 text-green-400 border-green-500/30';
          case 'inscripciones': return 'bg-blue-500/20 text-blue-400 border-blue-500/30 animate-pulse';
          case 'finalizado': return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
          case 'próximamente': return 'bg-purple-500/20 text-purple-400 border-purple-500/30';
          default: return 'bg-gray-500/20 text-gray-400 border-gray-500/30';
        }
    };
    
    if (loading) return <FullScreenLoader />;
    if (!tournament) return <div className="text-center py-12">Torneo no encontrado.</div>;

    const canRegister = tournament.status.toLowerCase() === 'inscripciones' && !isRegistered;
    const realParticipants = participants.filter(p => p.participant_id);
    const firstPrize = tournament.prizes?.[0];

    return (
        <>
        <Seo
            title={`${tournament.name} - Arena Eternal`}
            description={`Detalles del torneo de ${tournament.game}. ¡Inscríbete y compite por la gloria!`}
        />
        <div className="container mx-auto p-4 md:p-6 lg:p-8">
             <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
                <Button asChild variant="ghost" className="mb-4">
                    <Link to="/tournaments">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Volver a Torneos
                    </Link>
                </Button>
            </motion.div>

            <motion.div 
              className="relative rounded-3xl overflow-hidden glass-effect p-6 md:p-8 min-h-[300px] flex flex-col justify-end"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ delay: 0.1 }}
            >
                <img src={tournament.image_url || getGameImage(tournament.game)} alt={tournament.game} className="absolute inset-0 w-full h-full object-cover z-0 opacity-20"/>
                <div className="absolute inset-0 bg-gradient-to-t from-background via-background/70 to-transparent z-10"></div>
                
                <div className="relative z-20 flex justify-between items-end">
                    <div>
                        <span className={`inline-block px-3 py-1 text-sm rounded-full mb-2 ${getStatusColor(tournament.status)}`}>
                            {tournament.status}
                        </span>
                        <h1 className="text-3xl md:text-5xl font-bold gradient-text">{tournament.name}</h1>
                        <p className="text-lg text-muted-foreground mt-1">{tournament.game}</p>
                    </div>
                    {tournament.status.toLowerCase() === 'inscripciones' && (
                        <Button size="lg" onClick={handleRegister} disabled={!canRegister || isRegistering}>
                            {isRegistering ? <><Loader2 className="w-4 h-4 mr-2 animate-spin" />Inscribiendo...</> : (isRegistered ? 'Ya estás inscrito' : `Inscribirse por ${tournament.entry_fee} Tickets`)}
                            {!isRegistering && <Ticket className="w-4 h-4 ml-2" />}
                        </Button>
                    )}
                </div>
            </motion.div>

            <motion.div 
                className="grid grid-cols-2 md:grid-cols-4 gap-4 my-8"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ delay: 0.2, staggerChildren: 0.1 }}
            >
                 <div className="glass-effect p-4 rounded-xl text-center">
                    <Trophy className="w-8 h-8 text-yellow-400 mx-auto mb-2" />
                    <p className="text-xl font-bold">{firstPrize?.type === 'money' ? `$${parseFloat(firstPrize.value).toLocaleString('es-AR')}` : `${firstPrize?.value || 0} Tickets`}</p>
                    <p className="text-sm text-muted-foreground">1er Premio</p>
                </div>
                <div className="glass-effect p-4 rounded-xl text-center">
                    <Users className="w-8 h-8 text-blue-400 mx-auto mb-2" />
                    <p className="text-xl font-bold">{realParticipants.length} / {tournament.max_participants}</p>
                    <p className="text-sm text-muted-foreground">Participantes</p>
                </div>
                <div className="glass-effect p-4 rounded-xl text-center">
                    <Shield className="w-8 h-8 text-purple-400 mx-auto mb-2" />
                    <p className="text-xl font-bold capitalize">{tournament.type === 'team' ? 'Por Equipos' : 'Individual'}</p>
                    <p className="text-sm text-muted-foreground">Modalidad</p>
                </div>
                <div className="glass-effect p-4 rounded-xl text-center">
                    <Calendar className="w-8 h-8 text-primary mx-auto mb-2" />
                    <p className="text-xl font-bold">{new Date(tournament.start_date).toLocaleDateString()}</p>
                    <p className="text-sm text-muted-foreground">Fecha de Inicio</p>
                </div>
            </motion.div>


            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
                <Tabs defaultValue="structure" className="w-full">
                    <TabsList className="grid w-full grid-cols-4">
                        <TabsTrigger value="overview"><Info className="w-4 h-4 mr-2" />Resumen</TabsTrigger>
                        <TabsTrigger value="structure"><Shield className="w-4 h-4 mr-2" />Estructura</TabsTrigger>
                        <TabsTrigger value="participants"><Users className="w-4 h-4 mr-2" />Participantes</TabsTrigger>
                        <TabsTrigger value="rules"><ListCollapse className="w-4 h-4 mr-2" />Reglas</TabsTrigger>
                    </TabsList>
                    
                    <TabsContent value="overview" className="glass-effect p-6 rounded-b-xl rounded-tr-xl">
                        <h2 className="text-2xl font-bold mb-4">Información del Torneo</h2>
                        <div className="grid md:grid-cols-2 gap-6">
                            <div>
                                <h3 className="text-xl font-semibold mb-3">Premios</h3>
                                <ul className="space-y-2">
                                    {tournament.prizes?.map((prize, index) => prize.value && (
                                        <li key={index} className="flex items-center">
                                            {prize.type === 'money' ? <DollarSign className="w-5 h-5 text-green-400 mr-3" /> : <Ticket className="w-5 h-5 text-yellow-400 mr-3" />}
                                            {index + 1}° Puesto: <span className="font-bold ml-2">{prize.type === 'money' ? `$${parseFloat(prize.value).toLocaleString('es-AR')}` : `${prize.value} Tickets`}</span>
                                        </li>
                                    ))}
                                </ul>
                            </div>
                            <div>
                                <h3 className="text-xl font-semibold mb-3">Horarios</h3>
                                <p className="text-muted-foreground">{tournament.schedule_info || 'Horarios por definir.'}</p>
                                <h3 className="text-xl font-semibold mb-3 mt-4">Duración Estimada</h3>
                                <p className="text-muted-foreground">{tournament.duration_text || 'No especificado'}</p>
                            </div>
                        </div>
                    </TabsContent>
                    
                    <TabsContent value="structure" className="glass-effect p-6 rounded-b-xl rounded-tr-xl">
                        {tournament.format === 'group-stage' ? (
                            <>
                                <TournamentGroups groups={groups} groupParticipants={groupParticipants} participantDetails={participantDetails} />
                                <div className="my-8 border-t border-dashed border-border"></div>
                                <TournamentBracket matches={matches.filter(m => m.stage_id !== null)} participantDetails={participantDetails} />
                            </>
                        ) : (
                           <TournamentBracket matches={matches} participantDetails={participantDetails} />
                        )}
                    </TabsContent>
                    
                    <TabsContent value="participants" className="glass-effect p-6 rounded-b-xl rounded-tr-xl">
                        <h2 className="text-2xl font-bold mb-4">Participantes Inscritos ({realParticipants.length})</h2>
                         <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                            {realParticipants.map(p => {
                                const participantId = p.participant_id;
                                const details = participantDetails[participantId] || {};
                                return (
                                <div key={participantId} className="flex items-center space-x-2 bg-card p-2 rounded-lg">
                                    <img src={details.logo || (p.participant?.type === 'team' ? defaultTeamLogo : defaultAvatar)} alt={details.name} className="w-8 h-8 rounded-full object-cover" />
                                    <span className="font-semibold truncate">{details.name || 'Cargando...'}</span>
                                </div>
                            )})}
                         </div>
                         {realParticipants.length === 0 && <p className="text-muted-foreground">Todavía no hay participantes inscritos.</p>}
                    </TabsContent>
                    
                     <TabsContent value="rules" className="glass-effect p-6 rounded-b-xl rounded-tr-xl">
                        <h2 className="text-2xl font-bold mb-4">Reglas y Requisitos</h2>
                        <div className="prose prose-invert max-w-none text-foreground/80">
                            <h3>Reglas y Detalles Adicionales</h3>
                            <p>{tournament.rules || "No se han especificado reglas adicionales."}</p>
                             <h3>Requisitos</h3>
                            <p>{tournament.requirements || "No se han especificado requisitos adicionales."}</p>
                        </div>
                    </TabsContent>
                </Tabs>
            </motion.div>
        </div>
        </>
    );
};

export default TournamentDetails;