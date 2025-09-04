import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Link, useNavigate } from 'react-router-dom';
import { Users, Plus, User, Shield, Search, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { defaultTeamLogo, defaultAvatar } from '@/lib/images';

const MyTeamSidebar = ({ team }) => {
  if (!team) return null;

  return (
    <motion.div
      initial={{ opacity: 0, x: -20 }}
      animate={{ opacity: 1, x: 0 }}
      className="glass-effect rounded-2xl p-6 sticky top-24"
    >
      <h3 className="text-xl font-bold mb-4">Tu Escuadrón</h3>
      <Link to={`/team/${team.id}`} className="block mb-4 group">
        <div className="flex items-center space-x-4">
          <img src={team.logo_url || defaultTeamLogo} alt={team.name} className="w-16 h-16 rounded-lg object-cover" />
          <div>
            <p className="font-bold text-lg text-foreground group-hover:text-primary transition-colors">{team.name}</p>
            <p className="text-sm text-muted-foreground">{team.team_members.length} miembros</p>
          </div>
        </div>
      </Link>
      <div className="space-y-2">
        <h4 className="font-semibold text-muted-foreground">Miembros</h4>
        {team.team_members.slice(0, 5).map(member => (
          <div key={member.profile_id} className="flex items-center space-x-2 text-sm">
            <img src={member.profile?.avatar_url || defaultAvatar} alt={member.profile?.username} className="w-6 h-6 rounded-full" />
            <span>{member.profile?.username}</span>
          </div>
        ))}
        {team.team_members.length > 5 && <p className="text-xs text-muted-foreground">+ {team.team_members.length - 5} más</p>}
      </div>
    </motion.div>
  );
};

const Teams = () => {
  const { toast } = useToast();
  const { user } = useAuth();
  const navigate = useNavigate();
  const [teams, setTeams] = useState([]);
  const [profiles, setProfiles] = useState([]);
  const [myTeam, setMyTeam] = useState(null);
  const [userProfile, setUserProfile] = useState(null);
  const [searchTerm, setSearchTerm] = useState('');
  const [loading, setLoading] = useState(true);

  const fetchData = useCallback(async () => {
    setLoading(true);
    const { data: teamsData, error: teamsError } = await supabase.from('teams').select('*, leader:leader_id(username)');
    const { data: profilesData, error: profilesError } = await supabase.from('profiles').select('id, username, avatar_url, team_id');

    if (teamsError) toast({ variant: 'destructive', title: 'Error', description: 'No se pudieron cargar los equipos.' });
    else setTeams(teamsData || []);
    
    if (profilesError) toast({ variant: 'destructive', title: 'Error', description: 'No se pudieron cargar los jugadores.' });
    else setProfiles(profilesData || []);

    if (user) {
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*')
        .eq('id', user.id)
        .single();
      
      if (profileError) {
          console.error("Error fetching user profile:", profileError);
      } else {
        setUserProfile(profileData);
        if (profileData?.team_id) {
          const { data: myTeamData, error: myTeamError } = await supabase
            .from('teams')
            .select('*, team_members(*, profile:profile_id(id, username, avatar_url))')
            .eq('id', profileData.team_id)
            .single();
          if (!myTeamError) setMyTeam(myTeamData);
        }
      }
    }
    setLoading(false);
  }, [toast, user]);

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  const handleJoinRequest = async (teamId) => {
    if (!user || !userProfile) {
      toast({ variant: 'destructive', title: 'Error', description: 'Debes iniciar sesión para unirte a un equipo.' });
      return;
    }
    if (userProfile.team_id) {
      toast({ variant: 'destructive', title: 'Ya estás en un equipo', description: 'No puedes unirte a otro equipo.' });
      return;
    }

    const { error } = await supabase.from('team_join_requests').insert({ team_id: teamId, user_id: user.id });
    if (error) {
      toast({ variant: 'destructive', title: 'Error', description: 'No se pudo enviar la solicitud. Puede que ya hayas solicitado unirte.' });
    } else {
      toast({ title: '¡Solicitud enviada!', description: 'El líder del equipo ha sido notificado.' });
    }
  };

  const handleSelectResult = (item) => {
    setSearchTerm('');
    const path = item.type === 'team' ? `/team/${item.id}` : `/profile/${item.id}`;
    navigate(path);
  };

  const searchResults = searchTerm.length > 1 ? [
    ...teams.filter(t => t.name.toLowerCase().includes(searchTerm.toLowerCase())).map(t => ({ ...t, type: 'team' })),
    ...profiles.filter(p => p.username.toLowerCase().includes(searchTerm.toLowerCase())).map(p => ({ ...p, type: 'player' }))
  ] : [];

  return (
    <div className="container mx-auto p-4 md:p-8">
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
        <div className="flex flex-col md:flex-row md:items-center md:justify-between">
          <div>
            <h1 className="text-4xl font-bold gradient-text mb-2">Comunidad de Héroes</h1>
            <p className="text-muted-foreground">Encuentra tu escuadrón o recluta nuevos talentos.</p>
          </div>
          {!myTeam && (
            <Button asChild className="mt-4 md:mt-0">
              <Link to="/teams/create">
                <Plus className="w-4 h-4 mr-2" />
                Crear Equipo
              </Link>
            </Button>
          )}
        </div>
      </motion.div>

      <div className="mb-8 relative">
        <Search className="absolute left-4 top-1/2 -translate-y-1/2 text-muted-foreground w-5 h-5" />
        <Input
          placeholder="Buscar equipos o jugadores..."
          value={searchTerm}
          onChange={e => setSearchTerm(e.target.value)}
          className="w-full text-lg pl-12 pr-4 py-6 bg-input border rounded-xl"
        />
        {searchResults.length > 0 && (
          <div className="absolute z-10 w-full mt-1 bg-card border rounded-lg shadow-lg max-h-60 overflow-y-auto">
            {searchResults.map(item => (
              <div
                key={`${item.type}-${item.id}`}
                onClick={() => handleSelectResult(item)}
                className="p-4 flex items-center justify-between hover:bg-accent cursor-pointer"
              >
                <div className="flex items-center space-x-4">
                  {item.type === 'team' ? <Shield className="w-6 h-6 text-primary" /> : <User className="w-6 h-6 text-green-400" />}
                  <span className="font-semibold">{item.name || item.username}</span>
                </div>
                <span className="text-sm uppercase font-bold text-muted-foreground">{item.type}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
        <aside className="lg:col-span-3">
          {loading ? <p>Cargando tu equipo...</p> : <MyTeamSidebar team={myTeam} />}
        </aside>

        <main className="lg:col-span-9">
          <div className="glass-effect rounded-2xl p-6">
            <h3 className="text-xl font-bold mb-4">Equipos Reclutando</h3>
            <div className="space-y-2">
              {teams.filter(t => t.is_recruiting).map(team => (
                <div key={team.id} className="flex flex-col sm:flex-row items-start sm:items-center justify-between p-3 rounded-lg hover:bg-accent transition-colors">
                  <div className="flex items-center space-x-3 mb-2 sm:mb-0">
                    <img src={team.logo_url || defaultTeamLogo} alt={team.name} className="w-10 h-10 rounded-md" />
                    <div>
                      <Link to={`/team/${team.id}`} className="font-semibold hover:underline">{team.name}</Link>
                      <p className="text-sm text-muted-foreground">Líder: {team.leader?.username || 'Desconocido'}</p>
                    </div>
                  </div>
                  <Button onClick={() => handleJoinRequest(team.id)} size="sm" className="w-full sm:w-auto"><UserPlus className="w-4 h-4 mr-2" />Solicitar Unirse</Button>
                </div>
              ))}
            </div>
             {teams.filter(t => t.is_recruiting).length === 0 && <p className="text-muted-foreground text-sm">No hay equipos reclutando en este momento.</p>}
          </div>
        </main>
      </div>
    </div>
  );
};

export default Teams;