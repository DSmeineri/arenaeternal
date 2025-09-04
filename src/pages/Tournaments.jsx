import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Link } from 'react-router-dom';
import { Trophy, Users, Search, Filter, Ticket, DollarSign, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { supabase } from '@/lib/customSupabaseClient';
import { Input } from '@/components/ui/input';
import { getGameImage } from '@/lib/images';
import Seo from '@/components/Seo';

const Tournaments = () => {
    const { user } = useAuth();
    const [tournaments, setTournaments] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [filterStatus, setFilterStatus] = useState('all');
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        const fetchData = async () => {
            setLoading(true);
            const { data: tournamentsData, error: tournamentsError } = await supabase.from('tournaments').select('*, participants:tournament_participants(count)').order('start_date', { ascending: true });
            if (tournamentsError) {
                console.error("Error fetching tournaments", tournamentsError);
            } else {
                setTournaments(tournamentsData || []);
            }
            setLoading(false);
        };
        fetchData();
    }, [user]);

    const filteredTournaments = tournaments.filter(t => {
        const matchesSearch = t.name.toLowerCase().includes(searchTerm.toLowerCase()) || t.game.toLowerCase().includes(searchTerm.toLowerCase());
        const matchesFilter = filterStatus === 'all' || t.status.toLowerCase() === filterStatus.toLowerCase();
        return matchesSearch && matchesFilter;
    });
    
    const getStatusClass = (status) => {
      const classes = {
        'Activo': 'bg-green-500/20 text-green-400',
        'Inscripciones': 'bg-blue-500/20 text-blue-400 animate-pulse',
        'Próximamente': 'bg-purple-500/20 text-purple-400',
        'Finalizado': 'bg-red-500/20 text-red-400'
      };
      return classes[status] || 'bg-gray-500/20 text-gray-400';
    }

    return (
        <>
        <Seo 
            title="Torneos - Arena Eternal"
            description="Explora la lista de torneos de esports. ¡Encuentra tu juego, inscríbete y compite por premios!"
            keywords="torneos, esports, competencias, gaming, premios"
        />
        <div className="container mx-auto p-4 md:p-8">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8">
                <div className="flex flex-col md:flex-row md:items-center md:justify-between">
                    <div>
                        <h1 className="text-4xl font-bold gradient-text mb-2">Encuentra tu Desafío</h1>
                        <p className="text-muted-foreground">Descubre, compite y haz historia.</p>
                    </div>
                </div>
            </motion.div>
            
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }} className="glass-effect rounded-2xl p-6 mb-8">
                <div className="flex flex-col md:flex-row gap-4">
                    <div className="flex-1 relative">
                        <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
                        <Input type="text" placeholder="Buscar por nombre o juego..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-3 bg-input border rounded-xl text-foreground placeholder-muted-foreground focus:outline-none focus:ring-2 focus:ring-primary" />
                    </div>
                    <div className="flex items-center space-x-2">
                        <Filter className="text-muted-foreground w-5 h-5" />
                        <select value={filterStatus} onChange={(e) => setFilterStatus(e.target.value)} className="px-4 py-3 bg-input border rounded-xl text-foreground focus:outline-none focus:ring-2 focus:ring-primary">
                            <option value="all">Todos</option>
                            <option value="Inscripciones">Inscripciones</option>
                            <option value="Activo">Activos</option>
                            <option value="Próximamente">Próximamente</option>
                            <option value="Finalizado">Finalizados</option>
                        </select>
                    </div>
                </div>
            </motion.div>

            {loading ? (
                 <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin" /></div>
            ) : (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} transition={{ delay: 0.2 }} className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                    {filteredTournaments.map(t => {
                        const firstPrize = t.prizes?.[0];
                        return (
                        <Link to={`/tournaments/${t.id}`} key={t.id} className="tournament-card block overflow-hidden transform hover:-translate-y-1 transition-transform duration-300">
                            <div className="relative">
                                <img  className="w-full h-40 object-cover" alt={`Banner del torneo ${t.name}`} src={t.image_url || getGameImage(t.game)} />
                                <div className="absolute top-2 right-2 px-2 py-1 text-xs font-bold rounded-full text-white/90 backdrop-blur-md" style={{backgroundColor: 'rgba(0,0,0,0.5)'}}>
                                    {t.game}
                                </div>
                                <div className={`absolute bottom-2 left-2 px-3 py-1 text-xs font-bold rounded-full ${getStatusClass(t.status)}`}>
                                    {t.status}
                                </div>
                            </div>
                            <div className="p-4">
                                <h3 className="font-bold text-lg truncate text-foreground">{t.name}</h3>
                                <div className="flex items-center justify-between text-sm text-muted-foreground mt-4">
                                    <div className="flex items-center space-x-2">
                                        {firstPrize?.type === 'money' ? <DollarSign className="w-4 h-4 text-green-400" /> : <Trophy className="w-4 h-4 text-yellow-400" />}
                                        <span>{firstPrize ? (firstPrize.type === 'money' ? `$${parseFloat(firstPrize.value).toLocaleString('es-AR')}` : `${firstPrize.value} T`) : 'N/A'}</span>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <Users className="w-4 h-4 text-primary" />
                                        <span>{t.participants[0]?.count || 0}/{t.max_participants}</span>
                                    </div>
                                    <div className="flex items-center space-x-2">
                                        <Ticket className="w-4 h-4 text-purple-400" />
                                        <span>{t.entry_fee}</span>
                                    </div>
                                </div>
                            </div>
                        </Link>
                    )})}
                </motion.div>
            )}

            {!loading && filteredTournaments.length === 0 && (
                <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16">
                    <Trophy className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                    <h3 className="text-xl font-semibold text-muted-foreground mb-2">No se encontraron torneos</h3>
                    <p className="text-sm text-muted-foreground">Prueba a cambiar los filtros o vuelve más tarde.</p>
                </motion.div>
            )}
        </div>
        </>
    );
};

export default Tournaments;