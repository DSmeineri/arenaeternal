import React from 'react';
import { Helmet } from 'react-helmet-async';
import { useLocation } from 'react-router-dom';

const Seo = ({ title, description, keywords, image, type = 'website' }) => {
  const location = useLocation();
  const defaultTitle = 'Arena Eternal - Tu Campo de Batalla de Esports';
  const defaultDescription = 'La plataforma definitiva para crear, administrar y participar en torneos de esports. Gestiona equipos, perfiles y compite por premios increíbles.';
  const defaultKeywords = 'torneos, esports, gaming, competiciones, Valorant, League of Legends, Mobile Legends, Arena Eternal, premios, equipos gamer';
  const siteUrl = 'https://www.arenaeternal.com'; 
  const defaultImage = 'https://ogcdn.net/2ffa0e67-4604-4a52-b83e-ab9e43921c8c/v1/ARENAETERNAL.COM/CREA%20TU%20LEYENDA%20Y%20COMPITE%20POR%20DINERO%20REAL/https%3A%2F%2Fopengraph.b-cdn.net%2Fproduction%2Fimages%2F5d700660-4c1d-4559-8f79-a13d4dc9b64a.png%3Ftoken%3D7v7TiTWBbY6chWSdHzBeLRMRum4kZT0FhmiCd_j2ckE%26height%3D1200%26width%3D1200%26expires%3D33289292718/%23000000/og.png'; 

  const seo = {
    title: title || defaultTitle,
    description: description || defaultDescription,
    keywords: keywords || defaultKeywords,
    image: image || defaultImage,
    url: `${siteUrl}${location.pathname}`,
  };

  return (
    <Helmet>
      <title>{seo.title}</title>
      <meta name="description" content={seo.description} />
      <meta name="keywords" content={seo.keywords} />
      <link rel="canonical" href={seo.url} />

      {/* Open Graph / Facebook */}
      <meta property="og:type" content={type} />
      <meta property="og:url" content={seo.url} />
      <meta property="og:title" content={seo.title} />
      <meta property="og:description" content={seo.description} />
      <meta property="og:image" content={seo.image} />
      <meta property="og:image:width" content="1200" />
      <meta property="og:image:height" content="630" />

      {/* Twitter */}
      <meta property="twitter:card" content="summary_large_image" />
      <meta property="twitter:url" content={seo.url} />
      <meta property="twitter:title" content={seo.title} />
      <meta property="twitter:description" content={seo.description} />
      <meta property="twitter:image" content={seo.image} />
    </Helmet>
  );
};

export default Seo;