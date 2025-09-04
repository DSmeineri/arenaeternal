import React, { useState, useEffect, useCallback, useMemo } from 'react';
import { motion } from 'framer-motion';
import { Save, X, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { generateBracket, generateGroups } from '@/lib/tournamentUtils';

const TournamentForm = ({ tournament, setView, games, onSuccess }) => {
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);
    const isEditing = useMemo(() => Boolean(tournament?.id), [tournament]);

    const initialFormData = useMemo(() => ({
        name: '', game: '', status: 'Próximamente', type: 'team', team_format: '5v5',
        max_participants: 16, entry_fee: 0,
        start_date: '', registration_deadline: '', format: 'single-elimination',
        rules: '', requirements: '', image_url: '', schedule_info: '',
        ticket_type: 'team',
        duration_text: '',
        prizes: [
            { type: 'money', value: null },
            { type: 'money', value: null },
            { type: 'money', value: null },
            { type: 'money', value: null }
        ]
    }), []);
    
    const [formData, setFormData] = useState(initialFormData);
    
    useEffect(() => {
        if (isEditing && tournament) {
            const dataToEdit = {};
            for (const key in initialFormData) {
                if (key === 'prizes') {
                     dataToEdit[key] = tournament[key] ? tournament[key] : initialFormData[key];
                } else {
                     dataToEdit[key] = tournament[key] !== null && tournament[key] !== undefined ? tournament[key] : initialFormData[key];
                }
            }
            dataToEdit.start_date = tournament.start_date ? new Date(tournament.start_date).toISOString().split('T')[0] : '';
            dataToEdit.registration_deadline = tournament.registration_deadline ? new Date(tournament.registration_deadline).toISOString().split('T')[0] : '';
            setFormData(dataToEdit);
        } else {
            setFormData(initialFormData);
        }
    }, [tournament, isEditing, initialFormData]);


    const handleInputChange = useCallback((e) => {
        const { name, value } = e.target;
        setFormData(prev => ({ ...prev, [name]: value }));
    }, []);
    
    const handlePrizeChange = useCallback((index, field, value) => {
        setFormData(prev => {
            const newPrizes = [...prev.prizes];
            newPrizes[index] = { ...newPrizes[index], [field]: value };
            return { ...prev, prizes: newPrizes };
        });
    }, []);

    const handleSubmit = async (e) => {
        e.preventDefault();
        if (!formData.name || !formData.game || !formData.start_date) {
            toast({ variant: "destructive", title: "Error", description: "Completa los campos obligatorios: Nombre, Juego y Fecha de Inicio." });
            return;
        }
        setLoading(true);
        
        let tournamentId = formData.id;
        const { id, ...tournamentData } = formData;
        
        const dataToUpsert = {
            ...tournamentData,
            max_participants: Number(tournamentData.max_participants),
            entry_fee: Number(tournamentData.entry_fee),
            prizes: tournamentData.prizes.map(p => ({...p, value: p.value ? Number(p.value) : null})).filter(p => p.value !== null)
        };

        if (isEditing) {
            const { error } = await supabase.from('tournaments').update(dataToUpsert).eq('id', id);
            if (error) {
                toast({ variant: 'destructive', title: 'Error al actualizar torneo', description: error.message });
                setLoading(false);
                return;
            }
        } else {
            const { data, error } = await supabase.from('tournaments').insert([dataToUpsert]).select().single();
            if (error) {
                toast({ variant: 'destructive', title: 'Error al crear torneo', description: error.message });
                setLoading(false);
                return;
            }
            tournamentId = data.id;
            
            const placeholderParticipants = Array.from({ length: dataToUpsert.max_participants }, (_, i) => `placeholder_${i + 1}`);
            let newMatches = [];
            if (dataToUpsert.format === 'single-elimination') {
                newMatches = generateBracket(placeholderParticipants, tournamentId, true);
            } else if (dataToUpsert.format === 'round-robin') {
                newMatches = generateGroups(placeholderParticipants, tournamentId, 4, true);
            }

            if (newMatches.length > 0) {
                const { error: matchError } = await supabase.from('matches').insert(newMatches);
                if (matchError) {
                    toast({ variant: 'destructive', title: 'Error al generar partidos', description: matchError.message });
                }
            }
        }

        toast({ title: `¡Torneo ${isEditing ? 'actualizado' : 'creado'}!`, description: `${formData.name} ha sido guardado exitosamente.` });
        onSuccess();
        setView('list');
        setLoading(false);
    };

    const FormField = ({ label, children }) => (
        <div>
            <label className="block text-sm font-medium text-muted-foreground mb-1">{label}</label>
            {children}
        </div>
    );

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="flex justify-between items-center mb-8">
                <h1 className="text-3xl font-bold">{isEditing ? 'Editar Torneo' : 'Crear Nuevo Torneo'}</h1>
                <Button variant="ghost" onClick={() => setView('list')}><X className="w-4 h-4 mr-2" /> Cancelar</Button>
            </div>
            <form onSubmit={handleSubmit} className="space-y-6 glass-effect p-6 rounded-2xl">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-x-6 gap-y-4">
                    <div className="md:col-span-2"><FormField label="Nombre del Torneo"><Input name="name" value={formData.name || ''} onChange={handleInputChange} required /></FormField></div>
                    <FormField label="Juego"><select name="game" value={formData.game || ''} onChange={handleInputChange} className="w-full p-2 bg-input rounded-lg border" required><option value="">Selecciona un juego</option>{games.map(g => <option key={g} value={g}>{g}</option>)}</select></FormField>
                    <FormField label="Tipo"><select name="type" value={formData.type || 'team'} onChange={handleInputChange} className="w-full p-2 bg-input rounded-lg border"><option value="team">Equipos</option><option value="solo">Individual</option></select></FormField>
                    <FormField label="Formato de Equipo"><select name="team_format" value={formData.team_format || '5v5'} onChange={handleInputChange} className="w-full p-2 bg-input rounded-lg border" disabled={formData.type === 'solo'}><option value="1v1">1v1</option><option value="3v3">3v3</option><option value="5v5">5v5</option></select></FormField>
                    <FormField label="Formato del Torneo"><select name="format" value={formData.format || 'single-elimination'} onChange={handleInputChange} className="w-full p-2 bg-input rounded-lg border"><option value="single-elimination">Eliminación Simple</option><option value="round-robin">Fase de Grupos</option></select></FormField>
                    <FormField label="Máx. Participantes"><Input type="text" name="max_participants" value={formData.max_participants || ''} onChange={handleInputChange} /></FormField>
                    <FormField label="Tickets de Entrada"><Input type="text" name="entry_fee" value={formData.entry_fee || ''} onChange={handleInputChange} /></FormField>
                    <FormField label="Tipo de Ticket"><select name="ticket_type" value={formData.ticket_type || 'team'} onChange={handleInputChange} className="w-full p-2 bg-input rounded-lg border"><option value="team">Tickets de Equipo</option><option value="personal">Tickets Personales</option></select></FormField>
                    <div className="md:col-span-2">
                         <FormField label="Premios">
                            <div className="space-y-2">
                                {formData.prizes.map((prize, index) => (
                                    <div key={index} className="flex gap-2 items-center">
                                        <span className="font-semibold">{index + 1}°</span>
                                        <select value={prize.type} onChange={(e) => handlePrizeChange(index, 'type', e.target.value)} className="p-2 bg-input rounded-lg border">
                                            <option value="money">Dinero</option>
                                            <option value="tickets">Tickets</option>
                                        </select>
                                        <Input type="text" value={prize.value || ''} onChange={(e) => handlePrizeChange(index, 'value', e.target.value)} placeholder={`Valor en ${prize.type === 'money' ? '$' : 'tickets'}`} />
                                    </div>
                                ))}
                            </div>
                        </FormField>
                    </div>
                    <FormField label="Fecha de Inicio"><Input type="date" name="start_date" value={formData.start_date || ''} onChange={handleInputChange} required /></FormField>
                    <FormField label="Límite Inscripción"><Input type="date" name="registration_deadline" value={formData.registration_deadline || ''} onChange={handleInputChange}/></FormField>
                    <div className="md:col-span-2"><FormField label="Duración"><Input type="text" name="duration_text" value={formData.duration_text || ''} onChange={handleInputChange} placeholder="Ej: 1 Semana" /></FormField></div>
                    <div className="md:col-span-2"><FormField label="Detalles de Horarios"><Textarea name="schedule_info" value={formData.schedule_info || ''} onChange={handleInputChange} placeholder="Ej: Lunes y Miércoles 20:00hs GMT-3" /></FormField></div>
                    <div className="md:col-span-2"><FormField label="Reglas / Detalles de premios especiales"><Textarea name="rules" value={formData.rules || ''} onChange={handleInputChange} /></FormField></div>
                    <div className="md:col-span-2"><FormField label="Requisitos"><Textarea name="requirements" value={formData.requirements || ''} onChange={handleInputChange} /></FormField></div>
                    <div className="md:col-span-2"><FormField label="URL de Imagen"><Input name="image_url" value={formData.image_url || ''} onChange={handleInputChange} /></FormField></div>
                </div>
                <div className="flex justify-end">
                    <Button type="submit" disabled={loading} size="lg">
                        {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                        {isEditing ? 'Actualizar Torneo' : 'Crear Torneo'}
                    </Button>
                </div>
            </form>
        </motion.div>
    );
};

export default TournamentForm;