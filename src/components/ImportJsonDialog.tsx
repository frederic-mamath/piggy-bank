import React, { useState, useRef } from 'react';
import { useAppContext } from '../store';
import Dialog from '@mui/material/Dialog';
import DialogTitle from '@mui/material/DialogTitle';
import DialogContent from '@mui/material/DialogContent';
import DialogActions from '@mui/material/DialogActions';
import Button from '@mui/material/Button';
import { UploadCloud, X } from 'lucide-react';

interface Props {
  open: boolean;
  onClose: () => void;
}

export const ImportJsonDialog = ({ open, onClose }: Props) => {
  const { importData } = useAppContext();
  const [isDragging, setIsDragging] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const processFile = (file: File) => {
    setError(null);
    if (!file.name.endsWith('.json')) {
      setError('Please upload a valid .json file.');
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      try {
        const parsed = JSON.parse(event.target?.result as string);
        
        // Basic validation to ensure it looks like a Piggy Bank data file
        if (!parsed.categories || !parsed.spendings) {
           throw new Error("Invalid Piggy Bank data structure.");
        }
        
        importData(parsed);
        onClose();
      } catch (err) {
        setError('Failed to parse JSON file. Ensure it matches the required structure.');
      }
    };
    reader.onerror = () => setError('Error reading the file.');
    reader.readAsText(file);
  };

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(true);
  };

  const handleDragLeave = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
  };

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragging(false);
    
    if (e.dataTransfer.files && e.dataTransfer.files.length > 0) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const expectedJson = `{ 
  "categories": [{ "id": "...", "name": "..." }],
  "subCategories": [{ "id": "...", "categoryId": "...", "name": "..." }],
  "incomes": [{ "id": "...", "name": "...", "amountPerMonth": 0, "startDate": "YYYY-MM-DD" }],
  "spendings": [{ "id": "...", "name": "...", "price": 0, "date": "YYYY-MM-DD", "categoryId": "...", "subCategoryId": "..." }],
  "subscriptions": [{ "id": "...", "name": "...", "pricePerMonth": 0, "startDate": "YYYY-MM-DD", "categoryId": "...", "subCategoryId": "..." }],
  "budgets": [{ "id": "...", "categoryId": "...", "subCategoryId": "...", "targetAmount": 0 }]
}`;

  return (
    <Dialog open={open} onClose={onClose} maxWidth="md" fullWidth>
      <DialogTitle className="flex justify-between items-center m-0 p-4 border-b border-gray-200">
        <span className="font-bold text-gray-800 text-xl">Import JSON Data</span>
        <button onClick={onClose} className="p-1 text-gray-400 hover:bg-gray-100 hover:text-gray-600 rounded-full transition-colors">
          <X size={20} />
        </button>
      </DialogTitle>
      
      <DialogContent className="p-6">
        <div className="space-y-6 mt-2">
          {/* Drag and Drop Zone */}
          <div 
            className={`border-2 border-dashed rounded-xl p-10 flex flex-col items-center justify-center text-center cursor-pointer transition-all duration-200 
              ${isDragging 
                ? 'border-blue-500 bg-blue-50 scale-[1.02]' 
                : 'border-gray-300 bg-gray-50 hover:bg-gray-100 hover:border-gray-400'}`}
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            onClick={() => fileInputRef.current?.click()}
          >
            <UploadCloud size={48} className={`mb-4 transition-colors ${isDragging ? 'text-blue-500' : 'text-gray-400'}`} />
            <p className="text-lg font-semibold text-gray-700">Click to upload or drag and drop</p>
            <p className="text-sm text-gray-500 mt-1">Only .json files are supported</p>
            <input 
              type="file" 
              accept=".json" 
              className="hidden" 
              ref={fileInputRef} 
              onChange={(e) => {
                if (e.target.files && e.target.files.length > 0) {
                  processFile(e.target.files[0]);
                  // Reset the input value so the same file can be selected again if needed
                  if (fileInputRef.current) fileInputRef.current.value = '';
                }
              }} 
            />
          </div>

          {error && (
            <div className="bg-red-50 border border-red-200 text-red-600 px-4 py-3 rounded-lg text-sm font-medium">
              {error}
            </div>
          )}

          {/* Expected Structure Codeblock */}
          <div>
            <h4 className="text-sm font-bold text-gray-700 mb-2">Expected JSON Format:</h4>
            <div className="bg-gray-900 rounded-lg overflow-hidden border border-gray-800 shadow-inner">
              <pre className="text-gray-100 p-4 text-xs sm:text-sm overflow-x-auto leading-relaxed">
                <code>{expectedJson}</code>
              </pre>
            </div>
          </div>
        </div>
      </DialogContent>
      
      <DialogActions className="p-4 border-t border-gray-200 bg-gray-50 rounded-b-lg">
        <Button onClick={onClose} color="inherit" className="font-semibold px-4 py-2 hover:bg-gray-200 rounded-lg">
          Cancel
        </Button>
      </DialogActions>
    </Dialog>
  );
};
