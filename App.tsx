import React, { useState, useEffect } from 'react';
import { Header } from './components/Header';
import { NPSScale } from './components/NPSScale';
import { ActionPlanCard } from './components/ActionPlanCard';
import { SurveyList } from './components/SurveyList';
import { analyzeNPS } from './services/geminiService';
import { NPSFormData, AnalysisResult, SurveyRecord } from './types';
import { MessageSquare, Bug, Loader2, User, ListChecks, Mail, Phone } from 'lucide-react';

const SERVICE_TYPES = [
  "MIP",
  "LIMPIEZA",
  "SERVICIOS INTEGRALES",
  "PARQUIZADO",
  "LIMPIEZA DE PILETA",
  "LIMPIEZA DE TANQUES",
  "ERRADICACIÓN DE MURCIÉLAGOS"
];

// Mapping services to high-quality professional Unsplash images
const SERVICE_IMAGES: Record<string, string> = {
  "MIP": "https://images.unsplash.com/photo-1580982327559-c1202864eb05?q=80&w=1920&auto=format&fit=crop", // Lab/Science feel
  "LIMPIEZA": "https://images.unsplash.com/photo-1581578731117-104f2a412c54?q=80&w=1920&auto=format&fit=crop", // Professional disinfection
  "SERVICIOS INTEGRALES": "https://images.unsplash.com/photo-1497366216548-37526070297c?q=80&w=1920&auto=format&fit=crop", // Corporate office
  "PARQUIZADO": "https://images.unsplash.com/photo-1558904541-efa843a96f01?q=80&w=1920&auto=format&fit=crop", // Green grass
  "LIMPIEZA DE PILETA": "https://images.unsplash.com/photo-1576013551627-5cc20b368678?q=80&w=1920&auto=format&fit=crop", // Blue pool water
  "LIMPIEZA DE TANQUES": "https://images.unsplash.com/photo-1533630654593-b222d5d44449?q=80&w=1920&auto=format&fit=crop", // Industrial water
  "ERRADICACIÓN DE MURCIÉLAGOS": "https://images.unsplash.com/photo-1506459225024-1428097a7e18?q=80&w=1920&auto=format&fit=crop" // Night sky/nature
};

const REASON_CATEGORIES = [
  "Calidad del Resultado Técnico",
  "Puntualidad del Técnico",
  "Atención / Cordialidad del Personal",
  "Presentación / Imagen",
  "Precio / Facturación",
  "Tiempo de Respuesta Administrativa",
  "Otro"
];

