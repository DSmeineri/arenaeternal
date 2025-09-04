import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { User, Shield, PlusCircle, MinusCircle } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { supabase } from '@/lib/customSupabaseClient';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';

const AdminTickets = () => {
    return (
        <Tabs defaultValue="users" className="w-full">
            <TabsList className="grid w-full grid-cols-2">
                <TabsTrigger value="users"><User className="w-4 h-4 mr-2" />Tickets de Usuario</TabsTrigger>
                <TabsTrigger value="teams"><Shield className="w-4 h-4 mr-2" />Tickets de Equipo</TabsTrigger>
            </TabsList>
            <TabsContent value="users" className="mt-6">
                <UserTicketsManager />
            </TabsContent>
            <TabsContent value="teams" className="mt-6">
                <TeamTicketsManager />
            </TabsContent>
        </Tabs>
    );
};

const UserTicketsManager = () => {
    const { toast } = useToast();
    const [profiles, setProfiles] = useState([]);
    const [selectedUser, setSelectedUser] = useState(null);
    const [amount, setAmount] = useState(0);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (searchTerm.length > 2) {
            const fetchProfiles = async () => {
                const { data, error } = await supabase
                    .from('profiles')
                    .select('id, username, personal_tickets')
                    .ilike('username', `%${searchTerm}%`)
                    .limit(10);
                if (error) {
                    toast({ variant: "destructive", title: "Error", description: 'No se pudieron buscar usuarios.' });
                } else {
                    setProfiles(data);
                }
            };
            fetchProfiles();
        } else {
            setProfiles([]);
        }
    }, [searchTerm, toast]);

    const handleTicketChange = async (operation) => {
        if (!selectedUser || amount <= 0) {
            toast({ variant: "destructive", title: "Error", description: 'Selecciona un usuario y un monto válido.' });
            return;
        }
        setLoading(true);

        const currentTickets = selectedUser.personal_tickets || 0;
        const newTickets = operation === 'add' ? currentTickets + amount : currentTickets - amount;
        
        if (newTickets < 0) {
            toast({ variant: "destructive", title: "Error", description: 'El usuario no puede tener tickets negativos.' });
            setLoading(false);
            return;
        }

        const { error } = await supabase
            .from('profiles')
            .update({ personal_tickets: newTickets })
            .eq('id', selectedUser.id);
        
        if (error) {
            toast({ variant: "destructive", title: "Error", description: 'No se pudo actualizar el saldo de tickets.' });
        } else {
            toast({ title: "Tickets actualizados", description: `Nuevo saldo para ${selectedUser.username}: ${newTickets}` });
            setSelectedUser(null);
            setSearchTerm('');
            setAmount(0);
        }
        setLoading(false);
    };

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="glass-effect p-6 rounded-2xl mb-8">
                <h2 className="text-xl font-bold mb-4">Buscar Usuario</h2>
                <div className="relative">
                    <Input
                        type="text"
                        placeholder="Buscar por nickname..."
                        value={searchTerm}
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            setSelectedUser(null);
                        }}
                    />
                </div>
                {profiles.length > 0 && !selectedUser && (
                    <ul className="bg-card mt-2 rounded-lg border max-h-60 overflow-y-auto">
                        {profiles.map(p => (
                            <li key={p.id} onClick={() => { setSelectedUser(p); setProfiles([]); setSearchTerm(p.username) }} className="p-2 hover:bg-accent cursor-pointer">
                                {p.username}
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            {selectedUser && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-effect p-6 rounded-2xl">
                    <h3 className="text-lg font-bold">Usuario: {selectedUser.username}</h3>
                    <p className="text-muted-foreground mb-4">Saldo actual: {selectedUser.personal_tickets || 0} tickets</p>
                    
                    <div className="flex items-center space-x-4">
                        <Input
                            type="number"
                            placeholder="Monto"
                            value={amount}
                            onChange={(e) => setAmount(parseInt(e.target.value) || 0)}
                            min="0"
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

const TeamTicketsManager = () => {
    const { toast } = useToast();
    const [teams, setTeams] = useState([]);
    const [selectedTeam, setSelectedTeam] = useState(null);
    const [amount, setAmount] = useState(0);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(false);

    useEffect(() => {
        if (searchTerm.length > 2) {
            const fetchTeams = async () => {
                const { data, error } = await supabase
                    .from('teams')
                    .select('id, name, team_tickets')
                    .ilike('name', `%${searchTerm}%`)
                    .limit(10);
                if (error) {
                    toast({ variant: "destructive", title: "Error", description: 'No se pudieron buscar equipos.' });
                } else {
                    setTeams(data);
                }
            };
            fetchTeams();
        } else {
            setTeams([]);
        }
    }, [searchTerm, toast]);

    const handleTicketChange = async (operation) => {
        if (!selectedTeam || amount <= 0) {
            toast({ variant: "destructive", title: "Error", description: 'Selecciona un equipo y un monto válido.' });
            return;
        }
        setLoading(true);

        const currentTickets = selectedTeam.team_tickets || 0;
        const newTickets = operation === 'add' ? currentTickets + amount : currentTickets - amount;
        
        if (newTickets < 0) {
            toast({ variant: "destructive", title: "Error", description: 'El equipo no puede tener tickets negativos.' });
            setLoading(false);
            return;
        }

        const { error } = await supabase
            .from('teams')
            .update({ team_tickets: newTickets })
            .eq('id', selectedTeam.id);
        
        if (error) {
            toast({ variant: "destructive", title: "Error", description: 'No se pudo actualizar el saldo de tickets del equipo.' });
        } else {
            toast({ title: "Tickets actualizados", description: `Nuevo saldo para ${selectedTeam.name}: ${newTickets}` });
            setSelectedTeam(null);
            setSearchTerm('');
            setAmount(0);
        }
        setLoading(false);
    };

    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <div className="glass-effect p-6 rounded-2xl mb-8">
                <h2 className="text-xl font-bold mb-4">Buscar Equipo</h2>
                <div className="relative">
                    <Input
                        type="text"
                        placeholder="Buscar por nombre de equipo..."
                        value={searchTerm}
                        onChange={(e) => {
                            setSearchTerm(e.target.value);
                            setSelectedTeam(null);
                        }}
                    />
                </div>
                {teams.length > 0 && !selectedTeam && (
                    <ul className="bg-card mt-2 rounded-lg border max-h-60 overflow-y-auto">
                        {teams.map(t => (
                            <li key={t.id} onClick={() => { setSelectedTeam(t); setTeams([]); setSearchTerm(t.name); }} className="p-2 hover:bg-accent cursor-pointer">
                                {t.name}
                            </li>
                        ))}
                    </ul>
                )}
            </div>

            {selectedTeam && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="glass-effect p-6 rounded-2xl">
                    <h3 className="text-lg font-bold">Equipo: {selectedTeam.name}</h3>
                    <p className="text-muted-foreground mb-4">Saldo actual: {selectedTeam.team_tickets || 0} tickets</p>
                    
                    <div className="flex items-center space-x-4">
                        <Input
                            type="number"
                            placeholder="Monto"
                            value={amount}
                            onChange={(e) => setAmount(parseInt(e.target.value) || 0)}
                            min="0"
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