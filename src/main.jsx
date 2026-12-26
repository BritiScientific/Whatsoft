import { createRoot } from 'react-dom/client';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { lazy, Suspense } from 'react';
import Site from './site/Site.jsx';
import './styles.css';
import { api } from './api.js';
import { applyTheme } from './theme.js';

api('/site').then(({ site }) => applyTheme(site?.accentColor)).catch(() => {});

const Portal = lazy(() => import('./portal/Portal.jsx'));

createRoot(document.getElementById('root')).render(
  <BrowserRouter>
    <Suspense fallback={<div className="loading">Loading…</div>}>
      <Routes>
        <Route path="/portal/*" element={<Portal />} />
        <Route path="/*" element={<Site />} />
      </Routes>
    </Suspense>
  </BrowserRouter>,
);
