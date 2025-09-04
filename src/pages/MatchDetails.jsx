import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Calendar, Shield, Users, BarChart2 } from 'lucide-react';
import { Button } from '@/components/ui/button';

const MatchDetails = () => {
    const { id } = useParams();
    const [match, setMatch] = useState(null);

    useEffect(() => {
        const savedMatches = JSON.parse(localStorage.getItem('matches') || '[]');
        const currentMatch = savedMatches.find(m => m.id.toString() === id);
        if (currentMatch) {
            // Simulate fetching more detailed data
            setMatch({
                ...currentMatch,
                team1Details: { name: currentMatch.team1, logo: null, players: ['Jugador1A', 'Jugador2A', 'Jugador3A', 'Jugador4A', 'Jugador5A'], stats: { winrate: '65%', kda: '1.8' } },
                team2Details: { name: currentMatch.team2, logo: null, players: ['Jugador1B', 'Jugador2B', 'Jugador3B', 'Jugador4B', 'Jugador5B'], stats: { winrate: '72%', kda: '2.1' } },
            });
        }
    }, [id]);

    if (!match) {
        return <div className="text-center py-12">Cargando detalles del partido...</div>;
    }

    const TeamCard = ({ team, alignment }) => (
        <div className={`flex flex-col items-center space-y-4 ${alignment === 'right' ? 'md:items-end' : 'md:items-start'}`}>
            <div className="w-24 h-24 md:w-32 md:h-32 rounded-full bg-card flex items-center justify-center font-bold text-primary text-4xl border-4 border-primary/50">
                {team.name.substring(0, 2)}
            </div>
            <h2 className="text-2xl md:text-3xl font-bold">{team.name}</h2>
            <div className="glass-effect p-4 rounded-lg w-full max-w-xs">
                <h3 className="text-lg font-semibold mb-2 flex items-center"><BarChart2 className="w-5 h-5 mr-2" /> Estadísticas</h3>
                <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Winrate:</span>
                    <span className="font-semibold">{team.stats.winrate}</span>
                </div>
                <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">KDA Promedio:</span>
                    <span className="font-semibold">{team.stats.kda}</span>
                </div>
            </div>
            <div className="glass-effect p-4 rounded-lg w-full max-w-xs">
                <h3 className="text-lg font-semibold mb-2 flex items-center"><Users className="w-5 h-5 mr-2" /> Alineación</h3>
                <ul className="space-y-1 text-sm">
                    {team.players.map(p => <li key={p} className="text-muted-foreground">{p}</li>)}
                </ul>
            </div>
        </div>
    );

    return (
        <div className="container mx-auto p-4 md:p-8">
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
                <Button asChild variant="ghost" className="mb-4">
                    <Link to="/matches">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Volver a Partidos
                    </Link>
                </Button>
            </motion.div>

            <div className="text-center mb-8">
                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.1 } }} className="text-primary font-semibold flex items-center justify-center space-x-2"><Shield className="w-5 h-5" /><span>{match.tournament}</span></motion.p>
                <motion.p initial={{ opacity: 0 }} animate={{ opacity: 1, transition: { delay: 0.2 } }} className="text-muted-foreground flex items-center justify-center space-x-2"><Calendar className="w-5 h-5" /><span>{new Date(match.date).toLocaleString('es-ES', { dateStyle: 'full', timeStyle: 'short' })}</span></motion.p>
            </div>

            <div className="flex flex-col md:flex-row items-center justify-around">
                <motion.div initial={{ opacity: 0, x: -50 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }} className="w-full md:w-1/3">
                    <TeamCard team={match.team1Details} alignment="left" />
                </motion.div>
                
                <motion.div initial={{ opacity: 0, scale: 0.5 }} animate={{ opacity: 1, scale: 1 }} transition={{ delay: 0.4 }} className="text-5xl md:text-7xl font-bold gradient-text my-8 md:my-0">
                    VS
                </motion.div>

                <motion.div initial={{ opacity: 0, x: 50 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.3 }} className="w-full md:w-1/3">
                    <TeamCard team={match.team2Details} alignment="right" />
                </motion.div>
            </div>
        </div>
    );
};

export default MatchDetails;