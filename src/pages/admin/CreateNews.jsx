import React, { useState, useEffect, useId } from 'react';
import { motion } from 'framer-motion';
import { useNavigate, useParams } from 'react-router-dom';
import { Save, ArrowLeft, Loader2, FileText, Tag, Trash2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useToast } from '@/components/ui/use-toast';
import { supabase } from '@/lib/customSupabaseClient';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { useAuth } from '@/contexts/SupabaseAuthContext';

const CreateNews = () => {
  const navigate = useNavigate();
  const { id } = useParams();
  const { user } = useAuth();
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const [games, setGames] = useState([]);
  const [imageFiles, setImageFiles] = useState([]);
  const isEditing = Boolean(id);
  const formId = useId();

  const [formData, setFormData] = useState({
    title: '',
    excerpt: '',
    content: '',
    category: 'General',
    game_related: '',
    image_urls: []
  });

  useEffect(() => {
    const fetchGames = async () => {
      const { data } = await supabase.from('games').select('name');
      if (data) setGames(data.map(g => g.name));
    };
    fetchGames();

    if (isEditing) {
      setLoading(true);
      const fetchNewsItem = async () => {
        const { data, error } = await supabase.from('news').select('*').eq('id', id).single();
        if (error) {
          toast({ variant: 'destructive', title: 'Error', description: 'No se pudo cargar la noticia.' });
          navigate('/admin/news');
        } else if (data) {
          setFormData({
            title: data.title || '',
            excerpt: data.excerpt || '',
            content: data.content || '',
            category: data.category || 'General',
            game_related: data.game_related || '',
            image_urls: data.image_urls || []
          });
        }
        setLoading(false);
      };
      fetchNewsItem();
    }
  }, [id, isEditing, toast, navigate]);

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData(prev => ({ ...prev, [name]: value }));
  };

  const handleFileChange = (e) => {
    if (e.target.files) {
      setImageFiles(Array.from(e.target.files));
    }
  };

  const removeImage = async (urlToRemove, index) => {
    setLoading(true);
    try {
        const urlObject = new URL(urlToRemove);
        const pathName = urlObject.pathname;
        const filePath = pathName.substring(pathName.indexOf('/news-images/') + 1);
        
        if (filePath) {
            await supabase.storage.from('news-images').remove([filePath]);
        }

        const updatedUrls = formData.image_urls.filter((_, i) => i !== index);
        setFormData(prev => ({ ...prev, image_urls: updatedUrls }));

        if(isEditing) {
            const { error } = await supabase.from('news').update({ image_urls: updatedUrls }).eq('id', id);
            if (error) throw error;
        }

        toast({ title: "Imagen eliminada" });
    } catch (error) {
        toast({ variant: "destructive", title: "Error", description: "No se pudo eliminar la imagen." });
    } finally {
        setLoading(false);
    }
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!user) {
        toast({ variant: 'destructive', title: 'Error', description: 'Debes iniciar sesión para crear una noticia.' });
        return;
    }
    setLoading(true);

    let newImageUrls = [...(formData.image_urls || [])];
    if (imageFiles.length > 0) {
      for (const file of imageFiles) {
        const fileName = `${user.id}/${Date.now()}-${file.name}`;
        const { error: uploadError } = await supabase.storage.from('news-images').upload(fileName, file);
        if (uploadError) {
          toast({ variant: 'destructive', title: 'Error al subir imagen', description: uploadError.message });
          setLoading(false);
          return;
        }
        const { data: { publicUrl } } = supabase.storage.from('news-images').getPublicUrl(fileName);
        newImageUrls.push(publicUrl);
      }
    }

    const dataToUpsert = {
      ...formData,
      image_urls: newImageUrls,
      author_id: user.id,
    };

    let upsertError;
    if (isEditing) {
      const { error } = await supabase.from('news').update(dataToUpsert).eq('id', id);
      upsertError = error;
    } else {
      const { error } = await supabase.from('news').insert([dataToUpsert]);
      upsertError = error;
    }

    if (upsertError) {
      toast({ variant: 'destructive', title: 'Error', description: upsertError.message });
    } else {
      toast({ title: `Noticia ${isEditing ? 'actualizada' : 'creada'}!` });
      navigate('/admin/news');
    }

    setLoading(false);
  };

  const Section = ({ title, icon, children }) => (
    <div className="glass-effect rounded-2xl p-6">
      <h2 className="text-xl font-semibold flex items-center mb-4">{icon}{title}</h2>
      <div className="space-y-4">{children}</div>
    </div>
  );

  if (loading && isEditing && !formData.title) {
    return (
      <div className="flex justify-center items-center h-full">
        <Loader2 className="w-8 h-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6">
      <motion.div
        initial={{ opacity: 0, y: -20 }}
        animate={{ opacity: 1, y: 0 }}
        className="flex justify-between items-center mb-6"
      >
        <div>
          <Button onClick={() => navigate('/admin/news')} variant="ghost" className="mb-2">
            <ArrowLeft className="w-4 h-4 mr-2" />Volver
          </Button>
          <h1 className="text-3xl font-bold">{isEditing ? 'Editar Noticia' : 'Crear Noticia'}</h1>
        </div>
        <Button type="submit" form={formId} disabled={loading} size="lg">
          {loading ? <Loader2 className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
          {isEditing ? 'Guardar Cambios' : 'Publicar Noticia'}
        </Button>
      </motion.div>

      <form id={formId} onSubmit={handleSubmit} className="space-y-6">
        <Section title="Contenido Principal" icon={<FileText className="w-5 h-5 mr-3 text-primary" />}>
          <Input
            name="title"
            value={formData.title}
            onChange={handleInputChange}
            placeholder="Título de la Noticia"
            required
          />
          <Textarea
            name="excerpt"
            value={formData.excerpt}
            onChange={handleInputChange}
            placeholder="Extracto o resumen corto"
            rows={2}
          />
          <Textarea
            name="content"
            value={formData.content}
            onChange={handleInputChange}
            placeholder="Contenido completo de la noticia..."
            rows={10}
          />
        </Section>

        <Section title="Detalles y Multimedia" icon={<Tag className="w-5 h-5 mr-3 text-yellow-400" />}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <select
              name="category"
              value={formData.category}
              onChange={handleInputChange}
              className="w-full px-4 py-2 bg-input border rounded-lg"
            >
              <option value="General">General</option>
              <option value="Torneos">Torneos</option>
              <option value="Comunidad">Comunidad</option>
              <option value="Actualizaciones">Actualizaciones</option>
            </select>

            <select
              name="game_related"
              value={formData.game_related}
              onChange={handleInputChange}
              className="w-full px-4 py-2 bg-input border rounded-lg"
            >
              <option value="">Juego (Opcional)</option>
              {games.map(g => <option key={g} value={g}>{g}</option>)}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-muted-foreground mb-2">Imágenes</label>
            <Input
              type="file"
              onChange={handleFileChange}
              accept="image/*"
              multiple
              className="flex-1"
            />
            {formData.image_urls?.length > 0 && (
              <div className="mt-4 grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 gap-2">
                {formData.image_urls.map((url, index) => (
                  <div key={url} className="relative group">
                    <img src={url} alt="Preview" className="w-24 h-24 object-cover rounded-lg" />
                    <Button
                        type="button"
                        variant="destructive"
                        size="icon"
                        className="absolute top-1 right-1 h-6 w-6 opacity-0 group-hover:opacity-100 transition-opacity"
                        onClick={() => removeImage(url, index)}
                        disabled={loading}
                    >
                        <Trash2 className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
              </div>
            )}
          </div>
        </Section>
      </form>
    </div>
  );
};

export default CreateNews;