import React from 'react';
import { motion } from 'framer-motion';
import { Ticket, User, Shield, History, ShoppingCart } from 'lucide-react';
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import TicketManager from '@/pages/admin/tickets/TicketManager';
import PurchaseRequests from '@/pages/admin/tickets/PurchaseRequests';

const AdminTickets = () => {
    return (
        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
            <motion.h1 initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-3xl font-bold mb-8 flex items-center">
                <Ticket className="w-8 h-8 mr-3 text-primary" />
                Gestión de Tickets
            </motion.h1>
            <Tabs defaultValue="manual" className="w-full">
                <TabsList className="grid w-full grid-cols-2">
                    <TabsTrigger value="manual"><User className="w-4 h-4 mr-2" />Gestión Manual</TabsTrigger>
                    <TabsTrigger value="requests"><ShoppingCart className="w-4 h-4 mr-2" />Solicitudes de Compra</TabsTrigger>
                </TabsList>
                <TabsContent value="manual" className="mt-6">
                    <TicketManager />
                </TabsContent>
                <TabsContent value="requests" className="mt-6">
                    <PurchaseRequests />
                </TabsContent>
            </Tabs>
        </motion.div>
    );
};

export default AdminTickets;