import React, { useState, useRef, useEffect } from 'react';
import { Upload, MessageSquare, FileText, Send, Loader2, CheckCircle, AlertCircle, Trash2 } from 'lucide-react';
import { motion, AnimatePresence } from 'framer-motion';
import axios from 'axios';

const API_BASE = 'http://localhost:8000';

function App() {
  const [file, setFile] = useState(null);
  const [uploading, setUploading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [query, setQuery] = useState('');
  const [chat, setChat] = useState([]);
  const [loading, setLoading] = useState(false);
  const scrollRef = useRef(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [chat]);

  const handleFileUpload = async (e) => {
    const selectedFile = e.target.files[0];
    if (!selectedFile) return;

    setFile(selectedFile);
    setUploading(true);

    const formData = new FormData();
    formData.append('file', selectedFile);

    try {
      await axios.post(`${API_BASE}/upload`, formData);
      setUploadedFiles(prev => [...prev, selectedFile.name]);
      setUploading(false);
      setFile(null);
    } catch (err) {
      console.error('Upload failed', err);
      setUploading(false);
      alert('Upload failed: ' + err.message);
    }
  };

  const handleQuery = async (e) => {
    e.preventDefault();
    if (!query.trim()) return;

    const userMessage = { role: 'user', content: query };
    setChat(prev => [...prev, userMessage]);
    setQuery('');
    setLoading(true);

    try {
      const response = await axios.post(`${API_BASE}/query`, { question: query });
      const botMessage = { 
        role: 'bot', 
        content: response.data.answer,
        sources: response.data.sources 
      };
      setChat(prev => [...prev, botMessage]);
    } catch (err) {
      console.error('Query failed', err);
      setChat(prev => [...prev, { role: 'bot', content: 'Connection to AI Engine lost. Is the backend running?', error: true }]);
    } finally {
      setLoading(false);
    }
  };

  const clearDatabase = async () => {
    if (confirm('Clear all indexed documents and history?')) {
      try {
        await axios.delete(`${API_BASE}/clear`);
        setUploadedFiles([]);
        setChat([]);
        alert('Database cleared successfully');
      } catch (err) {
        alert('Failed to clear database');
      }
    }
  };

  return (
    <div className="min-h-screen w-screen p-4 md:p-8 flex flex-col items-center">
      {/* Header */}
      <header className="w-full max-w-6xl flex justify-between items-center mb-12">
        <div className="flex items-center gap-3">
          <div className="p-3 bg-primary-600 rounded-2xl shadow-lg shadow-primary-500/20">
            <FileText className="text-white w-8 h-8" />
          </div>
          <h1 className="text-3xl font-bold gradient-text">DocIntel AI</h1>
        </div>
        <button 
          onClick={clearDatabase}
          className="flex items-center gap-2 px-4 py-2 rounded-xl bg-red-500/10 text-red-400 hover:bg-red-500/20 transition-colors border border-red-500/20"
        >
          <Trash2 size={18} />
          <span>Clear All</span>
        </button>
      </header>

      <main className="w-full max-w-6xl grid grid-cols-1 lg:grid-cols-12 gap-8 h-[calc(100vh-200px)]">
        
        {/* Sidebar - Upload & Files */}
        <section className="lg:col-span-4 flex flex-col gap-6">
          <div className="glass-card rounded-3xl p-6 flex flex-col gap-6 flex-1">
            <h2 className="text-xl font-semibold flex items-center gap-2">
              <Upload className="text-primary-400" size={20} />
              Ingest Documents
            </h2>
            
            <label className="border-2 border-dashed border-white/10 rounded-2xl p-8 flex flex-col items-center justify-center gap-4 hover:border-primary-500/50 transition-all cursor-pointer group bg-white/5">
              <input type="file" className="hidden" onChange={handleFileUpload} accept=".pdf,.png,.jpg,.jpeg,.txt" />
              <div className="w-16 h-16 rounded-full bg-primary-500/10 flex items-center justify-center group-hover:scale-110 transition-transform">
                <Upload className="text-primary-400" size={32} />
              </div>
              <p className="text-gray-400 text-center">
                Click to upload <br />
                <span className="text-xs text-gray-500">PDF, Images, or Text</span>
              </p>
            </label>

            {uploading && (
              <div className="flex items-center gap-3 p-4 bg-primary-500/10 rounded-xl border border-primary-500/20">
                <Loader2 className="animate-spin text-primary-400" size={20} />
                <span className="text-sm font-medium">Processing document...</span>
              </div>
            )}

            <div className="flex-1 overflow-y-auto">
              <h3 className="text-sm font-medium text-gray-500 mb-3 uppercase tracking-wider">Active Corpus</h3>
              <div className="flex flex-col gap-2">
                {uploadedFiles.map((f, i) => (
                  <motion.div 
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    key={i} 
                    className="flex items-center gap-3 p-3 bg-white/5 rounded-xl border border-white/5"
                  >
                    <CheckCircle size={16} className="text-green-500" />
                    <span className="text-sm truncate text-gray-300">{f}</span>
                  </motion.div>
                ))}
                {uploadedFiles.length === 0 && !uploading && (
                  <p className="text-sm text-gray-500 italic">No documents ingested yet.</p>
                )}
              </div>
            </div>
          </div>
        </section>

        {/* Chat Area */}
        <section className="lg:col-span-8 flex flex-col glass-card rounded-3xl overflow-hidden">
          <div ref={scrollRef} className="flex-1 overflow-y-auto p-6 flex flex-col gap-6">
            {chat.length === 0 && (
              <div className="flex-1 flex flex-col items-center justify-center text-center opacity-50">
                <MessageSquare size={64} className="mb-4 text-primary-400" />
                <h3 className="text-2xl font-semibold mb-2">Analyze Anything</h3>
                <p className="max-w-md">Upload documents and ask complex questions. Our LLM will retrieve the most relevant sections to answer accurately.</p>
              </div>
            )}
            
            <AnimatePresence>
              {chat.map((msg, i) => (
                <motion.div 
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  key={i}
                  className={`flex flex-col ${msg.role === 'user' ? 'items-end' : 'items-start'}`}
                >
                  <div className={`max-w-[85%] p-4 rounded-2xl ${
                    msg.role === 'user' 
                      ? 'bg-primary-600 text-white rounded-tr-none' 
                      : msg.error 
                        ? 'bg-red-500/10 border border-red-500/20 text-red-400 rounded-tl-none'
                        : 'bg-white/10 text-gray-200 border border-white/5 rounded-tl-none backdrop-blur-md'
                  }`}>
                    {msg.content}
                    
                    {msg.sources && msg.sources.length > 0 && (
                      <div className="mt-4 pt-4 border-t border-white/10">
                        <p className="text-[10px] font-bold uppercase text-gray-500 mb-2">Sources Found ({msg.sources.length})</p>
                        <div className="flex flex-wrap gap-2">
                          {msg.sources.map((s, si) => (
                            <div key={si} className="text-[10px] bg-white/5 border border-white/10 px-2 py-1 rounded-md text-primary-300">
                              {s.metadata.source} {s.metadata.page ? `(P. ${s.metadata.page})` : ''}
                            </div>
                          ))}
                        </div>
                      </div>
                    )}
                  </div>
                </motion.div>
              ))}
            </AnimatePresence>
            {loading && (
              <motion.div 
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                className="flex items-center gap-2 text-gray-400"
              >
                <div className="flex gap-1">
                  <span className="w-2 h-2 bg-primary-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }}></span>
                  <span className="w-2 h-2 bg-primary-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }}></span>
                  <span className="w-2 h-2 bg-primary-500 rounded-full animate-bounce" style={{ animationDelay: '300ms' }}></span>
                </div>
                <span className="text-sm">Synthesizing answer...</span>
              </motion.div>
            )}
          </div>

          <form onSubmit={handleQuery} className="p-6 bg-black/20 border-t border-white/5">
            <div className="relative group">
              <input 
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder={uploadedFiles.length > 0 ? "Ask a question about your documents..." : "Upload documents to begin..."}
                disabled={uploadedFiles.length === 0}
                className="w-full bg-white/5 border border-white/10 rounded-2xl py-4 pl-6 pr-14 focus:outline-none focus:ring-2 focus:ring-primary-500/50 transition-all disabled:opacity-50 disabled:cursor-not-allowed group-hover:border-primary-500/30"
              />
              <button 
                type="submit" 
                disabled={!query.trim() || uploadedFiles.length === 0}
                className="absolute right-3 top-1/2 -translate-y-1/2 p-2 bg-primary-600 rounded-xl hover:bg-primary-500 transition-colors disabled:opacity-50"
              >
                <Send size={18} className="text-white" />
              </button>
            </div>
          </form>
        </section>
      </main>
      
      <footer className="mt-8 text-gray-500 text-sm flex gap-6">
        <span className="flex items-center gap-1"><CheckCircle size={14} /> Vector Store Active</span>
        <span className="flex items-center gap-1"><CheckCircle size={14} /> GPT-4o Multi-model</span>
        <span className="flex items-center gap-1"><CheckCircle size={14} /> OCR Enabled</span>
      </footer>
    </div>
  );
}

export default App;
