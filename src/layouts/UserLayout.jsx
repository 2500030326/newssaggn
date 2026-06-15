import { useEffect } from 'react';
import { Outlet } from 'react-router-dom';
import Navbar from '../components/Navbar';
import ParticleBackground from '../components/ParticleBackground';
import FloatingChatbot from '../components/FloatingChatbot';

const UserLayout = () => {
  useEffect(() => {
    document.documentElement.classList.add('dark-mode');
    document.documentElement.classList.remove('light-mode');
  }, []);

  return (
    <div className="min-h-screen overflow-x-hidden dark-mode">
      <ParticleBackground />
      <Navbar />
      <div className="pt-24 md:pt-28">
        <main className="mx-auto min-w-0 max-w-[1600px] px-4 pb-32 md:px-6">
          <Outlet />
        </main>
      </div>
      <FloatingChatbot />
    </div>
  );
};

export default UserLayout;
