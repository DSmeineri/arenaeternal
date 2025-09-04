import React from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Users, Trophy, Star } from 'lucide-react';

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

const getStatusColor = (status) => {
    switch (status) {
      case 'online': return 'bg-green-500';
      case 'offline': return 'bg-gray-500';
      case 'busy': return 'bg-yellow-500';
      default: return 'bg-gray-500';
    }
};

const FeaturedTeamsList = ({ teams, handleJoinTeam }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.2 }}
      className="mb-8"
    >
      <h2 className="text-2xl font-bold text-foreground mb-6 flex items-center">
        <Star className="w-6 h-6 mr-2 text-yellow-400" />
        Equipos Destacados
      </h2>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        {teams.map((team) => (
          <motion.div
            key={team.id}
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ delay: 0.1 }}
            className="tournament-card dark:neon-glow"
          >
            <div className="flex items-start justify-between mb-4">
              <div className="flex items-center space-x-4">
                <div className="game-icon">
                  {getGameIcon(team.game)}
                </div>
                <div>
                  <h3 className="text-xl font-bold text-foreground flex items-center">
                    {team.name}
                    {team.isRecruiting && (
                      <span className="ml-2 px-2 py-1 bg-green-500/20 text-green-400 text-xs rounded-full border border-green-500/30">
                        Reclutando
                      </span>
                    )}
                  </h3>
                  <p className="text-muted-foreground">{team.game}</p>
                </div>
              </div>
            </div>

            <p className="text-muted-foreground mb-4">{team.description}</p>

            <div className="grid grid-cols-2 gap-4 mb-4">
              <div className="text-center">
                <div className="flex items-center justify-center mb-2">
                  <Users className="w-5 h-5 text-primary mr-2" />
                  <span className="text-foreground font-semibold">{team.members.length}</span>
                </div>
                <p className="text-sm text-muted-foreground">Miembros</p>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center mb-2">
                  <Trophy className="w-5 h-5 text-yellow-400 mr-2" />
                  <span className="text-foreground font-semibold">{team.stats.tournamentsWon}</span>
                </div>
                <p className="text-sm text-muted-foreground">Torneos Ganados</p>
              </div>
            </div>

            <div className="flex items-center justify-between mb-4">
              <div className="flex -space-x-2">
                {team.members.slice(0, 5).map((member) => (
                  <div key={member.id} className="relative group">
                    <div className="w-8 h-8 bg-primary/20 rounded-full flex items-center justify-center text-primary text-sm font-bold border-2 border-background">
                      {member.username.charAt(0)}
                    </div>
                    <div className={`absolute -bottom-1 -right-1 w-3 h-3 rounded-full border-2 border-background ${getStatusColor(member.status)}`}></div>
                  </div>
                ))}
                {team.members.length > 5 && (
                  <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center text-muted-foreground text-xs font-bold border-2 border-background">
                    +{team.members.length - 5}
                  </div>
                )}
              </div>
              <div className="text-sm text-muted-foreground">
                {team.stats.winRate}% WR
              </div>
            </div>

            <div className="flex items-center justify-between">
              <Link to={`/team/${team.id}`}>
                <Button variant="outline">
                  Ver Equipo
                </Button>
              </Link>
              <Button
                onClick={() => handleJoinTeam(team.id)}
                className="bg-primary text-primary-foreground hover:bg-primary/90"
                disabled={!team.isRecruiting}
              >
                {team.isRecruiting ? 'Unirse' : 'Completo'}
              </Button>
            </div>
          </motion.div>
        ))}
      </div>
    </motion.div>
  );
};

export default FeaturedTeamsList;