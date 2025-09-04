import React, { useState } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { useAuth } from '@/contexts/SupabaseAuthContext';
import { useToast } from '@/components/ui/use-toast';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import { Loader2 } from 'lucide-react';
import Seo from '@/components/Seo';
import { countries } from '@/lib/countries.js';

const Register = () => {
    const location = useLocation();
    const navigate = useNavigate();
    const { signUp, signInWithPassword } = useAuth();
    const { toast } = useToast();
    const [loading, setLoading] = useState(false);

    const isLogin = location.pathname === '/login';

    const [formData, setFormData] = useState({
        email: '', password: '', confirmPassword: '',
        username: '', phone_number: '', country: '', age_confirmed: false,
    });

    const handleChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData(prev => ({ ...prev, [name]: type === 'checkbox' ? checked : value }));
    };

    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        if (isLogin) {
            const { error } = await signInWithPassword(formData.email, formData.password);
            if (error) {
                toast({ variant: 'destructive', title: 'Error al iniciar sesión', description: error.message });
            } else {
                toast({ title: '¡Bienvenido de vuelta!' });
                navigate('/');
            }
        } else { // Register
            if (formData.password !== formData.confirmPassword) {
                toast({ variant: 'destructive', title: 'Error', description: 'Las contraseñas no coinciden.' });
                setLoading(false);
                return;
            }
            if (!formData.age_confirmed) {
                toast({ variant: 'destructive', title: 'Error', description: 'Debes confirmar que eres mayor de 13 años.' });
                setLoading(false);
                return;
            }
            if (!formData.country) {
                toast({ variant: 'destructive', title: 'Error', description: 'Debes seleccionar tu país.' });
                setLoading(false);
                return;
            }

            const { error } = await signUp(
                formData.email,
                formData.password,
                {
                    data: {
                        username: formData.username,
                        phone_number: formData.phone_number,
                        country: formData.country,
                        age_confirmed: formData.age_confirmed,
                    }
                }
            );

            if (error) {
                toast({ variant: 'destructive', title: 'Error en el registro', description: error.message });
            } else {
                toast({ title: '¡Registro exitoso!', description: 'Revisa tu correo para confirmar tu cuenta.' });
                navigate('/login');
            }
        }
        setLoading(false);
    };

    return (
        <>
            <Seo title={isLogin ? 'Iniciar Sesión' : 'Registro'} />
            <div className="container mx-auto p-4 md:p-8 flex items-center justify-center min-h-screen">
                <motion.div
                    initial={{ opacity: 0, y: -20 }}
                    animate={{ opacity: 1, y: 0 }}
                    className="w-full max-w-md glass-effect p-8 rounded-2xl"
                >
                    <h1 className="text-3xl font-bold text-center mb-2 gradient-text">{isLogin ? 'Bienvenido de Vuelta' : 'Crea tu Cuenta'}</h1>
                    <p className="text-muted-foreground text-center mb-8">{isLogin ? 'Inicia sesión para continuar la aventura.' : 'Únete a la comunidad de Arena Eternal.'}</p>
                    <form onSubmit={handleSubmit} className="space-y-4">
                        {!isLogin && (
                             <>
                                <Input name="username" type="text" value={formData.username} onChange={handleChange} placeholder="Nombre de Usuario" required />
                                <Input name="phone_number" type="tel" value={formData.phone_number} onChange={handleChange} placeholder="Número de Teléfono" />
                                <select name="country" value={formData.country} onChange={handleChange} required className="w-full px-4 py-2 bg-input border rounded-lg">
                                  <option value="">Selecciona tu país</option>
                                  {countries.map(c => <option key={c.code} value={c.name}>{c.name}</option>)}
                                </select>
                             </>
                        )}
                        <Input name="email" type="email" value={formData.email} onChange={handleChange} placeholder="Correo Electrónico" required />
                        <Input name="password" type="password" value={formData.password} onChange={handleChange} placeholder="Contraseña" required />
                        {!isLogin && <Input name="confirmPassword" type="password" value={formData.confirmPassword} onChange={handleChange} placeholder="Confirmar Contraseña" required />}
                        
                        {!isLogin && (
                            <div className="flex items-center space-x-2">
                                <Checkbox id="age_confirmed" name="age_confirmed" checked={formData.age_confirmed} onCheckedChange={(checked) => setFormData(prev => ({ ...prev, age_confirmed: checked }))} />
                                <Label htmlFor="age_confirmed" className="text-sm text-muted-foreground">Confirmo que soy mayor de 13 años.</Label>
                            </div>
                        )}
                        
                        <Button type="submit" className="w-full" disabled={loading}>
                            {loading ? <Loader2 className="animate-spin" /> : (isLogin ? 'Iniciar Sesión' : 'Registrarse')}
                        </Button>
                    </form>
                    <p className="text-center text-sm text-muted-foreground mt-6">
                        {isLogin ? '¿No tienes una cuenta?' : '¿Ya tienes una cuenta?'}
                        <Link to={isLogin ? '/register' : '/login'} className="text-primary hover:underline ml-1">
                            {isLogin ? 'Regístrate' : 'Inicia Sesión'}
                        </Link>
                    </p>
                </motion.div>
            </div>
        </>
    );
};

export default Register;