
import React, { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { PerfilDePuesto, Analisis } from '../types';
import { analyzeCV } from '../services/geminiService';

// Removed conflicting declare global block for window.aistudio as it is pre-configured in the environment.

interface AnalyzeProps {
  perfiles: PerfilDePuesto[];
  onAnalysisComplete: (analysis: Analisis) => void;
}

const statusMessages = [
  "Iniciando motor de IA...",
  "Escaneando estructura del PDF...",
  "Extrayendo historial profesional...",
  "Buscando evidencias de experiencia...",
  "Contrastando con requisitos del puesto...",
  "Evaluando calidad del currículum...",
  "Detectando habilidades técnicas...",
  "Generando dashboard de resultados..."
];

const Analyze: React.FC<AnalyzeProps> = ({ perfiles, onAnalysisComplete }) => {
  const navigate = useNavigate();
  const [step, setStep] = useState(1);
  const [useProfile, setUseProfile] = useState(true);
  const [selectedProfileId, setSelectedProfileId] = useState('');
  const [customJobName, setCustomJobName] = useState('');
  const [file, setFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [error, setError] = useState('');
  const [dragActive, setDragActive] = useState(false);
  const [currentStatusIndex, setCurrentStatusIndex] = useState(0);

  useEffect(() => {
    let interval: number;
    if (isAnalyzing) {
      interval = window.setInterval(() => {
        setCurrentStatusIndex((prev) => (prev + 1) % statusMessages.length);
      }, 2500);
    }
    return () => clearInterval(interval);
  }, [isAnalyzing]);

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const f = e.target.files?.[0];
    if (f && f.type === 'application/pdf') {
      setFile(f);
      setError('');
    } else {
      setError('Por favor, selecciona un archivo PDF válido.');
    }
  };

  const fileToBase64 = (file: File): Promise<string> => {
    return new Promise((resolve, reject) => {
      const reader = new FileReader();
      reader.readAsDataURL(file);
      reader.onload = () => resolve((reader.result as string).split(',')[1]);
      reader.onerror = error => reject(error);
    });
  };

  const handleAnalyze = async () => {
    if (!file) { setError('Debes subir un archivo PDF.'); return; }
    
    let jobName = '';
    let profile: PerfilDePuesto | null = null;

    if (useProfile) {
      profile = perfiles.find(p => p.id === selectedProfileId) || null;
      if (!profile) { setError('Selecciona un perfil de puesto.'); return; }
      jobName = profile.nombrePuesto;
    } else {
      if (!customJobName.trim()) { setError('Ingresa el nombre del puesto.'); return; }
      jobName = customJobName;
    }

    // Access window.aistudio via type casting to avoid declaration conflicts.
    const aistudio = (window as any).aistudio;

    try {
      if (aistudio) {
        const hasKey = await aistudio.hasSelectedApiKey();
        if (!hasKey) await aistudio.openSelectKey();
      }
    } catch (e) { console.warn("Error API Key:", e); }

    setIsAnalyzing(true);
    setError('');

    try {
      const pdfBase64 = await fileToBase64(file);
      const partialAnalysis = await analyzeCV(pdfBase64, jobName, profile);
      const fullAnalysis: Analisis = { ...partialAnalysis as Analisis, id: Math.random().toString(36).substr(2, 9) };
      onAnalysisComplete(fullAnalysis);
      navigate(`/resultado/${fullAnalysis.id}`);
    } catch (err: any) {
      const errorMsg = err?.message || '';
      if (errorMsg.includes("Requested entity was not found")) {
        setError('Configuración expirada. Por favor, vuelve a seleccionar tu API Key.');
        if (aistudio) await aistudio.openSelectKey();
      } else {
        setError(`Error: ${err.message || 'Intenta de nuevo más tarde.'}`);
      }
    } finally { setIsAnalyzing(false); }
  };

  const nextStep = () => {
    if (step === 1) {
      if (useProfile && !selectedProfileId) { setError('Selecciona un perfil.'); return; }
      if (!useProfile && !customJobName) { setError('Indica el nombre del puesto.'); return; }
    }
    setError('');
    setStep(step + 1);
  };

  const prevStep = () => { setError(''); setStep(step - 1); };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault(); e.stopPropagation();
    setDragActive(e.type === "dragenter" || e.type === "dragover");
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault(); e.stopPropagation(); setDragActive(false);
    if (e.dataTransfer.files?.[0]?.type === 'application/pdf') {
      setFile(e.dataTransfer.files[0]);
      setError('');
    } else { setError('Solo se aceptan archivos PDF.'); }
  };

  return (
    <div className="max-w-5xl mx-auto space-y-10 animate-in fade-in duration-700">
      {/* Barra de progreso visual */}
      <div className="max-w-xs mx-auto mb-12">
        <div className="flex items-center justify-between mb-2">
          {[1, 2, 3].map((s) => (
            <div key={s} className={`w-10 h-10 rounded-full flex items-center justify-center font-bold transition-all duration-500 ${
              step >= s ? 'bg-indigo-600 text-white' : 'bg-slate-200 text-slate-500'
            }`}>
              {step > s ? <i className="fas fa-check"></i> : s}
            </div>
          ))}
        </div>
        <div className="h-1 bg-slate-200 rounded-full relative">
          <div 
            className="h-full bg-indigo-600 transition-all duration-500 rounded-full" 
            style={{ width: `${((step - 1) / 2) * 100}%` }}
          ></div>
        </div>
      </div>

      <div className="bg-white shadow-2xl shadow-slate-200/60 border border-slate-200 rounded-[2.5rem] overflow-hidden relative">
        {/* Loading Overlay Mejorado */}
        {isAnalyzing && (
          <div className="absolute inset-0 z-50 bg-white/95 backdrop-blur-md flex flex-col items-center justify-center p-12 text-center animate-in fade-in duration-500">
            <div className="relative mb-16 scale-125">
              <div className="w-24 h-24 border-8 border-indigo-50 rounded-full"></div>
              <div className="absolute inset-0 w-24 h-24 border-t-8 border-indigo-600 rounded-full animate-spin"></div>
              <div className="absolute inset-2 bg-white rounded-full flex items-center justify-center shadow-lg">
                <i className="fas fa-microchip text-indigo-600 text-3xl animate-pulse"></i>
              </div>
            </div>
            <div className="space-y-8 max-w-md w-full">
              <div>
                <h3 className="text-3xl font-black text-slate-900 tracking-tight mb-2">Procesando Inteligencia</h3>
                <p className="text-slate-500 font-medium">No cierres esta ventana mientras auditamos el CV.</p>
              </div>
              <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden relative shadow-inner">
                <div className="absolute inset-0 bg-gradient-to-r from-indigo-500 via-violet-500 to-indigo-500 animate-[loading-bar_3s_infinite]" style={{ width: '60%' }}></div>
                <style>{`@keyframes loading-bar { 0% { left: -60%; } 100% { left: 100%; } }`}</style>
              </div>
              <div className="h-8 flex items-center justify-center">
                 <p key={currentStatusIndex} className="text-indigo-600 font-black uppercase tracking-[0.2em] text-[10px] animate-in slide-in-from-bottom-2">
                    {statusMessages[currentStatusIndex]}
                 </p>
              </div>
            </div>
          </div>
        )}

        <div className="p-10 md:p-16">
          {step === 1 && (
            <div className="space-y-10 animate-in slide-in-from-right-8 duration-500">
              <div className="text-center space-y-3">
                <h3 className="text-3xl font-black text-slate-900 tracking-tight">Paso 1: ¿Qué estamos buscando?</h3>
                <p className="text-slate-500 font-medium">Define el marco de comparación para el análisis.</p>
              </div>

              <div className="flex flex-col md:flex-row gap-6">
                <button
                  onClick={() => setUseProfile(true)}
                  className={`flex-1 p-8 rounded-3xl border-2 transition-all group ${
                    useProfile 
                    ? 'border-indigo-600 bg-indigo-50/20 ring-4 ring-indigo-500/10' 
                    : 'border-slate-100 hover:border-slate-200'
                  }`}
                >
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 transition-colors ${useProfile ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-400 group-hover:bg-slate-200'}`}>
                    <i className="fas fa-id-badge text-2xl"></i>
                  </div>
                  <div className="text-left">
                    <h4 className={`text-xl font-bold mb-1 ${useProfile ? 'text-indigo-900' : 'text-slate-600'}`}>Perfil Guardado</h4>
                    <p className="text-sm text-slate-500 leading-relaxed">Usa criterios específicos definidos previamente para un análisis exhaustivo.</p>
                  </div>
                </button>

                <button
                  onClick={() => setUseProfile(false)}
                  className={`flex-1 p-8 rounded-3xl border-2 transition-all group ${
                    !useProfile 
                    ? 'border-indigo-600 bg-indigo-50/20 ring-4 ring-indigo-500/10' 
                    : 'border-slate-100 hover:border-slate-200'
                  }`}
                >
                  <div className={`w-14 h-14 rounded-2xl flex items-center justify-center mb-6 transition-colors ${!useProfile ? 'bg-indigo-600 text-white' : 'bg-slate-100 text-slate-400 group-hover:bg-slate-200'}`}>
                    <i className="fas fa-terminal text-2xl"></i>
                  </div>
                  <div className="text-left">
                    <h4 className={`text-xl font-bold mb-1 ${!useProfile ? 'text-indigo-900' : 'text-slate-600'}`}>Análisis Rápido</h4>
                    <p className="text-sm text-slate-500 leading-relaxed">Indica solo el nombre del puesto. Ideal para prospecciones iniciales sin requisitos fijos.</p>
                  </div>
                </button>
              </div>

              {useProfile ? (
                <div className="space-y-6">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest block px-2">Selecciona un perfil de la biblioteca</label>
                  <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 max-h-[300px] overflow-y-auto pr-2 custom-scrollbar">
                    {perfiles.map(p => (
                      <div 
                        key={p.id}
                        onClick={() => setSelectedProfileId(p.id)}
                        className={`p-5 rounded-2xl border-2 cursor-pointer transition-all flex flex-col justify-between ${
                          selectedProfileId === p.id 
                          ? 'border-indigo-600 bg-indigo-600 text-white shadow-xl shadow-indigo-200 scale-[0.98]' 
                          : 'border-slate-100 bg-slate-50 hover:bg-white hover:border-slate-200'
                        }`}
                      >
                        <div className="flex justify-between items-start mb-4">
                          <h5 className="font-black text-lg leading-tight">{p.nombrePuesto}</h5>
                          <span className={`px-2 py-0.5 rounded text-[10px] font-black uppercase tracking-tighter ${selectedProfileId === p.id ? 'bg-white/20' : 'bg-slate-200 text-slate-500'}`}>
                            {p.nivel}
                          </span>
                        </div>
                        <div className="flex flex-wrap gap-1">
                          {p.habilidadesClaveTop5.slice(0, 3).map((h, i) => (
                            <span key={i} className={`text-[9px] font-bold uppercase px-1.5 py-0.5 rounded ${selectedProfileId === p.id ? 'bg-white/10' : 'bg-white border border-slate-200 text-slate-400'}`}>
                              {h}
                            </span>
                          ))}
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <div className="space-y-3">
                  <label className="text-xs font-black text-slate-400 uppercase tracking-widest block px-2">Título de la Vacante</label>
                  <input
                    type="text"
                    value={customJobName}
                    onChange={(e) => setCustomJobName(e.target.value)}
                    placeholder="ej. Senior Cloud Infrastructure Lead"
                    className="w-full px-6 py-5 bg-slate-50 border-2 border-slate-100 rounded-2xl focus:bg-white focus:border-indigo-600 focus:ring-4 focus:ring-indigo-500/10 outline-none transition-all text-xl font-bold text-slate-900"
                  />
                </div>
              )}
            </div>
          )}

          {step === 2 && (
            <div className="space-y-10 animate-in slide-in-from-right-8 duration-500">
              <div className="text-center space-y-3">
                <h3 className="text-3xl font-black text-slate-900 tracking-tight">Paso 2: El Candidato</h3>
                <p className="text-slate-500 font-medium">Sube el currículum en formato PDF para iniciar el escaneo.</p>
              </div>

              <div 
                onDragEnter={handleDrag} onDragLeave={handleDrag} onDragOver={handleDrag} onDrop={handleDrop}
                className={`relative border-4 border-dashed rounded-[2.5rem] p-16 text-center transition-all group overflow-hidden ${
                  dragActive ? 'border-indigo-500 bg-indigo-50/50 scale-[0.99]' : 'border-slate-100 bg-slate-50/50 hover:border-slate-200'
                } ${file ? 'border-emerald-500 bg-emerald-50/30' : ''}`}
              >
                {/* Visual Glow Effect */}
                <div className="absolute -top-24 -left-24 w-64 h-64 bg-indigo-500/5 blur-[100px] pointer-events-none"></div>
                <div className="absolute -bottom-24 -right-24 w-64 h-64 bg-violet-500/5 blur-[100px] pointer-events-none"></div>

                <input type="file" id="cv-upload" className="hidden" accept=".pdf" onChange={handleFileChange} />
                <label htmlFor="cv-upload" className="cursor-pointer space-y-6 block relative z-10">
                  {file ? (
                    <div className="animate-in zoom-in-95 duration-300">
                      <div className="w-24 h-24 bg-emerald-100 rounded-3xl flex items-center justify-center mx-auto mb-6 text-emerald-600 shadow-lg shadow-emerald-100">
                        <i className="fas fa-file-pdf text-5xl"></i>
                      </div>
                      <h4 className="text-2xl font-black text-slate-900 mb-1">{file.name}</h4>
                      <p className="text-sm font-bold text-emerald-600 uppercase tracking-widest">Documento Listo</p>
                      <span className="inline-block mt-8 px-8 py-3 bg-white border-2 border-slate-200 rounded-2xl text-slate-600 text-xs font-black uppercase tracking-widest hover:border-indigo-600 hover:text-indigo-600 transition-all">Cambiar Archivo</span>
                    </div>
                  ) : (
                    <>
                      <div className="w-24 h-24 bg-white rounded-3xl flex items-center justify-center mx-auto mb-6 group-hover:scale-110 group-hover:rotate-3 transition-all shadow-xl shadow-slate-200/50">
                        <i className="fas fa-file-upload text-4xl text-indigo-500"></i>
                      </div>
                      <div>
                        <p className="text-2xl font-black text-slate-900 tracking-tight">Suelta el PDF aquí</p>
                        <p className="text-slate-400 mt-2 font-medium">o haz clic para buscar en tu equipo</p>
                      </div>
                      <div className="pt-8 flex justify-center items-center space-x-6">
                         <div className="flex items-center text-[10px] font-black uppercase text-slate-400"><i className="fas fa-lock mr-2"></i> Privado</div>
                         <div className="flex items-center text-[10px] font-black uppercase text-slate-400"><i className="fas fa-bolt mr-2"></i> OCR Inteligente</div>
                      </div>
                    </>
                  )}
                </label>
              </div>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-10 animate-in slide-in-from-right-8 duration-500">
              <div className="text-center space-y-3">
                <h3 className="text-3xl font-black text-slate-900 tracking-tight">Paso 3: Revisión Final</h3>
                <p className="text-slate-500 font-medium">Confirma los parámetros antes de lanzar el análisis de IA.</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                <div className="bg-slate-50 p-8 rounded-[2rem] border border-slate-100 space-y-6">
                   <h5 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center">
                     <i className="fas fa-briefcase mr-2 text-indigo-500"></i> Parámetros de Puesto
                   </h5>
                   <div>
                     <p className="text-sm text-slate-400 font-bold uppercase tracking-tighter mb-1">Puesto Objetivo</p>
                     <p className="text-2xl font-black text-slate-900 leading-tight">
                       {useProfile ? perfiles.find(p => p.id === selectedProfileId)?.nombrePuesto : customJobName}
                     </p>
                   </div>
                   {useProfile && (
                     <div className="pt-4 border-t border-slate-200 flex flex-wrap gap-2">
                       {perfiles.find(p => p.id === selectedProfileId)?.habilidadesClaveTop5.map((h, i) => (
                         <span key={i} className="px-3 py-1 bg-white rounded-lg text-xs font-bold text-slate-600 border border-slate-200 shadow-sm">{h}</span>
                       ))}
                     </div>
                   )}
                </div>

                <div className="bg-slate-50 p-8 rounded-[2rem] border border-slate-100 space-y-6">
                   <h5 className="text-xs font-black text-slate-400 uppercase tracking-widest flex items-center">
                     <i className="fas fa-file-contract mr-2 text-indigo-500"></i> Fuente de Datos
                   </h5>
                   <div className="flex items-center space-x-4">
                     <div className="w-16 h-16 bg-white rounded-2xl flex items-center justify-center text-emerald-600 shadow-md">
                       <i className="fas fa-file-pdf text-2xl"></i>
                     </div>
                     <div>
                       <p className="text-sm text-slate-400 font-bold uppercase tracking-tighter mb-1">Documento del Candidato</p>
                       <p className="text-lg font-black text-slate-900 break-all">{file?.name}</p>
                       <p className="text-[10px] text-slate-400 font-bold uppercase mt-1">{(file?.size || 0 / 1024).toFixed(1)} KB • PDF Auditable</p>
                     </div>
                   </div>
                </div>
              </div>
            </div>
          )}

          {error && (
            <div className="mt-8 text-red-500 text-sm font-bold bg-red-50 p-5 rounded-2xl border-2 border-red-100 animate-in shake duration-300 flex items-start shadow-lg shadow-red-100">
              <i className="fas fa-exclamation-triangle mt-1 mr-4 shrink-0 text-xl"></i>
              <p>{error}</p>
            </div>
          )}

          {/* Navegación de Pasos */}
          <div className="mt-12 pt-10 border-t border-slate-100 flex items-center justify-between">
            {step > 1 ? (
              <button 
                onClick={prevStep}
                className="px-8 py-4 text-slate-400 hover:text-slate-900 font-black uppercase text-xs tracking-[0.2em] transition-all flex items-center"
              >
                <i className="fas fa-arrow-left mr-3"></i> Volver
              </button>
            ) : <div />}

            {step < 3 ? (
              <button 
                onClick={nextStep}
                className="bg-indigo-600 text-white px-10 py-5 rounded-2xl font-black uppercase text-xs tracking-[0.2em] hover:bg-indigo-700 hover:shadow-2xl hover:shadow-indigo-200 transition-all flex items-center active:scale-[0.98]"
              >
                Continuar <i className="fas fa-arrow-right ml-4"></i>
              </button>
            ) : (
              <button
                onClick={handleAnalyze}
                className="bg-indigo-600 text-white px-12 py-5 rounded-2xl font-black uppercase text-sm tracking-[0.2em] hover:bg-indigo-700 hover:shadow-2xl hover:shadow-indigo-300 transition-all flex items-center active:scale-[0.98] group"
              >
                <i className="fas fa-sparkles mr-4 group-hover:rotate-45 transition-transform"></i>
                Iniciar Análisis Gemini
              </button>
            )}
          </div>
        </div>
      </div>

      <div className="max-w-3xl mx-auto bg-white/50 backdrop-blur-sm border border-slate-200 p-8 rounded-[2rem] flex items-center space-x-6 shadow-sm">
        <div className="w-16 h-16 bg-amber-100 rounded-[1.5rem] flex items-center justify-center shrink-0 shadow-inner">
          <i className="fas fa-user-shield text-amber-600 text-2xl"></i>
        </div>
        <div className="text-sm text-slate-600 leading-relaxed">
          <p className="font-black text-slate-900 mb-1 uppercase tracking-tighter">Compromiso Ético y Privacidad</p>
          <p className="opacity-80">Los datos del CV son procesados únicamente para generar la comparativa y no se almacenan en servidores externos. El análisis es fáctico: cada puntuación tiene un fragmento de texto que la respalda en el reporte final.</p>
        </div>
      </div>
    </div>
  );
};

export default Analyze;
