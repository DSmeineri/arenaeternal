import React, { useState, useEffect } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { motion } from 'framer-motion';
import { Newspaper, Calendar, ChevronRight, Loader2 } from 'lucide-react';
import { supabase } from '@/lib/customSupabaseClient';
import { getGameImage } from '@/lib/images';
import Seo from '@/components/Seo';

const News = () => {
    const [news, setNews] = useState([]);
    const [loading, setLoading] = useState(true);
    const navigate = useNavigate();

    useEffect(() => {
        const fetchNews = async () => {
            setLoading(true);
            const { data, error } = await supabase
                .from('news')
                .select('*')
                .order('created_at', { ascending: false });
            
            if (error) {
                console.error("Error fetching news:", error);
            } else {
                setNews(data);
            }
            setLoading(false);
        };

        fetchNews();
    }, []);

    const mainArticle = news[0];
    const otherArticles = news.slice(1);
    const recentArticles = news.slice(0, 5);

    if (loading) {
        return <div className="flex justify-center items-center h-96"><Loader2 className="w-8 h-8 animate-spin" /></div>
    }

    return (
        <>
        <Seo
            title="Noticias - Arena Eternal"
            description="Mantente al día con las últimas noticias, actualizaciones de torneos y eventos de la comunidad de Arena Eternal."
            keywords="noticias, esports, gaming, torneos, actualizaciones, comunidad"
        />
        <div className="container mx-auto p-4 md:p-8">
            <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} className="mb-8 text-center">
                <h1 className="text-4xl font-bold gradient-text mb-2">El Diario del Guerrero</h1>
                <p className="text-muted-foreground">Tu fuente de información sobre todo lo que sucede en Arena Eternal.</p>
            </motion.div>

            <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
                <aside className="lg:col-span-3">
                    <div className="glass-effect p-4 rounded-2xl sticky top-24">
                        <h3 className="text-lg font-bold mb-4">Recientes</h3>
                        <ul className="space-y-3">
                            {recentArticles.map(article => (
                                <li key={article.id}>
                                    <Link to={`/news/${article.slug}`} className="flex items-center space-x-2 group text-sm hover:text-primary transition-colors">
                                        <ChevronRight className="w-4 h-4 text-primary/50 group-hover:text-primary" />
                                        <span className="flex-1">{article.title}</span>
                                    </Link>
                                </li>
                            ))}
                        </ul>
                    </div>
                </aside>

                <main className="lg:col-span-9">
                    {news.length > 0 ? (
                        <div className="space-y-8">
                            <motion.div 
                                className="glass-effect rounded-2xl overflow-hidden group cursor-pointer"
                                initial={{ opacity: 0, y: 20 }}
                                animate={{ opacity: 1, y: 0 }}
                                onClick={() => navigate(`/news/${mainArticle.slug}`)}
                            >
                                <div className="grid grid-cols-1 md:grid-cols-2">
                                    <div className="overflow-hidden h-64 md:h-auto">
                                        <img
                                            className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                            alt={mainArticle.title}
                                            src={(mainArticle.image_urls && mainArticle.image_urls[0]) || getGameImage(mainArticle.game_related)}
                                        />
                                    </div>
                                    <div className="p-6 flex flex-col justify-center">
                                        <p className="text-sm text-primary font-semibold mb-2">{mainArticle.category}</p>
                                        <h2 className="text-2xl font-bold mb-3">{mainArticle.title}</h2>
                                        <p className="text-muted-foreground text-sm mb-4 flex-grow">{mainArticle.excerpt}</p>
                                        <div className="flex items-center text-xs text-muted-foreground">
                                            <Calendar className="w-3 h-3 mr-1.5" />
                                            <span>{new Date(mainArticle.created_at).toLocaleDateString()}</span>
                                        </div>
                                    </div>
                                </div>
                            </motion.div>

                            <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                                {otherArticles.map((article, index) => (
                                    <Link to={`/news/${article.slug}`} key={article.id}>
                                        <motion.div 
                                            className="glass-effect rounded-2xl overflow-hidden group h-full flex flex-col"
                                            initial={{ opacity: 0, y: 20 }}
                                            animate={{ opacity: 1, y: 0 }}
                                            transition={{ delay: (index + 1) * 0.1 }}
                                            whileHover={{ y: -5 }}
                                        >
                                            <div className="overflow-hidden h-48">
                                                <img
                                                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                                                    alt={article.title}
                                                    src={(article.image_urls && article.image_urls[0]) || getGameImage(article.game_related)}
                                                />
                                            </div>
                                            <div className="p-6 flex flex-col flex-grow">
                                                <p className="text-sm text-primary font-semibold mb-1">{article.category}</p>
                                                <h2 className="text-xl font-bold mb-2 truncate">{article.title}</h2>
                                                <p className="text-muted-foreground text-sm mb-4 flex-grow">{article.excerpt}</p>
                                                <div className="flex justify-between items-center mt-auto">
                                                    <span className="text-xs text-muted-foreground">{new Date(article.created_at).toLocaleDateString()}</span>
                                                    <span className="text-sm font-semibold text-primary group-hover:underline">Leer más →</span>
                                                </div>
                                            </div>
                                        </motion.div>
                                    </Link>
                                ))}
                            </div>
                        </div>
                    ) : (
                        <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }} className="text-center py-16 glass-effect rounded-2xl">
                            <Newspaper className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
                            <h3 className="text-xl font-semibold text-muted-foreground mb-2">No hay noticias publicadas</h3>
                            <p className="text-sm text-muted-foreground">Vuelve más tarde para enterarte de las últimas novedades.</p>
                        </motion.div>
                    )}
                </main>
            </div>
        </div>
        </>
    );
};

export default News;