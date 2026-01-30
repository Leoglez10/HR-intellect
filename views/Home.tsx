
import React from 'react';
import { Link } from 'react-router-dom';
import { Analisis } from '../types';

interface HomeProps {
  recentAnalyses: Analisis[];
}

const Home: React.FC<HomeProps> = ({ recentAnalyses }) => {
  return (
    <div className="space-y-12 animate-in fade-in duration-500">
      <div className="text-center max-w-2xl mx-auto space-y-4">
        <h1 className="text-4xl font-extrabold text-slate-900 tracking-tight sm:text-5xl">
          Análisis de Talento <span className="text-indigo-600">Inteligente</span>
        </h1>
        <p className="text-lg text-slate-600">
          Transforma CVs complejos en dashboards accionables basados en evidencia real. Optimiza tu proceso de selección sin perder el toque humano.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        <Link
          to="/analizar"
          className="group relative bg-white p-8 rounded-2xl shadow-sm border border-slate-200 hover:border-indigo-500 transition-all hover:shadow-md"
        >
          <div className="flex items-center space-x-4">
            <div className="bg-indigo-50 p-4 rounded-xl group-hover:bg-indigo-600 transition-colors">
              <i className="fas fa-file-arrow-up text-2xl text-indigo-600 group-hover:text-white"></i>
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900">Analizar CV</h3>
              <p className="text-slate-500">Carga un PDF y compáralo con un perfil de puesto en segundos.</p>
            </div>
          </div>
        </Link>

        <Link
          to="/perfiles"
          className="group relative bg-white p-8 rounded-2xl shadow-sm border border-slate-200 hover:border-violet-500 transition-all hover:shadow-md"
        >
          <div className="flex items-center space-x-4">
            <div className="bg-violet-50 p-4 rounded-xl group-hover:bg-violet-600 transition-colors">
              <i className="fas fa-briefcase text-2xl text-violet-600 group-hover:text-white"></i>
            </div>
            <div>
              <h3 className="text-xl font-bold text-slate-900">Perfiles de Puesto</h3>
              <p className="text-slate-500">Administra tus requisitos y criterios de búsqueda reutilizables.</p>
            </div>
          </div>
        </Link>
      </div>

      {recentAnalyses.length > 0 && (
        <div className="space-y-6">
          <div className="flex items-center justify-between">
            <h2 className="text-2xl font-bold text-slate-900">Últimos Análisis</h2>
            <span className="text-sm text-slate-500">{recentAnalyses.length} registros</span>
          </div>
          <div className="bg-white shadow-sm border border-slate-200 rounded-xl overflow-hidden">
            <ul className="divide-y divide-slate-200">
              {recentAnalyses.slice(0, 5).map((analysis) => (
                <li key={analysis.id} className="p-4 hover:bg-slate-50 transition-colors">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center space-x-3">
                      <div className="w-10 h-10 rounded-full bg-slate-100 flex items-center justify-center text-slate-600 font-bold uppercase">
                        {analysis.candidatoNombre[0] !== 'N' ? analysis.candidatoNombre[0] : '?'}
                      </div>
                      <div>
                        <h4 className="font-semibold text-slate-900">{analysis.candidatoNombre}</h4>
                        <p className="text-sm text-slate-500">{analysis.nombrePuestoUsado}</p>
                      </div>
                    </div>
                    <div className="flex items-center space-x-4">
                      <div className="text-right">
                        <div className="text-sm font-bold text-indigo-600">{analysis.matchGeneral}% Match</div>
                        <div className="text-xs text-slate-400">{new Date(analysis.createdAt).toLocaleDateString()}</div>
                      </div>
                      <Link 
                        to={`/resultado/${analysis.id}`} 
                        className="p-2 text-slate-400 hover:text-indigo-600"
                      >
                        <i className="fas fa-chevron-right"></i>
                      </Link>
                    </div>
                  </div>
                </li>
              ))}
            </ul>
          </div>
        </div>
      )}
    </div>
  );
};

export default Home;
