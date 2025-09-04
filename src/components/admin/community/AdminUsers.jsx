import React, { useState, useEffect } from 'react';
import { Loader2, Eye, Mail, Phone, Banknote, Trash2, Search } from 'lucide-react';
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const AdminUsers = () => {
    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const { toast } = useToast();
    const [searchTerm, setSearchTerm] = useState('');

    const fetchUsers = async () => {
        setLoading(true);
        const { data, error } = await supabase.from('profiles').select('*, team:team_id(name)').order('created_at', { ascending: false });
        if (error) toast({ variant: 'destructive', title: 'Error', description: 'No se pudieron cargar los usuarios.' });
        else setUsers(data);
        setLoading(false);
    };

    useEffect(() => {
        fetchUsers();
    }, []);

    const handleDeleteUser = async (userId) => {
        if (window.confirm('¿Estás seguro de que quieres eliminar este usuario? Esta acción es irreversible.')) {
            const { error } = await supabase.from('profiles').delete().eq('id', userId);
            if (error) {
                toast({ variant: 'destructive', title: 'Error', description: `No se pudo eliminar el usuario: ${error.message}` });
            } else {
                toast({ title: 'Usuario eliminado', description: 'El perfil del usuario ha sido borrado.' });
                fetchUsers();
            }
        }
    };

    const filteredUsers = users.filter(user =>
        user.username.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div className="glass-effect p-6 rounded-2xl">
            <div className="mb-6 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
                <Input type="text" placeholder="Buscar por nombre de usuario..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-3 bg-input border rounded-xl" />
            </div>
            {loading ? <Loader2 className="animate-spin" /> : (
                <div className="overflow-x-auto">
                    <table className="w-full text-sm text-left">
                        <thead className="text-xs text-muted-foreground uppercase">
                            <tr><th className="py-3 px-6">Usuario</th><th className="py-3 px-6">Rol</th><th className="py-3 px-6">Equipo</th><th className="py-3 px-6">Acciones</th></tr>
                        </thead>
                        <tbody>
                            {filteredUsers.map(user => (
                                <tr key={user.id} className="border-b border-border hover:bg-accent">
                                    <td className="py-4 px-6 font-medium">{user.username}</td>
                                    <td className="py-4 px-6">{user.role}</td>
                                    <td className="py-4 px-6">{user.team?.name || 'Ninguno'}</td>
                                    <td className="py-4 px-6 flex items-center space-x-2">
                                        <UserDetailsModal user={user} />
                                        <Button variant="destructive" size="icon" onClick={() => handleDeleteUser(user.id)}><Trash2 className="w-4 h-4" /></Button>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            )}
        </div>
    );
};

const UserDetailsModal = ({ user }) => (
    <Dialog>
        <DialogTrigger asChild><Button variant="outline" size="icon"><Eye className="w-4 h-4" /></Button></DialogTrigger>
        <DialogContent>
            <DialogHeader><DialogTitle>{user.username}</DialogTitle></DialogHeader>
            <div className="space-y-3 py-4">
                <p className="flex items-center text-sm"><Mail className="w-4 h-4 mr-3 text-muted-foreground" /> {user.email || 'No disponible'}</p>
                <p className="flex items-center text-sm"><Phone className="w-4 h-4 mr-3 text-muted-foreground" /> {user.phone_number || 'No disponible'}</p>
                <div className="pt-2">
                    <h4 className="font-semibold mb-2">Datos de Pago</h4>
                    <p className="flex items-center text-sm"><Banknote className="w-4 h-4 mr-3 text-muted-foreground" /> CVU: {user.payment_info?.cvu || 'No disponible'}</p>
                    <p className="flex items-center text-sm"><Banknote className="w-4 h-4 mr-3 text-muted-foreground" /> Alias: {user.payment_info?.alias || 'No disponible'}</p>
                </div>
            </div>
        </DialogContent>
    </Dialog>
);

export default AdminUsers;