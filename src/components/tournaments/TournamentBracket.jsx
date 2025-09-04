import React from 'react';
import { motion } from 'framer-motion';
import { defaultTeamLogo, defaultAvatar } from '@/lib/images';
import { Link } from 'react-router-dom';

const Match = ({ match, participantDetails, roundIndex, totalRounds }) => {
    const p1 = participantDetails[match.participant1_id] || { name: 'Pendiente', logo: defaultAvatar };
    const p2 = participantDetails[match.participant2_id] || { name: 'Pendiente', logo: defaultAvatar };
    const isP1Winner = match.winner_id === match.participant1_id;
    const isP2Winner = match.winner_id === match.participant2_id;

    const nameClass = "px-3 py-2 truncate flex-1";
    const winnerNameClass = "font-bold text-foreground";
    const loserNameClass = "text-muted-foreground opacity-60";
    const scoreClass = "w-10 text-center font-bold text-lg";
    const winnerScoreClass = "text-foreground";

    const isFinal = roundIndex === totalRounds - 1;

    return (
        <div className={`flex flex-col justify-center items-center ${isFinal ? 'scale-110' : ''}`}>
            <Link to={`/match/manage/${match.id}`} className="bg-card/70 border-2 border-border rounded-xl w-64 my-2 shadow-lg hover:border-primary transition-colors duration-300 block">
                <div className={`flex items-center justify-between border-b border-border/50 ${match.status === 'completed' && isP1Winner ? 'bg-primary/10' : ''}`}>
                    <img src={p1.logo} alt={p1.name} className="w-8 h-8 rounded-md m-2 object-cover" />
                    <span className={`${nameClass} ${match.status === 'completed' ? (isP1Winner ? winnerNameClass : loserNameClass) : ''}`}>{p1.name}</span>
                    <span className={`${scoreClass} ${isP1Winner ? winnerScoreClass : ''}`}>{match.result ? match.result.split('-')[0] : '-'}</span>
                </div>
                <div className={`flex items-center justify-between ${match.status === 'completed' && isP2Winner ? 'bg-primary/10' : ''}`}>
                    <img src={p2.logo} alt={p2.name} className="w-8 h-8 rounded-md m-2 object-cover" />
                    <span className={`${nameClass} ${match.status === 'completed' ? (isP2Winner ? winnerNameClass : loserNameClass) : ''}`}>{p2.name}</span>
                    <span className={`${scoreClass} ${isP2Winner ? winnerScoreClass : ''}`}>{match.result ? match.result.split('-')[1] : '-'}</span>
                </div>
            </Link>
        </div>
    );
};

const TournamentBracket = ({ matches = [], participantDetails = {} }) => {
    const rounds = matches.reduce((acc, match) => {
        const round = match.round || 0;
        acc[round] = acc[round] || [];
        acc[round].push(match);
        return acc;
    }, {});

    const roundKeys = Object.keys(rounds).sort((a, b) => a - b);
    
    if (matches.length === 0) {
        return <p className="text-muted-foreground text-center py-8">Las llaves se generarán cuando comience el torneo.</p>;
    }

    return (
        <div>
            <h2 className="text-2xl font-bold mb-6 text-center">Llaves de Eliminación Simple</h2>
            <div className="flex justify-center items-start space-x-8 overflow-x-auto p-4 bg-background/30 rounded-xl">
                {roundKeys.map((roundKey, roundIndex) => (
                    <motion.div 
                        key={roundKey} 
                        className="flex flex-col justify-around space-y-8"
                        initial={{ opacity: 0, x: 50 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: roundIndex * 0.2 }}
                    >
                        <h3 className="text-xl font-bold text-center mb-4 sticky top-0 bg-background/80 py-2 rounded-md">Ronda {roundKey}</h3>
                        <div className="flex flex-col justify-around flex-grow space-y-8">
                        {rounds[roundKey].sort((a,b) => a.position_in_bracket - b.position_in_bracket).map((match) => (
                            <Match key={match.id} match={match} participantDetails={participantDetails} roundIndex={roundIndex} totalRounds={roundKeys.length} />
                        ))}
                        </div>
                    </motion.div>
                ))}
            </div>
        </div>
    );
};

export default TournamentBracket;