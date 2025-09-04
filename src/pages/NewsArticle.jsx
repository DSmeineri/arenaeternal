import React, { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { motion } from 'framer-motion';
import { ArrowLeft, Calendar, Tag, X, Loader2 } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { supabase } from '@/lib/customSupabaseClient';
import Seo from '@/components/Seo';
import { getGameImage } from '@/lib/images';
import { TransformWrapper, TransformComponent } from "react-zoom-pan-pinch";

const ImageModal = ({ src, alt, onClose }) => (
    <motion.div
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        exit={{ opacity: 0 }}
        className="fixed inset-0 bg-black/80 z-50 flex items-center justify-center p-4"
        onClick={onClose}
    >
        <Button variant="ghost" size="icon" className="absolute top-4 right-4 text-white hover:text-white" onClick={onClose}>
            <X className="w-8 h-8" />
        </Button>
        <div className="w-full h-full" onClick={(e) => e.stopPropagation()}>
            <TransformWrapper>
                <TransformComponent wrapperClass="!w-full !h-full" contentClass="!w-full !h-full">
                    <img src={src} alt={alt} className="max-w-full max-h-full object-contain m-auto" />
                </TransformComponent>
            </TransformWrapper>
        </div>
    </motion.div>
);

const NewsArticle = () => {
    const { slug } = useParams();
    const [article, setArticle] = useState(null);
    const [loading, setLoading] = useState(true);
    const [selectedImage, setSelectedImage] = useState(null);

    useEffect(() => {
        const fetchArticle = async () => {
            if (!slug) {
                setLoading(false);
                return;
            }
            setLoading(true);
            const { data, error } = await supabase
                .from('news')
                .select('*')
                .eq('slug', slug)
                .maybeSingle();

            if (error) {
                console.error("Error fetching article:", error);
            } else {
                setArticle(data);
            }
            setLoading(false);
        };
        fetchArticle();
    }, [slug]);

    if (loading) {
        return <div className="flex justify-center items-center h-96"><Loader2 className="w-8 h-8 animate-spin" /></div>;
    }

    if (!article) {
        return <div className="text-center py-12">Artículo no encontrado.</div>;
    }
    
    const mainImageUrl = article.image_urls && article.image_urls[0] ? article.image_urls[0] : getGameImage(article.game_related);
    const otherImages = article.image_urls?.slice(1) || [];

    return (
        <>
        <Seo
            title={`${article.title} - Arena Eternal`}
            description={article.excerpt}
            image={mainImageUrl}
            type="article"
        />
        {selectedImage && <ImageModal src={selectedImage} alt="Vista ampliada" onClose={() => setSelectedImage(null)} />}
        <div className="container mx-auto p-4 md:p-8">
            <motion.div initial={{ opacity: 0, y: -20 }} animate={{ opacity: 1, y: 0 }}>
                <Button asChild variant="ghost" className="mb-4">
                    <Link to="/news">
                        <ArrowLeft className="mr-2 h-4 w-4" />
                        Volver a Noticias
                    </Link>
                </Button>
            </motion.div>

            <motion.div 
                className="glass-effect rounded-2xl overflow-hidden"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                transition={{ delay: 0.1 }}
            >
                {mainImageUrl && (
                     <div className="h-64 md:h-96 w-full overflow-hidden cursor-pointer" onClick={() => setSelectedImage(mainImageUrl)}>
                        <img  className="w-full h-full object-cover" alt={article.title} src={mainImageUrl} />
                    </div>
                )}
               
                <div className="p-6 md:p-10">
                    <div className="flex items-center space-x-4 text-sm text-muted-foreground mb-4">
                        <div className="flex items-center space-x-2">
                            <Tag className="w-4 h-4 text-primary" />
                            <span>{article.category}</span>
                        </div>
                        <div className="flex items-center space-x-2">
                            <Calendar className="w-4 h-4 text-primary" />
                            <span>{new Date(article.created_at).toLocaleDateString('es-ES', { year: 'numeric', month: 'long', day: 'numeric' })}</span>
                        </div>
                    </div>
                    <h1 className="text-3xl md:text-4xl font-bold gradient-text mb-6">{article.title}</h1>
                    <div className="prose prose-invert max-w-none text-foreground/90 whitespace-pre-wrap mb-8">
                        {article.content}
                    </div>

                    {otherImages.length > 0 && (
                        <div>
                            <h3 className="text-xl font-bold mb-4">Galería</h3>
                            <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                                {otherImages.map((imgUrl, index) => (
                                    <motion.div
                                        key={index}
                                        className="aspect-square rounded-lg overflow-hidden cursor-pointer"
                                        whileHover={{ scale: 1.05 }}
                                        onClick={() => setSelectedImage(imgUrl)}
                                    >
                                        <img src={imgUrl} alt={`Imagen de galería ${index + 1}`} className="w-full h-full object-cover" />
                                    </motion.div>
                                ))}
                            </div>
                        </div>
                    )}
                </div>
            </motion.div>
        </div>
        </>
    );
};

export default NewsArticle;