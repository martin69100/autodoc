import React, { useState } from 'react';
import Dropzone from './components/Dropzone';
import TagForm from './components/TagForm';
import { parseTagsFromDoc, generateAndDownloadDoc } from './services/docxService';
import { FileDown, RefreshCcw, FileText, CheckCircle2, AlertTriangle, X } from 'lucide-react';
import { ProcessingStatus } from './types';

function App() {
  const [file, setFile] = useState<File | null>(null);
  const [tags, setTags] = useState<string[]>([]);
  const [formValues, setFormValues] = useState<Record<string, string>>({});
  const [status, setStatus] = useState<ProcessingStatus>({ state: 'idle' });

  const handleFileLoaded = async (loadedFile: File) => {
    setFile(loadedFile);
    setStatus({ state: 'parsing' });
    setTags([]);
    setFormValues({});

    try {
      const parsedTags = await parseTagsFromDoc(loadedFile);
      setTags(parsedTags);
      
      // Initialize form values
      const initialValues: Record<string, string> = {};
      parsedTags.forEach(tag => initialValues[tag] = '');
      setFormValues(initialValues);
      
      setStatus({ state: 'ready' });
    } catch (error) {
      console.error(error);
      setStatus({ 
        state: 'error', 
        message: "Impossible d'analyser le fichier. Assurez-vous qu'il s'agit d'un document .docx valide et non corrompu." 
      });
      setFile(null);
    }
  };

  const handleValueChange = (tag: string, value: string) => {
    setFormValues(prev => ({ ...prev, [tag]: value }));
  };

  const handleGenerate = async () => {
    if (!file) return;

    setStatus({ state: 'generating' });
    try {
      await generateAndDownloadDoc(file, formValues);
      setStatus({ state: 'success', message: "Document généré avec succès !" });
    } catch (error) {
      console.error(error);
      setStatus({ 
        state: 'error', 
        message: "Une erreur est survenue lors de la génération du document." 
      });
    }
  };

  const handleReset = () => {
    setFile(null);
    setTags([]);
    setFormValues({});
    setStatus({ state: 'idle' });
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-50 to-indigo-50/30 p-4 md:p-8">
      <div className="max-w-4xl mx-auto space-y-8">
        
        {/* Header */}
        <header className="text-center space-y-2 pt-8">
          <div className="inline-flex items-center justify-center p-3 bg-white rounded-2xl shadow-sm border border-slate-100 mb-4">
            <div className="bg-indigo-600 p-2 rounded-xl mr-3 shadow-indigo-200 shadow-lg">
              <FileText className="w-6 h-6 text-white" />
            </div>
            <h1 className="text-2xl font-bold text-slate-800 tracking-tight">DocxAutoFill</h1>
          </div>
          <p className="text-slate-500 max-w-lg mx-auto">
            Automatisez le remplissage de vos documents Word. Importez un modèle avec des balises <span className="font-mono text-xs bg-slate-200 px-1 py-0.5 rounded text-slate-700">{`{balise}`}</span> et générez la version finale instantanément.
          </p>
        </header>

        {/* Main Content Card */}
        <div className="bg-white rounded-2xl shadow-xl shadow-slate-200/50 border border-slate-100 overflow-hidden">
          
          {/* Step 1: Upload */}
          {!file && (
            <div className="p-8 md:p-12 animate-fadeIn">
              <Dropzone 
                onFileLoaded={handleFileLoaded} 
                isLoading={status.state === 'parsing'} 
              />
            </div>
          )}

          {/* Step 2: Form & Actions */}
          {file && (
            <div className="flex flex-col h-full animate-fadeIn">
              {/* File Info Bar */}
              <div className="bg-slate-50 border-b border-slate-100 px-6 py-4 flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-indigo-100 rounded-lg">
                    <FileText className="w-5 h-5 text-indigo-600" />
                  </div>
                  <div>
                    <h3 className="font-medium text-slate-900">{file.name}</h3>
                    <p className="text-xs text-slate-500">
                      {(file.size / 1024).toFixed(0)} KB • {tags.length} balise{tags.length !== 1 ? 's' : ''} détectée{tags.length !== 1 ? 's' : ''}
                    </p>
                  </div>
                </div>
                <button 
                  onClick={handleReset}
                  className="p-2 hover:bg-slate-200 rounded-full text-slate-400 hover:text-slate-600 transition-colors"
                  title="Changer de fichier"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Form Content */}
              <div className="p-6 md:p-8">
                {status.state === 'error' ? (
                  <div className="p-4 bg-red-50 text-red-700 rounded-xl flex items-start gap-3">
                    <AlertTriangle className="w-5 h-5 shrink-0 mt-0.5" />
                    <div>
                      <p className="font-medium">Erreur</p>
                      <p className="text-sm opacity-90">{status.message}</p>
                      <button onClick={handleReset} className="mt-3 text-sm font-medium underline hover:text-red-800">Réessayer</button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-6">
                    <div>
                      <h2 className="text-lg font-semibold text-slate-800 mb-4 flex items-center gap-2">
                        <span className="flex items-center justify-center w-6 h-6 rounded-full bg-slate-900 text-white text-xs">1</span>
                        Remplissez les informations
                      </h2>
                      <TagForm 
                        tags={tags} 
                        values={formValues} 
                        onChange={handleValueChange} 
                      />
                    </div>
                  </div>
                )}
              </div>

              {/* Action Footer */}
              <div className="bg-slate-50 px-6 py-5 border-t border-slate-100 flex flex-col sm:flex-row items-center justify-between gap-4 sticky bottom-0 z-10">
                 <div className="text-sm text-slate-500 hidden sm:block">
                    {status.state === 'success' && (
                      <span className="flex items-center gap-2 text-green-600 font-medium animate-fadeIn">
                        <CheckCircle2 className="w-4 h-4" />
                        Téléchargement lancé !
                      </span>
                    )}
                 </div>

                 <div className="flex w-full sm:w-auto gap-3">
                   <button
                    onClick={handleReset}
                    className="flex-1 sm:flex-none px-5 py-2.5 border border-slate-300 text-slate-700 font-medium rounded-xl hover:bg-white hover:border-slate-400 focus:ring-4 focus:ring-slate-100 transition-all flex items-center justify-center gap-2"
                   >
                     <RefreshCcw className="w-4 h-4" />
                     Réinitialiser
                   </button>
                   
                   <button
                    onClick={handleGenerate}
                    disabled={status.state === 'generating' || tags.length === 0}
                    className={`
                      flex-1 sm:flex-none px-6 py-2.5 rounded-xl font-semibold text-white shadow-lg shadow-indigo-200
                      flex items-center justify-center gap-2 transition-all transform active:scale-95
                      ${status.state === 'generating' || tags.length === 0
                        ? 'bg-slate-300 cursor-not-allowed shadow-none' 
                        : 'bg-indigo-600 hover:bg-indigo-700 hover:-translate-y-0.5'
                      }
                    `}
                   >
                     {status.state === 'generating' ? (
                       <>
                        <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-white"></div>
                        Génération...
                       </>
                     ) : (
                       <>
                        <FileDown className="w-4 h-4" />
                        Générer le document
                       </>
                     )}
                   </button>
                 </div>
              </div>
            </div>
          )}
        </div>
        
        <footer className="text-center text-slate-400 text-sm pb-8">
          <p>© {new Date().getFullYear()} DocxAutoFill. Traitement local et sécurisé.</p>
        </footer>
      </div>
    </div>
  );
}

export default App;