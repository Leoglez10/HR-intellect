
import React, { useState, useEffect } from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Home from './views/Home';
import Profiles from './views/Profiles';
import Analyze from './views/Analyze';
import ResultDashboard from './views/ResultDashboard';
import { AppState, PerfilDePuesto, Analisis } from './types';

const STORAGE_KEY = 'hr_intellect_app_state';

const App: React.FC = () => {
  const [state, setState] = useState<AppState>(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    return saved ? JSON.parse(saved) : { perfiles: [], analisis: [] };
  });

  useEffect(() => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(state));
  }, [state]);

  const savePerfil = (perfil: PerfilDePuesto) => {
    setState(prev => {
      const exists = prev.perfiles.find(p => p.id === perfil.id);
      if (exists) {
        return {
          ...prev,
          perfiles: prev.perfiles.map(p => p.id === perfil.id ? perfil : p)
        };
      }
      return {
        ...prev,
        perfiles: [...prev.perfiles, perfil]
      };
    });
  };

  const deletePerfil = (id: string) => {
    setState(prev => ({
      ...prev,
      perfiles: prev.perfiles.filter(p => p.id !== id)
    }));
  };

  const addAnalysis = (analysis: Analisis) => {
    setState(prev => ({
      ...prev,
      analisis: [analysis, ...prev.analisis]
    }));
  };

  return (
    <HashRouter>
      <Layout>
        <Routes>
          <Route path="/" element={<Home recentAnalyses={state.analisis} />} />
          <Route path="/perfiles" element={<Profiles perfiles={state.perfiles} onSave={savePerfil} onDelete={deletePerfil} />} />
          <Route path="/analizar" element={<Analyze perfiles={state.perfiles} onAnalysisComplete={addAnalysis} />} />
          <Route path="/resultado/:id" element={<ResultDashboard getAnalysis={(id) => state.analisis.find(a => a.id === id)} />} />
        </Routes>
      </Layout>
    </HashRouter>
  );
};

export default App;
