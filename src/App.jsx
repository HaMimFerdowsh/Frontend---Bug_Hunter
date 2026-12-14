import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import EditorPage from './pages/EditorPage';
import HowItWorksPage from './pages/HowItWorksPage';
import CommonBugsPage from './pages/CommonBugsPage';
import AboutPage from './pages/AboutPage';
import FaqPage from './pages/FaqPage';
import NotFoundPage from './pages/NotFoundPage';

export default function App() {
  return (
    <BrowserRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<EditorPage />} />
          <Route path="/how-it-works" element={<HowItWorksPage />} />
          <Route path="/common-bugs" element={<CommonBugsPage />} />
          <Route path="/about" element={<AboutPage />} />
          <Route path="/faq" element={<FaqPage />} />
          <Route path="*" element={<NotFoundPage />} />
        </Routes>
      </Layout>
    </BrowserRouter>
  );
}
