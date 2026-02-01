import React, { useState, useEffect } from 'react';
import { BrowserRouter, Routes, Route, Link, useParams, useNavigate, useLocation } from 'react-router-dom';
import { 
  FileText, Upload, LayoutDashboard, Search, Filter, 
  CheckCircle, AlertCircle, Clock, FileSpreadsheet, 
  ArrowLeft, Terminal, Loader2 
} from 'lucide-react';

// --- MOCK DATABASE & LOGIC ---
// In a real app, this would be your Backend API
const MOCK_DB = [
  { id: '101', name: 'Q3_Sales_Report.pdf', type: 'PDF', domain: 'Sales', status: 'COMPLETED', date: '2025-10-12', progress: 100 },
  { id: '102', name: 'Competitor_Analysis.xlsx', type: 'XLSX', domain: 'Marketing', status: 'FAILED', date: '2025-11-01', progress: 45 },
];

const MOCK_LOGS = [
  { time: '10:00:01', level: 'INFO', msg: 'Initiating ingestion pipeline...' },
  { time: '10:00:02', level: 'INFO', msg: 'File uploaded to bucket: s3://raw-data/...' },
  { time: '10:00:05', level: 'INFO', msg: 'Text extraction started using OCR...' },
];

// --- COMPONENT 1: LAYOUT (Sidebar + Header) ---
// This acts like your "MainActivity" that holds the Fragments
const DashboardLayout = ({ children }) => {
  const location = useLocation();
  
  return (
    <div className="flex h-screen bg-slate-50 text-slate-900">
      {/* Sidebar */}
      <div className="w-64 bg-slate-900 text-slate-300 flex flex-col shrink-0">
        <div className="p-6 border-b border-slate-800">
          <h1 className="text-xl font-bold text-white flex items-center gap-2">
             <div className="w-8 h-8 bg-blue-600 rounded flex items-center justify-center">A</div>
             Admin Panel
          </h1>
        </div>
        <nav className="flex-1 p-4 space-y-2">
          <Link to="/admin/documents" className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${location.pathname.includes('/documents') ? 'bg-blue-600 text-white' : 'hover:bg-slate-800'}`}>
            <FileText size={20} /> Registry
          </Link>
          <Link to="/admin/upload" className={`flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${location.pathname.includes('/upload') ? 'bg-blue-600 text-white' : 'hover:bg-slate-800'}`}>
            <Upload size={20} /> Ingestion Upload
          </Link>
        </nav>
      </div>

      {/* Main Content */}
      <div className="flex-1 flex flex-col overflow-hidden">
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8 shrink-0">
          <div className="flex items-center gap-2 text-sm text-slate-500">
            <LayoutDashboard size={16}/> 
            <span className="capitalize">{location.pathname.replace('/admin/', '').split('/')[0]}</span>
          </div>
          <div className="w-8 h-8 bg-slate-200 rounded-full"></div>
        </header>
        <div className="flex-1 overflow-auto p-8">
          {children}
        </div>
      </div>
    </div>
  );
};

// --- COMPONENT 2: DOCUMENT REGISTRY (/admin/documents) ---
const DocumentRegistry = () => {
  const navigate = useNavigate();
  // Using Mock DB for display
  const [docs] = useState(MOCK_DB);

  return (
    <div className="bg-white rounded-xl shadow-sm border border-slate-200 overflow-hidden">
      {/* Toolbar */}
      <div className="p-4 border-b border-slate-100 flex gap-4">
        <div className="flex-1 relative">
          <Search className="absolute left-3 top-2.5 text-slate-400" size={18} />
          <input className="w-full pl-10 pr-4 py-2 border rounded-lg text-sm" placeholder="Search documents..." />
        </div>
        <button className="flex items-center gap-2 px-4 py-2 border rounded-lg text-sm hover:bg-slate-50">
          <Filter size={18} /> Filter
        </button>
      </div>

      {/* Table */}
      <div className="divide-y divide-slate-100">
        <div className="grid grid-cols-12 gap-4 p-4 bg-slate-50 text-xs font-semibold text-slate-500 uppercase">
          <div className="col-span-5">Name</div>
          <div className="col-span-2">Domain</div>
          <div className="col-span-3">Status</div>
          <div className="col-span-2 text-right">Action</div>
        </div>
        
        {docs.map(doc => (
          <div key={doc.id} className="grid grid-cols-12 gap-4 p-4 items-center hover:bg-slate-50 transition-colors">
            <div className="col-span-5 flex items-center gap-3">
              <div className="p-2 bg-blue-50 text-blue-600 rounded">
                {doc.type === 'XLSX' ? <FileSpreadsheet size={20}/> : <FileText size={20}/>}
              </div>
              <span className="font-medium text-sm">{doc.name}</span>
            </div>
            <div className="col-span-2">
              <span className="px-2 py-1 bg-slate-100 rounded text-xs">{doc.domain}</span>
            </div>
            <div className="col-span-3">
              <span className={`text-xs font-bold px-2 py-1 rounded-full ${
                doc.status === 'COMPLETED' ? 'bg-emerald-100 text-emerald-700' : 'bg-red-100 text-red-700'
              }`}>
                {doc.status}
              </span>
            </div>
            <div className="col-span-2 text-right">
              <button 
                onClick={() => navigate(`/admin/documents/${doc.id}`)}
                className="text-blue-600 text-sm font-medium hover:underline"
              >
                View Details
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

// --- COMPONENT 3: UPLOAD PAGE (/admin/upload) ---
const UploadPage = () => {
  const navigate = useNavigate();
  const handleUpload = (e) => {
    e.preventDefault();
    // In real app: API POST /api/documents
    // For now, redirect to a mock detail page
    const newId = Date.now();
    navigate(`/admin/documents/${newId}?new=true`);
  };

  return (
    <div className="max-w-2xl mx-auto bg-white rounded-xl shadow-sm border border-slate-200 p-8">
      <h2 className="text-lg font-bold mb-6">Ingest New Document</h2>
      <form onSubmit={handleUpload} className="space-y-6">
        <div>
          <label className="block text-sm font-medium mb-1">Document Name</label>
          <input required className="w-full border rounded-lg p-2" placeholder="e.g. Annual Report" />
        </div>
        <div className="grid grid-cols-2 gap-4">
          <div>
            <label className="block text-sm font-medium mb-1">Domain</label>
            <select className="w-full border rounded-lg p-2">
              <option>Sales</option>
              <option>Marketing</option>
            </select>
          </div>
          <div>
            <label className="block text-sm font-medium mb-1">Category</label>
            <select className="w-full border rounded-lg p-2">
              <option>Financial</option>
              <option>Internal</option>
            </select>
          </div>
        </div>
        <div className="border-2 border-dashed border-slate-300 rounded-lg p-8 text-center hover:bg-slate-50 cursor-pointer">
          <Upload className="mx-auto text-slate-400 mb-2" />
          <span className="text-sm text-slate-500">Drop PDF/CSV here or click to browse</span>
        </div>
        <button className="w-full bg-blue-600 text-white py-3 rounded-lg font-medium">
          Start Processing
        </button>
      </form>
    </div>
  );
};

// --- COMPONENT 4: DOCUMENT DETAILS (/admin/documents/:id) ---
const DocumentDetails = () => {
  const { id } = useParams(); // Get ID from URL
  const [logs, setLogs] = useState([]);
  const [progress, setProgress] = useState(0);
  const [status, setStatus] = useState('EXTRACTING');

  // Simulate "Streaming Logs" (Requirement 10)
  useEffect(() => {
    let step = 0;
    const interval = setInterval(() => {
      step++;
      const newLog = { 
        time: new Date().toLocaleTimeString(), 
        level: 'INFO', 
        msg: `Processing chunk #${step * 15}... embedding generation` 
      };
      
      setLogs(prev => [newLog, ...prev]);
      setProgress(prev => Math.min(prev + 10, 100));

      if(step >= 10) {
        setStatus('COMPLETED');
        clearInterval(interval);
      }
    }, 800);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="space-y-6">
      <div className="flex items-center gap-4">
        <Link to="/admin/documents" className="p-2 hover:bg-slate-200 rounded-full">
          <ArrowLeft size={20} />
        </Link>
        <h1 className="text-2xl font-bold text-slate-800">Processing Document #{id}</h1>
      </div>

      {/* Progress Card */}
      <div className="bg-white p-6 rounded-xl border border-slate-200 shadow-sm">
        <div className="flex justify-between items-center mb-4">
           <div className="flex items-center gap-2">
             {status === 'COMPLETED' ? <CheckCircle className="text-emerald-500"/> : <Loader2 className="animate-spin text-blue-500"/>}
             <span className="font-bold text-slate-700">{status}</span>
           </div>
           <span className="text-slate-500">{progress}%</span>
        </div>
        <div className="w-full bg-slate-100 rounded-full h-2">
           <div className="h-full bg-blue-600 rounded-full transition-all duration-300" style={{width: `${progress}%`}}></div>
        </div>
      </div>

      {/* Logs Console (Requirement 10: Logs streamed per step) */}
      <div className="bg-slate-900 rounded-xl overflow-hidden shadow-lg border border-slate-700 font-mono text-sm">
        <div className="bg-slate-800 p-3 flex items-center gap-2 text-slate-400 border-b border-slate-700">
          <Terminal size={16} />
          <span>Ingestion Logs</span>
        </div>
        <div className="h-64 overflow-y-auto p-4 space-y-2">
          {logs.map((log, i) => (
            <div key={i} className="flex gap-4">
              <span className="text-slate-500 shrink-0">{log.time}</span>
              <span className="text-blue-400 shrink-0">{log.level}</span>
              <span className="text-slate-300">{log.msg}</span>
            </div>
          ))}
          {logs.length === 0 && <span className="text-slate-500">Waiting for logs...</span>}
        </div>
      </div>
    </div>
  );
};

// --- MAIN APP ROUTER ---
function App() {
  return (
    <BrowserRouter>
      <Routes>
        {/* Redirect root to documents list */}
        <Route path="/" element={<DashboardLayout><DocumentRegistry /></DashboardLayout>} />
        
        {/* Requirement 9: UI Pages */}
        <Route path="/admin/documents" element={<DashboardLayout><DocumentRegistry /></DashboardLayout>} />
        <Route path="/admin/upload" element={<DashboardLayout><UploadPage /></DashboardLayout>} />
        <Route path="/admin/documents/:id" element={<DashboardLayout><DocumentDetails /></DashboardLayout>} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;