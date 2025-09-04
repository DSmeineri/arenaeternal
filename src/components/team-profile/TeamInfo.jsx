import React from 'react';
import { motion } from 'framer-motion';
import { Gamepad2, Award, TrendingUp, Target, HelpCircle, Star, Copy } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';

const StatDisplay = ({ value, label, icon: Icon, color }) => (
  <div className="glass-effect rounded-xl p-4 text-center">
    <Icon className={`w-8 h-8 ${color} mx-auto mb-2`} />
    {value === null || value === undefined ? (
      <HelpCircle className="w-8 h-8 text-muted-foreground mx-auto" />
    ) : (
      <p className="text-2xl font-bold">{value}</p>
    )}
    <p className="text-sm text-muted-foreground">{label}</p>
  </div>
);

const TeamInfo = ({ team }) => {
  const { toast } = useToast();
  const teamStats = team.stats || { wins: null, losses: null, winRate: null, tournamentsWon: null };

  const copyToClipboard = (text) => {
    navigator.clipboard.writeText(text);
    toast({ title: "Copiado!", description: "El ID del participante ha sido copiado." });
  };

  return (
    <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }} className="lg:col-span-1 space-y-6">
      <div className="glass-effect rounded-2xl p-6">
        <h3 className="text-xl font-bold text-foreground mb-4">ID de Participante</h3>
        <div className="flex items-center gap-2">
            <p className="text-muted-foreground font-mono text-xs truncate">{team.participant_id || 'N/A'}</p>
            {team.participant_id && <Button variant="ghost" size="icon" className="h-6 w-6" onClick={() => copyToClipboard(team.participant_id)}><Copy className="h-3 w-3"/></Button>}
        </div>
      </div>
      <div className="glass-effect rounded-2xl p-6">
        <h3 className="text-xl font-bold text-foreground mb-4">Descripción</h3>
        <p className="text-muted-foreground">{team.description || 'Este equipo aún no tiene una descripción.'}</p>
      </div>
      <div className="glass-effect rounded-2xl p-6">
        <h3 className="text-xl font-bold text-foreground mb-4">Juegos Principales</h3>
        <div className="flex flex-wrap gap-2">
          {(team.games || []).map(game => (
            <div key={game} className="px-3 py-1 bg-primary/20 text-primary text-sm rounded-full flex items-center gap-2">
              <Gamepad2 className="w-4 h-4" />{game}
            </div>
          ))}
          {(team.games || []).length === 0 && <p className="text-muted-foreground">No hay juegos especificados.</p>}
        </div>
      </div>
      <div className="glass-effect rounded-2xl p-6">
        <h3 className="text-xl font-bold text-foreground mb-4">Estadísticas</h3>
        <div className="grid grid-cols-2 gap-4">
          <StatDisplay value={teamStats.tournamentsWon} label="Victorias" icon={Award} color="text-yellow-400" />
          <StatDisplay value={teamStats.losses} label="Derrotas" icon={Target} color="text-red-400" />
          <StatDisplay value={teamStats.winRate ? `${teamStats.winRate}%` : null} label="Tasa Victoria" icon={TrendingUp} color="text-green-400" />
          <StatDisplay value={teamStats.wins} label="Jugados" icon={Gamepad2} color="text-purple-400" />
        </div>
      </div>
      <div className="glass-effect rounded-2xl p-6">
        <h3 className="text-xl font-bold text-foreground mb-4 flex items-center"><Star className="w-5 h-5 mr-2 text-yellow-400" />Logros</h3>
        <p className="text-muted-foreground">Los logros del equipo aparecerán aquí.</p>
      </div>
    </motion.div>
  );
};

export default TeamInfo;