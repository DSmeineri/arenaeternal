import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Ticket, ShoppingCart, User, Shield, Info, Copy, Upload, Send, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import Seo from '@/components/Seo';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from "@/components/ui/dialog";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Input } from '@/components/ui/input';

const Store = () => {
    const { toast } = useToast();
    const { user, profile } = useAuth();
    const [items, setItems] = useState([]);
    const [loading, setLoading] = useState(true);
    const [selectedItem, setSelectedItem] = useState(null);
    const [isModalOpen, setIsModalOpen] = useState(false);
    
    useEffect(() => {
        const fetchItems = async () => {
            setLoading(true);
            const { data, error } = await supabase.from('store_items').select('*').eq('type', 'tickets').eq('is_active', true).order('price_ars');
            if (error) {
                toast({ variant: 'destructive', title: 'Error', description: 'No se pudieron cargar los artículos de la tienda.' });
            } else {
                setItems(data);
            }
            setLoading(false);
        };
        fetchItems();
    }, [toast]);

    const handlePurchaseClick = (item) => {
        setSelectedItem(item);
        setIsModalOpen(true);
    };

    const paymentAlias = "arena.eternal.mp";

    return (
        <>
            <Seo title="Tienda de Tickets - Arena Eternal" description="Compra tickets para participar en torneos y desafíos." />
            <div className="container mx-auto p-4 md:p-8">
                <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
                    <h1 className="text-4xl md:text-5xl font-bold gradient-text">Tienda de Tickets</h1>
                    <p className="text-lg text-muted-foreground mt-2">Recarga tu cuenta para unirte a la competición.</p>
                </motion.div>

                {loading ? (
                    <div className="flex justify-center items-center h-64"><Loader2 className="w-8 h-8 animate-spin text-primary"/></div>
                ) : (
                    <motion.div 
                        className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
                        initial={{ opacity: 0 }}
                        animate={{ opacity: 1 }}
                        transition={{ staggerChildren: 0.1 }}
                    >
                        {items.map(item => (
                            <motion.div
                                key={item.id}
                                className="store-card relative overflow-hidden rounded-2xl p-6 flex flex-col justify-between shadow-lg"
                                style={{ background: item.color_gradient || 'linear-gradient(145deg, hsl(var(--card)), hsl(var(--card-foreground) / 0.1))' }}
                                variants={{ hidden: { opacity: 0, y: 20 }, visible: { opacity: 1, y: 0 } }}
                                initial="hidden"
                                animate="visible"
                            >
                                <div className="z-10">
                                    <div className="flex items-center space-x-3 mb-4">
                                        <Ticket className="w-8 h-8 text-white" />
                                        <h2 className="text-2xl font-bold text-white">{item.name}</h2>
                                    </div>
                                    <p className="text-4xl font-black text-white mb-4">{item.amount.toLocaleString()} <span className="text-2xl font-bold">Tickets</span></p>
                                    <p className="text-lg text-white/80">{item.description}</p>
                                </div>
                                <div className="z-10 mt-6">
                                    <p className="text-3xl font-bold text-white mb-4">ARS ${parseFloat(item.price_ars).toLocaleString('es-AR')}</p>
                                    <Button size="lg" className="w-full bg-white text-primary hover:bg-white/90" onClick={() => handlePurchaseClick(item)}>
                                        <ShoppingCart className="w-5 h-5 mr-2" /> Comprar
                                    </Button>
                                </div>
                            </motion.div>
                        ))}
                    </motion.div>
                )}
            </div>

            {selectedItem && (
                <PurchaseModal
                    isOpen={isModalOpen}
                    setIsOpen={setIsModalOpen}
                    item={selectedItem}
                    user={user}
                    profile={profile}
                    paymentAlias={paymentAlias}
                />
            )}
        </>
    );
};

