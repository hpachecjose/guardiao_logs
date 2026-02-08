
import React from 'react';
import { LogFileEntry, IntegrityStatus } from '../types';
import { PieChart, Pie, Cell, ResponsiveContainer, Tooltip } from 'recharts';

interface DashboardProps {
  entries: LogFileEntry[];
}

const Dashboard: React.FC<DashboardProps> = ({ entries }) => {
  const stats = {
    total: entries.length,
    integro: entries.filter(e => e.status === IntegrityStatus.UNMODIFIED).length,
    adulterado: entries.filter(e => e.status === IntegrityStatus.MODIFIED).length,
    novos: entries.filter(e => e.status === IntegrityStatus.NEW).length,
  };

  const chartData = [
    { name: 'Íntegros', value: stats.integro, color: '#10b981' },
    { name: 'Adulterados', value: stats.adulterado, color: '#ef4444' },
    { name: 'Novos/Pendentes', value: stats.novos + (entries.length - stats.integro - stats.adulterado - stats.novos), color: '#64748b' },
  ].filter(d => d.value > 0);

  return (
    <div className="grid grid-cols-1 md:grid-cols-3 gap-6 mb-8">
      <div className="bg-slate-800 border border-slate-700 p-6 rounded-xl shadow-lg">
        <h3 className="text-slate-400 text-sm font-medium mb-2 uppercase tracking-wider">Total de Arquivos</h3>
        <p className="text-4xl font-bold text-white">{stats.total}</p>
        <div className="mt-4 text-xs text-slate-500">Arquivos monitorados no sistema</div>
      </div>

      <div className="bg-slate-800 border border-slate-700 p-6 rounded-xl shadow-lg">
        <h3 className="text-slate-400 text-sm font-medium mb-2 uppercase tracking-wider">Status de Segurança</h3>
        <div className="flex items-end justify-between">
          <div>
            <p className={`text-4xl font-bold ${stats.adulterado > 0 ? 'text-red-500' : 'text-emerald-500'}`}>
              {stats.adulterado > 0 ? 'CRÍTICO' : 'SEGURO'}
            </p>
            <div className="mt-2 text-xs text-slate-500">
              {stats.adulterado} ameaças detectadas
            </div>
          </div>
          <div className="w-24 h-24">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart>
                <Pie
                  data={chartData}
                  cx="50%"
                  cy="50%"
                  innerRadius={25}
                  outerRadius={40}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {chartData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <Tooltip />
              </PieChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>

      <div className="bg-slate-800 border border-slate-700 p-6 rounded-xl shadow-lg">
        <h3 className="text-slate-400 text-sm font-medium mb-2 uppercase tracking-wider">Última Varredura</h3>
        <p className="text-xl font-semibold text-white">
          {entries.length > 0 
            ? new Date(Math.max(...entries.map(e => e.lastChecked))).toLocaleString('pt-BR')
            : 'Nunca verificada'}
        </p>
        <div className="mt-4 flex gap-2">
           <span className="px-2 py-1 bg-emerald-500/10 text-emerald-500 text-[10px] rounded border border-emerald-500/20 font-bold">SHA-256 ATIVO</span>
           <span className="px-2 py-1 bg-blue-500/10 text-blue-500 text-[10px] rounded border border-blue-500/20 font-bold">FIM MONITORING</span>
        </div>
      </div>
    </div>
  );
};

export default Dashboard;
