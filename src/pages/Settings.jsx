import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, Shield, Key, Bell, CreditCard, Save, Loader2, Link as LinkIcon, LogOut } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import FullScreenLoader from '@/components/FullScreenLoader';
import { countries } from '@/lib/countries.js';

const Settings = () => {
    const { user, profile, loading: authLoading, signOut } = useAuth();
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);

    const [profileData, setProfileData] = useState({
        username: '',
        full_name: '',
        bio: '',
        website: '',
        country: '',
        payment_info: { cvu: '', alias: '' },
    });
    
    useEffect(() => {
        if (profile) {
            setProfileData({
                username: profile.username || '',
                full_name: profile.full_name || '',
                bio: profile.bio || '',
                website: profile.website || '',
                country: profile.country || '',
                payment_info: profile.payment_info || { cvu: '', alias: '' },
            });
        }
    }, [profile]);
    
    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setProfileData(prev => ({ ...prev, [name]: value }));
    };

    const handlePaymentInfoChange = (e) => {
        const { name, value } = e.target;
        setProfileData(prev => ({
            ...prev,
            payment_info: {
                ...prev.payment_info,
                [name]: value
            }
        }));
    };

    const handleProfileUpdate = async () => {
        setLoading(true);
        const { error } = await supabase
            .from('profiles')
            .update({
                username: profileData.username,
                full_name: profileData.full_name,
                bio: profileData.bio,
                website: profileData.website,
                country: profileData.country,
                payment_info: profileData.payment_info,
            })
            .eq('id', user.id);
        
        if (error) {
            toast({ variant: 'destructive', title: 'Error', description: error.message });
        } else {
            toast({ title: 'Perfil actualizado', description: 'Tu información ha sido guardada.' });
        }
        setLoading(false);
    };

    if (authLoading || !profile) return <FullScreenLoader />;

    return (
        <div className="container mx-auto p-4 md:p-8">
            <motion.h1 
                initial={{ opacity: 0, y: -20 }} 
                animate={{ opacity: 1, y: 0 }} 
                className="text-3xl font-bold mb-8"
            >
                Configuración de la Cuenta
            </motion.h1>

            <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                <div className="lg:col-span-2 space-y-8">
                    <SettingCard
                        title="Perfil Público"
                        icon={<User />}
                        description="Esta información será visible para otros usuarios."
                    >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                           <Input name="username" value={profileData.username} onChange={handleInputChange} placeholder="Nickname"/>
                           <Input name="full_name" value={profileData.full_name} onChange={handleInputChange} placeholder="Nombre Completo" />
                        </div>
                        <Textarea name="bio" value={profileData.bio} onChange={handleInputChange} placeholder="Tu biografía..." />
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                           <Input name="website" value={profileData.website} onChange={handleInputChange} placeholder="Sitio Web (ej: https://ejemplo.com)" />
                           <select name="country" value={profileData.country} onChange={handleInputChange} className="w-full px-4 py-2 bg-input border rounded-lg">
                                <option value="">Selecciona tu país</option>
                                {countries.map(c => <option key={c.code} value={c.name}>{c.name}</option>)}
                           </select>
                        </div>
                        <Button onClick={handleProfileUpdate} disabled={loading}>
                            {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                            Guardar Perfil
                        </Button>
                    </SettingCard>
                    
                     <SettingCard
                        title="Información de Pago"
                        icon={<CreditCard />}
                        description="Para recibir premios o devoluciones. Tu información es privada."
                    >
                        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                           <Input name="cvu" value={profileData.payment_info?.cvu || ''} onChange={handlePaymentInfoChange} placeholder="CVU"/>
                           <Input name="alias" value={profileData.payment_info?.alias || ''} onChange={handlePaymentInfoChange} placeholder="Alias de Mercado Pago" />
                        </div>
                        <Button onClick={handleProfileUpdate} disabled={loading}>
                            {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                             Guardar Info de Pago
                        </Button>
                    </SettingCard>

                    <SettingCard
                        title="Seguridad"
                        icon={<Key />}
                        description="Gestiona la seguridad de tu cuenta."
                    >
                        <Button disabled>Cambiar Contraseña (Próximamente)</Button>
                    </SettingCard>
                </div>
                
                <div className="space-y-8">
                     <SettingCard
                        title="Cerrar Sesión"
                        icon={<LogOut />}
                        description="Cierra tu sesión en este dispositivo."
                    >
                        <Button variant="destructive" onClick={signOut}>Cerrar Sesión</Button>
                     </SettingCard>
                </div>
            </div>
        </div>
    );
};

const SettingCard = ({ title, icon, description, children }) => (
    <motion.div 
        className="bg-card p-6 rounded-2xl shadow-lg"
        initial={{ opacity: 0, scale: 0.95 }}
        animate={{ opacity: 1, scale: 1 }}
        transition={{ duration: 0.3 }}
    >
        <div className="flex items-start space-x-4 mb-4">
            <div className="bg-primary/10 p-3 rounded-lg text-primary">{icon}</div>
            <div>
                <h3 className="text-xl font-bold">{title}</h3>
                <p className="text-muted-foreground text-sm">{description}</p>
            </div>
        </div>
        <div className="space-y-4 pt-4 border-t border-border/50">
            {children}
        </div>
    </motion.div>
);

export default Settings;