import PizZip from 'pizzip';
import Docxtemplater from 'docxtemplater';
import saveAs from 'file-saver';

/**
 * Extracts unique tags from a DOCX file content.
 * Note: This uses getFullText() which is a heuristic. It works best if tags
 * are typed without heavy formatting interruptions in the Word doc.
 */
export const parseTagsFromDoc = async (file: File): Promise<string[]> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result;
        if (!content) throw new Error("Échec de la lecture du fichier.");

        const zip = new PizZip(content as ArrayBuffer);
        
        // Configure docxtemplater with paragraphLoop to handle simple loops if needed, though we focus on tags
        const doc = new Docxtemplater(zip, {
          paragraphLoop: true,
          linebreaks: true,
        });

        const text = doc.getFullText();
        
        // Regex to find {tagName} patterns
        // Matches anything inside curly braces that isn't a curly brace
        const regex = /{([^{}]+)}/g;
        const matches = [...text.matchAll(regex)];
        
        // Extract the key (group 1) and deduplicate
        const uniqueTags = Array.from(new Set(matches.map(m => m[1].trim()))).filter(t => t.length > 0);
        
        resolve(uniqueTags);
      } catch (error) {
        console.error("Error parsing docx:", error);
        reject(error);
      }
    };
    reader.onerror = (err) => reject(err);
    reader.readAsArrayBuffer(file);
  });
};

/**
 * Generates a new DOCX file with the provided data and triggers a download.
 */
export const generateAndDownloadDoc = async (file: File, data: Record<string, string>): Promise<void> => {
  return new Promise((resolve, reject) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      try {
        const content = e.target?.result;
        if (!content) throw new Error("Échec de la lecture du fichier source.");

        const zip = new PizZip(content as ArrayBuffer);
        const doc = new Docxtemplater(zip, {
          paragraphLoop: true,
          linebreaks: true,
        });

        // Render the document with the provided data
        doc.render(data);

        // Generate the output blob
        const out = doc.getZip().generate({
          type: 'blob',
          mimeType: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
        });

        // Create a filename with _rempli appended
        const originalName = file.name.replace(/\.docx$/i, '');
        const newFilename = `${originalName}_rempli.docx`;

        saveAs(out, newFilename);
        resolve();
      } catch (error) {
        console.error("Error generating docx:", error);
        reject(error);
      }
    };
    reader.onerror = (err) => reject(err);
    reader.readAsArrayBuffer(file);
  });
};