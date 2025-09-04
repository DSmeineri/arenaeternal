import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Trash2, Shield, User } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';

const AdminUsers = () => {
    const { toast } = useToast();
    const [users, setUsers] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        fetchUsers();
    }, []);

    const fetchUsers = async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from('profiles')
            .select(`
                id,
                username,
                full_name,
                role,
                created_at,
                team:team_id ( name )
            `);

        if (error) {
            toast({ variant: "destructive", title: "Error", description: `No se pudieron cargar los usuarios: ${error.message}` });
        } else {
            setUsers(data);
        }
        setLoading(false);
    };

    const handleRoleChange = async (id, currentRole) => {
        const newRole = currentRole === 'admin' ? 'user' : 'admin';
        const { error } = await supabase
            .from('profiles')
            .update({ role: newRole })
            .eq('id', id);

        if (error) {
            toast({ variant: "destructive", title: "Error", description: "No se pudo actualizar el rol." });
        } else {
            toast({ title: "Rol actualizado", description: "El rol del usuario ha sido modificado." });
            fetchUsers();
        }
    };

    const handleDelete = async (userId) => {
         if (window.confirm('¿Estás seguro de que quieres eliminar este usuario? Esta acción es irreversible y eliminará su cuenta de autenticación.')) {
            toast({
                title: "🚧 Función no disponible",
                description: "La eliminación de usuarios desde el panel requiere configuración adicional del lado del servidor (Edge Function con service_role).",
            });
        }
    };
    
    const filteredUsers = users.filter(u => 
        (u.username && u.username.toLowerCase().includes(searchTerm.toLowerCase())) ||
        (u.full_name && u.full_name.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return (
        <div>
            <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex justify-between items-center mb-8"
            >
                <h1 className="text-3xl font-bold">Gestionar Usuarios</h1>
            </motion.div>

            <div className="mb-6 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
                <input 
                    type="text" 
                    placeholder="Buscar por nickname o nombre..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-card border rounded-xl"
                />
            </div>

            <motion.div 
                className="bg-card rounded-xl shadow-lg overflow-hidden"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
            >
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-muted/50">
                            <tr>
                                <th className="p-4 font-semibold">Nickname</th>
                                <th className="p-4 font-semibold">Nombre Completo</th>
                                <th className="p-4 font-semibold">Equipo</th>
                                <th className="p-4 font-semibold">Rol</th>
                                <th className="p-4 font-semibold">Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="5" className="text-center p-4">Cargando...</td></tr>
                            ) : (
                                filteredUsers.map(user => (
                                    <tr key={user.id} className="border-b last:border-b-0">
                                        <td className="p-4 font-medium">{user.username}</td>
                                        <td className="p-4 text-muted-foreground">{user.full_name}</td>
                                        <td className="p-4">{user.team?.name || 'N/A'}</td>
                                        <td className="p-4">
                                            <span className={`px-2 py-1 text-xs rounded-full ${user.role === 'admin' ? 'bg-primary/20 text-primary' : 'bg-secondary text-secondary-foreground'}`}>
                                                {user.role}
                                            </span>
                                        </td>
                                        <td className="p-4">
                                            <div className="flex space-x-2">
                                                <Button variant="outline" size="icon" onClick={() => handleRoleChange(user.id, user.role)}>
                                                    {user.role === 'admin' ? <User className="h-4 w-4" /> : <Shield className="h-4 w-4" />}
                                                </Button>
                                                <Button variant="destructive" size="icon" onClick={() => handleDelete(user.id)}>
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
            </motion.div>
        </div>
    );
};

export default AdminUsers;