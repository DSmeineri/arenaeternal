import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Ticket, User, Search, PlusCircle, MinusCircle, Shield } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";

const AdminTickets = () => {
    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
             <motion.h1 initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-3xl font-bold mb-8 flex items-center">
                <Ticket className="w-8 h-8 mr-3 text-primary" />
                Administración de Tickets
            </motion.h1>
            <Tabs defaultValue="users" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="users"><User className="w-4 h-4 mr-2" />Tickets de Usuario</TabsTrigger>
                    <TabsTrigger value="teams"><Shield className="w-4 h-4 mr-2" />Tickets de Equipo</TabsTrigger>
                </TabsList>
                <TabsContent value="users" className="mt-6">
                    <TicketManager type="user" />
                </TabsContent>
                <TabsContent value="teams" className="mt-6">
                    <TicketManager type="team" />
                </TabsContent>
            </Tabs>
        </motion.div>
    );
};

const TicketManager = ({ type }) => {
    const { toast } = useToast();
    const [items, setItems] = useState([]);
    const [selectedItem, setSelectedItem] = useState(null);
    const [amount, setAmount] = useState(1);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(false);

    const fromTable = type === 'user' ? 'profiles' : 'teams';
    const nameColumn = type === 'user' ? 'username' : 'name';
    const ticketColumn = type === 'user' ? 'personal_tickets' : 'team_tickets';

    useEffect(() => {
        if (searchTerm.length > 2) {
            const fetchItems = async () => {
                const { data, error } = await supabase
                    .from(fromTable)
                    .select(`id, ${nameColumn}, ${ticketColumn}`)
                    .ilike(nameColumn, `%${searchTerm}%`)
                    .limit(10);
                if (error) {
                    toast({ variant: "destructive", title: "Error", description: `No se pudieron buscar ${type === 'user' ? 'usuarios' : 'equipos'}.` });
                } else {
                    setItems(data);
                }
            };
            fetchItems();
        } else {
            setItems([]);
        }
    }, [searchTerm, toast, fromTable, nameColumn, ticketColumn, type]);

    const handleTicketChange = async (operation) => {
        if (!selectedItem || amount <= 0) {
            toast({ variant: "destructive", title: "Error", description: `Selecciona un ${type === 'user' ? 'usuario' : 'equipo'} y un monto válido.` });
            return;
        }
        setLoading(true);

        const delta = operation === 'add' ? amount : -amount;
        
        const participantResponse = await supabase.from('participants').select('id').eq(type === 'user' ? 'user_id' : 'team_id', selectedItem.id).single();
        
        if (participantResponse.error) {
            toast({ variant: "destructive", title: "Error", description: `No se encontró el participante correspondiente.` });
            setLoading(false);
            return;
        }
        const participantId = participantResponse.data.id;

        const { data: newBalance, error } = await supabase.rpc('manage_tickets', {
            p_participant_id: participantId,
            p_delta: delta,
            p_reason: `Ajuste de admin: ${operation}`
        });
        
        if (error) {
            toast({ variant: "destructive", title: "Error", description: error.message });
        } else {
            toast({ title: "Tickets actualizados", description: `Nuevo saldo para ${selectedItem[nameColumn]}: ${newBalance}` });
            setSelectedItem(null);
            setSearchTerm('');
            setAmount(1);
        }
        setLoading(false);
    };

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="glass-effect p-6 rounded-2xl mb-8">
                <h2 className="text-xl font-bold mb-4">Buscar {type === 'user' ? 'Usuario' : 'Equipo'}</h2>
                <div className="relative">
                    <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
                    <Input
                        type="text"
                        placeholder={`Buscar por nombre de ${type === 'user' ? 'usuario' : 'equipo'}...`}
                        value={searchTerm}
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            setSelectedItem(null);
                        }}
                    />
                </div>
                {items.length > 0 && !selectedItem && (
                    <ul className="bg-card mt-2 rounded-lg border max-h-60 overflow-y-auto">
                        {items.map(item => (
                            <li key={item.id} onClick={() => { setSelectedItem(item); setItems([]); setSearchTerm(item[nameColumn]); }} className="p-2 hover:bg-accent cursor-pointer">
                                {item[nameColumn]}
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            {selectedItem && (
                <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-effect p-6 rounded-2xl">
                    <h3 className="text-lg font-bold">{type === 'user' ? 'Usuario' : 'Equipo'}: {selectedItem[nameColumn]}</h3>
                    <p className="text-muted-foreground mb-4">Saldo actual: {selectedItem[ticketColumn] || 0} tickets</p>
                    
                    <div className="flex items-center space-x-4">
                        <Input
                            type="number"
                            placeholder="Monto"
                            value={amount}
                            onChange={(e) => setAmount(parseInt(e.target.value) || 1)}
                            min="1"
                            className="max-w-xs"
                        />
                        <Button onClick={() => handleTicketChange('add')} disabled={loading} className="bg-green-600 hover:bg-green-700">
                            <PlusCircle className="w-4 h-4 mr-2" /> Otorgar
                        </Button>
                        <Button onClick={() => handleTicketChange('remove')} disabled={loading} variant="destructive">
                            <MinusCircle className="w-4 h-4 mr-2" /> Quitar
                        </Button>
                    </div>
                </motion.div>
            )}
        </motion.div>
    );
};

export default AdminTickets;