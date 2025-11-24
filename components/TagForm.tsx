import React from 'react';
import { Type, Calendar, Hash, AlignLeft } from 'lucide-react';

interface TagFormProps {
  tags: string[];
  values: Record<string, string>;
  onChange: (tag: string, value: string) => void;
}

const TagForm: React.FC<TagFormProps> = ({ tags, values, onChange }) => {
  if (tags.length === 0) {
    return (
      <div className="text-center p-8 bg-slate-50 rounded-xl border border-slate-200">
        <p className="text-slate-500">Aucune balise détectée (ex: <code className="bg-slate-200 px-1 rounded">{`{nom}`}</code>) dans ce document.</p>
      </div>
    );
  }

  // Helper to guess input type based on tag name
  const getInputType = (tag: string) => {
    const lower = tag.toLowerCase();
    if (lower.includes('date') || lower.includes('jour')) return 'date';
    if (lower.includes('email') || lower.includes('mail')) return 'email';
    if (lower.includes('tel') || lower.includes('phone')) return 'tel';
    if (lower.includes('montant') || lower.includes('prix') || lower.includes('nombre')) return 'number';
    return 'text';
  };

  const getIcon = (tag: string) => {
    const type = getInputType(tag);
    if (type === 'date') return <Calendar className="w-4 h-4 text-slate-400" />;
    if (type === 'number') return <Hash className="w-4 h-4 text-slate-400" />;
    if (tag.length > 20) return <AlignLeft className="w-4 h-4 text-slate-400" />;
    return <Type className="w-4 h-4 text-slate-400" />;
  };

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
      {tags.map((tag) => (
        <div key={tag} className="bg-white p-1 rounded-lg">
          <label className="block text-sm font-medium text-slate-700 mb-1.5 ml-1">
            {tag.charAt(0).toUpperCase() + tag.slice(1)}
          </label>
          <div className="relative group">
            <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
              {getIcon(tag)}
            </div>
            <input
              type={getInputType(tag)}
              value={values[tag] || ''}
              onChange={(e) => onChange(tag, e.target.value)}
              className="
                block w-full pl-10 pr-3 py-2.5 
                bg-slate-50 border border-slate-200 rounded-lg
                text-slate-900 text-sm placeholder-slate-400
                focus:ring-2 focus:ring-indigo-500/20 focus:border-indigo-500 focus:bg-white
                transition-all duration-200
              "
              placeholder={`Valeur pour {${tag}}`}
            />
          </div>
        </div>
      ))}
    </div>
  );
};

export default TagForm;