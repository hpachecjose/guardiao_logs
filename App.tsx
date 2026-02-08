
import React, { useState, useEffect, useCallback } from 'react';
import Dashboard from './components/Dashboard';
import FileProcessor from './components/FileProcessor';
import LogTable from './components/LogTable';
import { storageService } from './services/storageService';
import { computeFileHash } from './services/hashingService';
import { LogFileEntry, IntegrityStatus } from './types';

const App: React.FC = () => {
  const [entries, setEntries] = useState<LogFileEntry[]>([]);
  const [isProcessing, setIsProcessing] = useState(false);
  const [notifications, setNotifications] = useState<{msg: string, type: 'success' | 'error' | 'warning'}[]>([]);

  useEffect(() => {
    const baseline = storageService.getBaseline();
    setEntries(baseline);
  }, []);

  const addNotification = (msg: string, type: 'success' | 'error' | 'warning' = 'success') => {
    const id = Date.now();
    setNotifications(prev => [...prev, { msg, type }]);
    setTimeout(() => {
      setNotifications(prev => prev.slice(1));
    }, 4000);
  };

  const processFiles = async (files: File[], mode: 'init' | 'check' | 'update') => {
    if (mode === 'init' && files.length === 0) {
      if (window.confirm("Isso irá remover todos os hashes armazenados. Deseja continuar?")) {
        storageService.clearBaseline();
        setEntries([]);
        addNotification("Baseline reiniciado com sucesso.", "warning");
      }
      return;
    }

    setIsProcessing(true);
    const newBaseline = mode === 'init' ? [] : [...entries];
    const currentBaseline = storageService.getBaseline();

    try {
      for (const file of files) {
        const hash = await computeFileHash(file);
        const existing = currentBaseline.find(e => e.name === file.name);

        let status: IntegrityStatus = IntegrityStatus.NEW;
        if (existing) {
          status = hash === existing.lastHash ? IntegrityStatus.UNMODIFIED : IntegrityStatus.MODIFIED;
          
          if (status === IntegrityStatus.MODIFIED) {
            addNotification(`Alerta: Arquivo ${file.name} foi modificado!`, 'error');
          }
        } else {
          addNotification(`Novo arquivo detectado: ${file.name}`, 'warning');
        }

        const newEntry: LogFileEntry = {
          id: existing?.id || crypto.randomUUID(),
          name: file.name,
          path: (file as any).webkitRelativePath || `/var/log/${file.name}`,
          lastHash: hash,
          lastChecked: Date.now(),
          status: status,
          size: file.size
        };

        const idx = newBaseline.findIndex(e => e.name === file.name);
        if (idx !== -1) {
          newBaseline[idx] = newEntry;
        } else {
          newBaseline.push(newEntry);
        }
      }

      setEntries(newBaseline);
      storageService.saveBaseline(newBaseline);
      
      if (mode === 'init') {
        addNotification(`${files.length} hashes armazenados com sucesso.`);
      } else {
        addNotification("Verificação concluída.");
      }
    } catch (error) {
      console.error(error);
      addNotification("Erro ao processar arquivos.", "error");
    } finally {
      setIsProcessing(false);
    }
  };

  const handleUpdateBaseline = (entry: LogFileEntry) => {
    const updated = { 
      ...entry, 
      status: IntegrityStatus.UNMODIFIED,
      lastChecked: Date.now() 
    };
    const newEntries = entries.map(e => e.id === entry.id ? updated : e);
    setEntries(newEntries);
    storageService.saveBaseline(newEntries);
    addNotification(`Hash de ${entry.name} atualizado no baseline.`);
  };

  const handleRemoveEntry = (id: string) => {
    const newEntries = entries.filter(e => e.id !== id);
    setEntries(newEntries);
    storageService.saveBaseline(newEntries);
    addNotification("Arquivo removido do monitoramento.");
  };

  return (
    <div className="min-h-screen bg-slate-900 text-slate-200 p-4 md:p-8">
      {/* Notificações */}
      <div className="fixed bottom-6 right-6 z-50 flex flex-col gap-2">
        {notifications.map((n, i) => (
          <div key={i} className={`px-6 py-4 rounded-xl shadow-2xl border flex items-center gap-3 animate-bounce-in ${
            n.type === 'success' ? 'bg-emerald-900/90 border-emerald-500 text-emerald-100' :
            n.type === 'error' ? 'bg-red-900/90 border-red-500 text-red-100' :
            'bg-amber-900/90 border-amber-500 text-amber-100'
          }`}>
            <i className={`fa-solid ${
              n.type === 'success' ? 'fa-circle-check' :
              n.type === 'error' ? 'fa-triangle-exclamation' : 'fa-circle-info'
            }`}></i>
            <span className="text-sm font-medium">{n.msg}</span>
          </div>
        ))}
      </div>

      <div className="max-w-6xl mx-auto">
        <header className="mb-10 flex flex-col md:flex-row md:items-center justify-between gap-4">
          <div>
            <h1 className="text-3xl font-bold text-white tracking-tight flex items-center gap-3">
              <span className="bg-blue-600 p-2 rounded-lg"><i className="fa-solid fa-fingerprint"></i></span>
              Guardião de Logs
            </h1>
            <p className="text-slate-400 mt-1">Ferramenta de Verificação de Integridade de Arquivos (FIM)</p>
          </div>
          <div className="flex items-center gap-4 bg-slate-800/50 p-2 rounded-xl border border-slate-700">
             <div className="text-right">
                <p className="text-[10px] text-slate-500 uppercase font-bold tracking-widest">Motor de Hashing</p>
                <p className="text-xs text-blue-400 font-mono">OpenSSL/SHA-256 Web Crypto</p>
             </div>
             <div className="w-px h-8 bg-slate-700"></div>
             <i className="fa-solid fa-server text-slate-500 text-xl"></i>
          </div>
        </header>

        <Dashboard entries={entries} />
        
        <FileProcessor 
          onProcess={processFiles} 
          isProcessing={isProcessing} 
        />

        <LogTable 
          entries={entries} 
          onUpdate={handleUpdateBaseline}
          onRemove={handleRemoveEntry}
        />

        <footer className="mt-12 pt-8 border-t border-slate-800 text-center text-slate-500 text-sm">
          <p>© 2024 Guardião de Logs - Segurança e Integridade de Dados</p>
          <div className="flex justify-center gap-4 mt-2">
             <span className="flex items-center gap-1"><i className="fa-solid fa-lock text-[10px]"></i> Criptografia de ponta</span>
             <span className="flex items-center gap-1"><i className="fa-solid fa-bolt text-[10px]"></i> Processamento local</span>
          </div>
        </footer>
      </div>

      <style>{`
        @keyframes bounce-in {
          0% { transform: translateY(20px); opacity: 0; }
          60% { transform: translateY(-5px); opacity: 1; }
          100% { transform: translateY(0); }
        }
        .animate-bounce-in {
          animation: bounce-in 0.4s ease-out forwards;
        }
      `}</style>
    </div>
  );
};

export default App;
