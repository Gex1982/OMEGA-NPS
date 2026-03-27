import React, { useState } from 'react';
import { SurveyRecord, Segment } from '../types';
import { Download, FileText, Calendar, User, X, Mail, Phone, LayoutGrid, List } from 'lucide-react';
import { ActionPlanCard } from './ActionPlanCard';
import { AnalyticsDashboard } from './AnalyticsDashboard';

interface SurveyListProps {
  history: SurveyRecord[];
}

export const SurveyList: React.FC<SurveyListProps> = ({ history }) => {
  const [selectedRecord, setSelectedRecord] = useState<SurveyRecord | null>(null);
  const [activeTab, setActiveTab] = useState<'list' | 'analytics'>('list');

  const downloadCSV = () => {
    // CSV Header
    const headers = ["Fecha", "Cliente", "Empresa", "Teléfono", "Email", "Unidad de Negocio", "NPS", "Segmento", "Motivo", "Urgencia", "Comentarios", "Causa Raíz"];
    
    // CSV Rows
    const rows = history.map(record => [
      new Date(record.date).toLocaleDateString() + ' ' + new Date(record.date).toLocaleTimeString(),
      `"${record.customerName}"`,
      `"${record.companyName}"`,
      `"${record.phone || ''}"`,
      `"${record.email || ''}"`,
      `"${record.serviceType}"`,
      record.score,
      record.analysis.segment,
      `"${record.reasonCategory || ''}"`,
      record.analysis.urgencyLevel,
      `"${record.comment.replace(/"/g, '""')}"`, // Escape quotes
      `"${record.analysis.rootCause.replace(/"/g, '""')}"`
    ]);

    const csvContent = [
      headers.join(','),
      ...rows.map(r => r.join(','))
    ].join('\n');

    // Create download link
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `omega_nps_report_${new Date().toISOString().split('T')[0]}.csv`);
    link.style.visibility = 'hidden';
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  const getSegmentColor = (segment: Segment) => {
    switch (segment) {
      case Segment.Detractor: return 'text-red-400 bg-red-900/30 border-red-800';
      case Segment.Neutro: return 'text-yellow-400 bg-yellow-900/30 border-yellow-800';
      case Segment.Promotor: return 'text-green-400 bg-green-900/30 border-green-800';
      default: return 'text-slate-400';
    }
  };

  return (
    <>
      <div className="w-full max-w-7xl mx-auto space-y-6 animate-fade-in-up">
        
        {/* Header and Tabs */}
        <div className="flex flex-col md:flex-row justify-between items-end md:items-center gap-4 bg-slate-900/80 backdrop-blur-sm p-6 rounded-xl border border-slate-700">
          <div>
            <h2 className="text-2xl font-bold text-white flex items-center gap-2">
              <FileText className="text-omega-accent" /> Panel de Control
            </h2>
            <p className="text-slate-400 text-sm mt-1">
              {activeTab === 'list' 
                ? `Listado detallado de evaluaciones (${history.length} registros).`
                : 'Análisis estadístico y evolución de indicadores de calidad.'}
            </p>
          </div>
          
          <div className="flex bg-slate-800 rounded-lg p-1 border border-slate-700">
             <button
               onClick={() => setActiveTab('list')}
               className={`px-4 py-2 rounded-md text-sm font-medium flex items-center gap-2 transition-all ${activeTab === 'list' ? 'bg-slate-700 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
             >
               <List size={16} /> Listado
             </button>
             <button
               onClick={() => setActiveTab('analytics')}
               className={`px-4 py-2 rounded-md text-sm font-medium flex items-center gap-2 transition-all ${activeTab === 'analytics' ? 'bg-slate-700 text-white shadow' : 'text-slate-400 hover:text-slate-200'}`}
             >
               <LayoutGrid size={16} /> Estadísticas
             </button>
          </div>
        </div>

        {/* CONTENT SWITCHER */}
        {activeTab === 'analytics' ? (
           <AnalyticsDashboard history={history} />
        ) : (
          /* LIST VIEW */
          <>
            <div className="flex justify-end">
               {history.length > 0 && (
                <button 
                  onClick={downloadCSV}
                  className="bg-green-700 hover:bg-green-600 text-white px-5 py-2.5 rounded-lg flex items-center gap-2 font-medium shadow-lg transition-all border border-green-600 text-sm"
                >
                  <Download size={18} /> Exportar Detalle (CSV)
                </button>
              )}
            </div>

            {history.length === 0 ? (
              <div className="text-center py-20 bg-slate-900 rounded-xl shadow-sm border border-slate-800">
                <div className="bg-slate-800 w-16 h-16 rounded-full flex items-center justify-center mx-auto mb-4 border border-slate-700">
                  <FileText className="text-slate-500" size={32} />
                </div>
                <h3 className="text-lg font-medium text-white">No hay registros aún</h3>
                <p className="text-slate-500">Las encuestas realizadas aparecerán aquí.</p>
              </div>
            ) : (
              <div className="bg-slate-900 rounded-xl shadow-lg border border-slate-800 overflow-hidden">
                <div className="overflow-x-auto">
                  <table className="w-full text-left border-collapse">
                    <thead>
                      <tr className="bg-slate-950 text-slate-400 text-xs uppercase tracking-wider">
                        <th className="p-4 font-semibold">Fecha</th>
                        <th className="p-4 font-semibold">Cliente / Empresa</th>
                        <th className="p-4 font-semibold">Contacto</th>
                        <th className="p-4 font-semibold">Servicio</th>
                        <th className="p-4 font-semibold text-center">NPS</th>
                        <th className="p-4 font-semibold">Segmento</th>
                        <th className="p-4 font-semibold">Motivo</th>
                      </tr>
                    </thead>
                    <tbody className="divide-y divide-slate-800 text-sm">
                      {history.map((record) => (
                        <tr 
                          key={record.id} 
                          onClick={() => setSelectedRecord(record)}
                          className="hover:bg-slate-800 transition-colors group cursor-pointer"
                        >
                          <td className="p-4 text-slate-400 whitespace-nowrap">
                            <div className="flex items-center gap-2">
                              <Calendar size={14} />
                              {new Date(record.date).toLocaleDateString()}
                            </div>
                            <span className="text-xs ml-6 opacity-50">{new Date(record.date).toLocaleTimeString()}</span>
                          </td>
                          <td className="p-4">
                            <div className="font-bold text-slate-200 flex items-center gap-2">
                              <User size={14} className="text-omega-accent" />
                              {record.customerName}
                            </div>
                            <div className="text-xs text-slate-500 pl-6">{record.companyName}</div>
                          </td>
                           <td className="p-4 text-slate-400">
                            <div className="flex flex-col gap-1 text-xs">
                               {record.phone && <div className="flex items-center gap-1"><Phone size={12}/> {record.phone}</div>}
                               {record.email && <div className="flex items-center gap-1"><Mail size={12}/> {record.email}</div>}
                               {/* Legacy support */}
                               {!(record.phone || record.email) && (record as any).contactInfo}
                            </div>
                          </td>
                          <td className="p-4 text-slate-300 font-medium">
                            <span className="bg-slate-800 px-2 py-1 rounded text-xs border border-slate-700">
                              {record.serviceType}
                            </span>
                          </td>
                          <td className="p-4 text-center">
                            <span className={`inline-flex items-center justify-center w-8 h-8 rounded-full font-bold text-white text-xs
                              ${record.score <= 4 ? 'bg-red-700' : record.score <= 7 ? 'bg-yellow-600 text-black' : 'bg-green-700'}
                            `}>
                              {record.score}
                            </span>
                          </td>
                          <td className="p-4">
                            <span className={`px-2 py-1 rounded-full text-xs font-bold border ${getSegmentColor(record.analysis.segment)}`}>
                              {record.analysis.segment}
                            </span>
                          </td>
                          <td className="p-4 text-slate-500 truncate max-w-[150px]">
                            {record.reasonCategory || '-'}
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      {/* Detail Modal */}
      {selectedRecord && (
        <div className="fixed inset-0 z-[100] flex items-center justify-center p-4">
          <div className="absolute inset-0 bg-black/70 backdrop-blur-sm" onClick={() => setSelectedRecord(null)}></div>
          <div className="relative w-full max-w-4xl max-h-[90vh] overflow-y-auto bg-slate-900 rounded-xl shadow-2xl border border-slate-700">
            <button 
              onClick={() => setSelectedRecord(null)}
              className="absolute top-4 right-4 z-10 p-2 bg-slate-800 hover:bg-slate-700 rounded-full text-slate-300 transition-colors"
            >
              <X size={24} />
            </button>
            
            <div className="bg-slate-950 text-white p-6 pt-8 pb-4 border-b border-slate-800">
               <h3 className="text-2xl font-bold mb-1">Detalle de la Encuesta</h3>
               <p className="opacity-60 text-sm">
                  Realizada el {new Date(selectedRecord.date).toLocaleDateString()} a las {new Date(selectedRecord.date).toLocaleTimeString()}
               </p>
            </div>

            <div className="p-6 space-y-6">
              {/* Customer Info Summary */}
              <div className="bg-slate-800 p-4 rounded-lg border border-slate-700 grid grid-cols-1 md:grid-cols-3 gap-4 text-sm">
                  <div>
                    <span className="block text-slate-500 text-xs uppercase font-bold">Cliente</span>
                    <span className="font-semibold text-slate-200">{selectedRecord.customerName}</span>
                  </div>
                   <div>
                    <span className="block text-slate-500 text-xs uppercase font-bold">Empresa / Domicilio</span>
                    <span className="font-semibold text-slate-200">{selectedRecord.companyName}</span>
                  </div>
                   <div>
                    <span className="block text-slate-500 text-xs uppercase font-bold">Contacto</span>
                    <div className="text-slate-200 flex flex-col">
                       {selectedRecord.phone && <span>{selectedRecord.phone}</span>}
                       {selectedRecord.email && <span>{selectedRecord.email}</span>}
                       {/* Legacy support */}
                       {!(selectedRecord.phone || selectedRecord.email) && (selectedRecord as any).contactInfo}
                    </div>
                  </div>
                  <div>
                    <span className="block text-slate-500 text-xs uppercase font-bold">Servicio</span>
                    <span className="font-semibold text-slate-200">{selectedRecord.serviceType}</span>
                  </div>
                  <div className="md:col-span-2">
                     <span className="block text-slate-500 text-xs uppercase font-bold">Motivo Seleccionado</span>
                     <span className="font-semibold text-omega-accent">{selectedRecord.reasonCategory}</span>
                  </div>
                   <div className="md:col-span-3">
                     <span className="block text-slate-500 text-xs uppercase font-bold">Comentario del Cliente</span>
                     <p className="text-slate-300 italic">"{selectedRecord.comment || 'Sin comentarios'}"</p>
                  </div>
              </div>

              {/* Action Plan Reuse */}
              <div className="border-t border-slate-800 pt-4">
                 <ActionPlanCard 
                  result={selectedRecord.analysis} 
                  customerName={selectedRecord.customerName}
                  companyName={selectedRecord.companyName}
                  email={selectedRecord.email}
                  phone={selectedRecord.phone}
                  onReset={() => setSelectedRecord(null)} 
                 />
              </div>
            </div>
            
            {/* Hide the 'Nueva Encuesta' button inside modal using css override or wrapper */}
            <style>{`
               .fixed .max-w-4xl button.bg-omega-accent.text-slate-900 { display: none; } 
            `}</style>
          </div>
        </div>
      )}
    </>
  );
};