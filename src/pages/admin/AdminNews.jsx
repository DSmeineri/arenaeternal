import React, { useState, useEffect, useCallback } from 'react';
import { motion } from 'framer-motion';
import { Plus, Edit, Trash2, Search, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import { Input } from '@/components/ui/input';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/SupabaseAuthContext';

const AdminNews = () => {
    const [news, setNews] = useState([]);
    const [searchTerm, setSearchTerm] = useState('');
    const [loading, setLoading] = useState(true);
    const { toast } = useToast();
    const navigate = useNavigate();
    const { profile } = useAuth();

    const fetchNews = useCallback(async () => {
        setLoading(true);
        const { data, error } = await supabase
            .from('news')
            .select('id, title, category, created_at, image_urls, author:author_id(id, username)')
            .order('created_at', { ascending: false });
        
        if (error) {
            toast({ variant: "destructive", title: "Error", description: `No se pudieron cargar las noticias: ${error.message}` });
            setNews([]);
        } else {
            setNews(data || []);
        }
        setLoading(false);
    }, [toast]);

    useEffect(() => {
        fetchNews();
    }, [fetchNews]);

    const handleDelete = async (id, imageUrls) => {
        if (window.confirm('¿Estás seguro de que quieres eliminar esta noticia?')) {
            const { error } = await supabase.from('news').delete().eq('id', id);
            if (error) {
                toast({ variant: "destructive", title: "Error", description: `No se pudo eliminar la noticia: ${error.message}` });
            } else {
                if(imageUrls && imageUrls.length > 0) {
                    const filePaths = imageUrls.map(url => {
                        try {
                            const urlObject = new URL(url);
                            const pathName = urlObject.pathname;
                            const storagePath = pathName.substring(pathName.indexOf('/news-images/') + 1);
                            return storagePath;
                        } catch (e) {
                            console.error("Invalid image URL:", url, e);
                            return null;
                        }
                    }).filter(Boolean);

                    if (filePaths.length > 0) {
                        const { error: storageError } = await supabase.storage.from('news-images').remove(filePaths);
                        if (storageError) {
                            console.error("Error deleting storage files:", storageError);
                            toast({ variant: "destructive", title: "Error de limpieza", description: "No se pudieron eliminar las imágenes asociadas." });
                        }
                    }
                }
                toast({ title: "Noticia eliminada" });
                fetchNews();
            }
        }
    };
    
    const filteredNews = news.filter(n => 
        n.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        (n.author?.username && n.author.username.toLowerCase().includes(searchTerm.toLowerCase()))
    );

    return (
        <div>
            <motion.div 
                initial={{ opacity: 0, y: -20 }}
                animate={{ opacity: 1, y: 0 }}
                className="flex justify-between items-center mb-8"
            >
                <h2 className="text-2xl font-bold">Gestión de Noticias</h2>
                <Button onClick={() => navigate('/admin/news/create')}>
                    <Plus className="mr-2 h-4 w-4" /> Crear Noticia
                </Button>
            </motion.div>

            <div className="mb-6 relative">
                <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 text-muted-foreground w-5 h-5" />
                <Input type="text" placeholder="Buscar por título o autor..." value={searchTerm} onChange={(e) => setSearchTerm(e.target.value)} className="w-full pl-10 pr-4 py-3 bg-card border rounded-xl" />
            </div>

            <motion.div className="bg-card rounded-xl shadow-lg overflow-hidden" initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
                <div className="overflow-x-auto">
                    <table className="w-full text-left">
                        <thead className="bg-muted/50">
                            <tr>
                                <th className="p-4 font-semibold">Título</th>
                                <th className="p-4 font-semibold">Autor</th>
                                <th className="p-4 font-semibold">Categoría</th>
                                <th className="p-4 font-semibold">Fecha</th>
                                <th className="p-4 font-semibold">Acciones</th>
                            </tr>
                        </thead>
                        <tbody>
                            {loading ? (
                                <tr><td colSpan="5" className="text-center p-4"><Loader2 className="w-6 h-6 animate-spin mx-auto"/></td></tr>
                            ) : (
                                filteredNews.map(item => (
                                    <tr key={item.id} className="border-b last:border-b-0">
                                        <td className="p-4 font-medium">{item.title}</td>
                                        <td className="p-4 text-muted-foreground">{item.author?.username || (item.author_id === profile?.id ? profile.username : 'N/A')}</td>
                                        <td className="p-4">{item.category}</td>
                                        <td className="p-4">{new Date(item.created_at).toLocaleDateString()}</td>
                                        <td className="p-4">
                                            <div className="flex space-x-2">
                                                <Button variant="outline" size="icon" onClick={() => navigate(`/admin/news/edit/${item.id}`)} title="Editar Noticia">
                                                    <Edit className="h-4 w-4" />
                                                </Button>
                                                <Button variant="destructive" size="icon" onClick={() => handleDelete(item.id, item.image_urls)} title="Eliminar Noticia">
                                                    <Trash2 className="h-4 w-4" />
                                                </Button>
                                            </div>
                                        </td>
                                    </tr>
                                ))
                            )}
                        </tbody>
                    </table>
                </div>
                 {!loading && filteredNews.length === 0 && (
                    <div className="text-center p-8 text-muted-foreground">No se encontraron noticias.</div>
                )}
            </motion.div>
        </div>
    );
};

export default AdminNews;