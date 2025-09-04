import React from 'react';
import { NavLink, Outlet, useLocation, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LayoutDashboard, Swords, Users, Newspaper, Gamepad2, Store, Settings, Home, Ticket } from 'lucide-react';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { Button } from '@/components/ui/button';

const navItems = [
    { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, exact: true },
    { to: '/admin/competition', label: 'Competición', icon: Swords },
    { to: '/admin/community', label: 'Comunidad', icon: Users },
    { to: '/admin/tickets', label: 'Tickets', icon: Ticket },
    { to: '/admin/news', label: 'Noticias', icon: Newspaper },
    { to: '/admin/games', label: 'Juegos', icon: Gamepad2 },
    { to: '/admin/store', label: 'Tienda', icon: Store },
    { to: '/admin/system', label: 'Sistema', icon: Settings },
];

const AdminLayout = () => {
    const { user, signOut } = useAuth();
    const location = useLocation();

    return (
        <div className="min-h-screen flex text-foreground main-background">
            <aside className="w-64 bg-card/80 backdrop-blur-lg p-4 flex flex-col justify-between">
                <div>
                    <div className="p-4 mb-8 text-center">
                        <h2 className="text-2xl font-bold">Panel de Admin</h2>
                    </div>
                    <nav className="space-y-2">
                        {navItems.map(item => (
                            <NavLink 
                                key={item.label} 
                                to={item.to} 
                                end={item.exact}
                                className={({ isActive }) =>
                                    `flex items-center space-x-3 px-4 py-2 rounded-lg transition-colors ${
                                        isActive || (item.to !== '/admin' && location.pathname.startsWith(item.to))
                                            ? 'bg-primary text-primary-foreground'
                                            : 'hover:bg-accent'
                                    }`
                                }
                            >
                                <item.icon className="w-5 h-5" />
                                <span>{item.label}</span>
                            </NavLink>
                        ))}
                    </nav>
                </div>
                <div className="p-2 border-t border-border space-y-2">
                    <Button asChild variant="ghost" className="w-full justify-start">
                        <Link to="/">
                            <Home className="w-5 h-5 mr-3" />
                            Volver al Sitio
                        </Link>
                    </Button>
                    {user && (
                        <Button variant="ghost" onClick={signOut} className="w-full justify-start">Cerrar Sesión</Button>
                    )}
                </div>
            </aside>
            <main className="flex-1 p-8 overflow-y-auto">
                <motion.div
                    key={location.pathname}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -20 }}
                    transition={{ duration: 0.3 }}
                >
                    <Outlet />
                </motion.div>
            </main>
        </div>
    );
};

export default AdminLayout;