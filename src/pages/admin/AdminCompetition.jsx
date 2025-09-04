import React from 'react';
import { motion } from 'framer-motion';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import AdminTournaments from '@/pages/admin/AdminTournaments';
import AdminMatches from '@/pages/admin/AdminMatches';
import { Shield, Swords } from 'lucide-react';

const AdminCompetition = () => {
    return (
        <div>
            <motion.h1 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="text-3xl font-bold mb-8"
            >
                Gestión de Competición
            </motion.h1>

            <Tabs defaultValue="tournaments" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="tournaments"><Swords className="w-4 h-4 mr-2"/>Torneos</TabsTrigger>
                    <TabsTrigger value="matches"><Shield className="w-4 h-4 mr-2"/>Encuentros</TabsTrigger>
                </TabsList>
                <TabsContent value="tournaments" className="mt-6">
                   <AdminTournaments />
                </TabsContent>
                <TabsContent value="matches" className="mt-6">
                    <AdminMatches />
                </TabsContent>
            </Tabs>
        </div>
    );
};

export default AdminCompetition;