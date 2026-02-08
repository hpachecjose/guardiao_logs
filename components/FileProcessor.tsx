
import React, { useRef, useState } from 'react';
import { computeFileHash } from '../services/hashingService';
import { LogFileEntry, IntegrityStatus } from '../types';

interface FileProcessorProps {
  onProcess: (files: File[], mode: 'init' | 'check' | 'update') => void;
  isProcessing: boolean;
}

const FileProcessor: React.FC<FileProcessorProps> = ({ onProcess, isProcessing }) => {
  const [dragActive, setDragActive] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);

  const handleFiles = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const filesArray = Array.from(e.target.files);
      // Default to check mode if files are dropped/selected
      onProcess(filesArray, 'check');
    }
  };

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      onProcess(Array.from(e.dataTransfer.files), 'check');
    }
  };

  return (
    <div className="bg-slate-800 border border-slate-700 rounded-xl p-6 mb-8 shadow-lg">
      <div className="flex flex-col md:flex-row items-center justify-between gap-4 mb-6">
        <div>
          <h2 className="text-xl font-bold text-white flex items-center gap-2">
            <i className="fa-solid fa-shield-halved text-blue-500"></i>
            Painel de Controle de Integridade
          </h2>
          <p className="text-slate-400 text-sm">Arraste arquivos de log para verificar adulterações ou use os botões abaixo para gerenciar o baseline.</p>
        </div>
        <div className="flex gap-2">
           <button 
             onClick={() => inputRef.current?.click()}
             disabled={isProcessing}
             className="px-4 py-2 bg-blue-600 hover:bg-blue-700 text-white rounded-lg transition-colors flex items-center gap-2 disabled:opacity-50"
           >
             <i className="fa-solid fa-plus"></i> Selecionar Arquivos
           </button>
           <button 
             onClick={() => onProcess([], 'init')}
             className="px-4 py-2 bg-slate-700 hover:bg-slate-600 text-white rounded-lg transition-colors flex items-center gap-2"
           >
             <i className="fa-solid fa-rotate-right"></i> Reiniciar Baseline
           </button>
        </div>
      </div>

      <div 
        className={`relative border-2 border-dashed rounded-xl p-12 flex flex-col items-center justify-center transition-all ${
          dragActive ? 'border-blue-500 bg-blue-500/5' : 'border-slate-600 hover:border-slate-500'
        } ${isProcessing ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}
        onDragEnter={handleDrag}
        onDragLeave={handleDrag}
        onDragOver={handleDrag}
        onDrop={handleDrop}
        onClick={() => !isProcessing && inputRef.current?.click()}
      >
        <input 
          ref={inputRef}
          type="file" 
          multiple 
          className="hidden" 
          onChange={handleFiles}
        />
        
        {isProcessing ? (
          <div className="flex flex-col items-center gap-4">
            <div className="w-12 h-12 border-4 border-blue-500 border-t-transparent rounded-full animate-spin"></div>
            <p className="text-slate-300 font-medium">Calculando hashes SHA-256...</p>
          </div>
        ) : (
          <>
            <div className="w-16 h-16 bg-slate-700 rounded-full flex items-center justify-center mb-4">
              <i className="fa-solid fa-upload text-2xl text-slate-300"></i>
            </div>
            <p className="text-slate-300 text-center font-medium">Arraste os arquivos de log aqui para iniciar a verificação</p>
            <p className="text-slate-500 text-sm text-center mt-2">Suporta arquivos individuais ou múltiplos de uma vez</p>
          </>
        )}
      </div>
    </div>
  );
};

export default FileProcessor;
