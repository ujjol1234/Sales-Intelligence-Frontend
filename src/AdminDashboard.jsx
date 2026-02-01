import React, { useState, useEffect } from 'react';
import { 
  FileText, Upload, Link, Search, Filter, RefreshCw, 
  Trash2, Eye, CheckCircle, AlertCircle, FileSpreadsheet, Loader 
} from 'lucide-react';

// --- MOCK BACKEND (Simulating the API requirements) ---
// This handles the state transitions: UPLOADED -> EXTRACTING -> CHUNKING -> LOADING -> COMPLETED
const processDocument = (docId, updateStatusCallback) => {
  const steps = ['UPLOADED', 'EXTRACTING', 'CHUNKING', 'LOADING', 'COMPLETED'];
  let currentStep = 0;

  const interval = setInterval(() => {
    currentStep++;
    if (currentStep < steps.length) {
      updateStatusCallback(docId, steps[currentStep]);
    } else {
      clearInterval(interval);
    }
  }, 2000); // Advances every 2 seconds for demo
};

// --- COMPONENT: ADMIN DASHBOARD ---
export default function AdminDashboard() {
  const [activeTab, setActiveTab] = useState('registry'); // 'upload' or 'registry'
  
  // -- STATE: Document Registry (The List) --
  const [documents, setDocuments] = useState([
    { id: 1, name: 'Q3_Sales_Report.pdf', type: 'PDF', domain: 'Sales', category: 'Financial', status: 'COMPLETED', date: '2025-10-12', progress: 100 },
    { id: 2, name: 'Competitor_Analysis.xlsx', type: 'XLSX', domain: 'Marketing', category: 'Analysis', status: 'LOADING', date: '2025-11-01', progress: 75 },
  ]);

  // -- STATE: Upload Form --
  const [uploadForm, setUploadForm] = useState({
    name: '', sourceType: 'File', url: '', domain: 'Sales', category: 'Internal', accessLevel: 'Confidential', desc: ''
  });

  // -- HELPER: Handle File Upload --
  const handleUpload = (e) => {
    e.preventDefault();
    const newDoc = {
      id: Date.now(),
      name: uploadForm.name || 'Untitled_Doc',
      type: uploadForm.sourceType === 'File' ? 'PDF' : 'URL',
      domain: uploadForm.domain,
      category: uploadForm.category,
      status: 'UPLOADED',
      date: new Date().toISOString().split('T')[0],
      progress: 10
    };

    // Add to registry
    setDocuments(prev => [newDoc, ...prev]);
    
    // Switch to registry view to show progress
    setActiveTab('registry');
    
    // Trigger the "Mock Processing" simulation
    processDocument(newDoc.id, (id, status) => {
      setDocuments(prevDocs => prevDocs.map(doc => {
        if (doc.id === id) {
          let progress = 10;
          if (status === 'EXTRACTING') progress = 35;
          if (status === 'CHUNKING') progress = 60;
          if (status === 'LOADING') progress = 85;
          if (status === 'COMPLETED') progress = 100;
          return { ...doc, status, progress };
        }
        return doc;
      }));
    });
  };

  return (
    <div className="flex h-screen bg-slate-50 font-sans text-slate-900">
      
      {/* SIDEBAR NAVIGATION */}
      <div className="w-64 bg-slate-900 text-slate-300 flex flex-col">
        <div className="p-6 border-b border-slate-800">
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
             <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center">A</div>
             Admin Panel
          </h1>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <button 
            onClick={() => setActiveTab('upload')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'upload' ? 'bg-blue-600 text-white' : 'hover:bg-slate-800'}`}
          >
            <Upload size={20} /> Ingestion Upload
          </button>
          <button 
            onClick={() => setActiveTab('registry')}
            className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${activeTab === 'registry' ? 'bg-blue-600 text-white' : 'hover:bg-slate-800'}`}
          >
            <FileText size={20} /> Document Registry
          </button>
        </nav>
      </div>

      {/* MAIN CONTENT AREA */}
      <div className="flex-1 flex flex-col overflow-hidden">
        
        {/* HEADER */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8">
          <h2 className="text-lg font-semibold text-slate-800">
            {activeTab === 'upload' ? 'Ingest New Document' : 'Document Registry'}
          </h2>
          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-500">Admin User</span>
            <div className="w-8 h-8 bg-slate-200 rounded-full"></div>
          </div>
        </header>

        {/* CONTENT SCROLLABLE */}
        <div className="flex-1 overflow-auto p-8">
          
          {/* --- VIEW: UPLOAD FORM --- */}
          {activeTab === 'upload' && (
            <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-sm border border-slate-200 p-8">
              <form onSubmit={handleUpload} className="space-y-6">
                
                {/* Source Type Selection */}
                <div className="grid grid-cols-2 gap-4 p-1 bg-slate-100 rounded-lg">
                  {['File', 'URL'].map(type => (
                    <button
                      key={type}
                      type="button"
                      onClick={() => setUploadForm({...uploadForm, sourceType: type})}
                      className={`py-2 rounded-md text-sm font-medium transition-all ${uploadForm.sourceType === type ? 'bg-white shadow text-blue-600' : 'text-slate-500 hover:text-slate-700'}`}
                    >
                      {type === 'File' ? 'Upload File' : 'Import from URL'}
                    </button>
                  ))}
                </div>

                {/* File/URL Input */}
                <div>
                  <label className="block text-sm font-medium mb-1">Source Path</label>
                  <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center hover:bg-slate-50 transition-colors">
                    {uploadForm.sourceType === 'File' ? (
                       <div className="flex flex-col items-center gap-2 text-slate-500">
                         <Upload size={32} />
                         <span>Click to browse PDF, CSV, XLSX</span>
                       </div>
                    ) : (
                      <div className="flex items-center gap-2 bg-slate-50 p-2 rounded border">
                        <Link size={16} className="text-slate-400"/>
                        <input 
                           className="bg-transparent flex-1 outline-none text-sm"
                           placeholder="https://example.com/report.pdf"
                           onChange={(e) => setUploadForm({...uploadForm, url: e.target.value})}
                        />
                      </div>
                    )}
                  </div>
                </div>

                {/* Metadata Fields */}
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <label className="block text-sm font-medium mb-1">Document Name *</label>
                    <input 
                      required
                      className="w-full border rounded-lg p-2 text-sm" 
                      placeholder="e.g. Annual Sales Report"
                      onChange={(e) => setUploadForm({...uploadForm, name: e.target.value})}
                    />
                  </div>
                  <div>
                    <label className="block text-sm font-medium mb-1">Business Domain</label>
                    <select className="w-full border rounded-lg p-2 text-sm"
                      onChange={(e) => setUploadForm({...uploadForm, domain: e.target.value})}
                    >
                      <option>Sales</option>
                      <option>Marketing</option>
                      <option>Finance</option>
                    </select>
                  </div>
                </div>

                <button className="w-full bg-blue-600 hover:bg-blue-700 text-white py-2.5 rounded-lg font-medium transition-colors">
                  Start Ingestion Pipeline
                </button>
              </form>
            </div>
          )}

          {/* --- VIEW: REGISTRY LIST --- */}
          {activeTab === 'registry' && (
            <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
              
              {/* Toolbar */}
              <div className="p-4 border-b border-slate-100 flex gap-4">
                <div className="flex-1 relative">
                  <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
                  <input className="w-full pl-10 pr-4 py-2 border rounded-lg text-sm" placeholder="Search documents..." />
                </div>
                <button className="flex items-center gap-2 px-4 py-2 border rounded-lg text-sm text-slate-600 hover:bg-slate-50">
                  <Filter size={18} /> Filter
                </button>
              </div>

              {/* Table Header */}
              <div className="grid grid-cols-12 gap-4 p-4 bg-slate-50 text-xs font-semibold text-slate-500 uppercase">
                <div className="col-span-4">Document Name</div>
                <div className="col-span-2">Domain</div>
                <div className="col-span-2">Type</div>
                <div className="col-span-3">Ingestion Status</div>
                <div className="col-span-1 text-right">Actions</div>
              </div>

              {/* Table Rows */}
              <div className="divide-y divide-slate-100">
                {documents.map(doc => (
                  <div key={doc.id} className="grid grid-cols-12 gap-4 p-4 items-center hover:bg-slate-50 transition-colors">
                    
                    {/* Name */}
                    <div className="col-span-4 flex items-center gap-3">
                      <div className="p-2 bg-blue-50 text-blue-600 rounded">
                        {doc.type === 'XLSX' ? <FileSpreadsheet size={20}/> : <FileText size={20}/>}
                      </div>
                      <div>
                        <p className="font-medium text-slate-900 text-sm">{doc.name}</p>
                        <p className="text-xs text-slate-500">{doc.date}</p>
                      </div>
                    </div>

                    {/* Domain */}
                    <div className="col-span-2">
                      <span className="px-2 py-1 bg-slate-100 text-slate-600 rounded text-xs font-medium">{doc.domain}</span>
                    </div>

                    {/* Type */}
                    <div className="col-span-2 text-sm text-slate-600">{doc.type}</div>

                    {/* Status & Progress Bar */}
                    <div className="col-span-3">
                      <div className="flex items-center justify-between mb-1">
                        <span className={`text-xs font-bold ${
                          doc.status === 'COMPLETED' ? 'text-emerald-600' : 
                          doc.status === 'FAILED' ? 'text-red-600' : 'text-blue-600'
                        }`}>
                          {doc.status}
                        </span>
                        <span className="text-xs text-slate-400">{doc.progress}%</span>
                      </div>
                      <div className="w-full bg-slate-100 rounded-full h-1.5 overflow-hidden">
                        <div 
                          className={`h-full rounded-full transition-all duration-500 ${
                            doc.status === 'COMPLETED' ? 'bg-emerald-500' : 
                            doc.status === 'FAILED' ? 'bg-red-500' : 'bg-blue-500 animate-pulse'
                          }`}
                          style={{width: `${doc.progress}%`}}
                        />
                      </div>
                    </div>

                    {/* Actions */}
                    <div className="col-span-1 flex justify-end gap-2 text-slate-400">
                      <button className="hover:text-blue-600"><RefreshCw size={16}/></button>
                      <button className="hover:text-red-600"><Trash2 size={16}/></button>
                    </div>

                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}