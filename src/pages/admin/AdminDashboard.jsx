import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Users, Trophy, Shield, ShieldCheck as UserShield, Clock, CheckCircle } from 'lucide-react';
import { supabase } from '@/lib/customSupabaseClient';

const AdminDashboard = () => {
    const [stats, setStats] = useState({
        registeredUsers: 0,
        activeTournaments: 0,
        pendingTournaments: 0,
        completedTournaments: 0,
        registeredTeams: 0,
        enabledAdmins: 0,
    });
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchStats = async () => {
            setLoading(true);
            
            const { count: usersCount } = await supabase.from('profiles').select('id', { count: 'exact', head: true });
            const { count: teamsCount } = await supabase.from('teams').select('id', { count: 'exact', head: true });
            const { count: adminsCount } = await supabase.from('profiles').select('id', { count: 'exact', head: true }).eq('role', 'admin');
            const { data: tournamentsData, error: tournamentsError } = await supabase.from('tournaments').select('status');

            let active = 0, pending = 0, completed = 0;
            if (!tournamentsError) {
                tournamentsData.forEach(t => {
                    if (t.status === 'Activo' || t.status === 'Inscripciones') active++;
                    else if (t.status === 'Próximamente') pending++;
                    else if (t.status === 'Finalizado') completed++;
                });
            }

            setStats({
                registeredUsers: usersCount || 0,
                activeTournaments: active,
                pendingTournaments: pending,
                completedTournaments: completed,
                registeredTeams: teamsCount || 0,
                enabledAdmins: adminsCount || 0,
            });

            setLoading(false);
        };

        fetchStats();
    }, []);

    const statCards = [
        { title: 'Usuarios Registrados', value: stats.registeredUsers, icon: Users, color: 'text-blue-400' },
        { title: 'Equipos Registrados', value: stats.registeredTeams, icon: Shield, color: 'text-green-400' },
        { title: 'Torneos Activos', value: stats.activeTournaments, icon: Trophy, color: 'text-purple-400' },
        { title: 'Torneos en Espera', value: stats.pendingTournaments, icon: Clock, color: 'text-yellow-400' },
        { title: 'Torneos Realizados', value: stats.completedTournaments, icon: CheckCircle, color: 'text-gray-400' },
        { title: 'Administradores', value: stats.enabledAdmins, icon: UserShield, color: 'text-red-400' },
    ];

    return (
        <div>
            <motion.h1 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-3xl font-bold mb-8"
            >
                Dashboard de Administración
            </motion.h1>

            <motion.div 
                className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 mb-8"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                transition={{ staggerChildren: 0.1, delayChildren: 0.2 }}
            >
                {statCards.map((stat, index) => (
                    <motion.div 
                        key={index}
                        className="bg-card p-6 rounded-xl shadow-lg"
                        variants={{
                            hidden: { opacity: 0, y: 20 },
                            visible: { opacity: 1, y: 0 }
                        }}
                        initial="hidden"
                        animate="visible"
                        transition={{ duration: 0.5, delay: index * 0.1 }}
                    >
                        <div className="flex items-center justify-between">
                            <div>
                                <p className="text-muted-foreground text-sm">{stat.title}</p>
                                <p className="text-3xl font-bold">{loading ? '...' : stat.value}</p>
                            </div>
                            <stat.icon className={`w-10 h-10 ${stat.color}`} />
                        </div>
                    </motion.div>
                ))}
            </motion.div>
        </div>
    );
};

export default AdminDashboard;