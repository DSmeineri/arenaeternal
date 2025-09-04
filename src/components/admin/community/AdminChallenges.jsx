import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Search, Trash2, Check, X, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import { Badge } from '@/components/ui/badge';

const AdminChallenges = () => {
    const { toast } = useToast();
    const [challenges, setChallenges] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);

    const fetchChallenges = async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from('challenges')
            .select(`*, creator_profile:creator_id(username), creator_team:creator_id(name), game:game_id(name)`)
            .order('created_at', { ascending: false });

        if (error) {
            toast({ variant: "destructive", title: "Error", description: `No se pudieron cargar los desafíos: ${error.message}` });
        } else {
            setChallenges(data);
        }
        setLoading(false);
    };

    useEffect(() => {
        fetchChallenges();
    }, []);

    const handleDelete = async (challengeId) => {
        if (window.confirm('¿Estás seguro de que quieres eliminar este desafío?')) {
            const { error } = await supabase.from('challenges').delete().eq('id', challengeId);
            if (error) {
                toast({ variant: "destructive", title: "Error", description: `No se pudo eliminar el desafío: ${error.message}` });
            } else {
                toast({ title: "Desafío eliminado" });
                fetchChallenges();
            }
        }
    };

    const handleDeclareWinner = (challengeId, winner) => {
        toast({ title: "Función en desarrollo", description: `Declarar ganador a ${winner} para el desafío ${challengeId}.` });
    };

    const filteredChallenges = challenges.filter(c =>
        (c.game?.name?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
        (c.creator_profile?.username?.toLowerCase() || '').includes(searchTerm.toLowerCase()) ||
        (c.creator_team?.name?.toLowerCase() || '').includes(searchTerm.toLowerCase())
    );

    return (
        <div>
            <div className="mb-6 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
                <input
                    type="text"
                    placeholder="Buscar por juego o creador..."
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
                                <th className="p-4 font-semibold">Juego</th>
                                <th className="p-4 font-semibold">Creador</th>
                                <th className="p-4 font-semibold">Formato</th>
                                <th className="p-4 font-semibold">Apuesta</th>
                                <th className="p-4 font-semibold">Estado</th>
                                <th className="p-4 font-semibold">Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="6" className="text-center p-4"><Loader2 className="animate-spin mx-auto" /></td></tr>
                            ) : (
                                filteredChallenges.map(challenge => (
                                    <tr key={challenge.id} className="border-b last:border-b-0">
                                        <td className="p-4 font-medium">{challenge.game?.name || 'N/A'}</td>
                                        <td className="p-4 text-muted-foreground">{challenge.creator_profile?.username || challenge.creator_team?.name || 'N/A'}</td>
                                        <td className="p-4">{challenge.format}</td>
                                        <td className="p-4">{challenge.wager_amount} Tickets</td>
                                        <td className="p-4"><Badge variant={challenge.status === 'open' ? 'default' : 'secondary'}>{challenge.status}</Badge></td>
                                        <td className="p-4">
                                            <div className="flex space-x-2">
                                                <Button variant="destructive" size="icon" onClick={() => handleDelete(challenge.id)}><Trash2 className="h-4 w-4" /></Button>
                                                {/* Add winner declaration buttons when logic is ready */}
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

export default AdminChallenges;