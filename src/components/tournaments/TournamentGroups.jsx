import React from 'react';
import { motion } from 'framer-motion';
import { defaultTeamLogo, defaultAvatar } from '@/lib/images';

const TournamentGroups = ({ groups = [], groupParticipants = [], participantDetails = {} }) => {
    if (groups.length === 0) {
        return <p className="text-muted-foreground text-center py-8">Los grupos se formarán cuando comience el torneo.</p>;
    }

    return (
        <div>
            <h2 className="text-2xl font-bold mb-6 text-center">Fase de Grupos</h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {groups.sort((a, b) => a.name.localeCompare(b.name)).map((group, index) => {
                    const participantsInGroup = groupParticipants
                        .filter(gp => gp.group_id === group.id)
                        .sort((a, b) => b.points - a.points || b.score_difference - a.score_difference);

                    return (
                        <motion.div 
                            key={group.id} 
                            className="glass-effect p-4 rounded-xl shadow-lg"
                            initial={{ opacity: 0, y: 20 }}
                            animate={{ opacity: 1, y: 0 }}
                            transition={{ delay: index * 0.1 }}
                        >
                            <h3 className="font-bold text-lg mb-3 text-center bg-primary/10 py-2 rounded-md">{group.name}</h3>
                            <table className="w-full text-sm">
                                <thead>
                                    <tr className="text-left text-muted-foreground">
                                        <th className="p-2">Equipo</th>
                                        <th className="p-2 text-center">Pts</th>
                                        <th className="p-2 text-center">G</th>
                                        <th className="p-2 text-center">P</th>
                                        <th className="p-2 text-center">+/-</th>
                                    </tr>
                                </thead>
                                <tbody>
                                    {participantsInGroup.map((gp) => {
                                        const details = participantDetails[gp.participant_id] || { name: "No Registrado", logo: defaultAvatar };
                                        return (
                                            <tr key={gp.id} className="border-t border-border/50">
                                                <td className="p-2 font-medium flex items-center gap-2">
                                                    <img src={details.logo} alt={details.name} className="w-6 h-6 rounded-full object-cover" />
                                                    <span>{details.name}</span>
                                                </td>
                                                <td className="p-2 text-center font-bold">{gp.points}</td>
                                                <td className="p-2 text-center text-green-400">{gp.wins}</td>
                                                <td className="p-2 text-center text-red-400">{gp.losses}</td>
                                                <td className="p-2 text-center">{gp.score_difference > 0 ? `+${gp.score_difference}` : gp.score_difference}</td>
                                            </tr>
                                        );
                                    })}
                                </tbody>
                            </table>
                        </motion.div>
                    );
                })}
            </div>
        </div>
    );
};

export default TournamentGroups;