
import React, { useState } from 'react';
import { PerfilDePuesto, NivelPuesto } from '../types';

interface ProfilesProps {
  perfiles: PerfilDePuesto[];
  onSave: (perfil: PerfilDePuesto) => void;
  onDelete: (id: string) => void;
}

const Profiles: React.FC<ProfilesProps> = ({ perfiles, onSave, onDelete }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [currentPerfil, setCurrentPerfil] = useState<Partial<PerfilDePuesto>>({
    nombrePuesto: '',
    nivel: NivelPuesto.MID,
    areaIndustria: '',
    requisitosObligatorios: [],
    requisitosDeseables: [],
    habilidadesClaveTop5: [],
    aniosExperienciaEsperados: ''
  });

  const [newReqObligatory, setNewReqObligatory] = useState('');
  const [newReqDesirable, setNewReqDesirable] = useState('');
  const [newSkill, setNewSkill] = useState('');

  const handleCreateNew = () => {
    setCurrentPerfil({
      id: Math.random().toString(36).substr(2, 9),
      nombrePuesto: '',
      nivel: NivelPuesto.MID,
      areaIndustria: '',
      requisitosObligatorios: [],
      requisitosDeseables: [],
      habilidadesClaveTop5: [],
      aniosExperienciaEsperados: '',
      createdAt: Date.now()
    });
    setIsEditing(true);
  };

  const handleEdit = (p: PerfilDePuesto) => {
    setCurrentPerfil(p);
    setIsEditing(true);
  };

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    if (!currentPerfil.nombrePuesto) return;
    onSave(currentPerfil as PerfilDePuesto);
    setIsEditing(false);
  };

  const addItem = (listName: 'requisitosObligatorios' | 'requisitosDeseables' | 'habilidadesClaveTop5', value: string, setter: (s: string) => void) => {
    if (!value.trim()) return;
    if (listName === 'habilidadesClaveTop5' && (currentPerfil[listName]?.length || 0) >= 5) return;
    
    setCurrentPerfil({
      ...currentPerfil,
      [listName]: [...(currentPerfil[listName] || []), value.trim()]
    });
    setter('');
  };

  const removeItem = (listName: 'requisitosObligatorios' | 'requisitosDeseables' | 'habilidadesClaveTop5', index: number) => {
    const newList = [...(currentPerfil[listName] || [])];
    newList.splice(index, 1);
    setCurrentPerfil({ ...currentPerfil, [listName]: newList });
  };

  // Clase común para inputs claros
  const inputClasses = "w-full px-4 py-2 bg-white border border-slate-200 rounded-lg focus:ring-4 focus:ring-indigo-500/10 focus:border-indigo-500 outline-none transition-all placeholder:text-slate-400 text-slate-900";

  if (isEditing) {
    return (
      <div className="max-w-3xl mx-auto space-y-6 animate-in fade-in slide-in-from-bottom-4 duration-300">
        <div className="flex items-center justify-between">
          <h2 className="text-2xl font-bold text-slate-900">
            {currentPerfil.id ? 'Editar Perfil' : 'Nuevo Perfil de Puesto'}
          </h2>
          <button 
            onClick={() => setIsEditing(false)}
            className="text-slate-400 hover:text-slate-600 font-medium transition-colors"
          >
            Cancelar
          </button>
        </div>

        <form onSubmit={handleSave} className="bg-white shadow-xl shadow-slate-200/50 border border-slate-200 rounded-2xl p-8 space-y-8">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Nombre del Puesto *</label>
              <input 
                type="text" 
                required
                value={currentPerfil.nombrePuesto}
                onChange={e => setCurrentPerfil({...currentPerfil, nombrePuesto: e.target.value})}
                className={inputClasses}
                placeholder="ej. Senior Frontend Engineer"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Nivel</label>
              <select 
                value={currentPerfil.nivel}
                onChange={e => setCurrentPerfil({...currentPerfil, nivel: e.target.value as NivelPuesto})}
                className={inputClasses}
              >
                {Object.values(NivelPuesto).map(n => <option key={n} value={n}>{n}</option>)}
              </select>
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Área / Industria</label>
              <input 
                type="text" 
                value={currentPerfil.areaIndustria}
                onChange={e => setCurrentPerfil({...currentPerfil, areaIndustria: e.target.value})}
                className={inputClasses}
                placeholder="ej. Fintech, eCommerce"
              />
            </div>
            <div className="space-y-2">
              <label className="text-xs font-bold text-slate-500 uppercase tracking-wider">Años de experiencia</label>
              <input 
                type="text" 
                value={currentPerfil.aniosExperienciaEsperados}
                onChange={e => setCurrentPerfil({...currentPerfil, aniosExperienciaEsperados: e.target.value})}
                className={inputClasses}
                placeholder="ej. 5+ años"
              />
            </div>
          </div>

          <div className="space-y-4">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center">
              <i className="fas fa-check-double text-indigo-500 mr-2"></i>
              Requisitos Obligatorios
            </label>
            <div className="flex space-x-2">
              <input 
                type="text" 
                value={newReqObligatory}
                onChange={e => setNewReqObligatory(e.target.value)}
                onKeyPress={e => e.key === 'Enter' && (e.preventDefault(), addItem('requisitosObligatorios', newReqObligatory, setNewReqObligatory))}
                className={inputClasses}
                placeholder="Agregar requisito..."
              />
              <button 
                type="button"
                onClick={() => addItem('requisitosObligatorios', newReqObligatory, setNewReqObligatory)}
                className="bg-slate-50 text-slate-600 px-4 py-2 rounded-lg hover:bg-slate-100 border border-slate-200 transition-colors font-medium"
              >
                Añadir
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {currentPerfil.requisitosObligatorios?.map((item, idx) => (
                <span key={idx} className="inline-flex items-center px-3 py-1.5 bg-indigo-50 text-indigo-700 rounded-lg text-sm font-medium border border-indigo-100">
                  {item}
                  <button type="button" onClick={() => removeItem('requisitosObligatorios', idx)} className="ml-2 hover:text-indigo-900 transition-colors">&times;</button>
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center">
              <i className="fas fa-plus-circle text-emerald-500 mr-2"></i>
              Requisitos Deseables
            </label>
            <div className="flex space-x-2">
              <input 
                type="text" 
                value={newReqDesirable}
                onChange={e => setNewReqDesirable(e.target.value)}
                onKeyPress={e => e.key === 'Enter' && (e.preventDefault(), addItem('requisitosDeseables', newReqDesirable, setNewReqDesirable))}
                className={inputClasses}
                placeholder="Agregar deseable..."
              />
              <button 
                type="button"
                onClick={() => addItem('requisitosDeseables', newReqDesirable, setNewReqDesirable)}
                className="bg-slate-50 text-slate-600 px-4 py-2 rounded-lg hover:bg-slate-100 border border-slate-200 transition-colors font-medium"
              >
                Añadir
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {currentPerfil.requisitosDeseables?.map((item, idx) => (
                <span key={idx} className="inline-flex items-center px-3 py-1.5 bg-emerald-50 text-emerald-700 rounded-lg text-sm font-medium border border-emerald-100">
                  {item}
                  <button type="button" onClick={() => removeItem('requisitosDeseables', idx)} className="ml-2 hover:text-emerald-900 transition-colors">&times;</button>
                </span>
              ))}
            </div>
          </div>

          <div className="space-y-4">
            <label className="text-xs font-bold text-slate-500 uppercase tracking-wider flex items-center">
              <i className="fas fa-star text-amber-500 mr-2"></i>
              Habilidades Clave (Top 5)
            </label>
            <div className="flex space-x-2">
              <input 
                type="text" 
                disabled={(currentPerfil.habilidadesClaveTop5?.length || 0) >= 5}
                value={newSkill}
                onChange={e => setNewSkill(e.target.value)}
                onKeyPress={e => e.key === 'Enter' && (e.preventDefault(), addItem('habilidadesClaveTop5', newSkill, setNewSkill))}
                className={`${inputClasses} disabled:bg-slate-50 disabled:text-slate-400 disabled:cursor-not-allowed`}
                placeholder={(currentPerfil.habilidadesClaveTop5?.length || 0) >= 5 ? 'Límite alcanzado' : 'Agregar habilidad...'}
              />
              <button 
                type="button"
                disabled={(currentPerfil.habilidadesClaveTop5?.length || 0) >= 5}
                onClick={() => addItem('habilidadesClaveTop5', newSkill, setNewSkill)}
                className="bg-slate-50 text-slate-600 px-4 py-2 rounded-lg hover:bg-slate-100 border border-slate-200 transition-colors font-medium disabled:opacity-50"
              >
                Añadir
              </button>
            </div>
            <div className="flex flex-wrap gap-2">
              {currentPerfil.habilidadesClaveTop5?.map((item, idx) => (
                <span key={idx} className="inline-flex items-center px-3 py-1.5 bg-amber-50 text-amber-700 rounded-lg text-sm font-bold border border-amber-100">
                  {item}
                  <button type="button" onClick={() => removeItem('habilidadesClaveTop5', idx)} className="ml-2 hover:text-amber-900 transition-colors">&times;</button>
                </span>
              ))}
            </div>
          </div>

          <div className="pt-6 border-t border-slate-100">
            <button 
              type="submit"
              className="w-full bg-indigo-600 text-white font-bold py-4 px-6 rounded-xl hover:bg-indigo-700 transition-all shadow-xl shadow-indigo-100 active:scale-[0.98]"
            >
              Guardar Perfil de Puesto
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h2 className="text-2xl font-bold text-slate-900">Perfiles de Puesto</h2>
        <button 
          onClick={handleCreateNew}
          className="bg-indigo-600 text-white px-5 py-2.5 rounded-xl hover:bg-indigo-700 transition-all flex items-center font-bold shadow-lg shadow-indigo-100"
        >
          <i className="fas fa-plus mr-2 text-sm"></i>
          Nuevo Perfil
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {perfiles.map(perfil => (
          <div key={perfil.id} className="bg-white p-6 rounded-2xl border border-slate-200 shadow-sm space-y-4 hover:shadow-md transition-all group">
            <div className="flex justify-between items-start">
              <div>
                <h3 className="font-bold text-lg text-slate-900 group-hover:text-indigo-600 transition-colors">{perfil.nombrePuesto}</h3>
                <p className="text-sm text-slate-500 font-medium">{perfil.areaIndustria || 'General'}</p>
              </div>
              <span className="px-2.5 py-1 bg-slate-100 text-slate-600 text-[10px] font-black uppercase rounded-lg tracking-wider">
                {perfil.nivel}
              </span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {perfil.habilidadesClaveTop5.slice(0, 3).map((h, i) => (
                <span key={i} className="text-[10px] uppercase font-bold text-slate-400 bg-slate-50 border border-slate-100 px-2 py-0.5 rounded-md">
                  {h}
                </span>
              ))}
              {perfil.habilidadesClaveTop5.length > 3 && <span className="text-[10px] text-slate-400 font-bold">+{perfil.habilidadesClaveTop5.length - 3}</span>}
            </div>
            <div className="pt-4 flex items-center justify-between border-t border-slate-100">
              <span className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">
                {new Date(perfil.createdAt).toLocaleDateString(undefined, { day: 'numeric', month: 'short' })}
              </span>
              <div className="flex space-x-1">
                <button 
                  onClick={() => handleEdit(perfil)}
                  className="p-2 text-slate-400 hover:text-indigo-600 hover:bg-indigo-50 rounded-lg transition-all"
                  title="Editar"
                >
                  <i className="fas fa-edit"></i>
                </button>
                <button 
                  onClick={() => confirm('¿Eliminar este perfil?') && onDelete(perfil.id)}
                  className="p-2 text-slate-400 hover:text-red-600 hover:bg-red-50 rounded-lg transition-all"
                  title="Eliminar"
                >
                  <i className="fas fa-trash"></i>
                </button>
              </div>
            </div>
          </div>
        ))}

        {perfiles.length === 0 && (
          <div className="col-span-full py-16 text-center bg-white rounded-2xl border-2 border-dashed border-slate-200">
            <div className="w-16 h-16 bg-slate-50 rounded-full flex items-center justify-center mx-auto mb-4">
              <i className="fas fa-folder-open text-2xl text-slate-300"></i>
            </div>
            <p className="text-slate-500 font-bold text-lg">No hay perfiles guardados</p>
            <p className="text-slate-400 text-sm mb-6">Empieza creando los requisitos para tus vacantes.</p>
            <button 
              onClick={handleCreateNew}
              className="text-indigo-600 hover:text-indigo-800 font-black text-sm uppercase tracking-wider"
            >
              Crear perfil ahora <i className="fas fa-arrow-right ml-1"></i>
            </button>
          </div>
        )}
      </div>
    </div>
  );
};

export default Profiles;
