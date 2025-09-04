import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Gamepad2, Plus, Filter, Users, Ticket, Lock, Clock, Globe, Loader2, Search, X, AlertTriangle, Shield } from 'lucide-react';
import { Link, useNavigate } from 'react-router-dom';
import Seo from '@/components/Seo';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import { defaultTeamLogo, defaultAvatar } from '@/lib/images';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter, DialogDescription } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { DropdownMenu, DropdownMenuContent, DropdownMenuTrigger } from '@/components/ui/dropdown-menu';
import { Checkbox } from '@/components/ui/checkbox';
import { Switch } from '@/components/ui/switch';

const FormField = ({ id, label, children }) => (
    <div className="space-y-2">
        <label htmlFor={id} className="text-sm font-medium text-muted-foreground">{label}</label>
        {children}
    </div>
);

const CreateChallengeModal = ({ isOpen, setIsOpen, games, onChallengeCreated }) => {
    const { user, profile } = useAuth();
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const [step, setStep] = useState(1);
    const [agreed, setAgreed] = useState(false);
    
    const [formData, setFormData] = useState({
        game_id: '',
        format: '1v1',
        wager_amount: 10,
        privacy: 'public',
        password: '',
        preferred_schedule: 'any',
        country: '',
        best_of: 1,
        is_team_challenge: false,
    });

    useEffect(() => {
        if(isOpen) {
            setStep(1);
            setAgreed(false);
            setFormData(prev => ({
                ...prev,
                is_team_challenge: false,
                country: (profile?.country && profile.country !== 'No definido') ? profile.country : ''
            }));
        }
    }, [isOpen, profile]);

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    };

    const handleNextStep = () => {
        if (!formData.game_id || !formData.wager_amount) {
            toast({ variant: 'destructive', title: 'Error', description: 'Por favor, completa todos los campos requeridos.' });
            return;
        }
        const ticketsToCheck = formData.is_team_challenge ? profile?.team?.team_tickets : profile?.personal_tickets;
        if (Number(formData.wager_amount) > (ticketsToCheck || 0)) {
            toast({ variant: 'destructive', title: 'Fondos insuficientes', description: `No tienes suficientes tickets ${formData.is_team_challenge ? 'de equipo' : 'personales'}.` });
            return;
        }
        setStep(2);
    };

    const handleSubmit = async () => {
        if (!agreed) {
            toast({ variant: 'destructive', title: 'Confirmación requerida', description: 'Debes aceptar las condiciones para crear el desafío.' });
            return;
        }
        setLoading(true);
        
        const { error } = await supabase.rpc('create_challenge_and_match', {
            p_creator_participant_id: formData.is_team_challenge ? profile.team.participant_id : profile.participant_id,
            p_game_id: formData.game_id,
            p_format: formData.format,
            p_wager_amount: Number(formData.wager_amount),
            p_privacy: formData.privacy,
            p_password: formData.password,
            p_preferred_schedule: formData.preferred_schedule,
            p_country: formData.country,
            p_best_of: Number(formData.best_of),
            p_is_team_challenge: formData.is_team_challenge
        });

        if (error) {
            toast({ variant: 'destructive', title: 'Error al crear desafío', description: error.message });
        } else {
            toast({ title: '¡Desafío creado!', description: 'Tu desafío ahora está visible para otros jugadores.' });
            onChallengeCreated();
            setIsOpen(false);
        }
        setLoading(false);
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogContent>
                <DialogHeader>
                    <DialogTitle>{step === 1 ? 'Crear Nuevo Desafío' : 'Confirmar Desafío'}</DialogTitle>
                    <DialogDescription>{step === 1 ? 'Completa los detalles de tu reto.' : 'Revisa los detalles y confirma la creación.'}</DialogDescription>
                </DialogHeader>
                {step === 1 && (
                <div className="space-y-4 py-4">
                    {profile?.team_id && (profile.team.leader_id === user.id) && (
                        <div className="flex items-center space-x-2 p-3 bg-muted/50 rounded-lg">
                            <Switch id="team-challenge-switch" checked={formData.is_team_challenge} onCheckedChange={(checked) => setFormData(p => ({...p, is_team_challenge: checked}))} />
                            <label htmlFor="team-challenge-switch" className="font-medium">Desafío de Equipo ({profile.team.name})</label>
                        </div>
                    )}
                    <FormField id="game_id" label="Juego"><select id="game_id" name="game_id" value={formData.game_id} onChange={handleInputChange} className="w-full p-2 bg-input rounded-lg border"><option value="">Selecciona un juego</option>{games.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}</select></FormField>
                    <div className="grid grid-cols-2 gap-4">
                        <FormField id="format" label="Formato"><select id="format" name="format" value={formData.format} onChange={handleInputChange} className="w-full p-2 bg-input rounded-lg border"><option value="1v1">1v1</option><option value="3v3">3v3</option><option value="5v5">5v5</option></select></FormField>
                        <FormField id="best_of" label="Mejor de"><select id="best_of" name="best_of" value={formData.best_of} onChange={handleInputChange} className="w-full p-2 bg-input rounded-lg border"><option value="1">1</option><option value="3">3</option><option value="5">5</option></select></FormField>
                    </div>
                    <FormField id="wager_amount" label={`Apuesta (Saldo: ${formData.is_team_challenge ? profile?.team?.team_tickets || 0 : profile?.personal_tickets || 0} Tickets)`}><Input id="wager_amount" type="number" name="wager_amount" value={formData.wager_amount} onChange={handleInputChange} placeholder="Apuesta en Tickets" /></FormField>
                    <FormField id="privacy" label="Privacidad"><select id="privacy" name="privacy" value={formData.privacy} onChange={handleInputChange} className="w-full p-2 bg-input rounded-lg border"><option value="public">Público</option><option value="private">Privado</option></select></FormField>
                    {formData.privacy === 'private' && <FormField id="password" label="Contraseña"><Input id="password" name="password" value={formData.password} onChange={handleInputChange} placeholder="Contraseña del desafío" /></FormField>}
                    <div className="grid grid-cols-2 gap-4">
                        <FormField id="preferred_schedule" label="Horario Preferido"><select id="preferred_schedule" name="preferred_schedule" value={formData.preferred_schedule} onChange={handleInputChange} className="w-full p-2 bg-input rounded-lg border"><option value="any">Cualquiera</option><option value="morning">Mañana</option><option value="afternoon">Tarde</option><option value="night">Noche</option></select></FormField>
                        <FormField id="country" label="País del Servidor"><Input id="country" name="country" value={formData.country} onChange={handleInputChange} placeholder="ej: Brasil" /></FormField>
                    </div>
                </div>
                )}
                {step === 2 && (
                    <div className="py-4 space-y-4">
                        <div className="bg-yellow-900/50 border border-yellow-700 text-yellow-300 text-sm rounded-lg p-4 flex items-start gap-3">
                            <AlertTriangle className="w-8 h-8 text-yellow-400" />
                            <div>Al crear este desafío, <span className="font-bold">{formData.wager_amount} tickets</span> serán deducidos de tu cuenta {formData.is_team_challenge ? 'de equipo' : 'personal'} y retenidos. Esta acción es irreversible.</div>
                        </div>
                        <div className="flex items-center space-x-2">
                           <Checkbox id="terms" checked={agreed} onCheckedChange={setAgreed} />
                           <label htmlFor="terms" className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70">Entiendo y acepto las condiciones</label>
                        </div>
                    </div>
                )}
                <DialogFooter>
                    {step === 1 ? <Button onClick={handleNextStep}>Siguiente</Button> : <> <Button variant="outline" onClick={() => setStep(1)}>Atrás</Button><Button onClick={handleSubmit} disabled={loading || !agreed}>{loading ? <Loader2 className="animate-spin" /> : 'Confirmar y Crear'}</Button></>}
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

const ChallengeCard = ({ challenge, match }) => {
  const { user, profile } = useAuth();
  const [creator, setCreator] = useState(null);
  const [accepting, setAccepting] = useState(false);
  const { toast } = useToast();
  const navigate = useNavigate();

  useEffect(() => {
    const getCreator = async () => {
        const { data } = await supabase
            .from('participants')
            .select('type, user:user_id(username, avatar_url), team:team_id(name, logo_url)')
            .eq('id', challenge.creator_participant_id)
            .single();
        if(data) {
            setCreator(data.type === 'user' ? data.user : data.team);
        }
    };
    if (challenge.creator_participant_id) {
        getCreator();
    }
  }, [challenge.creator_participant_id]);
  
  const handleAccept = async () => {
    setAccepting(true);
    const opponentParticipantId = challenge.is_team_challenge ? profile?.team?.participant_id : profile?.participant_id;
    if(!opponentParticipantId) {
        toast({variant: 'destructive', title: 'Error', description: 'No se puede identificar al oponente.'});
        setAccepting(false);
        return;
    }
    
    const { error } = await supabase
        .from('challenge_matches')
        .update({ participant2_id: opponentParticipantId, status: 'pending_results' })
        .eq('id', match.id);

    if (error) {
        toast({variant: 'destructive', title: 'Error', description: 'No se pudo aceptar el desafío.'});
    } else {
        await supabase.from('challenges').update({ status: 'in_progress' }).eq('id', challenge.id);
        toast({title: 'Desafío Aceptado', description: '¡Prepárate para la batalla!'});
        navigate(`/match/manage/${match.id}`);
    }
    
    setAccepting(false);
  }

  if (!creator || !challenge.games) return null;
  const isMyChallenge = profile?.participant_id === challenge.creator_participant_id || profile?.team?.participant_id === challenge.creator_participant_id;

  return (
    <Card className="overflow-hidden transition-all duration-300 hover:shadow-primary/20 hover:shadow-lg hover:-translate-y-1 flex flex-col">
      <CardHeader className="p-4 border-b flex-row items-center justify-between">
        <div className="flex items-center gap-3">
          <img
            src={challenge.is_team_challenge ? (creator.logo_url || defaultTeamLogo) : (creator.avatar_url || defaultAvatar)}
            alt={creator.name || creator.username}
            className="w-10 h-10 rounded-full object-cover"
          />
          <div>
            <CardTitle className="text-base">{creator.name || creator.username}</CardTitle>
            <p className="text-xs text-muted-foreground">{challenge.games.name}</p>
          </div>
        </div>
        <div className="flex flex-col items-end gap-1">
            {challenge.is_team_challenge && <Badge variant="outline" className="border-purple-500/50 text-purple-400"><Shield className="w-3 h-3 mr-1"/>Equipo</Badge>}
            <Badge variant={challenge.privacy === 'public' ? 'secondary' : 'destructive'}>
              {challenge.privacy === 'private' && <Lock className="w-3 h-3 mr-1" />}
              {challenge.privacy === 'public' ? 'Abierto' : 'Privado'}
            </Badge>
        </div>
      </CardHeader>
      <CardContent className="p-4 space-y-3 flex-grow flex flex-col justify-between">
        <div className="space-y-3">
            <div className="flex justify-between items-center text-sm"><div className="flex items-center gap-1.5 text-muted-foreground"><Users className="w-4 h-4" /><span>Formato</span></div><span className="font-semibold">{challenge.format} (Bo{challenge.best_of})</span></div>
            <div className="flex justify-between items-center text-sm"><div className="flex items-center gap-1.5 text-muted-foreground"><Ticket className="w-4 h-4" /><span>Apuesta</span></div><span className="font-semibold text-primary">{challenge.wager_amount} Tickets</span></div>
            <div className="flex justify-between items-center text-sm"><div className="flex items-center gap-1.5 text-muted-foreground"><Clock className="w-4 h-4" /><span>Horario</span></div><span className="font-semibold capitalize">{challenge.preferred_schedule}</span></div>
            <div className="flex justify-between items-center text-sm"><div className="flex items-center gap-1.5 text-muted-foreground"><Globe className="w-4 h-4" /><span>País</span></div><span className="font-semibold capitalize">{challenge.country || 'Cualquiera'}</span></div>
        </div>
        {!isMyChallenge && <Button className="w-full mt-4" onClick={handleAccept} disabled={accepting}>{accepting ? <Loader2 className="animate-spin" /> : <><Gamepad2 className="w-4 h-4 mr-2" /> Aceptar Desafío</>}</Button>}
      </CardContent>
    </Card>
  );
};

const Challenges = () => {
  const { toast } = useToast();
  const { user, profile } = useAuth();
  const [challengesWithMatches, setChallengesWithMatches] = useState([]);
  const [games, setGames] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isCreateModalOpen, setIsCreateModalOpen] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [filters, setFilters] = useState({ game: 'all', schedule: 'all', format: 'all', country: '' });
  
  const fetchChallenges = useCallback(async () => {
      setLoading(true);
      let query = supabase
        .from('challenge_matches')
        .select(`
          *, 
          challenge:challenge_id (
            *,
            games(name)
          )
        `)
        .eq('status', 'pending_opponent');
      
      const { data, error } = await query.order('created_at', { ascending: false });

      if (error) {
        console.error("Fetch error:", error);
        toast({ variant: 'destructive', title: 'Error', description: 'No se pudieron cargar los desafíos.' });
      } else {
        const transformedData = data.map(match => ({
            ...match.challenge,
            challenge_matches: match
        }))
        setChallengesWithMatches(transformedData || []);
      }
      setLoading(false);
  }, [toast]);

  useEffect(() => {
    const fetchInitialData = async () => {
      const { data: gamesData } = await supabase.from('games').select('id, name');
      if (gamesData) setGames(gamesData);
      
      if (user && profile) {
          if (profile.country && profile.country !== 'No definido') {
            setFilters(prev => ({...prev, country: profile.country}));
          }
      }
      fetchChallenges();
    };
    fetchInitialData();
  }, [user, profile, fetchChallenges]);

  const filteredChallenges = challengesWithMatches.filter(c => {
      if(!c) return false;
      const gameMatch = filters.game === 'all' || c.game_id === filters.game;
      const formatMatch = filters.format === 'all' || c.format === filters.format;
      const scheduleMatch = filters.schedule === 'all' || c.preferred_schedule === filters.schedule;
      const countryMatch = !filters.country || (c.country && c.country.toLowerCase().includes(filters.country.toLowerCase()));
      const searchMatch = !searchTerm || (c.games && c.games.name.toLowerCase().includes(searchTerm.toLowerCase()));
      return gameMatch && formatMatch && scheduleMatch && countryMatch && searchMatch;
  });

  return (
    <>
      <Seo title="Desafíos - Arena Eternal" description="Desafía a otros equipos y jugadores, compite por la gloria y recompensas en Arena Eternal." />
      {profile && <CreateChallengeModal isOpen={isCreateModalOpen} setIsOpen={setIsCreateModalOpen} games={games} onChallengeCreated={fetchChallenges} />}
      <div className="container mx-auto p-4 md:p-8">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
          <div>
            <h1 className="text-4xl font-bold gradient-text mb-2">Arena de Desafíos</h1>
            <p className="text-muted-foreground">Encuentra un rival a tu altura o crea tu propio reto.</p>
          </div>
          <Button onClick={() => setIsCreateModalOpen(true)} disabled={!user}><Plus className="w-4 h-4 mr-2" /> Crear Desafío</Button>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-effect p-4 rounded-2xl mb-8 flex flex-col md:flex-row gap-4">
            <div className="relative flex-grow">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5"/>
                <Input placeholder="Buscar por juego..." value={searchTerm} onChange={e => setSearchTerm(e.target.value)} className="w-full pl-10"/>
            </div>
            <DropdownMenu>
                <DropdownMenuTrigger asChild>
                    <Button variant="outline" className="w-full md:w-auto"><Filter className="w-4 h-4 mr-2"/>Filtros</Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-64 p-2 space-y-2">
                    <FormField id="filter_game" label="Juego"><select id="filter_game" onChange={(e) => setFilters(f => ({...f, game: e.target.value}))} value={filters.game} className="w-full p-2 bg-input rounded-lg border text-sm"><option value="all">Todos</option>{games.map(g => <option key={g.id} value={g.id}>{g.name}</option>)}</select></FormField>
                    <FormField id="filter_format" label="Formato"><select id="filter_format" onChange={(e) => setFilters(f => ({...f, format: e.target.value}))} value={filters.format} className="w-full p-2 bg-input rounded-lg border text-sm"><option value="all">Todos</option><option value="1v1">1v1</option><option value="3v3">3v3</option><option value="5v5">5v5</option></select></FormField>
                    <FormField id="filter_schedule" label="Horario"><select id="filter_schedule" onChange={(e) => setFilters(f => ({...f, schedule: e.target.value}))} value={filters.schedule} className="w-full p-2 bg-input rounded-lg border text-sm"><option value="all">Todos</option><option value="morning">Mañana</option><option value="afternoon">Tarde</option><option value="night">Noche</option></select></FormField>
                    <FormField id="filter_country" label="País"><div className="flex items-center"><Input id="filter_country" placeholder="País" value={filters.country} onChange={(e) => setFilters(f => ({...f, country: e.target.value}))} className="text-sm"/>{filters.country && <Button variant="ghost" size="icon" className="h-8 w-8" onClick={() => setFilters(f => ({...f, country: ''}))}><X className="w-4 h-4"/></Button>}</div></FormField>
                </DropdownMenuContent>
            </DropdownMenu>
        </motion.div>

        {loading ? (
          <div className="flex justify-center py-16"><Loader2 className="w-8 h-8 animate-spin" /></div>
        ) : (
          <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {filteredChallenges.map(challenge => (<ChallengeCard key={challenge.id} challenge={challenge} match={challenge.challenge_matches} />))}
          </motion.div>
        )}

        {filteredChallenges.length === 0 && !loading && (
          <div className="text-center py-16 glass-effect rounded-2xl">
            <Gamepad2 className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-muted-foreground mb-2">La arena está tranquila...</h3>
            <p className="text-sm text-muted-foreground">No hay desafíos que coincidan con tus filtros. ¿Por qué no creas uno?</p>
          </div>
        )}
      </div>
    </>
  );
};

export default Challenges;