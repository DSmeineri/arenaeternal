import React, { useState, useEffect, useRef } from 'react';
import { motion } from 'framer-motion';
import { Gamepad2, Plus, Edit, Trash2, Search, Upload } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';

const AdminGames = () => {
    const { toast } = useToast();
    const [games, setGames] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [isEditing, setIsEditing] = useState(false);
    const [loading, setLoading] = useState(false);
    const [formData, setFormData] = useState({ id: null, name: '', image_url: '' });
    const [imageFile, setImageFile] = useState(null);
    const fileInputRef = useRef(null);

    useEffect(() => {
        fetchGames();
    }, []);

    const fetchGames = async () => {
        const { data, error } = await supabase.from('games').select('*').order('name');
        if (error) {
            toast({ variant: 'destructive', title: 'Error', description: 'No se pudieron cargar los juegos.' });
        } else {
            setGames(data);
        }
    };

    const handleInputChange = (e) => {
        const { name, value } = e.target;
        setFormData({ ...formData, [name]: value });
    };

    const handleFileChange = (e) => {
        if (e.target.files && e.target.files[0]) {
            setImageFile(e.target.files[0]);
        }
    };

    const handleSave = async (e) => {
        e.preventDefault();
        setLoading(true);

        let imageUrl = formData.image_url;
        if (imageFile) {
            const fileExt = imageFile.name.split('.').pop();
            const fileName = `${formData.name.replace(/\s+/g, '_')}_${Date.now()}.${fileExt}`;
            const filePath = `${fileName}`;

            const { error: uploadError } = await supabase.storage.from('game_images').upload(filePath, imageFile, { upsert: true });
            if (uploadError) {
                toast({ variant: 'destructive', title: 'Error de subida', description: uploadError.message });
                setLoading(false);
                return;
            }
            const { data: { publicUrl } } = supabase.storage.from('game_images').getPublicUrl(filePath);
            imageUrl = publicUrl;
        }

        const { id, ...gameData } = { ...formData, image_url: imageUrl };

        let error;
        if (isEditing) {
            ({ error } = await supabase.from('games').update(gameData).eq('id', id));
        } else {
            ({ error } = await supabase.from('games').insert([gameData]).select());
        }

        if (error) {
            toast({ variant: 'destructive', title: 'Error', description: `No se pudo guardar el juego: ${error.message}` });
        } else {
            toast({ title: `Juego ${isEditing ? 'actualizado' : 'creado'}`, description: "La operación se completó exitosamente." });
            resetForm();
            fetchGames();
        }
        setLoading(false);
    };

    const handleEdit = (game) => {
        setFormData(game);
        setIsEditing(true);
        setImageFile(null);
    };

    const handleDelete = async (id) => {
        if (window.confirm('¿Estás seguro de que quieres eliminar este juego?')) {
            const { error } = await supabase.from('games').delete().eq('id', id);
            if (error) {
                toast({ variant: 'destructive', title: 'Error', description: 'No se pudo eliminar el juego.' });
            } else {
                toast({ title: "Juego eliminado", description: "El juego ha sido borrado exitosamente." });
                fetchGames();
            }
        }
    };

    const resetForm = () => {
        setFormData({ id: null, name: '', image_url: '' });
        setIsEditing(false);
        setImageFile(null);
        if (fileInputRef.current) fileInputRef.current.value = '';
    };

    const filteredGames = games.filter(g =>
        g.name.toLowerCase().includes(searchTerm.toLowerCase())
    );

    return (
        <div>
            <motion.h1 initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }} className="text-3xl font-bold mb-8 flex items-center">
                <Gamepad2 className="w-8 h-8 mr-3 text-primary" />
                Gestionar Juegos
            </motion.h1>

            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="glass-effect p-6 rounded-2xl mb-8">
                <h2 className="text-xl font-bold mb-4">{isEditing ? 'Editar Juego' : 'Añadir Nuevo Juego'}</h2>
                <form onSubmit={handleSave} className="space-y-4">
                    <Input type="text" name="name" value={formData.name} onChange={handleInputChange} placeholder="Nombre del Juego" required />
                    <div className="flex items-center space-x-4">
                        <Button type="button" variant="outline" onClick={() => fileInputRef.current.click()}>
                            <Upload className="w-4 h-4 mr-2" /> Subir Imagen
                        </Button>
                        <input type="file" ref={fileInputRef} onChange={handleFileChange} accept="image/*" className="hidden" />
                        {imageFile ? (
                            <span className="text-sm text-muted-foreground">{imageFile.name}</span>
                        ) : (
                            formData.image_url && <span className="text-sm text-muted-foreground truncate">{formData.image_url}</span>
                        )}
                    </div>
                    <div className="flex space-x-2">
                        <Button type="submit" disabled={loading}>{loading ? 'Guardando...' : (isEditing ? 'Actualizar' : 'Crear')}</Button>
                        {isEditing && <Button type="button" variant="outline" onClick={resetForm}>Cancelar</Button>}
                    </div>
                </form>
            </motion.div>

            <div className="mb-6 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
                <input type="text" placeholder="Buscar juego..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-3 bg-card border rounded-xl" />
            </div>

            <div className="bg-card rounded-xl shadow-lg overflow-hidden">
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-muted/50">
                            <tr>
                                <th className="p-4 font-semibold">Logo</th>
                                <th className="p-4 font-semibold">Nombre</th>
                                <th className="p-4 font-semibold">Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {filteredGames.map(game => (
                                <tr key={game.id} className="border-b last:border-b-0">
                                    <td className="p-4">
                                        <img src={game.image_url || 'https://storage.googleapis.com/hostinger-horizons-assets-prod/78d93af2-ca12-4f30-9c1b-7e7042b1b100/c67778df041a36fbd4b3c8d4dd68c705.png'} alt={game.name} className="w-10 h-10 rounded-md object-cover" />
                                    </td>
                                    <td className="p-4 font-medium">{game.name}</td>
                                    <td className="p-4">
                                        <div className="flex space-x-2">
                                            <Button variant="outline" size="icon" onClick={() => handleEdit(game)}><Edit className="h-4 w-4" /></Button>
                                            <Button variant="destructive" size="icon" onClick={() => handleDelete(game.id)}><Trash2 className="h-4 w-4" /></Button>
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

export default AdminGames;