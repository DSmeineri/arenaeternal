import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Settings, Save, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';

const AdminSystem = () => {
    const { toast } = useToast();
    const [systemStatus, setSystemStatus] = useState([]);
    const [loading, setLoading] = useState(true);
    const [saving, setSaving] = useState(false);

    useEffect(() => {
        const fetchSystemStatus = async () => {
            setLoading(true);
            const { data, error } = await supabase.from('system_status').select('*').order('id');
            if (error) {
                toast({ variant: 'destructive', title: 'Error', description: 'No se pudo cargar el estado del sistema.' });
            } else {
                setSystemStatus(data);
            }
            setLoading(false);
        };
        fetchSystemStatus();
    }, [toast]);

    const handleStatusChange = (id, field, value) => {
        setSystemStatus(prevStatus =>
            prevStatus.map(module =>
                module.id === id ? { ...module, [field]: value } : module
            )
        );
    };

    const handleSaveChanges = async () => {
        setSaving(true);
        const updates = systemStatus.map(({ id, is_enabled, maintenance_message }) =>
            supabase.from('system_status').update({ is_enabled, maintenance_message }).eq('id', id)
        );

        const results = await Promise.all(updates);
        const hasError = results.some(res => res.error);

        if (hasError) {
            toast({ variant: 'destructive', title: 'Error', description: 'No se pudieron guardar todos los cambios.' });
        } else {
            toast({ title: 'Sistema actualizado', description: 'Los cambios se han guardado correctamente.' });
        }
        setSaving(false);
    };

    if (loading) {
        return <div className="flex justify-center items-center h-full"><Loader2 className="w-8 h-8 animate-spin" /></div>;
    }

    return (
        <div>
            <motion.h1 initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-3xl font-bold mb-8 flex items-center">
                <Settings className="w-8 h-8 mr-3 text-primary" />
                Configuración del Sistema
            </motion.h1>

            <div className="space-y-6">
                {systemStatus.map(module => (
                    <motion.div
                        key={module.id}
                        initial={{ opacity: 0, x: -20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: module.id * 0.1 }}
                        className="glass-effect p-6 rounded-2xl"
                    >
                        <div className="flex items-center justify-between mb-4">
                            <h2 className="text-xl font-bold capitalize">{module.module_name.replace(/_/g, ' ')}</h2>
                            <Switch
                                checked={module.is_enabled}
                                onCheckedChange={(checked) => handleStatusChange(module.id, 'is_enabled', checked)}
                            />
                        </div>
                        <p className="text-sm text-muted-foreground mb-2">
                            {module.is_enabled ? 'El módulo está activo.' : 'El módulo está en mantenimiento.'}
                        </p>
                        {!module.is_enabled && (
                            <div>
                                <label className="block text-sm font-medium text-muted-foreground mb-1">Mensaje de Mantenimiento</label>
                                <Textarea
                                    value={module.maintenance_message || ''}
                                    onChange={(e) => handleStatusChange(module.id, 'maintenance_message', e.target.value)}
                                    placeholder="Ej: Estamos mejorando la tienda, ¡vuelve pronto!"
                                />
                            </div>
                        )}
                    </motion.div>
                ))}
            </div>

            <div className="mt-8 flex justify-end">
                <Button onClick={handleSaveChanges} disabled={saving}>
                    {saving ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                    Guardar Cambios
                </Button>
            </div>
        </div>
    );
};

export default AdminSystem;