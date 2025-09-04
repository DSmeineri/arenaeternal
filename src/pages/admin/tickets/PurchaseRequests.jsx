import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Check, X, Loader2, RefreshCw, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/SupabaseAuthContext';

const PurchaseRequests = () => {
    const [requests, setRequests] = useState([]);
    const [loading, setLoading] = useState(true);
    const [processingId, setProcessingId] = useState(null);
    const { toast } = useToast();
    const { user } = useAuth();

    const fetchRequests = useCallback(async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from('ticket_purchase_requests')
            .select('*, user:user_id(username, team:team_id(name))')
            .eq('status', 'pending')
            .order('created_at', { ascending: true });

        if (error) {
            toast({ variant: "destructive", title: "Error", description: "No se pudieron cargar las solicitudes." });
        } else {
            setRequests(data);
        }
        setLoading(false);
    }, [toast]);

    useEffect(() => {
        fetchRequests();
    }, [fetchRequests]);

    const handleApprove = async (requestId) => {
        setProcessingId(requestId);
        const { error } = await supabase.rpc('approve_ticket_request', {
            p_request_id: requestId,
            p_reviewer_id: user.id
        });

        if (error) {
            toast({ variant: "destructive", title: "Error", description: error.message });
        } else {
            toast({ title: "Solicitud Aprobada", description: "Los tickets han sido otorgados." });
            fetchRequests();
        }
        setProcessingId(null);
    };

    const handleReject = async (requestId) => {
        setProcessingId(requestId);
        const { error } = await supabase
            .from('ticket_purchase_requests')
            .update({ status: 'rejected', reviewed_at: new Date(), reviewer_id: user.id })
            .eq('id', requestId);

        if (error) {
            toast({ variant: "destructive", title: "Error", description: "No se pudo rechazar la solicitud." });
        } else {
            toast({ title: "Solicitud Rechazada" });
            fetchRequests();
        }
        setProcessingId(null);
    };

    return (
        <div className="glass-effect p-6 rounded-2xl">
            <div className="flex justify-between items-center mb-4">
                <h2 className="text-xl font-bold">Solicitudes Pendientes</h2>
                <Button variant="ghost" size="icon" onClick={fetchRequests} disabled={loading}>
                    <RefreshCw className={`w-4 h-4 ${loading ? 'animate-spin' : ''}`} />
                </Button>
            </div>
            <div className="overflow-x-auto">
                <table className="w-full text-left">
                    <thead className="bg-muted/50">
                        <tr>
                            <th className="p-4 font-semibold">Usuario</th>
                            <th className="p-4 font-semibold">Destino</th>
                            <th className="p-4 font-semibold">Monto</th>
                            <th className="p-4 font-semibold">Comprobante</th>
                            <th className="p-4 font-semibold">Fecha</th>
                            <th className="p-4 font-semibold">Acciones</th>
                        </tr>
                    </thead>
                    <tbody>
                        {loading ? (
                            <tr><td colSpan="6" className="text-center p-4"><Loader2 className="w-6 h-6 animate-spin mx-auto" /></td></tr>
                        ) : requests.length === 0 ? (
                            <tr><td colSpan="6" className="text-center p-4 text-muted-foreground">No hay solicitudes pendientes.</td></tr>
                        ) : (
                            requests.map(req => (
                                <tr key={req.id} className="border-b last:border-b-0">
                                    <td className="p-4 font-medium">{req.user?.username || 'N/A'}</td>
                                    <td className="p-4">
                                        {req.ticket_type === 'team' ? `Equipo: ${req.user?.team?.name || 'N/A'}` : 'Personal'}
                                    </td>
                                    <td className="p-4">{req.ticket_amount} Tickets</td>
                                    <td className="p-4">
                                        <Button variant="outline" size="sm" asChild>
                                            <a href={req.proof_image_url} target="_blank" rel="noopener noreferrer">
                                                <Eye className="w-4 h-4 mr-2" /> Ver
                                            </a>
                                        </Button>
                                    </td>
                                    <td className="p-4">{new Date(req.created_at).toLocaleString()}</td>
                                    <td className="p-4">
                                        <div className="flex space-x-2">
                                            <Button
                                                size="icon"
                                                className="bg-green-600 hover:bg-green-700"
                                                onClick={() => handleApprove(req.id)}
                                                disabled={processingId === req.id}
                                                title="Aprobar"
                                            >
                                                {processingId === req.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <Check className="h-4 w-4" />}
                                            </Button>
                                            <Button
                                                variant="destructive"
                                                size="icon"
                                                onClick={() => handleReject(req.id)}
                                                disabled={processingId === req.id}
                                                title="Rechazar"
                                            >
                                                {processingId === req.id ? <Loader2 className="w-4 h-4 animate-spin" /> : <X className="h-4 w-4" />}
                                            </Button>
                                        </div>
                                    </td>
                                </tr>
                            ))
                        )}
                    </tbody>
                </table>
            </div>
        </div>
    );
};

export default PurchaseRequests;