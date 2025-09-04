import React, { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Menu, X, Swords, Shield, Newspaper, Store, Users, Gamepad2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import UserNav from '@/components/UserNav';

const NavItem = ({ to, children, icon: Icon, onClick }) => (
  <NavLink
    to={to}
    onClick={onClick}
    className={({ isActive }) =>
      `flex items-center px-3 py-2 rounded-md text-sm font-medium transition-colors ${
        isActive
          ? 'bg-primary/10 text-primary'
          : 'text-muted-foreground hover:bg-accent hover:text-accent-foreground'
      }`
    }
  >
    <Icon className="w-5 h-5 mr-2" />
    {children}
  </NavLink>
);

const Navbar = () => {
  const [isOpen, setIsOpen] = useState(false);
  const { user } = useAuth();

  const navItems = [
    { to: '/tournaments', label: 'Torneos', icon: Swords },
    { to: '/teams', label: 'Equipos', icon: Shield },
    { to: '/challenges', label: 'Desafíos', icon: Gamepad2 },
    { to: '/news', label: 'Noticias', icon: Newspaper },
    { to: '/store', label: 'Tienda', icon: Store },
    { to: '/friends', label: 'Amigos', icon: Users },
  ];

  return (
    <nav className="glass-effect sticky top-0 z-40 w-full">
      <div className="container mx-auto px-4">
        <div className="flex items-center justify-between h-16">
          <div className="flex items-center">
            <Link to="/" className="flex-shrink-0 flex items-center space-x-2">
              <img className="h-10 w-auto" src="https://horizons-cdn.hostinger.com/78d93af2-ca12-4f30-9c1b-7e7042b1b100/5a392f5389c04e010f2d3a5fd13e2bbf.png" alt="Arena Eternal Logo" />
              <span className="font-bold text-xl hidden sm:inline">Arena Eternal</span>
            </Link>
            <div className="hidden md:block md:ml-10">
              <div className="flex items-baseline space-x-4">
                {navItems.map((item) => (
                  <NavItem key={item.to} to={item.to} icon={item.icon}>
                    {item.label}
                  </NavItem>
                ))}
              </div>
            </div>
          </div>
          <div className="hidden md:flex items-center space-x-4">
            {user ? (
              <UserNav />
            ) : (
              <Button asChild>
                <Link to="/login">Iniciar Sesión</Link>
              </Button>
            )}
          </div>
          <div className="md:hidden flex items-center">
            {user && <UserNav />}
            <Button onClick={() => setIsOpen(!isOpen)} variant="ghost" size="icon">
              {isOpen ? <X className="h-6 w-6" /> : <Menu className="h-6 w-6" />}
            </Button>
          </div>
        </div>
      </div>

      {isOpen && (
        <motion.div
          initial={{ opacity: 0, y: -20 }}
          animate={{ opacity: 1, y: 0 }}
          exit={{ opacity: 0, y: -20 }}
          className="md:hidden"
        >
          <div className="px-2 pt-2 pb-3 space-y-1 sm:px-3">
            {navItems.map((item) => (
              <NavItem key={item.to} to={item.to} icon={item.icon} onClick={() => setIsOpen(false)}>
                {item.label}
              </NavItem>
            ))}
            <div className="pt-4 border-t border-border/50">
              {!user && (
                <Button asChild className="w-full">
                  <Link to="/login" onClick={() => setIsOpen(false)}>Iniciar Sesión</Link>
                </Button>
              )}
            </div>
          </div>
        </motion.div>
      )}
    </nav>
  );
};

export default Navbar;