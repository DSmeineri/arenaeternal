import React from 'react';
import { motion } from 'framer-motion';
import { Users, Target, ShieldCheck } from 'lucide-react';

const AboutUs = () => {
  return (
    <div className="container mx-auto px-4 py-12">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <h1 className="text-4xl md:text-5xl font-bold gradient-text text-center mb-6">
          Sobre Arena Eternal
        </h1>
        <p className="text-center text-lg text-muted-foreground max-w-3xl mx-auto mb-12">
          Nacimos de la pasión por los esports y el deseo de crear una comunidad donde los jugadores, tanto amateurs como profesionales, puedan competir, crecer y forjar su propia leyenda.
        </p>
      </motion.div>

      <div className="grid md:grid-cols-3 gap-8 text-center mb-16">
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.2 }}
          className="glass-effect p-8 rounded-2xl"
        >
          <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <Target className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-2">Nuestra Misión</h2>
          <p className="text-muted-foreground">
            Ofrecer una plataforma robusta, justa y emocionante para la organización de torneos, dando a los jugadores la oportunidad de demostrar su habilidad y obtener recompensas por su talento y dedicación.
          </p>
        </motion.div>
        
        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.4 }}
          className="glass-effect p-8 rounded-2xl"
        >
          <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <Users className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-2">Nuestra Comunidad</h2>
          <p className="text-muted-foreground">
            Creemos en el poder de la comunidad. Fomentamos un ambiente de respeto, competencia sana y camaradería, donde cada jugador es una pieza clave en el universo de Arena Eternal.
          </p>
        </motion.div>

        <motion.div
          initial={{ opacity: 0, scale: 0.8 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.5, delay: 0.6 }}
          className="glass-effect p-8 rounded-2xl"
        >
          <div className="w-16 h-16 bg-primary/20 rounded-full flex items-center justify-center mx-auto mb-4">
            <ShieldCheck className="w-8 h-8 text-primary" />
          </div>
          <h2 className="text-2xl font-bold text-foreground mb-2">Nuestro Compromiso</h2>
          <p className="text-muted-foreground">
            Nos comprometemos con la transparencia, la seguridad de los datos y la mejora continua de nuestra plataforma, asegurando una experiencia de primer nivel para todos nuestros usuarios.
          </p>
        </motion.div>
      </div>

      <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.5, delay: 0.8 }}
        className="text-center"
      >
        <h2 className="text-3xl font-bold text-foreground mb-4">¿Estás listo para competir?</h2>
        <p className="text-muted-foreground mb-8">Únete a miles de jugadores y empieza a escribir tu propia historia.</p>
        <a href="/tournaments" className="inline-block bg-primary text-primary-foreground font-bold py-3 px-8 rounded-lg hover:bg-primary/90 transition-colors">
          Explorar Torneos
        </a>
      </motion.div>
    </div>
  );
};

export default AboutUs;