const PurchaseModal = ({ isOpen, setIsOpen, item, user, profile, paymentAlias }) => {
    const { toast } = useToast();
    const [ticketType, setTicketType] = useState('personal');
    const [proofFile, setProofFile] = useState(null);
    const [isSubmitting, setIsSubmitting] = useState(false);

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            const file = e.target.files[0];
            if (file.size > 5 * 1024 * 1024) { // 5MB limit
                toast({ variant: 'destructive', title: 'Archivo demasiado grande', description: 'El comprobante no puede superar los 5MB.' });
                return;
            }
            setProofFile(file);
        }
    };
    
    const copyToClipboard = () => {
        navigator.clipboard.writeText(paymentAlias);
        toast({ title: "Copiado!", description: "Alias copiado al portapapeles." });
    };

    const handleSubmit = async () => {
        if (!proofFile) {
            toast({ variant: 'destructive', title: 'Error', description: 'Por favor, sube el comprobante de pago.' });
            return;
        }
        if (ticketType === 'team' && !profile?.team_id) {
            toast({ variant: 'destructive', title: 'Error', description: 'No perteneces a un equipo para comprar tickets de equipo.' });
            return;
        }
        
        setIsSubmitting(true);
        try {
            const filePath = `public/${user.id}/${Date.now()}_${proofFile.name}`;
            const { error: uploadError } = await supabase.storage.from('payment-proofs').upload(filePath, proofFile);
            if (uploadError) throw uploadError;

            const { data: { publicUrl } } = supabase.storage.from('payment-proofs').getPublicUrl(filePath);

            const { error: requestError } = await supabase.from('ticket_purchase_requests').insert({
                user_id: user.id,
                participant_id: profile.participant_id,
                ticket_amount: item.amount,
                payment_method: 'Transferencia Manual',
                payment_reference: `Compra de ${item.name}`,
                proof_image_url: publicUrl,
                ticket_type: ticketType,
                status: 'pending'
            });

            if (requestError) throw requestError;

            toast({ title: 'Solicitud enviada', description: 'Tu solicitud de compra ha sido enviada para validación. Recibirás una notificación una vez aprobada.' });
            setIsOpen(false);
            setProofFile(null);
        } catch (error) {
            toast({ variant: 'destructive', title: 'Error al enviar solicitud', description: error.message });
        } finally {
            setIsSubmitting(false);
        }
    };

    return (
        <Dialog open={isOpen} onOpenChange={setIsOpen}>
            <DialogContent className="sm:max-w-[425px]">
                <DialogHeader>
                    <DialogTitle>Comprar: {item.name}</DialogTitle>
                    <DialogDescription>Completa los siguientes pasos para finalizar tu compra.</DialogDescription>
                </DialogHeader>
                <div className="py-4 space-y-6">
                    <div>
                        <h4 className="font-semibold mb-2">Paso 1: Realiza la transferencia</h4>
                        <p className="text-sm text-muted-foreground mb-2">Transfiere <span className="font-bold text-foreground">ARS ${parseFloat(item.price_ars).toLocaleString('es-AR')}</span> a la siguiente cuenta:</p>
                        <div className="flex items-center justify-between p-3 bg-muted rounded-lg">
                            <span className="font-mono text-primary">{paymentAlias}</span>
                            <Button variant="ghost" size="icon" onClick={copyToClipboard}><Copy className="w-4 h-4" /></Button>
                        </div>
                    </div>

                    <div>
                        <h4 className="font-semibold mb-2">Paso 2: ¿A dónde van los tickets?</h4>
                        <RadioGroup defaultValue="personal" onValueChange={setTicketType} className="flex space-x-4">
                            <Label htmlFor="r1" className="flex items-center space-x-2 p-3 border rounded-lg flex-1 justify-center cursor-pointer data-[state=checked]:border-primary">
                                <RadioGroupItem value="personal" id="r1" />
                                <User className="w-4 h-4 mr-1" /> Personal
                            </Label>
                            <Label htmlFor="r2" className="flex items-center space-x-2 p-3 border rounded-lg flex-1 justify-center cursor-pointer data-[state=checked]:border-primary" disabled={!profile?.team_id}>
                                <RadioGroupItem value="team" id="r2" disabled={!profile?.team_id}/>
                                <Shield className="w-4 h-4 mr-1" /> Equipo
                            </Label>
                        </RadioGroup>
                        {!profile?.team_id && ticketType === 'team' && <p className="text-xs text-destructive mt-1">No estás en un equipo.</p>}
                    </div>

                    <div>
                        <h4 className="font-semibold mb-2">Paso 3: Sube tu comprobante</h4>
                         <Input id="picture" type="file" onChange={handleFileChange} accept="image/png, image/jpeg, image/webp" className="file:text-primary file:font-semibold" />
                         {proofFile && <p className="text-xs text-green-500 mt-1">Archivo seleccionado: {proofFile.name}</p>}
                    </div>

                    <div className="flex items-start space-x-2 p-3 bg-blue-500/10 rounded-lg text-blue-400">
                        <Info className="w-5 h-5 mt-0.5 shrink-0" />
                        <p className="text-xs">La validación del pago puede demorar entre 24 y 48 horas. Recibirás una notificación cuando tus tickets sean acreditados.</p>
                    </div>
                </div>
                <DialogFooter>
                    <Button type="button" onClick={handleSubmit} disabled={isSubmitting}>
                        {isSubmitting ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Send className="w-4 h-4 mr-2" />}
                        Enviar Solicitud
                    </Button>
                </DialogFooter>
            </DialogContent>
        </Dialog>
    );
};

export default Store;