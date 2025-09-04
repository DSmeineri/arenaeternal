import React from 'react';
import { motion } from 'framer-motion';
import { HardHat } from 'lucide-react';
import Seo from '@/components/Seo';

const MaintenancePage = ({ message }) => {
  return (
    <>
      <Seo title="En Mantenimiento - Arena Eternal" />
      <div className="flex flex-col items-center justify-center text-center h-full p-8">
        <motion.div
          initial={{ scale: 0.5, opacity: 0 }}
          animate={{ scale: 1, opacity: 1 }}
          transition={{ type: 'spring', stiffness: 260, damping: 20 }}
        >
          <HardHat className="w-24 h-24 text-primary mb-6" />
        </motion.div>
        <h1 className="text-4xl font-bold mb-4">Página en Mantenimiento</h1>
        <p className="text-lg text-muted-foreground max-w-md">
          {message || 'Estamos trabajando para mejorar esta sección. Vuelve a intentarlo más tarde.'}
        </p>
        <motion.img
          src="https://storage.googleapis.com/hostinger-horizons-assets-prod/78d93af2-ca12-4f30-9c1b-7e7042b1b100/836a8e53d6c7490cd8e1e62372aefc22.png"
          alt="Arena Eternal Logo"
          className="w-20 h-20 mt-8"
          animate={{
            rotate: [0, 360],
          }}
          transition={{
            duration: 5,
            ease: "linear",
            repeat: Infinity,
          }}
        />
      </div>
    </>
  );
};

export default MaintenancePage;