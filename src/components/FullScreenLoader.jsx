import React from 'react';
import { motion } from 'framer-motion';

const FullScreenLoader = () => {
  return (
    <div className="fixed inset-0 bg-background/80 backdrop-blur-sm flex items-center justify-center z-[200]">
      <motion.img
        src="https://storage.googleapis.com/hostinger-horizons-assets-prod/78d93af2-ca12-4f30-9c1b-7e7042b1b100/836a8e53d6c7490cd8e1e62372aefc22.png"
        alt="Arena Eternal Logo"
        className="w-24 h-24"
        animate={{
          rotate: [0, 360],
          scale: [1, 1.1, 1],
        }}
        transition={{
          duration: 2,
          ease: "easeInOut",
          repeat: Infinity,
        }}
      />
    </div>
  );
};

export default FullScreenLoader;