import React from 'react';
import { motion } from 'framer-motion';

const CreateTournamentStep1 = ({ formData, handleInputChange, games, tournamentTypes, teamFormats }) => {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="space-y-6"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
            <label className="block text-sm font-medium text-muted-foreground mb-2">Nombre del Torneo *</label>
            <input type="text" name="name" value={formData.name} onChange={handleInputChange} placeholder="Ej: Copa de Leyendas" className="w-full px-4 py-3 bg-input border rounded-xl text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
        </div>
        <div>
            <label className="block text-sm font-medium text-muted-foreground mb-2">Juego *</label>
            <select name="game" value={formData.game} onChange={handleInputChange} className="w-full px-4 py-3 bg-input border rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-primary">
                <option value="">Selecciona un juego</option>
                {games.map(game => (<option key={game} value={game}>{game}</option>))}
            </select>
        </div>
      </div>
      
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
            <label className="block text-sm font-medium text-muted-foreground mb-2">Tipo de Torneo *</label>
            <select name="type" value={formData.type} onChange={handleInputChange} className="w-full px-4 py-3 bg-input border rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-primary">
                {Object.entries(tournamentTypes).map(([key, value]) => (<option key={key} value={key}>{value}</option>))}
            </select>
        </div>
        {formData.type !== '1v1' && (
          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-2">Formato de Equipo</label>
            <select name="teamFormat" value={formData.teamFormat} onChange={handleInputChange} className="w-full px-4 py-3 bg-input border rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-primary">
                {Object.entries(teamFormats).map(([key, value]) => (<option key={key} value={key}>{value}</option>))}
            </select>
          </div>
        )}
      </div>

      <div>
        <label className="block text-sm font-medium text-muted-foreground mb-2">Descripción</label>
        <textarea name="description" value={formData.description} onChange={handleInputChange} rows={4} placeholder="Describe tu torneo, reglas principales, etc." className="w-full px-4 py-3 bg-input border rounded-xl text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-muted-foreground mb-2">Máximo de Participantes ({formData.type === '1v1' ? 'jugadores' : 'equipos'})</label>
          <input type="number" name="maxParticipants" value={formData.maxParticipants} onChange={handleInputChange} min="8" max="128" step="4" className="w-full px-4 py-3 bg-input border rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
        </div>
         <div>
          <label className="block text-sm font-medium text-muted-foreground mb-2">Tickets de Entrada ({formData.type === '1v1' ? 'por jugador' : 'por equipo'})</label>
          <input type="number" name="entryFee" value={formData.entryFee} onChange={handleInputChange} min="0" className="w-full px-4 py-3 bg-input border rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
        </div>
      </div>

       <div>
        <label className="block text-sm font-medium text-muted-foreground mb-2">Premios</label>
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <input type="number" name="prize1" value={formData.prize1} onChange={handleInputChange} placeholder="1er Puesto ($)" min="0" className="w-full px-4 py-3 bg-input border rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
            <input type="number" name="prize2" value={formData.prize2} onChange={handleInputChange} placeholder="2do Puesto ($)" min="0" className="w-full px-4 py-3 bg-input border rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
            <input type="number" name="prize3" value={formData.prize3} onChange={handleInputChange} placeholder="3er Puesto ($)" min="0" className="w-full px-4 py-3 bg-input border rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
        </div>
      </div>
    </motion.div>
  );
};

export default CreateTournamentStep1;