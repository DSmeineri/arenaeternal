import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { useNavigate } from 'react-router-dom';
import { Trophy, Settings, FileText, Save, ArrowLeft, Gamepad2, DollarSign, Calendar, Ticket, LayoutList as ListCollapse } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';

const CreateTournament = () => {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [games, setGames] = useState([]);
  const [formData, setFormData] = useState({
    name: '', game: '', status: 'Próximamente', type: 'team', team_format: '5v5',
    max_participants: 16, entry_fee: 0, prize1: '', prize2: '', prize3: '', prize_tickets: '',
    start_date: '', registration_deadline: '', format: 'single-elimination',
    rules: '', requirements: '', image_url: '', schedule_info: '', duration_hours: ''
  });

  useEffect(() => {
    const fetchGames = async () => {
      const { data, error } = await supabase.from('games').select('name');
      if (error) toast({ variant: 'destructive', title: 'Error', description: 'No se pudieron cargar los juegos.' });
      else setGames(data.map(g => g.name));
    };
    fetchGames();
  }, [toast]);

  const handleInputChange = (e) => {
    const { name, value, type } = e.target;
    setFormData({ 
      ...formData, 
      [name]: type === "number" ? Number(value) : value 
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.name || !formData.game || !formData.start_date) {
      toast({ variant: "destructive", title: "Error", description: "Completa los campos obligatorios: Nombre, Juego y Fecha de Inicio." });
      return;
    }
    setLoading(true);
    const { error } = await supabase.from('tournaments').insert([formData]);
    if (error) {
      toast({ variant: 'destructive', title: 'Error al crear torneo', description: error.message });
    } else {
      toast({ title: '¡Torneo creado!', description: `${formData.name} ha sido creado exitosamente.` });
      navigate('/admin/tournaments');
    }
    setLoading(false);
  };
  
  return (
    <div className="min-h-screen p-6">
      <div className="max-w-4xl mx-auto">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
          <Button onClick={() => navigate('/admin/tournaments')} variant="ghost" className="mb-4">
            <ArrowLeft className="w-4 h-4 mr-2" />
            Volver
          </Button>
          <h1 className="text-4xl font-bold gradient-text mb-2">Crear Nuevo Torneo</h1>
          <p className="text-muted-foreground">Configura todos los detalles para la competencia.</p>
        </motion.div>

        {/* 👇 acá el form ya no tiene motion */}
        <form onSubmit={handleSubmit} className="glass-effect rounded-2xl p-8 space-y-8">
            {/* Section 1: Basic Info */}
            <div className="border-b pb-6">
              <h2 className="text-xl font-bold flex items-center mb-4"><Gamepad2 className="w-5 h-5 mr-2 text-primary"/>Información Básica</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                <Input name="name" value={formData.name} onChange={handleInputChange} placeholder="Nombre del Torneo" required />
                <select name="game" value={formData.game} onChange={handleInputChange} className="w-full px-4 py-2 bg-input border rounded-lg" required>
                  <option value="">Selecciona un juego</option>
                  {games.map(g => <option key={g} value={g}>{g}</option>)}
                </select>
                <select name="type" value={formData.type} onChange={handleInputChange} className="w-full px-4 py-2 bg-input border rounded-lg">
                  <option value="team">Equipos</option>
                  <option value="solo">Individual</option>
                </select>
                 <select name="team_format" value={formData.team_format} onChange={handleInputChange} className="w-full px-4 py-2 bg-input border rounded-lg" disabled={formData.type === 'solo'}>
                  <option value="1v1">1v1</option>
                  <option value="3v3">3v3</option>
                  <option value="5v5">5v5</option>
                </select>
                 <select name="format" value={formData.format} onChange={handleInputChange} className="w-full px-4 py-2 bg-input border rounded-lg">
                  <option value="single-elimination">Eliminación Simple</option>
                  <option value="double-elimination">Eliminación Doble</option>
                  <option value="round-robin">Fase de Grupos</option>
                </select>
                 <Input type="number" name="max_participants" value={formData.max_participants} onChange={handleInputChange} placeholder="Máx. de participantes/equipos" />
              </div>
              <Input name="image_url" value={formData.image_url} onChange={handleInputChange} placeholder="URL de la imagen del torneo" className="mt-4" />
            </div>

            {/* Section 2: Prizes */}
            <div className="border-b pb-6">
              <h2 className="text-xl font-bold flex items-center mb-4"><DollarSign className="w-5 h-5 mr-2 text-green-400"/>Premios</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Input type="number" name="prize1" value={formData.prize1} onChange={handleInputChange} placeholder="1er Puesto ($)" />
                <Input type="number" name="prize2" value={formData.prize2} onChange={handleInputChange} placeholder="2do Puesto ($)" />
                <Input type="number" name="prize3" value={formData.prize3} onChange={handleInputChange} placeholder="3er Puesto ($)" />
                <Input type="number" name="prize_tickets" value={formData.prize_tickets} onChange={handleInputChange} placeholder="Premio en Tickets" />
              </div>
            </div>

            {/* Section 3: Schedule */}
             <div className="border-b pb-6">
              <h2 className="text-xl font-bold flex items-center mb-4"><Calendar className="w-5 h-5 mr-2 text-blue-400"/>Fechas y Horarios</h2>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                <div><label className="text-xs">Inicio</label><Input type="date" name="start_date" value={formData.start_date} onChange={handleInputChange} required /></div>
                <div><label className="text-xs">Límite Inscripción</label><Input type="date" name="registration_deadline" value={formData.registration_deadline} onChange={handleInputChange}/></div>
                <Input type="number" name="duration_hours" value={formData.duration_hours} onChange={handleInputChange} placeholder="Duración (horas)" />
              </div>
              <Textarea name="schedule_info" value={formData.schedule_info} onChange={handleInputChange} placeholder="Detalles de horarios (ej: Lunes y Miércoles 20:00hs GMT-3)" className="mt-4" />
            </div>

            {/* Section 4: Rules & Entry */}
            <div className="border-b pb-6">
                <h2 className="text-xl font-bold flex items-center mb-4"><ListCollapse className="w-5 h-5 mr-2 text-yellow-400"/>Reglas e Inscripción</h2>
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <Input type="number" name="entry_fee" value={formData.entry_fee} onChange={handleInputChange} placeholder="Tickets de Entrada" />
                    <select name="status" value={formData.status} onChange={handleInputChange} className="w-full px-4 py-2 bg-input border rounded-lg">
                        <option value="Próximamente">Próximamente</option>
                        <option value="Inscripciones">Inscripciones Abiertas</option>
                        <option value="Activo">Activo</option>
                        <option value="Finalizado">Finalizado</option>
                    </select>
                </div>
                 <Textarea name="rules" value={formData.rules} onChange={handleInputChange} placeholder="Reglas del torneo" className="mt-4" />
                 <Textarea name="requirements" value={formData.requirements} onChange={handleInputChange} placeholder="Requisitos de participación" className="mt-4" />
            </div>

            <div className="flex justify-end">
                <Button type="submit" disabled={loading} size="lg">
                    {loading ? 'Creando...' : <><Save className="w-4 h-4 mr-2" />Crear Torneo</>}
                </Button>
            </div>
        </form>
      </div>
    </div>
  );
};

export default CreateTournament;