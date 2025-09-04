import React from 'react';
import { motion } from 'framer-motion';
import { Users, Shield, User, Send } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import AdminUsers from '@/pages/admin/community/AdminUsers';
import AdminTeams from '@/pages/admin/community/AdminTeams';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/SupabaseAuthContext';

const AdminCommunity = () => {
    const [notificationContent, setNotificationContent] = React.useState('');
    const { toast } = useToast();
    const { user } = useAuth();

    const handleSendNotification = async () => {
        if (!notificationContent.trim() || !user) {
            toast({ variant: 'destructive', title: 'Error', description: 'El contenido no puede estar vacío.' });
            return;
        }

        const { data: users, error: usersError } = await supabase.from('profiles').select('id');
        if (usersError) {
            toast({ variant: 'destructive', title: 'Error', description: 'No se pudieron obtener los usuarios.' });
            return;
        }

        const notifications = users.map(u => ({
            sender_id: user.id,
            receiver_id: u.id,
            content: notificationContent,
            sender_username: 'Administración',
            sender_avatar_url: 'https://horizons-cdn.hostinger.com/78d93af2-ca12-4f30-9c1b-7e7042b1b100/836a8e53d6c7490cd8e1e62372aefc22.png'
        }));

        const { error } = await supabase.from('messages').insert(notifications);

        if (error) {
            toast({ variant: 'destructive', title: 'Error', description: 'No se pudieron enviar las notificaciones.' });
        } else {
            toast({ title: 'Éxito', description: 'Notificación enviada a todos los usuarios.' });
            setNotificationContent('');
        }
    };

    return (
        <div>
            <motion.h1 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-3xl font-bold mb-8 flex items-center"
            >
                <Users className="w-8 h-8 mr-3 text-primary" />
                Gestión de Comunidad
            </motion.h1>

            <Tabs defaultValue="users" className="w-full">
                <TabsList className="grid w-full grid-cols-3">
                    <TabsTrigger value="users"><User className="w-4 h-4 mr-2" />Usuarios</TabsTrigger>
                    <TabsTrigger value="teams"><Shield className="w-4 h-4 mr-2" />Equipos</TabsTrigger>
                    <TabsTrigger value="notifications"><Send className="w-4 h-4 mr-2" />Notificar</TabsTrigger>
                </TabsList>
                <TabsContent value="users" className="mt-6"><AdminUsers /></TabsContent>
                <TabsContent value="teams" className="mt-6"><AdminTeams /></TabsContent>
                <TabsContent value="notifications" className="mt-6">
                    <div className="glass-effect p-6 rounded-2xl">
                        <h2 className="text-xl font-bold mb-4">Enviar Notificación Global</h2>
                        <p className="text-sm text-muted-foreground mb-4">
                            Envía un mensaje a todos los usuarios de la plataforma. Aparecerá en su chat de amigos como un mensaje de "Administración".
                        </p>
                        <Textarea 
                            value={notificationContent}
                            onChange={(e) => setNotificationContent(e.target.value)}
                            placeholder="Escribe tu mensaje aquí..."
                            rows={4}
                        />
                        <Button onClick={handleSendNotification} className="mt-4">
                            <Send className="w-4 h-4 mr-2" /> Enviar a todos
                        </Button>
                    </div>
                </TabsContent>
            </Tabs>
        </div>
    );
};

export default AdminCommunity;