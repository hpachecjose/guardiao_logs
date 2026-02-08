
import React from 'react';
import { LogFileEntry, IntegrityStatus } from '../types';
import { formatFileSize } from '../services/hashingService';

interface LogTableProps {
  entries: LogFileEntry[];
  onUpdate: (entry: LogFileEntry) => void;
  onRemove: (id: string) => void;
}

const LogTable: React.FC<LogTableProps> = ({ entries, onUpdate, onRemove }) => {
  if (entries.length === 0) return null;

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl shadow-lg overflow-hidden">
      <div className="p-4 border-b border-slate-700 bg-slate-800/50 flex justify-between items-center">
        <h3 className="text-white font-semibold">Lista de Arquivos Monitorados</h3>
        <span className="text-xs text-slate-400">{entries.length} arquivos totais</span>
      </div>
      <div className="overflow-x-auto">
        <table className="w-full text-left">
          <thead>
            <tr className="bg-slate-900/50 text-slate-400 text-xs uppercase tracking-wider">
              <th className="px-6 py-4">Arquivo</th>
              <th className="px-6 py-4">Tamanho</th>
              <th className="px-6 py-4">Hash SHA-256 (Truncado)</th>
              <th className="px-6 py-4">Status</th>
              <th className="px-6 py-4 text-right">Ações</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-700">
            {entries.map((entry) => (
              <tr key={entry.id} className="hover:bg-slate-700/30 transition-colors">
                <td className="px-6 py-4">
                  <div className="flex flex-col">
                    <span className="text-slate-200 font-medium">{entry.name}</span>
                    <span className="text-slate-500 text-[10px] font-mono">{entry.path || '/var/log/' + entry.name}</span>
                  </div>
                </td>
                <td className="px-6 py-4 text-slate-400 text-sm">
                  {formatFileSize(entry.size)}
                </td>
                <td className="px-6 py-4">
                  <span className="text-slate-500 text-xs font-mono bg-slate-900 px-2 py-1 rounded">
                    {entry.lastHash.substring(0, 16)}...
                  </span>
                </td>
                <td className="px-6 py-4">
                  {entry.status === IntegrityStatus.UNMODIFIED && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-emerald-500/10 text-emerald-500 border border-emerald-500/20">
                      <span className="w-1.5 h-1.5 rounded-full bg-emerald-500"></span>
                      Íntegro
                    </span>
                  )}
                  {entry.status === IntegrityStatus.MODIFIED && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-red-500/10 text-red-500 border border-red-500/20">
                      <span className="w-1.5 h-1.5 rounded-full bg-red-500 animate-pulse"></span>
                      Adulterado!
                    </span>
                  )}
                  {entry.status === IntegrityStatus.NEW && (
                    <span className="inline-flex items-center gap-1.5 px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-500/10 text-blue-500 border border-blue-500/20">
                      <span className="w-1.5 h-1.5 rounded-full bg-blue-500"></span>
                      Novo Registro
                    </span>
                  )}
                </td>
                <td className="px-6 py-4 text-right space-x-2">
                  <button 
                    onClick={() => onUpdate(entry)}
                    className="p-2 text-slate-400 hover:text-white hover:bg-slate-700 rounded-lg transition-all"
                    title="Atualizar Baseline (Marcar como seguro)"
                  >
                    <i className="fa-solid fa-check-double"></i>
                  </button>
                  <button 
                    onClick={() => onRemove(entry.id)}
                    className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-all"
                    title="Remover Monitoramento"
                  >
                    <i className="fa-solid fa-trash-can"></i>
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default LogTable;
