import React, { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Trophy, Target, TrendingUp, Award, Loader2, Gamepad2, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { supabase } from '@/lib/customSupabaseClient';
import Seo from '@/components/Seo';
import { defaultAvatar } from '@/lib/images';

const UserProfile = () => {
  const { id } = useParams();
  const { user } = useAuth();
  const navigate = useNavigate();
  const { toast } = useToast();
  
  const [profile, setProfile] = useState(null);
  const [achievements, setAchievements] = useState([]);
  const [loading, setLoading] = useState(true);
  const [isOwnProfile, setIsOwnProfile] = useState(false);

  useEffect(() => {
    const profileId = id || user?.id;
    if (!profileId) {
      setLoading(false);
      navigate('/login');
      return;
    }

    setIsOwnProfile(profileId === user?.id);

    const fetchProfileData = async () => {
      setLoading(true);
      
      const { data: profileData, error: profileError } = await supabase
        .from('profiles')
        .select('*, team:team_id(id, name)')
        .eq('id', profileId)
        .single();
      
      if (profileError) {
        console.error('Error fetching profile', profileError);
        toast({ variant: 'destructive', title: 'Error', description: 'No se pudo cargar el perfil.' });
        navigate('/');
        return;
      }
      setProfile(profileData);

      const { data: achievementsData, error: achievementsError } = await supabase
        .from('user_achievements')
        .select('achievements(*)')
        .eq('profile_id', profileId);
        
      if (!achievementsError) setAchievements(achievementsData.map(a => a.achievements));

      setLoading(false);
    };

    fetchProfileData();
  }, [id, user, toast, navigate]);

  const StatDisplay = ({ value, label, icon: Icon, color }) => (
    <div className="glass-effect rounded-xl p-4 text-center">
      <Icon className={`w-8 h-8 ${color} mx-auto mb-2`} />
      <p className="text-2xl font-bold">{value ?? 'N/A'}</p>
      <p className="text-sm text-muted-foreground">{label}</p>
    </div>
  );

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast({ title: "Copiado!", description: "El ID del participante ha sido copiado." });
  };

  if (loading) {
    return <div className="flex items-center justify-center h-screen"><Loader2 className="h-8 w-8 animate-spin" /></div>;
  }
  if (!profile) {
    return <div className="text-center p-8">No se pudo cargar el perfil.</div>;
  }

  return (
    <>
      <Seo title={`${profile.username} - Perfil de Jugador`} description={profile.bio || `Perfil de ${profile.username} en Arena Eternal.`} />
      <div className="container mx-auto p-4 md:p-8">
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
            <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }} className="lg:col-span-1">
              <div className="profile-card p-6">
                <div className="text-center mb-6">
                  <div className="relative inline-block group">
                    <img src={profile.avatar_url || defaultAvatar} alt="Avatar" className="w-32 h-32 rounded-full object-cover mx-auto mb-4 border-4 border-primary/50" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-bold text-foreground">{profile.username}</h2>
                    <p className="text-muted-foreground">{profile.country || 'País no especificado'}</p>
                  </div>
                </div>
                <div className="space-y-4">
                  <div>
                    <label className="text-sm text-muted-foreground">ID de Participante</label>
                    <div className="flex items-center gap-2">
                      <p className="text-foreground mt-1 font-mono text-xs truncate">{profile.participant_id || 'N/A'}</p>
                      {profile.participant_id && <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => copyToClipboard(profile.participant_id)}><Copy className="h-3 w-3"/></Button>}
                    </div>
                  </div>
                  <div>
                    <label className="text-sm text-muted-foreground">Bio</label>
                    <p className="text-foreground mt-1">{profile.bio || 'Sin biografía'}</p>
                  </div>
                   <div>
                        <label className="text-sm text-muted-foreground">IDs de Juego</label>
                        {profile.game_identities && Object.keys(profile.game_identities).length > 0 ? (
                            Object.entries(profile.game_identities).map(([game, id]) => <p key={game} className="text-foreground mt-1 font-mono text-xs">{game}: {id}</p>)
                        ) : <p className="text-foreground mt-1">No hay IDs de juego.</p>}
                    </div>
                  <div>
                    <label className="text-sm text-muted-foreground">Equipo Actual</label>
                    {profile.team ? (
                      <Link to={`/team/${profile.team.id}`} className="text-primary font-semibold mt-1 hover:underline">{profile.team.name}</Link>
                    ) : (
                      <p className="text-foreground mt-1">Sin equipo</p>
                    )}
                  </div>
                </div>
              </div>
            </motion.div>

            <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }} className="lg:col-span-2 space-y-8">
                <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                   <StatDisplay value={profile.stats?.tournamentsWon} label="Victorias" icon={Trophy} color="text-yellow-400" />
                   <StatDisplay value={profile.stats?.tournamentsPlayed} label="Jugados" icon={Target} color="text-primary" />
                   <StatDisplay value={profile.stats?.winRate ? `${profile.stats.winRate}%` : null} label="Win Rate" icon={TrendingUp} color="text-green-400" />
                   <StatDisplay value={profile.stats?.totalEarnings ? `$${profile.stats.totalEarnings.toLocaleString()}` : null} label="Ganancias" icon={Award} color="text-blue-400" />
                </div>
              <div className="glass-effect rounded-2xl p-6">
                  <h3 className="text-xl font-bold text-foreground mb-4 flex items-center"><Gamepad2 className="w-5 h-5 mr-2 text-green-400" />Juegos</h3>
                  <div className="flex flex-wrap gap-2">
                    {(profile.games_played || []).map(game => <div key={game} className="px-3 py-1 bg-primary/20 text-primary text-sm rounded-full">{game}</div>)}
                    {(profile.games_played || []).length === 0 && <p className="text-muted-foreground">No se han especificado juegos.</p>}
                  </div>
              </div>
              <div className="glass-effect rounded-2xl p-6">
                  <h3 className="text-xl font-bold text-foreground mb-4 flex items-center"><Award className="w-5 h-5 mr-2 text-yellow-400" />Logros</h3>
                  <div className="flex flex-wrap gap-4">
                    {achievements.map(ach => (
                      <div key={ach.id} className="flex flex-col items-center text-center w-20" title={ach.description}>
                          <img src={ach.icon_url} alt={ach.name} className="w-12 h-12 mb-1" />
                          <p className="text-xs text-muted-foreground">{ach.name}</p>
                      </div>
                    ))}
                    {achievements.length === 0 && <p className="text-muted-foreground">Aún no hay logros.</p>}
                  </div>
              </div>
            </motion.div>
        </div>
      </div>
    </>
  );
};

export default UserProfile;