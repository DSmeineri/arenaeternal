import React, { useEffect, useState } from 'react';
import { Outlet, useLocation } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';

const MainLayout = () => {
  const location = useLocation();
  const [backgroundClass, setBackgroundClass] = useState('main-background');
  
  const noAdsRoutes = ['/admin', '/settings'];
  const profileRoutes = ['/profile', '/team'];

  useEffect(() => {
    if (profileRoutes.some(route => location.pathname.startsWith(route))) {
      setBackgroundClass('profile-background');
    } else {
      setBackgroundClass('main-background');
    }
  }, [location.pathname]);

  const showAds = !noAdsRoutes.some(route => location.pathname.startsWith(route)) && !profileRoutes.some(route => location.pathname.startsWith(route));

  return (
    <div className={`flex flex-col min-h-screen text-foreground ${backgroundClass}`}>
      <Navbar />
      <div className="flex-grow container mx-auto flex">
        {showAds && <aside className="w-48 hidden lg:block p-4"> {/* Left Ad Space */} </aside>}
        <main className="flex-grow">
          <Outlet />
        </main>
        {showAds && <aside className="w-48 hidden lg:block p-4"> {/* Right Ad Space */} </aside>}
      </div>
      <Footer />
    </div>
  );
};

export default MainLayout;