import React, { useState, useEffect } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Calendar, Search } from 'lucide-react';

const UpcomingMatches = () => {
    const [matches, setMatches] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');

    useEffect(() => {
        const savedMatches = JSON.parse(localStorage.getItem('matches') || '[]');
        if (savedMatches.length === 0) {
            const exampleMatches = [
                { id: 1, tournament: 'Copa Legends 2024', team1: 'Team Alpha', team2: 'Team Beta', date: '2025-08-16T20:00:00', game: 'League of Legends' },
                { id: 2, tournament: 'CS2 Masters', team1: 'Fire Squad', team2: 'Ice Warriors', date: '2025-08-17T19:30:00', game: 'Counter-Strike 2' },
                { id: 3, tournament: 'Copa Legends 2024', team1: 'Giga Chads', team2: 'Omega Gamers', date: '2025-08-16T22:00:00', game: 'League of Legends' },
            ];
            localStorage.setItem('matches', JSON.stringify(exampleMatches));
            setMatches(exampleMatches);
        } else {
            setMatches(savedMatches);
        }
    }, []);

    const filteredMatches = matches.filter(m =>
        m.team1.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.team2.toLowerCase().includes(searchTerm.toLowerCase()) ||
        m.tournament.toLowerCase().includes(searchTerm.toLowerCase())
    ).sort((a, b) => new Date(a.date) - new Date(b.date));

    return (
        <div className="container mx-auto p-4 md:p-8">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8 text-center">
                <h1 className="text-4xl font-bold gradient-text mb-2">Próximos Partidos</h1>
                <p className="text-muted-foreground">No te pierdas ni un segundo de la acción.</p>
            </motion.div>

            <div className="mb-6 relative max-w-lg mx-auto">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
                <input 
                    type="text" 
                    placeholder="Buscar por equipo o torneo..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="w-full pl-10 pr-4 py-3 bg-input border rounded-xl"
                />
            </div>

            <div className="space-y-6">
                {filteredMatches.map((match, index) => (
                    <Link to={`/match/${match.id}`} key={match.id}>
                        <motion.div
                            className="glass-effect rounded-2xl p-6 group"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                            whileHover={{ y: -5, boxShadow: '0 10px 20px rgba(0,0,0,0.2)' }}
                        >
                            <div className="flex flex-col md:flex-row items-center justify-between">
                                <div className="w-full md:w-2/5 flex items-center justify-center md:justify-end space-x-4">
                                    <span className="font-bold text-lg text-right">{match.team1}</span>
                                    <div className="w-12 h-12 rounded-full bg-primary/20 flex items-center justify-center font-bold text-primary text-xl">
                                        {match.team1.substring(0, 2)}
                                    </div>
                                </div>
                                <div className="text-center my-4 md:my-0">
                                    <p className="text-sm text-primary font-semibold">{match.tournament}</p>
                                    <p className="text-2xl font-bold gradient-text">VS</p>
                                    <p className="text-xs text-muted-foreground">{new Date(match.date).toLocaleString('es-ES', { dateStyle: 'medium', timeStyle: 'short' })}</p>
                                </div>
                                <div className="w-full md:w-2/5 flex items-center justify-center md:justify-start space-x-4 flex-row-reverse md:flex-row">
                                    <span className="font-bold text-lg text-left">{match.team2}</span>
                                    <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center font-bold text-secondary-foreground text-xl">
                                        {match.team2.substring(0, 2)}
                                    </div>
                                </div>
                            </div>
                        </motion.div>
                    </Link>
                ))}
            </div>
        </div>
    );
};

export default UpcomingMatches;