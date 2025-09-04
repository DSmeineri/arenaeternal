import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { Store, Plus, Edit, Trash2, Search } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger, DialogFooter, DialogClose } from '@/components/ui/dialog';

const AdminStore = () => {
    const { toast } = useToast();
    const [items, setItems] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [formData, setFormData] = useState({
        id: null, name: '', description: '', type: 'tickets', amount: 1,
        price_ars: 0, price_usd: 0, discount_percentage: 0, is_active: true,
        color_gradient: 'linear-gradient(145deg, hsl(var(--card)), hsl(var(--card-foreground) / 0.1))', image_url: ''
    });

    useEffect(() => {
        fetchItems();
    }, []);

    const fetchItems = async () => {
        const { data, error } = await supabase.from('store_items').select('*').order('name');
        if (error) {
            toast({ variant: 'destructive', title: 'Error', description: 'No se pudieron cargar los items de la tienda.' });
        } else {
            setItems(data);
        }
    };

    const handleInputChange = (e) => {
        const { name, value, type, checked } = e.target;
        setFormData({ ...formData, [name]: type === 'checkbox' ? checked : value });
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setLoading(true);
        const { id, ...itemData } = formData;
        let error;
        if (isEditing) {
            ({ error } = await supabase.from('store_items').update(itemData).eq('id', id));
        } else {
            ({ error } = await supabase.from('store_items').insert([itemData]));
        }

        if (error) {
            toast({ variant: 'destructive', title: 'Error', description: 'No se pudo guardar el item.' });
        } else {
            toast({ title: `Item ${isEditing ? 'actualizado' : 'creado'}`, description: "La operación se completó exitosamente." });
            resetForm();
            fetchItems();
            setIsModalOpen(false);
        }
        setLoading(false);
    };

    const handleEdit = (item) => {
        setFormData(item);
        setIsEditing(true);
        setIsModalOpen(true);
    };

    const handleDelete = async (id) => {
        if (window.confirm('¿Estás seguro de que quieres eliminar este item?')) {
            const { error } = await supabase.from('store_items').delete().eq('id', id);
            if (error) {
                toast({ variant: 'destructive', title: 'Error', description: 'No se pudo eliminar el item.' });
            } else {
                toast({ title: "Item eliminado", description: "El item ha sido borrado exitosamente." });
                fetchItems();
            }
        }
    };

    const resetForm = () => {
        setFormData({
            id: null, name: '', description: '', type: 'tickets', amount: 1,
            price_ars: 0, price_usd: 0, discount_percentage: 0, is_active: true,
            color_gradient: 'linear-gradient(145deg, hsl(var(--card)), hsl(var(--card-foreground) / 0.1))', image_url: ''
        });
        setIsEditing(false);
    };

    const filteredItems = items.filter(item =>
        item.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    const FormField = ({ label, children }) => (
        <div>
            <label className="block text-sm font-medium text-muted-foreground mb-1">{label}</label>
            {children}
        </div>
    );

    return (
        <div>
            <motion.h1 initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-3xl font-bold mb-8 flex items-center">
                <Store className="w-8 h-8 mr-3 text-primary" />
                Gestionar Tienda
            </motion.h1>

            <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
                <DialogTrigger asChild>
                    <Button onClick={() => { resetForm(); setIsModalOpen(true); }}>
                        <Plus className="mr-2 h-4 w-4" /> Crear Item
                    </Button>
                </DialogTrigger>
                <DialogContent className="sm:max-w-2xl">
                    <DialogHeader><DialogTitle>{isEditing ? 'Editar Item' : 'Crear Nuevo Item'}</DialogTitle></DialogHeader>
                    <form onSubmit={handleSave} className="grid grid-cols-1 md:grid-cols-2 gap-4 py-4">
                        <div className="md:col-span-2"><FormField label="Nombre"><Input name="name" value={formData.name} onChange={handleInputChange} required /></FormField></div>
                        <div className="md:col-span-2"><FormField label="Descripción"><Textarea name="description" value={formData.description} onChange={handleInputChange} /></FormField></div>
                        <FormField label="Tipo"><select name="type" value={formData.type} onChange={handleInputChange} className="w-full p-2 bg-input rounded-lg border"><option value="tickets">Tickets</option></select></FormField>
                        <FormField label="Cantidad"><Input type="number" name="amount" value={formData.amount} onChange={handleInputChange} /></FormField>
                        <FormField label="Precio (ARS)"><Input type="number" step="0.01" name="price_ars" value={formData.price_ars} onChange={handleInputChange} /></FormField>
                        <FormField label="Precio (USD)"><Input type="number" step="0.01" name="price_usd" value={formData.price_usd} onChange={handleInputChange} /></FormField>
                        <FormField label="Descuento (%)"><Input type="number" name="discount_percentage" value={formData.discount_percentage} onChange={handleInputChange} /></FormField>
                        <FormField label="Color (Tailwind)"><Input name="color_gradient" value={formData.color_gradient} onChange={handleInputChange} placeholder="from-blue-500 to-cyan-500" /></FormField>
                        <div className="md:col-span-2"><FormField label="URL de Imagen"><Input name="image_url" value={formData.image_url || ''} onChange={handleInputChange} /></FormField></div>
                        <div className="flex items-center space-x-2 pt-6">
                            <input type="checkbox" id="is_active" name="is_active" checked={formData.is_active} onChange={handleInputChange} className="h-4 w-4 rounded" />
                            <label htmlFor="is_active">Activo en la tienda</label>
                        </div>
                        <DialogFooter className="md:col-span-2">
                            <DialogClose asChild><Button type="button" variant="secondary">Cancelar</Button></DialogClose>
                            <Button type="submit" disabled={loading}>{loading ? 'Guardando...' : 'Guardar'}</Button>
                        </DialogFooter>
                    </form>
                </DialogContent>
            </Dialog>

            <div className="my-6 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
                <input type="text" placeholder="Buscar item..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-3 bg-card border rounded-xl" />
            </div>

            <div className="bg-card rounded-xl shadow-lg overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-muted/50">
                            <tr>
                                <th className="p-4 font-semibold">Nombre</th>
                                <th className="p-4 font-semibold">Precio (ARS)</th>
                                <th className="p-4 font-semibold">Descuento</th>
                                <th className="p-4 font-semibold">Activo</th>
                                <th className="p-4 font-semibold">Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredItems.map(item => (
                                <tr key={item.id} className="border-b last:border-b-0">
                                    <td className="p-4 font-medium">{item.name}</td>
                                    <td className="p-4">${parseFloat(item.price_ars).toLocaleString('es-AR')}</td>
                                    <td className="p-4">{item.discount_percentage}%</td>
                                    <td className="p-4">{item.is_active ? 'Sí' : 'No'}</td>
                                    <td className="p-4">
                                        <div className="flex space-x-2">
                                            <Button variant="outline" size="icon" onClick={() => handleEdit(item)}><Edit className="h-4 w-4" /></Button>
                                            <Button variant="destructive" size="icon" onClick={() => handleDelete(item.id)}><Trash2 className="h-4 w-4" /></Button>
                                        </div>
                                    </td>
                                </tr>
                            ))}
                        </tbody>
                    </table>
                </div>
            </div>
        </div>
    );
};

export default AdminStore;