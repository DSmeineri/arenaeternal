import React from 'react';
import { Link } from 'react-router-dom';
import { FaYoutube, FaTwitter, FaFacebook, FaInstagram, FaTwitch, FaTiktok } from 'react-icons/fa';

const socialLinks = [
  { href: "https://www.youtube.com/@arenaeternal", icon: FaYoutube, name: "Youtube" },
  { href: "https://x.com/Arenaeternal", icon: FaTwitter, name: "Twitter" },
  { href: "https://www.facebook.com/profile.php?id=61578039330700", icon: FaFacebook, name: "Facebook" },
  { href: "https://www.instagram.com/arenaeternaltorneos/", icon: FaInstagram, name: "Instagram" },
  { href: "https://www.twitch.tv/arenaeternal", icon: FaTwitch, name: "Twitch" },
  { href: "https://www.tiktok.com/@arenaeternal0", icon: FaTiktok, name: "Tiktok" },
];

const Footer = () => {
  return (
    <footer className="bg-background/50 border-t mt-12">
      <div className="max-w-7xl mx-auto py-8 px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-4">
            <Link to="/" className="flex items-center space-x-2">
              <img src="https://horizons-cdn.hostinger.com/78d93af2-ca12-4f30-9c1b-7e7042b1b100/5a392f5389c04e010f2d3a5fd13e2bbf.png" alt="Arena Eternal Logo" className="h-10 w-auto" />
              <span className="text-xl font-bold text-heading-foreground">Arena Eternal</span>
            </Link>
            <p className="text-sm text-muted-foreground">Crea tu leyenda. La plataforma definitiva para torneos de esports.</p>
          </div>
          
          <div className="grid grid-cols-2 gap-8">
            <div>
              <p className="font-semibold text-heading-foreground">Navegación</p>
              <ul className="mt-4 space-y-2">
                <li><Link to="/tournaments" className="text-muted-foreground hover:text-primary">Torneos</Link></li>
                <li><Link to="/teams" className="text-muted-foreground hover:text-primary">Equipos</Link></li>
                <li><Link to="/about" className="text-muted-foreground hover:text-primary">Sobre Nosotros</Link></li>
              </ul>
            </div>
            <div>
              <p className="font-semibold text-heading-foreground">Legal</p>
              <ul className="mt-4 space-y-2">
                <li><Link to="/terms" className="text-muted-foreground hover:text-primary">Términos y Condiciones</Link></li>
                <li><Link to="/contact" className="text-muted-foreground hover:text-primary">Contacto</Link></li>
              </ul>
            </div>
          </div>

          <div>
            <p className="font-semibold text-heading-foreground">Síguenos</p>
            <div className="flex space-x-4 mt-4">
              {socialLinks.map(social => (
                <a key={social.name} href={social.href} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors duration-300">
                  <social.icon className="w-6 h-6" />
                </a>
              ))}
            </div>
          </div>
        </div>

        <div className="mt-8 border-t pt-4 text-center text-sm text-muted-foreground">
          <p>&copy; {new Date().getFullYear()} Arena Eternal. Todos los derechos reservados.</p>
        </div>
      </div>
    </footer>
  );
};

export default Footer;