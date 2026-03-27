import React, { useMemo } from 'react';
import { SurveyRecord, Segment } from '../types';
import { TrendingUp, TrendingDown, Minus, Download, Users, Calendar, Activity, ArrowUpRight, ArrowDownRight } from 'lucide-react';

interface AnalyticsDashboardProps {
  history: SurveyRecord[];
}

export const AnalyticsDashboard: React.FC<AnalyticsDashboardProps> = ({ history }) => {

  // --- 1. Data Processing Logic ---

  const monthlyData = useMemo(() => {
    const grouped: Record<string, { total: number; scoreSum: number; promoters: number; detractors: number; neutrals: number; dates: Date[] }> = {};

    history.forEach(record => {
      const date = new Date(record.date);
      const monthKey = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`; // YYYY-MM

      if (!grouped[monthKey]) {
        grouped[monthKey] = { total: 0, scoreSum: 0, promoters: 0, detractors: 0, neutrals: 0, dates: [] };
      }

      grouped[monthKey].total += 1;
      grouped[monthKey].scoreSum += record.score;
      grouped[monthKey].dates.push(date);

      // Business Rule: 1-4 Detractor, 5-7 Neutro, 8-10 Promotor
      if (record.score >= 8) grouped[monthKey].promoters += 1;
      else if (record.score <= 4) grouped[monthKey].detractors += 1;
      else grouped[monthKey].neutrals += 1;
    });

    // Convert to array and sort chronologically
    return Object.entries(grouped)
      .map(([key, data]) => {
        const nps = Math.round(((data.promoters - data.detractors) / data.total) * 100);
        return {
          monthKey: key,
          label: new Date(key + '-02').toLocaleString('es-ES', { month: 'short', year: 'numeric' }), // '02' prevents timezone issues shifting month
          ...data,
          nps
        };
      })
      .sort((a, b) => a.monthKey.localeCompare(b.monthKey));
  }, [history]);

  const recurringCustomers = useMemo(() => {
    const customerGroups: Record<string, SurveyRecord[]> = {};

    history.forEach(record => {
      // Use email or phone as unique identifier
      const key = record.email || record.phone || record.customerName;
      if (!customerGroups[key]) customerGroups[key] = [];
      customerGroups[key].push(record);
    });

    const recurring: { name: string; contact: string; lastScore: number; prevScore: number; delta: number; lastDate: string }[] = [];

    Object.values(customerGroups).forEach(records => {
      if (records.length > 1) {
        // Sort by date descending
        const sorted = records.sort((a, b) => new Date(b.date).getTime() - new Date(a.date).getTime());
        const last = sorted[0];
        const prev = sorted[1];
        
        recurring.push({
          name: last.customerName,
          contact: last.email || last.phone,
          lastScore: last.score,
          prevScore: prev.score,
          delta: last.score - prev.score,
          lastDate: last.date
        });
      }
    });

    return recurring;
  }, [history]);

  // --- 2. Helper Functions ---

  const downloadMonthlyReport = () => {
    const headers = ["Periodo (Mes)", "Total Encuestas", "NPS", "% Promotores", "% Detractores", "Cant. Promotores", "Cant. Neutros", "Cant. Detractores"];
    const rows = monthlyData.map(d => [
      d.monthKey,
      d.total,
      d.nps,
      ((d.promoters / d.total) * 100).toFixed(1) + '%',
      ((d.detractors / d.total) * 100).toFixed(1) + '%',
      d.promoters,
      d.neutrals,
      d.detractors
    ]);

    const csvContent = [headers.join(','), ...rows.map(r => r.join(','))].join('\n');
    const blob = new Blob([csvContent], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.setAttribute('href', url);
    link.setAttribute('download', `omega_reporte_mensual_${new Date().toISOString().slice(0,10)}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
  };

  // --- 3. Chart Rendering Helpers ---
  const maxNPS = 100;
  const minNPS = -100;
  const chartHeight = 200;
  const chartWidth = 100; // Percent

  const getY = (nps: number) => {
    // Map NPS (-100 to 100) to SVG coordinates (height to 0)
    // Range is 200. +100 to normalize to 0-200.
    const normalized = nps + 100; 
    const percent = normalized / 200; 
    return chartHeight - (percent * chartHeight); 
  };

  if (history.length === 0) {
      return <div className="p-8 text-center text-slate-500">No hay datos suficientes para generar análisis.</div>;
  }

  const currentMonth = monthlyData[monthlyData.length - 1] || { nps: 0, total: 0, promoters: 0, detractors: 0 };
  const prevMonth = monthlyData[monthlyData.length - 2];
  
  return (
    <div className="space-y-8 animate-fade-in-up">
      
      {/* Top Controls */}
      <div className="flex justify-end">
         <button 
            onClick={downloadMonthlyReport}
            className="bg-slate-800 hover:bg-slate-700 text-slate-300 hover:text-white px-4 py-2 rounded-lg flex items-center gap-2 text-sm font-medium border border-slate-700 transition-colors"
          >
            <Download size={16} /> Exportar Evolución Mensual (Excel)
         </button>
      </div>

      {/* KPI Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {/* NPS Card */}
        <div className="bg-slate-900 p-5 rounded-xl border border-slate-700 shadow-lg relative overflow-hidden">
           <div className="absolute top-0 right-0 p-4 opacity-10"><Activity size={64} className="text-omega-accent"/></div>
           <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">NPS Actual (Mes)</h3>
           <div className="flex items-baseline gap-2">
             <span className={`text-4xl font-bold ${currentMonth.nps > 0 ? 'text-green-500' : currentMonth.nps < 0 ? 'text-red-500' : 'text-yellow-500'}`}>
                {currentMonth.nps}
             </span>
             <span className="text-slate-500 text-sm">pts</span>
           </div>
           {prevMonth && (
             <div className="mt-2 text-xs flex items-center gap-1">
                {currentMonth.nps > prevMonth.nps ? (
                   <span className="text-green-400 flex items-center"><ArrowUpRight size={12}/> +{currentMonth.nps - prevMonth.nps}</span>
                ) : currentMonth.nps < prevMonth.nps ? (
                   <span className="text-red-400 flex items-center"><ArrowDownRight size={12}/> {currentMonth.nps - prevMonth.nps}</span>
                ) : <span className="text-slate-500">Sin cambios</span>}
                <span className="text-slate-600">vs mes anterior</span>
             </div>
           )}
        </div>

        {/* Volume Card */}
        <div className="bg-slate-900 p-5 rounded-xl border border-slate-700 shadow-lg">
           <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Volumen Mes</h3>
           <div className="text-3xl font-bold text-white">{currentMonth.total}</div>
           <p className="text-slate-600 text-xs mt-1">Encuestas recibidas</p>
        </div>

        {/* Promoters % */}
        <div className="bg-slate-900 p-5 rounded-xl border border-slate-700 shadow-lg border-b-4 border-b-green-600">
           <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Promotores</h3>
           <div className="text-3xl font-bold text-white">{currentMonth.total > 0 ? ((currentMonth.promoters / currentMonth.total) * 100).toFixed(0) : 0}%</div>
           <p className="text-slate-500 text-xs mt-1">{currentMonth.promoters} clientes</p>
        </div>

        {/* Detractors % */}
        <div className="bg-slate-900 p-5 rounded-xl border border-slate-700 shadow-lg border-b-4 border-b-red-600">
           <h3 className="text-slate-400 text-xs font-bold uppercase tracking-wider mb-1">Detractores</h3>
           <div className="text-3xl font-bold text-white">{currentMonth.total > 0 ? ((currentMonth.detractors / currentMonth.total) * 100).toFixed(0) : 0}%</div>
           <p className="text-slate-500 text-xs mt-1">{currentMonth.detractors} clientes</p>
        </div>
      </div>

      {/* Graphs Section */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        
        {/* Monthly Trend Chart */}
        <div className="lg:col-span-2 bg-slate-900 p-6 rounded-xl border border-slate-700 shadow-xl">
           <h3 className="text-white font-bold mb-6 flex items-center gap-2">
              <TrendingUp className="text-omega-accent" size={20} /> Evolución Mensual del NPS
           </h3>
           
           <div className="h-[250px] w-full relative pl-10 pb-8 pr-4">
              {/* Y Axis Labels */}
              <div className="absolute left-0 top-0 h-full flex flex-col justify-between text-xs text-slate-500 pb-8">
                 <span>100</span>
                 <span>50</span>
                 <span>0</span>
                 <span>-50</span>
                 <span>-100</span>
              </div>

              {/* Grid Lines */}
              <div className="absolute left-10 right-4 top-0 h-[200px] border-l border-b border-slate-700 flex flex-col justify-between pointer-events-none">
                 <div className="border-t border-slate-800 w-full h-0"></div>
                 <div className="border-t border-slate-800 w-full h-0"></div>
                 <div className="border-t border-slate-600 w-full h-0 border-dashed opacity-50"></div> {/* 0 Line */}
                 <div className="border-t border-slate-800 w-full h-0"></div>
                 <div className="border-t border-slate-800 w-full h-0"></div>
              </div>

              {/* Chart SVG */}
              <svg className="w-full h-[200px] overflow-visible">
                 <defs>
                    <linearGradient id="lineGradient" x1="0" y1="0" x2="0" y2="1">
                       <stop offset="0%" stopColor="#38bdf8" stopOpacity="0.5"/>
                       <stop offset="100%" stopColor="#38bdf8" stopOpacity="0"/>
                    </linearGradient>
                 </defs>
                 
                 {monthlyData.length > 1 && (
                    <>
                    {/* Area path */}
                    <path 
                       d={`
                          M 0 ${getY(monthlyData[0].nps)}
                          ${monthlyData.map((d, i) => `L ${(i / (monthlyData.length - 1)) * 100}% ${getY(d.nps)}`).join(' ')}
                          L 100% 200 L 0 200 Z
                       `}
                       fill="url(#lineGradient)"
                       opacity="0.2"
                    />
                    {/* Line path */}
                    <path 
                       d={`
                          M 0 ${getY(monthlyData[0].nps)}
                          ${monthlyData.map((d, i) => `L ${(i / (monthlyData.length - 1)) * 100}% ${getY(d.nps)}`).join(' ')}
                       `}
                       fill="none"
                       stroke="#38bdf8"
                       strokeWidth="3"
                       strokeLinecap="round"
                       strokeLinejoin="round"
                    />
                    </>
                 )}

                 {/* Data Points */}
                 {monthlyData.map((d, i) => {
                     const xPos = monthlyData.length > 1 ? (i / (monthlyData.length - 1)) * 100 + '%' : '50%';
                     const yPos = getY(d.nps);
                     return (
                        <g key={i} className="group">
                           <circle 
                              cx={xPos} 
                              cy={yPos} 
                              r="5" 
                              className="fill-slate-900 stroke-omega-accent stroke-2 hover:r-7 transition-all cursor-pointer" 
                           />
                           {/* Tooltip */}
                           <foreignObject x={xPos} y={yPos - 45} width="100" height="40" className="overflow-visible opacity-0 group-hover:opacity-100 transition-opacity pointer-events-none" style={{ transform: 'translateX(-50%)' }}>
                              <div className="bg-slate-800 text-white text-xs py-1 px-2 rounded shadow-lg border border-slate-600 text-center whitespace-nowrap">
                                 {d.label}: NPS {d.nps}
                              </div>
                           </foreignObject>
                        </g>
                     )
                 })}
              </svg>

              {/* X Axis Labels */}
              <div className="flex justify-between mt-2 px-0 text-xs text-slate-400">
                 {monthlyData.map((d, i) => (
                    <div key={i} style={{ width: `${100 / monthlyData.length}%` }} className="text-center truncate">
                       {d.label}
                    </div>
                 ))}
              </div>
           </div>
        </div>

        {/* Customer Improvement List */}
        <div className="bg-slate-900 rounded-xl border border-slate-700 shadow-xl flex flex-col">
           <div className="p-5 border-b border-slate-700">
              <h3 className="text-white font-bold flex items-center gap-2">
                 <Users className="text-green-400" size={20} /> Calidad Percibida
              </h3>
              <p className="text-xs text-slate-500 mt-1">Clientes con cambio de percepción (últimas encuestas)</p>
           </div>
           
           <div className="flex-grow overflow-y-auto max-h-[300px] p-2">
              {recurringCustomers.length === 0 ? (
                 <div className="text-center py-8 text-slate-600 text-sm">
                    No hay clientes recurrentes aún para medir mejoras.
                 </div>
              ) : (
                 <div className="space-y-2">
                    {recurringCustomers.map((cust, idx) => (
                       <div key={idx} className="bg-slate-800/50 p-3 rounded-lg flex justify-between items-center text-sm border border-slate-700/50">
                          <div className="truncate pr-2">
                             <div className="font-bold text-slate-200 truncate">{cust.name}</div>
                             <div className="text-xs text-slate-500 truncate">{cust.contact}</div>
                          </div>
                          <div className="flex items-center gap-3">
                             <div className="text-right">
                                <div className="text-xs text-slate-500">Ant: {cust.prevScore}</div>
                                <div className="font-bold text-white">Act: {cust.lastScore}</div>
                             </div>
                             <div className={`p-2 rounded-full ${
                                cust.delta > 0 ? 'bg-green-500/20 text-green-400' : 
                                cust.delta < 0 ? 'bg-red-500/20 text-red-400' : 
                                'bg-slate-700 text-slate-400'
                             }`}>
                                {cust.delta > 0 ? <TrendingUp size={16}/> : 
                                 cust.delta < 0 ? <TrendingDown size={16}/> : 
                                 <Minus size={16}/>}
                             </div>
                          </div>
                       </div>
                    ))}
                 </div>
              )}
           </div>
        </div>
      </div>
    </div>
  );
};