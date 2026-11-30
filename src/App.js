import React, { useEffect } from 'react';
import './App.css';
import { BrowserRouter as Router, Routes, Route, Navigate, useLocation } from "react-router-dom";
import { AnimatePresence } from "framer-motion";
import Layout from './components/Layout';
import PortfolioChatbot from './components/PortfolioChatbot';
import Home from './pages/Home';
import Projects from './pages/Projects';
import About from './pages/About';
import Research from './pages/Research';
import Experience from './pages/Experience';
import Blog from './pages/Blog';
import BlogPost from './pages/BlogPost';

const isProduction = process.env.NODE_ENV === 'production';

function AppContent() {
  const location = useLocation();
  useEffect(() => { window.scrollTo(0, 0); }, [location.pathname]);
  // D8 die cursor ("D8 Red 1.cur" by Sharky Overlord, public domain, rw-designer.com)
  useEffect(() => {
    document.documentElement.style.setProperty('--cursor', `url(${process.env.PUBLIC_URL}/cursors/d8-red.cur) 0 0, auto`);
  }, []);

  return (
    <Layout>
      <AnimatePresence mode="wait">
        <Routes location={location} key={location.pathname}>
          <Route path="/" element={<Home />} />
          <Route path="/work" element={<Experience />} />
          <Route path="/projects" element={<Projects />} />
          <Route path="/research" element={<Research />} />
          <Route path="/blog" element={<Blog />} />
          <Route path="/blog/:slug" element={<BlogPost />} />
          <Route path="/about" element={<About />} />
          <Route path="*" element={<Navigate to="/" replace />} />
        </Routes>
      </AnimatePresence>
      <PortfolioChatbot />
    </Layout>
  );
}

function App() {
  return (
    <Router {...(isProduction && { basename: '/Personal_Website' })}>
      <AppContent />
    </Router>
  );
}

export default App;
