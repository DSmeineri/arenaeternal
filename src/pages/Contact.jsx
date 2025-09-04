import React from 'react';
import { motion } from 'framer-motion';
import { Mail, Instagram, Twitter, Send } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import Seo from '@/components/Seo';

const Contact = () => {
    const { toast } = useToast();

    const socialLinks = [
        { icon: Mail, text: 'administracionarena@arenaeternal.com', href: 'mailto:administracionarena@arenaeternal.com' },
        { icon: Instagram, text: '@arenaeternal', href: 'https://www.instagram.com/arenaeternaltorneos/' },
        { icon: Twitter, text: '@arenaeternal', href: 'https://x.com/Arenaeternal' },
    ];

    const handleSubmit = (e) => {
        e.preventDefault();
        toast({
            title: "📬 Mensaje enviado (simulado)",
            description: "Gracias por contactarnos. Te responderemos pronto.",
        });
        e.target.reset();
    };

    return (
        <>
        <Seo title="Contacto - Arena Eternal" description="Ponte en contacto con el equipo de Arena Eternal." />
        <div className="container mx-auto p-4 md:p-8">
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-center mb-12">
                <h1 className="text-5xl font-bold gradient-text mb-2">Contáctanos</h1>
                <p className="text-muted-foreground text-lg">¿Tienes preguntas, sugerencias o necesitas soporte? Estamos aquí para ayudarte.</p>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
                <motion.div initial={{ opacity: 0, x: -20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.1 }}>
                    <h2 className="text-3xl font-bold mb-6">Envíanos un Mensaje</h2>
                    <form onSubmit={handleSubmit} className="space-y-6 glass-effect p-8 rounded-2xl">
                        <Input type="text" placeholder="Tu Nombre" required />
                        <Input type="email" placeholder="Tu Email" required />
                        <Input type="text" placeholder="Asunto" required />
                        <Textarea placeholder="Tu mensaje..." rows={5} required />
                        <Button type="submit" className="w-full">
                            <Send className="w-4 h-4 mr-2" />
                            Enviar Mensaje
                        </Button>
                    </form>
                </motion.div>

                <motion.div initial={{ opacity: 0, x: 20 }} animate={{ opacity: 1, x: 0 }} transition={{ delay: 0.2 }}>
                    <h2 className="text-3xl font-bold mb-6">Otras Formas de Contacto</h2>
                    <div className="space-y-6">
                        {socialLinks.map((link, index) => (
                            <motion.a 
                                key={index}
                                href={link.href}
                                target="_blank"
                                rel="noopener noreferrer"
                                className="flex items-center space-x-4 glass-effect p-6 rounded-2xl hover:bg-primary/10 transition-colors"
                                whileHover={{ scale: 1.02 }}
                            >
                                <link.icon className="w-8 h-8 text-primary" />
                                <div>
                                    <p className="font-semibold text-lg">{link.text}</p>
                                    <p className="text-sm text-muted-foreground">Síguenos o envíanos un mensaje</p>
                                </div>
                            </motion.a>
                        ))}
                    </div>
                </motion.div>
            </div>
        </div>
        </>
    );
};

export default Contact;