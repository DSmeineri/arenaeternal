import React from 'react';
import { motion } from 'framer-motion';

const CreateTournamentStep3 = ({ formData, handleInputChange }) => {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="space-y-6"
    >
      <div>
        <label className="block text-sm font-medium text-muted-foreground mb-2">
          Reglas del Torneo
        </label>
        <textarea
          value={formData.rules}
          onChange={(e) => handleInputChange('rules', e.target.value)}
          rows={6}
          placeholder="Especifica las reglas y normativas del torneo..."
          className="w-full px-4 py-3 bg-input border rounded-xl text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-muted-foreground mb-2">
          Requisitos de Participación
        </label>
        <textarea
          value={formData.requirements}
          onChange={(e) => handleInputChange('requirements', e.target.value)}
          rows={4}
          placeholder="Especifica los requisitos para participar..."
          className="w-full px-4 py-3 bg-input border rounded-xl text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>

      <div className="space-y-4">
        <div className="flex items-center space-x-3">
          <input
            type="checkbox"
            id="isPublic"
            checked={formData.isPublic}
            onChange={(e) => handleInputChange('isPublic', e.target.checked)}
            className="w-5 h-5 text-primary bg-input border-muted-foreground rounded focus:ring-primary"
          />
          <label htmlFor="isPublic" className="text-foreground">
            Torneo público (visible para todos los usuarios)
          </label>
        </div>

        <div className="flex items-center space-x-3">
          <input
            type="checkbox"
            id="allowSpectators"
            checked={formData.allowSpectators}
            onChange={(e) => handleInputChange('allowSpectators', e.target.checked)}
            className="w-5 h-5 text-primary bg-input border-muted-foreground rounded focus:ring-primary"
          />
          <label htmlFor="allowSpectators" className="text-foreground">
            Permitir espectadores
          </label>
        </div>
      </div>
    </motion.div>
  );
};

export default CreateTournamentStep3;