import React, { useState, useEffect, useId, useCallback } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, useParams } from 'react-router-dom';
import { Save, ArrowLeft, Loader2, Gamepad2, Trophy, Calendar, LayoutList, Trash2, Plus, Users, Ticket } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';

const CreateTournament = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [games, setGames] = useState([]);
  const isEditing = Boolean(id);
  const formId = useId();

  const [formData, setFormData] = useState({
    name: '', game: '', status: 'Próximamente', type: 'team', team_format: '5v5',
    max_participants: '', entry_fee: '', best_of: 3,
    start_date: '', registration_deadline: '', format: 'single-elimination',
    rules: '', requirements: '', image_url: '', schedule_info: '',
    ticket_type: 'team',
    duration_text: '',
    prizes: [{ type: 'money', value: '' }]
  });

  useEffect(() => {
    const fetchGames = async () => {
      const { data, error } = await supabase.from('games').select('name');
      if (error) toast({ variant: 'destructive', title: 'Error', description: 'No se pudieron cargar los juegos.' });
      else setGames(data.map(g => g.name));
    };
    fetchGames();

    if (isEditing) {
      setLoading(true);
      const fetchTournament = async () => {
        const { data, error } = await supabase.from('tournaments').select('*').eq('id', id).single();
        if (error) {
          toast({ variant: 'destructive', title: 'Error', description: 'No se pudo cargar el torneo.' });
          navigate('/admin/competition');
        } else {
          setFormData({
            ...data,
            start_date: data.start_date ? new Date(data.start_date).toISOString().split('T')[0] : '',
            registration_deadline: data.registration_deadline ? new Date(data.registration_deadline).toISOString().split('T')[0] : '',
            prizes: data.prizes?.length > 0 ? data.prizes : [{ type: 'money', value: '' }]
          });
        }
        setLoading(false);
      };
      fetchTournament();
    }
  }, [id, isEditing, toast, navigate]);

  const handleInputChange = (e) => {
    const { name, value, type } = e.target;
    setFormData(prev => ({
      ...prev,
      [name]: type === 'number' ? (value === '' ? '' : value) : value
    }));
  };

  const handlePrizeChange = (index, field, value) => {
    const newPrizes = [...formData.prizes];
    newPrizes[index][field] = value;
    setFormData(prev => ({ ...prev, prizes: newPrizes }));
  };

  const addPrize = () => {
    if (formData.prizes.length < 4) {
      setFormData(prev => ({ ...prev, prizes: [...prev.prizes, { type: 'money', value: '' }] }));
    }
  };

  const removePrize = (index) => {
    const newPrizes = formData.prizes.filter((_, i) => i !== index);
    setFormData(prev => ({ ...prev, prizes: newPrizes }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);

    const dataToUpsert = {
      ...formData,
      max_participants: Number(formData.max_participants) || 0,
      entry_fee: Number(formData.entry_fee) || 0,
      best_of: Number(formData.best_of) || 1,
      prizes: formData.prizes
        .map(p => ({ ...p, value: p.value ? Number(p.value) : null }))
        .filter(p => p.value)
    };

    let upsertError;

    if (isEditing) {
      const { error } = await supabase.from('tournaments').update(dataToUpsert).eq('id', id);
      upsertError = error;
    } else {
      const { error } = await supabase.from('tournaments').insert([dataToUpsert]).select().single();
      upsertError = error;
    }

    if (upsertError) {
      toast({ variant: 'destructive', title: 'Error', description: upsertError.message });
    } else {
      toast({ title: `Torneo ${isEditing ? 'actualizado' : 'creado'}!` });
      navigate('/admin/competition');
    }

    setLoading(false);
  };

  const Section = useCallback(({ title, icon, children }) => (
    <div className="glass-effect rounded-2xl p-6">
      <h2 className="text-xl font-semibold flex items-center mb-4">{icon}{title}</h2>
      <div className="space-y-4">{children}</div>
    </div>
  ), []);

  const FormField = useCallback(({ id, label, children }) => (
    <div className="grid w-full items-center gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      {children}
    </div>
  ), []);

  if (loading && isEditing) return <div className="flex justify-center items-center h-full"><Loader2 className="w-8 h-8 animate-spin" /></div>;

  return (
    <div className="p-4 md:p-6">
      <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="flex justify-between items-center mb-6">
        <div>
          <Button onClick={() => navigate('/admin/competition')} variant="ghost" className="mb-2"><ArrowLeft className="w-4 h-4 mr-2" />Volver</Button>
          <h1 className="text-3xl font-bold">{isEditing ? 'Editar Torneo' : 'Crear Torneo'}</h1>
        </div>
        <Button type="submit" form={formId} disabled={loading} size="lg">
          {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
          {isEditing ? 'Guardar Cambios' : 'Crear Torneo'}
        </Button>
      </motion.div>
      <form id={formId} onSubmit={handleSubmit} className="space-y-6">
        <Section title="Información Básica" icon={<Gamepad2 className="w-5 h-5 mr-3 text-primary" />}>
          <FormField id="name" label="Nombre del Torneo">
            <Input name="name" id="name" value={formData.name} onChange={handleInputChange} placeholder="Copa de Verano" required />
          </FormField>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField id="game" label="Juego">
              <select name="game" id="game" value={formData.game} onChange={handleInputChange} className="w-full px-4 py-2 bg-input border rounded-lg" required>
                <option value="">Selecciona un juego</option>
                {games.map(g => <option key={g} value={g}>{g}</option>)}
              </select>
            </FormField>
            <FormField id="image_url" label="URL de la Imagen">
              <Input name="image_url" id="image_url" value={formData.image_url} onChange={handleInputChange} placeholder="https://url-de-imagen.com/banner.png" />
            </FormField>
          </div>
        </Section>
        <Section title="Formato y Participantes" icon={<Users className="w-5 h-5 mr-3 text-blue-400" />}>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <FormField id="type" label="Tipo de Competencia">
              <select name="type" id="type" value={formData.type} onChange={handleInputChange} className="w-full px-4 py-2 bg-input border rounded-lg">
                <option value="team">Equipos</option><option value="individual">Individual</option>
              </select>
            </FormField>
            <FormField id="team_format" label="Formato de Equipo">
              <select name="team_format" id="team_format" value={formData.team_format} onChange={handleInputChange} className="w-full px-4 py-2 bg-input border rounded-lg" disabled={formData.type === 'individual'}>
                <option value="1v1">1v1</option><option value="2v2">2v2</option><option value="3v3">3v3</option><option value="4v4">4v4</option><option value="5v5">5v5</option>
              </select>
            </FormField>
            <FormField id="format" label="Formato del Torneo">
              <select name="format" id="format" value={formData.format} onChange={handleInputChange} className="w-full px-4 py-2 bg-input border rounded-lg">
                <option value="single-elimination">Eliminación Simple</option><option value="group-stage">Fase de Grupos + Playoffs</option>
              </select>
            </FormField>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField id="max_participants" label="Máx. de Participantes">
              <Input type="number" name="max_participants" id="max_participants" value={formData.max_participants} onChange={handleInputChange} placeholder="Ej: 32" />
            </FormField>
            <FormField id="best_of" label="Mejor de (BoX)">
              <Input type="number" name="best_of" id="best_of" value={formData.best_of} onChange={handleInputChange} placeholder="Ej: 3" />
            </FormField>
          </div>
        </Section>
        <Section title="Entrada y Premios" icon={<Ticket className="w-5 h-5 mr-3 text-green-400" />}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField id="entry_fee" label="Costo de Entrada (Tickets)">
              <Input type="number" name="entry_fee" id="entry_fee" value={formData.entry_fee} onChange={handleInputChange} placeholder="Ej: 100" />
            </FormField>
            <FormField id="ticket_type" label="Billetera de Tickets">
              <select name="ticket_type" id="ticket_type" value={formData.ticket_type} onChange={handleInputChange} className="w-full px-4 py-2 bg-input border rounded-lg">
                <option value="personal">Personal</option><option value="team">De Equipo</option>
              </select>
            </FormField>
          </div>
          <div>
            <Label>Premios</Label>
            {formData.prizes.map((prize, index) => (
              <div key={index} className="flex items-end gap-2 mt-2">
                <span className="font-semibold pt-6">{index + 1}°</span>
                <FormField id={`prize_type_${index}`} label="Tipo">
                  <select value={prize.type} onChange={(e) => handlePrizeChange(index, 'type', e.target.value)} className="p-2 bg-input rounded-lg border w-full">
                    <option value="money">Dinero ($)</option><option value="tickets">Tickets</option>
                  </select>
                </FormField>
                <FormField id={`prize_value_${index}`} label="Valor">
                  <Input type="number" value={prize.value} onChange={(e) => handlePrizeChange(index, 'value', e.target.value)} placeholder="Cantidad" />
                </FormField>
                <Button type="button" variant="destructive" size="icon" onClick={() => removePrize(index)}><Trash2 className="w-4 h-4" /></Button>
              </div>
            ))}
            {formData.prizes.length < 4 && <Button type="button" onClick={addPrize} variant="outline" className="mt-2"><Plus className="w-4 h-4 mr-2"/>Añadir Premio</Button>}
          </div>
        </Section>
        <Section title="Fechas y Horarios" icon={<Calendar className="w-5 h-5 mr-3 text-purple-400" />}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <FormField id="start_date" label="Inicio del torneo"><Input type="date" name="start_date" id="start_date" value={formData.start_date} onChange={handleInputChange} required /></FormField>
            <FormField id="registration_deadline" label="Cierre de inscripción"><Input type="date" name="registration_deadline" id="registration_deadline" value={formData.registration_deadline} onChange={handleInputChange} /></FormField>
          </div>
          <FormField id="duration_text" label="Duración Estimada"><Input name="duration_text" id="duration_text" value={formData.duration_text} onChange={handleInputChange} placeholder="Ej: 1 Semana" /></FormField>
          <FormField id="schedule_info" label="Detalles de Horarios"><Textarea name="schedule_info" id="schedule_info" value={formData.schedule_info} onChange={handleInputChange} placeholder="Ej: Lunes y Miércoles 20:00hs GMT-3" /></FormField>
        </Section>
        <Section title="Reglamento" icon={<LayoutList className="w-5 h-5 mr-3 text-indigo-400" />}>
          <FormField id="rules" label="Reglas"><Textarea name="rules" id="rules" value={formData.rules} onChange={handleInputChange} placeholder="Reglas del torneo y detalles adicionales." /></FormField>
          <FormField id="requirements" label="Requisitos"><Textarea name="requirements" id="requirements" value={formData.requirements} onChange={handleInputChange} placeholder="Requisitos de participación." /></FormField>
        </Section>
      </form>
    </div>
  );
};

export default CreateTournament;