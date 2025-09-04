import React from 'react';
import { motion } from 'framer-motion';
import { Search, Filter } from 'lucide-react';

const TeamSearchAndFilter = ({ searchTerm, setSearchTerm, filterGame, setFilterGame, games }) => {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ delay: 0.1 }}
      className="glass-effect rounded-2xl p-6 mb-8"
    >
      <div className="flex flex-col md:flex-row gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
          <input
            type="text"
            placeholder="Buscar equipos..."
            value={searchTerm}
            onChange={(e) => setSearchTerm(e.target.value)}
            className="w-full pl-10 pr-4 py-3 bg-input border rounded-xl text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
        <div className="flex items-center space-x-2">
          <Filter className="text-muted-foreground w-5 h-5" />
          <select
            value={filterGame}
            onChange={(e) => setFilterGame(e.target.value)}
            className="px-4 py-3 bg-input border rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          >
            <option value="all">Todos los juegos</option>
            {games.map(game => (
                <option key={game} value={game.toLowerCase()}>{game}</option>
            ))}
          </select>
        </div>
      </div>
    </motion.div>
  );
};

export default TeamSearchAndFilter;