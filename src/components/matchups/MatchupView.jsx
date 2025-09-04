import React from 'react';
import { motion } from 'framer-motion';
import { Swords } from 'lucide-react';
import { defaultTeamLogo, defaultAvatar } from '@/lib/images';

const ParticipantCard = ({ participant, type }) => {
    if (!participant) {
        return (
            <div className="flex-1 glass-effect rounded-2xl p-6 flex flex-col items-center justify-center text-center">
                <p className="text-muted-foreground">Esperando Oponente</p>
            </div>
        );
    }

    return (
        <div className="flex-1 glass-effect rounded-2xl p-6 flex flex-col items-center text-center">
            <img 
                src={participant.logo_url || participant.avatar_url || (type === 'team' ? defaultTeamLogo : defaultAvatar)} 
                alt={participant.name || participant.username} 
                className="w-24 h-24 rounded-full object-cover mb-4 border-4 border-primary/30"
            />
            <h3 className="text-2xl font-bold">{participant.name || participant.username}</h3>
        </div>
    );
};


const MatchupView = ({ matchup, participant1, participant2 }) => {
    if (!matchup) {
        return <div className="text-center py-8">No se encontró información del enfrentamiento.</div>;
    }

    return (
        <motion.div 
            className="flex flex-col md:flex-row items-center justify-center gap-8"
            initial={{ opacity: 0, scale: 0.9 }}
            animate={{ opacity: 1, scale: 1 }}
            transition={{ duration: 0.5 }}
        >
            <ParticipantCard participant={participant1} type={matchup.participant1_type} />
            <div className="text-5xl font-bold text-primary my-4 md:my-0">
                <Swords />
            </div>
            <ParticipantCard participant={participant2} type={matchup.participant2_type} />
        </motion.div>
    );
};

export default MatchupView;