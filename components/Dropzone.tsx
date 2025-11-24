import React, { useCallback, useState } from 'react';
import { Upload, FileText, AlertCircle } from 'lucide-react';

interface DropzoneProps {
  onFileLoaded: (file: File) => void;
  isLoading: boolean;
}

const Dropzone: React.FC<DropzoneProps> = ({ onFileLoaded, isLoading }) => {
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const validateAndLoad = (file: File) => {
    if (file.type !== "application/vnd.openxmlformats-officedocument.wordprocessingml.document") {
      setError("Veuillez sélectionner un fichier Word (.docx) valide.");
      return;
    }
    setError(null);
    onFileLoaded(file);
  };

  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      validateAndLoad(e.dataTransfer.files[0]);
    }
  }, [onFileLoaded]);

  const handleFileInput = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files.length > 0) {
      validateAndLoad(e.target.files[0]);
    }
  };

  return (
    <div className="w-full">
      <div
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={`
          relative border-2 border-dashed rounded-xl p-8 transition-all duration-300 ease-in-out
          flex flex-col items-center justify-center text-center cursor-pointer group
          ${isDragging 
            ? 'border-indigo-500 bg-indigo-50/50' 
            : 'border-slate-300 hover:border-indigo-400 hover:bg-slate-50'
          }
          ${isLoading ? 'opacity-50 pointer-events-none' : ''}
        `}
      >
        <input
          type="file"
          accept=".docx"
          onChange={handleFileInput}
          className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
          disabled={isLoading}
        />
        
        <div className={`p-4 rounded-full bg-slate-100 mb-4 group-hover:scale-110 transition-transform duration-300 ${isDragging ? 'bg-indigo-100' : ''}`}>
          {isLoading ? (
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-indigo-600"></div>
          ) : (
            <Upload className={`w-8 h-8 ${isDragging ? 'text-indigo-600' : 'text-slate-500'}`} />
          )}
        </div>

        <h3 className="text-lg font-medium text-slate-800 mb-1">
          {isLoading ? 'Analyse du fichier...' : 'Glissez-déposez votre fichier Word ici'}
        </h3>
        <p className="text-sm text-slate-500 mb-4">
          ou cliquez pour parcourir vos dossiers
        </p>

        <div className="flex items-center gap-2 text-xs text-slate-400 bg-slate-100 px-3 py-1 rounded-full">
          <FileText className="w-3 h-3" />
          Formats supportés : .docx uniquement
        </div>
      </div>

      {error && (
        <div className="mt-4 p-3 bg-red-50 text-red-700 text-sm rounded-lg flex items-center gap-2 animate-fadeIn">
          <AlertCircle className="w-4 h-4" />
          {error}
        </div>
      )}
    </div>
  );
};

export default Dropzone;