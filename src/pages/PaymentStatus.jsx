import React, { useEffect } from 'react';
import { useLocation, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { CheckCircle, XCircle, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import Seo from '@/components/Seo';

const PaymentStatus = () => {
  const location = useLocation();
  const { toast } = useToast();
  const query = new URLSearchParams(location.search);
  const status = query.get('status');
  const sessionId = query.get('session_id');

  useEffect(() => {
    if (status === 'success' && sessionId) {
        const verifyAndUpdate = async () => {
            try {
                // This is a placeholder. In a real scenario, you'd have a server-side
                // webhook that verifies the payment and updates the database.
                // For this client-side example, we assume success if Stripe says so.
                // A secure implementation requires a webhook.
                console.log("Verifying session (placeholder):", sessionId);
                toast({
                    title: '🎉 ¡Compra exitosa!',
                    description: 'Tus tickets han sido añadidos a tu cuenta.',
                });
                
                // You would typically call a function here to refetch user data (e.g., ticket balance).
            } catch (error) {
                 toast({
                    variant: 'destructive',
                    title: 'Error de Verificación',
                    description: 'Hubo un problema al verificar tu pago. Contacta a soporte.',
                });
            }
        };
        verifyAndUpdate();
    }
  }, [status, sessionId, toast]);

  const renderStatus = () => {
    switch (status) {
      case 'success':
        return {
          icon: <CheckCircle className="w-24 h-24 text-green-500" />,
          title: '¡Pago Exitoso!',
          message: 'Tu compra se ha completado. ¡Gracias por tu apoyo! Los tickets han sido añadidos a tu cuenta.',
          seoTitle: 'Pago Exitoso - Arena Eternal'
        };
      case 'cancel':
        return {
          icon: <XCircle className="w-24 h-24 text-yellow-500" />,
          title: 'Pago Cancelado',
          message: 'Parece que has cancelado el proceso de pago. Puedes volver a la tienda cuando quieras.',
          seoTitle: 'Pago Cancelado - Arena Eternal'
        };
      case 'error':
      default:
        return {
          icon: <XCircle className="w-24 h-24 text-destructive" />,
          title: 'Error en el Pago',
          message: 'Hubo un problema al procesar tu pago. Por favor, inténtalo de nuevo o contacta a soporte.',
          seoTitle: 'Error de Pago - Arena Eternal'
        };
    }
  };

  const { icon, title, message, seoTitle } = renderStatus();

  return (
    <>
      <Seo title={seoTitle} description={message} />
      <div className="container mx-auto flex items-center justify-center min-h-[calc(100vh-200px)]">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, type: 'spring' }}
          className="glass-effect rounded-2xl p-8 md:p-12 text-center max-w-lg"
        >
          <div className="mb-6 flex justify-center">{icon}</div>
          <h1 className="text-3xl font-bold mb-4">{title}</h1>
          <p className="text-muted-foreground mb-8">{message}</p>
          <Button asChild size="lg">
            <Link to="/store">Volver a la Tienda</Link>
          </Button>
        </motion.div>
      </div>
    </>
  );
};

export default PaymentStatus;