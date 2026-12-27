import React, { lazy, Suspense } from 'react';
import Navbar from '../components/Navbar';
import { Outlet } from 'react-router-dom';
import Footer from '../components/Footer';
import Stage3D from '../components/Stage3D/Stage3D';
import useCardTilt from '../components/Stage3D/useCardTilt';

// Chat widget is not needed for first paint — load it as a separate chunk
const ChatBot = lazy(() => import('../components/ChatBot/ChatBot'));

const MainLayout = () => {
    useCardTilt();
    return (
        <div>
            <Stage3D />
            <header>
                <Navbar></Navbar>
            </header>
            <main className='max-w-[96rem] mx-auto min-h-screen pt-26'>
                <Outlet></Outlet>
            </main>
            <footer>
                <Footer></Footer>
            </footer>
            <Suspense fallback={null}>
                <ChatBot />
            </Suspense>
        </div>
    );
};

export default MainLayout;
