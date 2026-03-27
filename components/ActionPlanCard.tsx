import React, { useState } from 'react';
import { AnalysisResult, Segment } from '../types';
import { AlertTriangle, CheckCircle, Clock, TrendingUp, ShieldAlert, Activity, CalendarPlus, FileDown, Loader2 } from 'lucide-react';
import html2canvas from 'html2canvas';
import { jsPDF } from 'jspdf';

interface ActionPlanCardProps {
  result: AnalysisResult;
  customerName?: string;
  companyName?: string;
  email?: string;
  phone?: string;
  onReset: () => void;
}

export const ActionPlanCard: React.FC<ActionPlanCardProps> = ({ result, customerName = "Cliente", companyName = "", email = "", phone = "", onReset }) => {
  const [isGeneratingPdf, setIsGeneratingPdf] = useState(false);

  const getHeaderStyle = () => {
    switch (result.segment) {
      case Segment.Detractor:
        return 'bg-gradient-to-r from-red-700 to-red-600';
      case Segment.Neutro:
        return 'bg-gradient-to-r from-yellow-600 to-yellow-500';
      case Segment.Promotor:
        return 'bg-gradient-to-r from-green-700 to-green-600';
      default:
        return 'bg-slate-700';
    }
  };

  const getIcon = () => {
    switch (result.segment) {
      case Segment.Detractor:
        return <ShieldAlert className="w-12 h-12 text-white" />;
      case Segment.Neutro:
        return <Activity className="w-12 h-12 text-white" />;
      case Segment.Promotor:
        return <TrendingUp className="w-12 h-12 text-white" />;
    }
  };

  const handleDownloadPDF = async () => {
    setIsGeneratingPdf(true);
    const element = document.getElementById('action-plan-content');
    if (!element) return;

    try {
      // Small delay to ensure render
      await new Promise(resolve => setTimeout(resolve, 100));

      const canvas = await html2canvas(element, {
        scale: 2,
        backgroundColor: '#0f172a', // Force dark background color match
        logging: false,
        useCORS: true
      });

      const imgData = canvas.toDataURL('image/png');
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4'
      });

      const imgWidth = 210; // A4 width in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width;

      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight);
      pdf.save(`NPS_Reporte_${customerName.replace(/\s+/g, '_')}.pdf`);
    } catch (error) {
      console.error("Error generating PDF", error);
      alert("Hubo un error al generar el PDF.");
    } finally {
      setIsGeneratingPdf(false);
    }
  };

  const addToCalendar = (action: string) => {
    const title = encodeURIComponent(`Acción NPS: ${action.substring(0, 40)}... - ${customerName}`);
    
    const details = `
CLIENTE: ${customerName} ${companyName ? `(${companyName})` : ''}
TEL: ${phone}
EMAIL: ${email}
SEGMENTO: ${result.segment}
URGENCIA: ${result.urgencyLevel}

ACCIÓN REQUERIDA:
${action}

CAUSA RAÍZ:
${result.rootCause}

RESUMEN DIAGNÓSTICO:
${result.sentimentSummary}

Generado por Sistema Omega NPS
    `.trim();

    const description = encodeURIComponent(details);
    const location = encodeURIComponent(companyName || 'Oficina / Sitio del Cliente');
    
    // Create Google Calendar Link (defaults to current time)
    const url = `https://calendar.google.com/calendar/render?action=TEMPLATE&text=${title}&details=${description}&location=${location}`;
    
    window.open(url, '_blank');
  };

  return (
    <div className="w-full max-w-4xl mx-auto animate-fade-in-up">
      {/* Controls */}
      <div className="flex justify-end mb-4">
        <button
          onClick={handleDownloadPDF}
          disabled={isGeneratingPdf}
          className="flex items-center gap-2 bg-slate-800 hover:bg-slate-700 text-slate-200 px-4 py-2 rounded-lg border border-slate-600 transition-all text-sm font-medium"
        >
          {isGeneratingPdf ? <Loader2 className="animate-spin" size={16} /> : <FileDown size={16} />}
          {isGeneratingPdf ? 'Generando...' : 'Descargar PDF'}
        </button>
      </div>

      <div id="action-plan-content" className="bg-slate-900 rounded-xl shadow-2xl overflow-hidden border border-slate-700">
        {/* Header Banner */}
        <div className={`${getHeaderStyle()} p-6 flex items-center justify-between text-white shadow-lg`}>
          <div>
            <h2 className="text-2xl font-bold uppercase tracking-wider">{result.segment}</h2>
            <p className="opacity-90 mt-1 font-medium">Nivel de Urgencia: {result.urgencyLevel}</p>
            <p className="text-sm opacity-75 mt-1 font-light">{customerName} {companyName && `- ${companyName}`}</p>
          </div>
          <div className="bg-white/10 p-3 rounded-full backdrop-blur-sm border border-white/20">
            {getIcon()}
          </div>
        </div>

        <div className="p-6 md:p-8 space-y-8">
          
          {/* Analysis Section */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-slate-800 p-5 rounded-lg border-l-4 border-omega-accent">
              <h3 className="text-white font-bold mb-2 flex items-center gap-2">
                <Activity size={18} className="text-omega-accent" /> Diagnóstico
              </h3>
              <p className="text-slate-300 text-sm leading-relaxed">{result.sentimentSummary}</p>
            </div>
            <div className="bg-slate-800 p-5 rounded-lg border-l-4 border-yellow-500">
               <h3 className="text-white font-bold mb-2 flex items-center gap-2">
                <AlertTriangle size={18} className="text-yellow-500" /> Causa Raíz
              </h3>
              <p className="text-slate-300 text-sm leading-relaxed">{result.rootCause}</p>
            </div>
          </div>

          {/* Action Plan Table */}
          <div>
            <h3 className="text-xl font-bold text-white mb-4 border-b border-slate-700 pb-2">Plan de Acción Sugerido</h3>
            <div className="overflow-x-auto bg-slate-800 rounded-lg border border-slate-700">
              <table className="w-full text-left border-collapse">
                <thead>
                  <tr className="bg-slate-950 text-slate-400 text-sm uppercase tracking-wider">
                    <th className="p-3">Acción</th>
                    <th className="p-3">Responsable</th>
                    <th className="p-3 text-right">Plazo / Agenda</th>
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-700">
                  {result.actionPlan.map((item, idx) => (
                    <tr key={idx} className="hover:bg-slate-700/50 transition-colors group">
                      <td className="p-4 font-medium text-slate-200">
                        <div className="flex items-start gap-3">
                            <div className="mt-1 min-w-[16px]">
                                <CheckCircle size={16} className="text-omega-accent" />
                            </div>
                            <span className="leading-relaxed">{item.action}</span>
                        </div>
                      </td>
                      <td className="p-4 text-sm text-slate-400 align-top pt-5">{item.owner}</td>
                      <td className="p-4 align-top pt-4">
                         <div className="flex flex-col items-end gap-2">
                            <div className="text-sm text-omega-accent font-semibold flex items-center gap-2">
                                <Clock size={14} /> {item.timeline}
                            </div>
                            {/* Calendar Button - Hide in PDF via class if needed, but useful to see there too */}
                            <button 
                                onClick={() => addToCalendar(item.action)}
                                title="Agregar tarea al calendario"
                                className="flex items-center gap-1.5 text-xs bg-slate-700 hover:bg-slate-600 text-slate-300 hover:text-white px-2.5 py-1.5 rounded transition-colors border border-slate-600"
                                data-html2canvas-ignore="true" 
                            >
                                <CalendarPlus size={14} /> Agendar
                            </button>
                         </div>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>

          <div className="flex justify-center mt-8" data-html2canvas-ignore="true">
            <button 
              onClick={onReset}
              className="px-8 py-3 bg-omega-accent text-slate-900 rounded-lg hover:bg-cyan-400 transition-colors shadow-lg shadow-cyan-500/20 font-bold uppercase tracking-wide"
            >
              Realizar Nueva Encuesta
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};