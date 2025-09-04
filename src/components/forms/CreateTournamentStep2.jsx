import React from 'react';
import { motion } from 'framer-motion';

const CreateTournamentStep2 = ({ formData, handleInputChange, formats }) => {
  return (
    <motion.div
      initial={{ opacity: 0, x: 20 }}
      animate={{ opacity: 1, x: 0 }}
      className="space-y-6"
    >
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        <div>
          <label className="block text-sm font-medium text-muted-foreground mb-2">
            Fecha de Inicio *
          </label>
          <input
            type="date"
            value={formData.startDate}
            onChange={(e) => handleInputChange('startDate', e.target.value)}
            className="w-full px-4 py-3 bg-input border rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>

        <div>
          <label className="block text-sm font-medium text-muted-foreground mb-2">
            Fecha de Finalización
          </label>
          <input
            type="date"
            value={formData.endDate}
            onChange={(e) => handleInputChange('endDate', e.target.value)}
            className="w-full px-4 py-3 bg-input border rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
          />
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-muted-foreground mb-2">
          Fecha Límite de Inscripción
        </label>
        <input
          type="date"
          value={formData.registrationDeadline}
          onChange={(e) => handleInputChange('registrationDeadline', e.target.value)}
          className="w-full px-4 py-3 bg-input border rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>

      <div>
        <label className="block text-sm font-medium text-muted-foreground mb-2">
          Formato del Torneo
        </label>
        <select
          value={formData.format}
          onChange={(e) => handleInputChange('format', e.target.value)}
          className="w-full px-4 py-3 bg-input border rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
        >
          {formats.map(format => (
            <option key={format.value} value={format.value}>{format.label}</option>
          ))}
        </select>
      </div>

      <div>
        <label className="block text-sm font-medium text-muted-foreground mb-2">
          Cuota de Inscripción ($)
        </label>
        <input
          type="number"
          value={formData.entryFee}
          onChange={(e) => handleInputChange('entryFee', parseInt(e.target.value))}
          min="0"
          className="w-full px-4 py-3 bg-input border rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-primary"
        />
      </div>
    </motion.div>
  );
};

export default CreateTournamentStep2;