export default function App() {
  const [view, setView] = useState<'survey' | 'admin'>('survey');
  const [step, setStep] = useState<'form' | 'loading' | 'results'>('form');
  
  const [formData, setFormData] = useState<NPSFormData>({
    customerName: '',
    companyName: '',
    email: '',
    phone: '',
    score: 0,
    reasonCategory: '',
    comment: '',
    serviceType: SERVICE_TYPES[0]
  });
  
  const [analysisResult, setAnalysisResult] = useState<AnalysisResult | null>(null);
  const [history, setHistory] = useState<SurveyRecord[]>([]);
  const [bgImage, setBgImage] = useState(SERVICE_IMAGES[SERVICE_TYPES[0]]);

  // Update background when service changes
  useEffect(() => {
    if (SERVICE_IMAGES[formData.serviceType]) {
      setBgImage(SERVICE_IMAGES[formData.serviceType]);
    }
  }, [formData.serviceType]);

  // Load history from local storage on mount
  useEffect(() => {
    const saved = localStorage.getItem('omega_nps_history');
    if (saved) {
      try {
        setHistory(JSON.parse(saved));
      } catch (e) {
        console.error("Failed to load history", e);
      }
    }
  }, []);

  const saveRecord = (data: NPSFormData, analysis: AnalysisResult) => {
    const newRecord: SurveyRecord = {
      ...data,
      analysis,
      id: crypto.randomUUID(),
      date: new Date().toISOString()
    };
    
    const updatedHistory = [newRecord, ...history];
    setHistory(updatedHistory);
    localStorage.setItem('omega_nps_history', JSON.stringify(updatedHistory));
  };

  const handleScoreSelect = (score: number) => {
    setFormData(prev => ({ ...prev, score }));
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (formData.score === 0) return;

    setStep('loading');
    
    try {
      const result = await analyzeNPS(formData.score, formData.reasonCategory, formData.comment, formData.serviceType);
      setAnalysisResult(result);
      saveRecord(formData, result);
      setStep('results');
    } catch (error) {
      console.error(error);
      setStep('form'); // Reset on critical error
      alert("Hubo un error al procesar la solicitud. Por favor intente nuevamente.");
    }
  };

  const handleReset = () => {
    setFormData({ 
      customerName: '', 
      companyName: '', 
      email: '',
      phone: '',
      score: 0,
      reasonCategory: '',
      comment: '', 
      serviceType: SERVICE_TYPES[0] 
    });
    setAnalysisResult(null);
    setStep('form');
  };

  return (
    <div className="min-h-screen flex flex-col relative text-slate-200">
      {/* Dynamic Background with Overlay */}
      <div 
        className="fixed inset-0 z-0 transition-all duration-1000 ease-in-out bg-cover bg-center"
        style={{ backgroundImage: `url(${bgImage})` }}
      />
      <div className="fixed inset-0 z-0 bg-slate-950/85 backdrop-blur-[2px]" />

      <div className="relative z-10 flex flex-col min-h-screen">
        <Header onViewChange={setView} currentView={view} />
        
        <main className="flex-grow container mx-auto px-4 py-8 md:py-12">
          
          {view === 'admin' ? (
            <SurveyList history={history} />
          ) : (
            <>
              {/* Intro Text */}
              <div className="text-center mb-10">
                <h2 className="text-3xl font-bold text-white mb-2 tracking-tight">
                  Medición de Satisfacción Continua
                </h2>
                <p className="text-slate-400 max-w-2xl mx-auto font-light">
                  Su opinión es vital para mantener nuestro estándar de excelencia en el control de plagas y desinfección.
                </p>
              </div>

              {step === 'form' && (
                <div className="max-w-3xl mx-auto bg-slate-900/90 p-6 md:p-10 rounded-2xl shadow-2xl border border-slate-700/50 backdrop-blur-md">
                  
                  <form onSubmit={handleSubmit} className="space-y-8">
                    
                    {/* Customer Details Section */}
                    <div className="bg-slate-800/50 p-6 rounded-xl border border-slate-700 space-y-6">
                      <h3 className="text-sm font-bold text-omega-accent uppercase tracking-wider mb-4 border-b border-slate-700 pb-2 flex items-center gap-2">
                        <User size={16} /> Datos del Cliente
                      </h3>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
                        <div className="space-y-2">
                           <label className="text-xs font-semibold text-slate-400 uppercase">
                              Nombre y Apellido *
                           </label>
                           <input 
                              required
                              type="text"
                              value={formData.customerName}
                              onChange={(e) => setFormData(prev => ({...prev, customerName: e.target.value}))}
                              placeholder="Ej: Juan Pérez"
                              className="w-full p-3 bg-slate-800 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:ring-2 focus:ring-omega-accent focus:border-transparent outline-none transition-all"
                           />
                        </div>
                        <div className="space-y-2">
                           <label className="text-xs font-semibold text-slate-400 uppercase">
                              Empresa / Domicilio
                           </label>
                           <input 
                              type="text"
                              value={formData.companyName}
                              onChange={(e) => setFormData(prev => ({...prev, companyName: e.target.value}))}
                              placeholder="Ej: Industrias Omega S.A."
                              className="w-full p-3 bg-slate-800 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:ring-2 focus:ring-omega-accent focus:border-transparent outline-none transition-all"
                           />
                        </div>
                        
                        {/* Split Contact Info */}
                         <div className="space-y-2">
                           <label className="text-xs font-semibold text-slate-400 uppercase flex items-center gap-1">
                              <Phone size={12} /> Teléfono / Celular *
                           </label>
                           <input 
                              required
                              type="tel"
                              value={formData.phone}
                              onChange={(e) => setFormData(prev => ({...prev, phone: e.target.value}))}
                              placeholder="Ej: 260 400 0000"
                              className="w-full p-3 bg-slate-800 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:ring-2 focus:ring-omega-accent focus:border-transparent outline-none transition-all"
                           />
                        </div>
                         <div className="space-y-2">
                           <label className="text-xs font-semibold text-slate-400 uppercase flex items-center gap-1">
                              <Mail size={12} /> Email *
                           </label>
                           <input 
                              required
                              type="email"
                              value={formData.email}
                              onChange={(e) => setFormData(prev => ({...prev, email: e.target.value}))}
                              placeholder="contacto@empresa.com"
                              className="w-full p-3 bg-slate-800 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:ring-2 focus:ring-omega-accent focus:border-transparent outline-none transition-all"
                           />
                        </div>
                      </div>
                    </div>

                    {/* Service Type */}
                    <div className="space-y-3">
                       <label className="text-sm font-semibold text-slate-300 uppercase tracking-wide flex items-center gap-2">
                          <Bug size={16} className="text-omega-accent"/> Unidad de Negocio / Servicio
                       </label>
                       <select 
                          value={formData.serviceType}
                          onChange={(e) => setFormData(prev => ({...prev, serviceType: e.target.value}))}
                          className="w-full p-3 bg-slate-800 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-omega-accent focus:border-transparent outline-none transition-all cursor-pointer appearance-none"
                       >
                          {SERVICE_TYPES.map(type => (
                              <option key={type} value={type} className="bg-slate-800">{type}</option>
                          ))}
                       </select>
                    </div>

                    {/* NPS Score */}
                    <div className="space-y-4 text-center border-t border-slate-700 pt-6">
                      <label className="block text-xl font-medium text-white">
                        ¿Qué probabilidad hay de que recomiende nuestros servicios?
                      </label>
                      <NPSScale selectedScore={formData.score} onSelect={handleScoreSelect} />
                    </div>

                    {/* Reason & Feedback (Only shows if score is selected) */}
                    <div className={`space-y-6 transition-all duration-500 ease-in-out ${formData.score > 0 ? 'opacity-100 max-h-[800px]' : 'opacity-50 max-h-0 overflow-hidden grayscale'}`}>
                       
                       <div className="space-y-3">
                          <label className="text-sm font-semibold text-slate-300 uppercase tracking-wide flex items-center gap-2">
                             <ListChecks size={16} className="text-omega-accent"/>
                             Motivo Principal de su Calificación *
                          </label>
                          <select 
                             required={formData.score > 0}
                             value={formData.reasonCategory}
                             onChange={(e) => setFormData(prev => ({...prev, reasonCategory: e.target.value}))}
                             className="w-full p-3 bg-slate-800 border border-slate-600 rounded-lg text-white focus:ring-2 focus:ring-omega-accent focus:border-transparent outline-none transition-all cursor-pointer appearance-none"
                          >
                             <option value="" disabled className="text-slate-500">Seleccione un motivo...</option>
                             {REASON_CATEGORIES.map(reason => (
                                <option key={reason} value={reason} className="bg-slate-800">{reason}</option>
                             ))}
                          </select>
                       </div>

                       <div className="space-y-3">
                          <label className="text-sm font-semibold text-slate-300 uppercase tracking-wide flex items-center gap-2">
                             <MessageSquare size={16} className="text-omega-accent"/>
                             {formData.reasonCategory === 'Otro' ? 'Por favor detalle el motivo *' : 'Comentarios Adicionales (Opcional)'}
                          </label>
                          <textarea
                             value={formData.comment}
                             required={formData.reasonCategory === 'Otro'}
                             onChange={(e) => setFormData(prev => ({ ...prev, comment: e.target.value }))}
                             placeholder="Cuéntenos más sobre su experiencia..."
                             className="w-full h-32 p-4 bg-slate-800 border border-slate-600 rounded-lg text-white placeholder-slate-500 focus:ring-2 focus:ring-omega-accent focus:border-transparent outline-none transition-all resize-none"
                          />
                       </div>

                       <button
                          type="submit"
                          disabled={formData.score === 0 || !formData.customerName || !formData.email || !formData.phone || !formData.reasonCategory || (formData.reasonCategory === 'Otro' && !formData.comment)}
                          className={`
                             w-full py-4 rounded-lg font-bold text-lg text-white shadow-lg transition-all
                             ${(formData.score === 0 || !formData.customerName || !formData.email || !formData.phone || !formData.reasonCategory)
                                ? 'bg-slate-700 text-slate-400 cursor-not-allowed border border-slate-600' 
                                : 'bg-gradient-to-r from-omega-accent to-blue-600 hover:shadow-cyan-500/20 transform hover:-translate-y-1'}
                          `}
                       >
                          Finalizar y Enviar Evaluación
                       </button>
                    </div>
                    
                    { (formData.score !== 0 && (!formData.customerName || !formData.email || !formData.phone || !formData.reasonCategory)) && (
                      <p className="text-center text-red-400 text-sm animate-pulse">
                          Por favor complete todos los datos y el motivo para habilitar el envío.
                      </p>
                    )}
                  </form>
                </div>
              )}

              {step === 'loading' && (
                <div className="flex flex-col items-center justify-center py-20 animate-pulse">
                  <div className="relative">
                      <div className="w-24 h-24 border-4 border-slate-700 rounded-full"></div>
                      <div className="w-24 h-24 border-4 border-omega-accent rounded-full border-t-transparent animate-spin absolute top-0 left-0"></div>
                      <Loader2 className="absolute top-1/2 left-1/2 transform -translate-x-1/2 -translate-y-1/2 text-omega-accent" size={32} />
                  </div>
                  <h3 className="mt-8 text-xl font-bold text-white">Analizando Feedback...</h3>
                  <p className="text-slate-400 mt-2">Generando plan de acción correctivo con IA</p>
                </div>
              )}

              {step === 'results' && analysisResult && (
                <ActionPlanCard 
                  result={analysisResult} 
                  customerName={formData.customerName}
                  companyName={formData.companyName}
                  email={formData.email}
                  phone={formData.phone}
                  onReset={handleReset} 
                />
              )}
            </>
          )}
        </main>
        
        <footer className="bg-slate-950 text-slate-500 py-8 text-center text-sm border-t border-slate-900">
          <p>&copy; {new Date().getFullYear()} Grupo Omega Saneamientos. Todos los derechos reservados.</p>
        </footer>
      </div>
    </div>
  );
}