import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Star, Users as UsersIcon } from 'lucide-react';

const getGameIcon = (game) => {
  const gameMap = {
    'League of Legends': 'LoL',
    'Counter-Strike 2': 'CS2',
    'Valorant': 'VAL',
    'Rocket League': 'RL',
    'Apex Legends': 'AL',
    'Mobile Legends': 'ML',
    'Call of Duty': 'CoD',
    'Wild Rift': 'WR',
    'Brawl Stars': 'BS'
  };
  return gameMap[game] || game.substring(0, 2).toUpperCase();
};

const AllTeamsList = ({ teams, handleJoinTeam }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.3 }}
    >
      <h2 className="text-2xl font-bold text-foreground mb-6">Todos los Equipos</h2>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {teams.map((team) => (
          <motion.div
            key={team.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="tournament-card"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-3">
                <div className="game-icon !w-10 !h-10 text-sm">
                  {getGameIcon(team.game)}
                </div>
                <div>
                  <h3 className="font-bold text-foreground flex items-center">
                    {team.name}
                    {team.featured && (
                      <Star className="w-4 h-4 ml-2 text-yellow-400" />
                    )}
                  </h3>
                  <p className="text-sm text-muted-foreground">{team.game}</p>
                </div>
              </div>
              {team.isRecruiting && (
                <span className="px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded-full border border-green-500/30">
                  Reclutando
                </span>
              )}
            </div>

            <div className="space-y-2 mb-4">
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Miembros:</span>
                <span className="text-foreground">{team.members.length}</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Tasa de Victoria:</span>
                <span className="text-green-400 font-semibold">{team.stats.winRate}%</span>
              </div>
              <div className="flex items-center justify-between text-sm">
                <span className="text-muted-foreground">Torneos Ganados:</span>
                <span className="text-yellow-400 font-semibold">{team.stats.tournamentsWon}</span>
              </div>
            </div>

            <div className="flex items-center justify-between">
              <Link to={`/team/${team.id}`}>
                <Button variant="outline" size="sm" className="border-primary/20 text-primary hover:bg-primary/10">
                  Ver Detalles
                </Button>
              </Link>
              <Button
                onClick={() => handleJoinTeam(team.id)}
                size="sm"
                className="bg-primary text-primary-foreground hover:bg-primary/90"
                disabled={!team.isRecruiting}
              >
                {team.isRecruiting ? 'Unirse' : 'Completo'}
              </Button>
            </div>
          </motion.div>
        ))}
        {teams.length === 0 && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            className="text-center py-12 col-span-full"
          >
            <UsersIcon className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
            <h3 className="text-xl font-semibold text-muted-foreground mb-2">No se encontraron equipos</h3>
            <p className="text-sm text-muted-foreground">Intenta ajustar tus filtros de búsqueda</p>
          </motion.div>
        )}
      </div>
    </motion.div>
  );
};

export default AllTeamsList;