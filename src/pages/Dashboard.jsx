import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Trophy, Users, Award, Gamepad2, UserCheck } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/lib/customSupabaseClient';
import { getGameImage, defaultTeamLogo, defaultAvatar } from '@/lib/images';
import Seo from '@/components/Seo';

const Dashboard = () => {
  const [stats, setStats] = useState({
    activeTournaments: 0,
    totalTeams: 0,
    totalGames: 0,
    totalUsers: 0,
  });

  const [recentNews, setRecentNews] = useState([]);
  const [upcomingMatches, setUpcomingMatches] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchData = async () => {
      setLoading(true);

      const { count: activeTournamentsCount } = await supabase.from('tournaments').select('id', { count: 'exact', head: true }).eq('status', 'Activo');
      const { count: teamsCount } = await supabase.from('teams').select('id', { count: 'exact', head: true });
      const { count: gamesCount } = await supabase.from('games').select('id', { count: 'exact', head: true });
      const { count: usersCount } = await supabase.from('profiles').select('id', { count: 'exact', head: true });
      
      const { data: news, error: newsError } = await supabase.from('news').select('*').order('created_at', { ascending: false }).limit(3);
      
      setStats({
        activeTournaments: activeTournamentsCount || 0,
        totalTeams: teamsCount || 0,
        totalGames: gamesCount || 0,
        totalUsers: usersCount || 0,
      });
      
      if (!newsError) setRecentNews(news);

      const { data: matchesData, error: matchesError } = await supabase
        .from('matches')
        .select('*, tournament:tournaments(name), p1:participant1_id(name), p2:participant2_id(name)')
        .gt('scheduled_time', new Date().toISOString())
        .order('scheduled_time', { ascending: true })
        .limit(5);

      if (!matchesError) {
          const participantIds = [...new Set(matchesData.flatMap(m => [m.participant1_id, m.participant2_id].filter(Boolean)))];
          const { data: participantDetails } = await supabase.from('teams').select('id, name').in('id', participantIds);
          const detailsMap = participantDetails.reduce((acc, p) => ({ ...acc, [p.id]: p.name }), {});
          
          setUpcomingMatches(matchesData.map(m => ({
              ...m,
              team1_name: detailsMap[m.participant1_id] || 'Equipo A',
              team2_name: detailsMap[m.participant2_id] || 'Equipo B'
          })));
      }

      setLoading(false);
    };

    fetchData();
  }, []);

  const StatCard = ({ to, title, value, icon: Icon, color }) => (
    <Link to={to}>
      <motion.div 
        className="glass-effect rounded-2xl p-6 hover:bg-accent transition-all duration-300 cursor-pointer"
        whileHover={{ y: -5 }}
      >
        <div className="flex items-center justify-between">
          <div>
            <p className="text-muted-foreground text-sm">{title}</p>
            <p className="text-3xl font-bold">{loading ? '...' : value}</p>
          </div>
          <div className={`w-12 h-12 ${color} rounded-xl flex items-center justify-center`}>
            <Icon className="w-6 h-6 text-white" />
          </div>
        </div>
      </motion.div>
    </Link>
  );

  return (
    <>
    <Seo />
    <div className="container mx-auto p-4 md:p-8">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        className="text-center mb-12"
      >
        <motion.img 
          src="https://horizons-cdn.hostinger.com/78d93af2-ca12-4f30-9c1b-7e7042b1b100/5a392f5389c04e010f2d3a5fd13e2bbf.png" 
          alt="Arena Eternal Logo" 
          className="w-64 h-64 mx-auto mb-4"
          animate={{
            y: [0, -10, 0],
            filter: [
              'drop-shadow(0 0 0px rgba(139, 92, 246, 0))',
              'drop-shadow(0 0 15px rgba(139, 92, 246, 0.5))',
              'drop-shadow(0 0 0px rgba(139, 92, 246, 0))',
            ]
          }}
          transition={{
            duration: 3,
            ease: "easeInOut",
            repeat: Infinity,
          }}
        />
        <h1 className="text-4xl md:text-5xl font-bold gradient-text mb-2">Tu Arena, Tus Reglas</h1>
        <p className="text-lg text-muted-foreground">Donde nacen las leyendas. ¿Listo para competir?</p>
      </motion.div>

      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ delay: 0.1 }}
        className="grid grid-cols-1 md:grid-cols-4 gap-6 mb-8"
      >
        <StatCard to="/tournaments" title="Torneos en Curso" value={stats.activeTournaments} icon={Trophy} color="bg-gradient-to-br from-blue-500 to-cyan-500" />
        <StatCard to="/teams" title="Equipos Totales" value={stats.totalTeams} icon={Users} color="bg-gradient-to-br from-purple-500 to-pink-500" />
        <StatCard to="/admin/games" title="Juegos Integrados" value={stats.totalGames} icon={Gamepad2} color="bg-gradient-to-br from-yellow-500 to-orange-500" />
        <StatCard to="/admin/community" title="Jugadores Registrados" value={stats.totalUsers} icon={UserCheck} color="bg-gradient-to-br from-green-500 to-emerald-500" />
      </motion.div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <motion.div
          initial={{ opacity: 0, x: -20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.2 }}
          className="lg:col-span-2 glass-effect rounded-2xl p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">Próximos Partidos</h2>
            <Link to="/matches">
              <Button variant="ghost" className="text-primary hover:text-primary/80">Ver todos</Button>
            </Link>
          </div>
          <div className="space-y-4">
            {upcomingMatches.length > 0 ? upcomingMatches.map((match) => (
              <Link to={`/match/${match.id}`} key={match.id}>
                <motion.div className="bg-card/50 rounded-xl p-4 hover:bg-accent transition-all duration-300 cursor-pointer" whileHover={{ scale: 1.02 }}>
                  <p className="text-sm text-primary font-medium mb-2">{match.tournament.name}</p>
                  <div className="flex items-center justify-between">
                    <span className="font-semibold">{match.team1_name}</span>
                    <span className="text-sm font-bold gradient-text">VS</span>
                    <span className="font-semibold">{match.team2_name}</span>
                  </div>
                  <p className="text-xs text-muted-foreground text-center mt-2">{new Date(match.scheduled_time).toLocaleString('es-ES', { day: 'numeric', month: 'long', hour: '2-digit', minute: '2-digit' })}</p>
                </motion.div>
              </Link>
            )) : <p className="text-muted-foreground text-center py-8">No hay partidos programados.</p>}
          </div>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, x: 20 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ delay: 0.3 }}
          className="lg:col-span-1 glass-effect rounded-2xl p-6"
        >
          <div className="flex items-center justify-between mb-6">
            <h2 className="text-2xl font-bold">Noticias</h2>
            <Link to="/news">
              <Button variant="ghost" className="text-primary hover:text-primary/80">Ver todos</Button>
            </Link>
          </div>
          <div className="space-y-4">
            {recentNews.length > 0 ? recentNews.map((article) => (
              <Link to={`/news/${article.slug}`} key={article.id}>
                <motion.div className="bg-card/50 rounded-xl p-4 hover:bg-accent transition-all duration-300 cursor-pointer" whileHover={{ scale: 1.02 }}>
                   <div className="flex items-start space-x-4">
                        <img
                            className="w-16 h-16 object-cover rounded-lg"
                            alt={article.title}
                            src={article.image_urls && article.image_urls[0] ? article.image_urls[0] : getGameImage(article.game_related)}
                        />
                        <div className="flex-1 overflow-hidden">
                            <h3 className="font-semibold truncate">{article.title}</h3>
                            <p className="text-xs text-muted-foreground">{new Date(article.created_at).toLocaleDateString()}</p>
                        </div>
                    </div>
                </motion.div>
              </Link>
            )) : <p className="text-muted-foreground text-center py-8">No hay noticias recientes.</p>}
          </div>
        </motion.div>
      </div>
    </div>
    </>
  );
};

export default Dashboard;