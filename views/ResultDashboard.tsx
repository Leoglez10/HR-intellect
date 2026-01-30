
import React, { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Analisis, EstadoCriterio } from '../types';

interface ResultDashboardProps {
  getAnalysis: (id: string) => Analisis | undefined;
}

const ResultDashboard: React.FC<ResultDashboardProps> = ({ getAnalysis }) => {
  const { id } = useParams<{ id: string }>();
  const analysis = getAnalysis(id || '') as any; // Casting to any for the new fields
  const [showEvidence, setShowEvidence] = useState(false);

  if (!analysis) {
    return (
      <div className="text-center py-20 animate-in fade-in duration-500">
        <div className="w-20 h-20 bg-slate-100 rounded-full flex items-center justify-center mx-auto mb-6">
          <i className="fas fa-ghost text-3xl text-slate-300"></i>
        </div>
        <h2 className="text-2xl font-bold text-slate-900">Análisis no encontrado</h2>
        <Link to="/" className="text-indigo-600 font-bold hover:underline mt-4 inline-block uppercase text-xs tracking-widest">Volver al centro de mando</Link>
      </div>
    );
  }

  const radarPoints = analysis.puntosDeRadar || { tecnico: 50, experiencia: 50, estabilidad: 50, potencial: 50 };

  return (
    <div className="max-w-6xl mx-auto space-y-10 pb-32 animate-in fade-in slide-in-from-bottom-6 duration-700">
      
      {/* 👑 Main Header & Verdict Card */}
      <section className="relative">
        <div className="absolute -inset-4 bg-gradient-to-r from-indigo-500/10 to-violet-500/10 blur-3xl rounded-[3rem] -z-10"></div>
        
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
          {/* Candidate Profile */}
          <div className="lg:col-span-2 bg-white border border-slate-200 rounded-[2.5rem] p-10 shadow-xl shadow-slate-200/50 flex flex-col justify-between">
            <div className="space-y-6">
              <div className="flex items-center justify-between">
                <span className="px-4 py-1.5 bg-indigo-600 text-white rounded-full text-[10px] font-black uppercase tracking-[0.2em]">
                  {analysis.arquetipoCandidato}
                </span>
                <span className="text-slate-400 text-xs font-bold uppercase tracking-widest">
                  Analizado: {new Date(analysis.createdAt).toLocaleDateString()}
                </span>
              </div>
              <div>
                <h1 className="text-5xl font-black text-slate-900 tracking-tight mb-2">{analysis.candidatoNombre}</h1>
                <p className="text-2xl text-slate-500 font-medium leading-tight">
                  Evaluado para <span className="text-indigo-600 font-black">{analysis.nombrePuestoUsado}</span>
                </p>
              </div>
              <div className="bg-slate-50 rounded-3xl p-6 border border-slate-100 relative">
                <i className="fas fa-quote-left absolute -top-3 -left-1 text-slate-200 text-4xl"></i>
                <p className="text-slate-700 text-lg font-medium italic leading-relaxed">
                  "{analysis.veredictoConversacional}"
                </p>
              </div>
            </div>
            
            <div className="mt-8 flex items-center space-x-6">
              <div className={`px-6 py-3 rounded-2xl font-black text-sm uppercase tracking-widest flex items-center shadow-lg ${
                analysis.recomendacion === 'A entrevista' ? 'bg-emerald-500 text-white shadow-emerald-200' :
                analysis.recomendacion === 'A entrevista con reservas' ? 'bg-amber-500 text-white shadow-amber-200' :
                'bg-slate-500 text-white shadow-slate-200'
              }`}>
                <i className="fas fa-user-check mr-3"></i>
                {analysis.recomendacion}
              </div>
              <div className="flex items-center space-x-2">
                 <div className="flex -space-x-2">
                   {[1,2,3].map(i => <div key={i} className="w-8 h-8 rounded-full border-2 border-white bg-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-500 uppercase">AI</div>)}
                 </div>
                 <span className="text-xs font-bold text-slate-400">Verificado por HR Intellect</span>
              </div>
            </div>
          </div>

          {/* Match Score & Radar */}
          <div className="bg-slate-900 rounded-[2.5rem] p-10 text-white shadow-2xl flex flex-col justify-center items-center text-center">
            <div className="w-full flex flex-col items-center">
              <p className="text-slate-400 font-black uppercase tracking-[0.2em] text-[10px] mb-8">Nivel de Afinidad</p>
              <div className="relative inline-flex items-center justify-center w-full">
                {/* SVG Mejorado con Viewbox para centrado perfecto sin recortes */}
                <svg className="w-48 h-48 transform -rotate-90 overflow-visible" viewBox="0 0 100 100">
                  <circle 
                    className="text-slate-800" 
                    strokeWidth="10" 
                    stroke="currentColor" 
                    fill="transparent" 
                    r="42" 
                    cx="50" 
                    cy="50" 
                  />
                  <circle 
                    className="text-indigo-500 transition-all duration-1000 ease-out" 
                    strokeWidth="10" 
                    strokeDasharray="263.89" 
                    strokeDashoffset={263.89 - (263.89 * analysis.matchGeneral) / 100} 
                    strokeLinecap="round" 
                    stroke="currentColor" 
                    fill="transparent" 
                    r="42" 
                    cx="50" 
                    cy="50" 
                  />
                </svg>
                <div className="absolute inset-0 flex items-center justify-center">
                   <span className="text-5xl font-black leading-none">{analysis.matchGeneral}<span className="text-xl text-indigo-400 ml-0.5">%</span></span>
                </div>
              </div>
            </div>

            <div className="w-full grid grid-cols-2 gap-4 mt-12">
               <div className="text-left space-y-1">
                 <p className="text-[9px] font-black text-slate-500 uppercase">Técnico</p>
                 <div className="h-1 bg-slate-800 rounded-full overflow-hidden"><div className="h-full bg-blue-400" style={{width: `${radarPoints.tecnico}%`}}></div></div>
               </div>
               <div className="text-left space-y-1">
                 <p className="text-[9px] font-black text-slate-500 uppercase">Estabilidad</p>
                 <div className="h-1 bg-slate-800 rounded-full overflow-hidden"><div className="h-full bg-emerald-400" style={{width: `${radarPoints.estabilidad}%`}}></div></div>
               </div>
               <div className="text-left space-y-1">
                 <p className="text-[9px] font-black text-slate-500 uppercase">Experiencia</p>
                 <div className="h-1 bg-slate-800 rounded-full overflow-hidden"><div className="h-full bg-amber-400" style={{width: `${radarPoints.experiencia}%`}}></div></div>
               </div>
               <div className="text-left space-y-1">
                 <p className="text-[9px] font-black text-slate-500 uppercase">Potencial</p>
                 <div className="h-1 bg-slate-800 rounded-full overflow-hidden"><div className="h-full bg-violet-400" style={{width: `${radarPoints.potencial}%`}}></div></div>
               </div>
            </div>
          </div>
        </div>
      </section>

      {/* 🚀 Insights Tácticos */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Luz Verde */}
        <div className="space-y-6">
          <h3 className="text-xl font-black text-slate-900 flex items-center uppercase tracking-widest text-xs px-4">
            <i className="fas fa-rocket mr-3 text-emerald-500"></i> Por qué deberías contratarlo
          </h3>
          <div className="space-y-4">
            {analysis.fortalezas.map((f: any, i: number) => (
              <div key={i} className="bg-white border-l-8 border-l-emerald-500 border border-slate-200 p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow group">
                <h4 className="font-black text-slate-900 mb-2 text-lg">{f.item}</h4>
                <p className="text-slate-600 text-sm leading-relaxed mb-4">{f.porqueImporta}</p>
                <div className="flex items-start bg-emerald-50 p-4 rounded-xl border border-emerald-100">
                  <i className="fas fa-check text-emerald-600 mt-1 mr-3 text-xs"></i>
                  <p className="text-[11px] text-emerald-800 font-bold italic">"{f.evidencia}"</p>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Riesgos Críticos */}
        <div className="space-y-6">
          <h3 className="text-xl font-black text-slate-900 flex items-center uppercase tracking-widest text-xs px-4">
            <i className="fas fa-skull-crossbones mr-3 text-rose-500"></i> Señales de Alerta
          </h3>
          <div className="space-y-4">
            {analysis.riesgosCriticos.map((r: any, i: number) => (
              <div key={i} className="bg-white border-l-8 border-l-rose-500 border border-slate-200 p-6 rounded-2xl shadow-sm hover:shadow-md transition-shadow">
                <h4 className="font-black text-slate-900 mb-2 text-lg">{r.riesgo}</h4>
                <p className="text-rose-600 text-sm font-bold leading-relaxed mb-4 uppercase tracking-tighter">Consecuencia: {r.consecuencia}</p>
                <div className="flex items-start bg-rose-50 p-4 rounded-xl border border-rose-100">
                  <i className="fas fa-search text-rose-600 mt-1 mr-3 text-xs"></i>
                  <p className="text-[11px] text-rose-800 font-medium italic">"{r.evidencia}"</p>
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* 🧩 Checklist & Quality */}
      <section className="bg-slate-50 rounded-[3rem] p-10 border border-slate-200 grid grid-cols-1 lg:grid-cols-3 gap-10">
        <div className="lg:col-span-2 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
            <div className="space-y-4">
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Checklist Obligatorio</h4>
              <div className="space-y-2">
                {analysis.checklistObligatorios.map((c: any, i: number) => (
                  <div key={i} className="flex items-center space-x-3 bg-white p-3 rounded-xl border border-slate-200">
                    {c.estado === 'cumple' ? <i className="fas fa-check-circle text-emerald-500"></i> : <i className="fas fa-times-circle text-rose-400"></i>}
                    <span className={`text-xs font-bold ${c.estado === 'cumple' ? 'text-slate-800' : 'text-slate-400 line-through'}`}>{c.item}</span>
                  </div>
                ))}
              </div>
            </div>
            <div className="space-y-4">
              <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em]">Bonus Deseables</h4>
              <div className="space-y-2">
                {analysis.checklistDeseables.map((c: any, i: number) => (
                  <div key={i} className="flex items-center space-x-3 bg-white p-3 rounded-xl border border-slate-200">
                    {c.estado === 'cumple' ? <i className="fas fa-star text-amber-500"></i> : <i className="fas fa-circle text-slate-100"></i>}
                    <span className="text-xs font-bold text-slate-600">{c.item}</span>
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>

        <div className="bg-white rounded-3xl p-8 border border-slate-200 space-y-6 shadow-lg shadow-slate-200/20">
          <h4 className="text-[10px] font-black text-slate-400 uppercase tracking-[0.2em] text-center">Calidad de Información</h4>
          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col items-center p-4 rounded-2xl bg-slate-50 border border-slate-100">
               <span className="text-2xl mb-1">{analysis.calidadCV.claridadFechas}</span>
               <span className="text-[8px] font-black text-slate-400 uppercase">Fechas</span>
            </div>
            <div className="flex flex-col items-center p-4 rounded-2xl bg-slate-50 border border-slate-100">
               <span className="text-2xl mb-1">{analysis.calidadCV.logrosCuantificables}</span>
               <span className="text-[8px] font-black text-slate-400 uppercase">Logros</span>
            </div>
            <div className="flex flex-col items-center p-4 rounded-2xl bg-slate-50 border border-slate-100">
               <span className="text-2xl mb-1">{analysis.calidadCV.consistenciaHistorial}</span>
               <span className="text-[8px] font-black text-slate-400 uppercase">Consistencia</span>
            </div>
            <div className="flex flex-col items-center p-4 rounded-2xl bg-slate-50 border border-slate-100">
               <span className="text-2xl mb-1">{analysis.calidadCV.periodosSinDetalle}</span>
               <span className="text-[8px] font-black text-slate-400 uppercase">Lagunas</span>
            </div>
          </div>
        </div>
      </section>

      {/* 🎯 Killer Questions */}
      <section className="bg-indigo-900 rounded-[3rem] p-12 text-white shadow-2xl relative overflow-hidden">
        <div className="absolute top-0 right-0 p-12 opacity-10">
           <i className="fas fa-microphone-lines text-[10rem]"></i>
        </div>
        <div className="relative z-10 space-y-8">
          <div className="text-center md:text-left">
            <h3 className="text-3xl font-black mb-2">Preguntas "Killer" para la entrevista</h3>
            <p className="text-indigo-200 font-medium">Usa estas preguntas para validar las lagunas o debilidades detectadas.</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            {analysis.killerQuestions.map((q: string, i: number) => (
              <div key={i} className="bg-white/10 backdrop-blur-md border border-white/10 p-6 rounded-2xl flex items-start space-x-4 hover:bg-white/20 transition-colors">
                <span className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center font-black shrink-0 shadow-lg">
                  {i + 1}
                </span>
                <p className="text-lg font-bold leading-tight pt-1">{q}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Auditable Data */}
      <div className="pt-10 flex flex-col items-center space-y-6">
        <button 
          onClick={() => setShowEvidence(!showEvidence)}
          className="text-slate-400 hover:text-indigo-600 font-black text-[10px] uppercase tracking-[0.3em] transition-all flex items-center"
        >
          {showEvidence ? 'Ocultar evidencia técnica' : 'Ver evidencia técnica extraída'}
          <i className={`fas fa-chevron-${showEvidence ? 'up' : 'down'} ml-3`}></i>
        </button>
        {showEvidence && (
          <div className="w-full max-w-4xl space-y-3 animate-in slide-in-from-top-4 duration-500">
            {analysis.evidenciaUtilizada.map((text: string, i: number) => (
              <div key={i} className="bg-white p-4 rounded-xl border border-slate-200 text-xs font-mono text-slate-500 flex items-start">
                <i className="fas fa-terminal mr-4 mt-1 opacity-20"></i>
                <span className="break-all">{text}</span>
              </div>
            ))}
          </div>
        )}
      </div>

      {/* Toolbar Simplificado */}
      <div className="fixed bottom-10 left-1/2 -translate-x-1/2 bg-slate-900/90 backdrop-blur-xl border border-white/10 px-10 py-5 rounded-full shadow-2xl flex items-center z-50">
        <Link to="/" className="text-slate-400 hover:text-white font-black text-xs uppercase tracking-[0.2em] transition-all flex items-center">
          <i className="fas fa-times-circle mr-3"></i>
          Cerrar Dashboard
        </Link>
      </div>
    </div>
  );
};

export default ResultDashboard;
