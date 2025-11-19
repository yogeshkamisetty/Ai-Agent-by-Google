import React, { useState, useRef, useEffect } from 'react';
import { Upload, Image as ImageIcon, Play, RotateCcw, Zap, StopCircle } from 'lucide-react';
import { AgentPipeline } from './components/AgentPipeline';
import { ResultsDashboard } from './components/ResultsDashboard';
import { analyzeTrafficImage } from './services/geminiService';
import { AgentStatus, FullAnalysisResult } from './types';

const SAMPLE_IMAGES = [
  "https://images.unsplash.com/photo-1566008885218-90abf9200ddb?q=80&w=1000&auto=format&fit=crop", // Busy intersection
  "https://images.unsplash.com/photo-1502877338535-766e1452684a?q=80&w=1000&auto=format&fit=crop", // Moderate highway
  "https://images.unsplash.com/photo-1597762139711-8a5a0642219c?q=80&w=1000&auto=format&fit=crop", // City street
  "https://images.unsplash.com/photo-1545173168-9f1947eebb8f?q=80&w=1000&auto=format&fit=crop"  // Another view
];

export default function App() {
  const [status, setStatus] = useState<AgentStatus>(AgentStatus.IDLE);
  const [image, setImage] = useState<string | null>(null);
  const [result, setResult] = useState<FullAnalysisResult | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isSimulating, setIsSimulating] = useState(false);
  const simulationRef = useRef<boolean>(false);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onloadend = () => {
        setImage(reader.result as string);
        setResult(null);
        setStatus(AgentStatus.IDLE);
        setError(null);
        setIsSimulating(false);
      };
      reader.readAsDataURL(file);
    }
  };

  const loadSample = (url: string) => {
    setStatus(AgentStatus.IDLE);
    setResult(null);
    setError(null);
    setIsSimulating(false);
    
    // Fetch the image and convert to base64
    fetch(url)
      .then(res => res.blob())
      .then(blob => {
        const reader = new FileReader();
        reader.onloadend = () => {
          setImage(reader.result as string);
        };
        reader.readAsDataURL(blob);
      })
      .catch(() => setError("Failed to load sample image"));
  };

  const processImage = async (base64Data: string) => {
    try {
      // Agent 1: Vision
      setStatus(AgentStatus.VISION_SCANNING);
      await new Promise(resolve => setTimeout(resolve, 1000)); // Fast scan
      
      // Agent 2: Analysis
      setStatus(AgentStatus.DATA_ANALYSIS);
      const data = await analyzeTrafficImage(base64Data);
      await new Promise(resolve => setTimeout(resolve, 800));

      // Agent 3: Reporting
      setStatus(AgentStatus.REPORT_GENERATION);
      await new Promise(resolve => setTimeout(resolve, 800));

      setResult(data);
      setStatus(AgentStatus.COMPLETE);
      return true;
    } catch (err) {
      console.error(err);
      setError("Error connecting to Intelligence Network.");
      setStatus(AgentStatus.ERROR);
      return false;
    }
  };

  const startAnalysis = async () => {
    if (!image) return;
    setError(null);
    const base64Data = image.split(',')[1];
    await processImage(base64Data);
  };

  const stopSimulation = () => {
    simulationRef.current = false;
    setIsSimulating(false);
  };

  const runSimulation = async () => {
    simulationRef.current = true;
    setIsSimulating(true);
    setError(null);

    for (let i = 0; i < SAMPLE_IMAGES.length; i++) {
      if (!simulationRef.current) break;

      const url = SAMPLE_IMAGES[i];
      
      // 1. Load Image
      try {
        const blob = await fetch(url).then(r => r.blob());
        const reader = new FileReader();
        const base64Promise = new Promise<string>((resolve) => {
          reader.onloadend = () => resolve(reader.result as string);
        });
        reader.readAsDataURL(blob);
        const base64Full = await base64Promise;
        
        setImage(base64Full);
        setResult(null); // Clear previous result to show scanning
        
        // 2. Process
        const success = await processImage(base64Full.split(',')[1]);
        
        if (!success) break;
        
        // 3. Wait before next frame if simulating
        if (simulationRef.current) {
          await new Promise(resolve => setTimeout(resolve, 4000)); // Viewing time
        }

      } catch (e) {
        console.error("Simulation error", e);
        break;
      }
    }
    
    if (simulationRef.current) {
       setIsSimulating(false);
       simulationRef.current = false;
    }
  };

  const reset = () => {
    setImage(null);
    setResult(null);
    setStatus(AgentStatus.IDLE);
    setError(null);
    setIsSimulating(false);
    simulationRef.current = false;
  };

  return (
    <div className="min-h-screen bg-slate-950 text-slate-200 pb-12">
      {/* Header */}
      <header className="bg-slate-900/50 backdrop-blur-md border-b border-slate-800 sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 bg-gradient-to-tr from-cyan-500 to-blue-600 rounded-lg flex items-center justify-center shadow-lg shadow-cyan-500/20">
              <span className="font-bold text-white text-lg">S</span>
            </div>
            <div>
              <h1 className="font-bold text-lg tracking-tight text-white">Sentinel <span className="text-cyan-400">AI</span></h1>
              <p className="text-[10px] text-slate-400 uppercase tracking-widest">Traffic Monitor System</p>
            </div>
          </div>
          <div className="flex items-center gap-4">
            {isSimulating && (
               <div className="flex items-center gap-2 px-3 py-1 rounded-full bg-red-900/20 border border-red-900/50 animate-pulse">
                 <span className="w-2 h-2 bg-red-500 rounded-full"></span>
                 <span className="text-xs font-mono text-red-400">SIMULATION LIVE</span>
               </div>
            )}
            <div className="hidden md:flex items-center gap-2 px-3 py-1 rounded-full bg-green-900/20 border border-green-900/50">
              <span className="w-2 h-2 bg-green-500 rounded-full animate-pulse"></span>
              <span className="text-xs font-mono text-green-400">SYSTEM ONLINE</span>
            </div>
          </div>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        
        {/* Hero / Upload Section */}
        {!result && !isSimulating && !image && (
          <div className="max-w-3xl mx-auto">
            <div className="text-center mb-10">
              <h2 className="text-3xl md:text-4xl font-bold text-white mb-4">Multi-Agent Traffic Intelligence</h2>
              <p className="text-slate-400 text-lg">Upload surveillance footage or activate the traffic simulation engine.</p>
            </div>

            <div className="space-y-6">
                {/* Dropzone */}
              <label className="group relative flex flex-col items-center justify-center w-full h-64 rounded-2xl border-2 border-dashed border-slate-700 bg-slate-900/50 hover:bg-slate-800/50 hover:border-cyan-500/50 transition-all cursor-pointer overflow-hidden">
                <div className="absolute inset-0 bg-gradient-to-b from-transparent to-slate-900/50 pointer-events-none" />
                <div className="flex flex-col items-center justify-center pt-5 pb-6 relative z-10 group-hover:scale-105 transition-transform">
                  <div className="w-16 h-16 mb-4 rounded-full bg-slate-800 flex items-center justify-center text-cyan-400 group-hover:bg-cyan-500/20 transition-colors">
                    <Upload className="w-8 h-8" />
                  </div>
                  <p className="mb-2 text-sm text-slate-300 font-medium">Click to upload or drag and drop</p>
                  <p className="text-xs text-slate-500">PNG, JPG (Max 5MB)</p>
                </div>
                <input type="file" className="hidden" accept="image/*" onChange={handleImageUpload} />
              </label>

              {/* Simulation / Sample Controls */}
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                 <button 
                    onClick={runSimulation}
                    className="p-4 rounded-xl bg-gradient-to-br from-indigo-900 to-slate-900 border border-indigo-500/30 hover:border-indigo-500 text-left group transition-all"
                 >
                    <div className="flex items-center gap-3 mb-2">
                      <div className="p-2 bg-indigo-500/20 rounded-lg text-indigo-400 group-hover:text-white group-hover:bg-indigo-500 transition-colors">
                        <Zap className="w-5 h-5" />
                      </div>
                      <span className="font-bold text-white">Run Live Simulation</span>
                    </div>
                    <p className="text-sm text-slate-400">Auto-process a sequence of traffic scenarios to test agent response.</p>
                 </button>

                 <div className="p-4 rounded-xl bg-slate-900 border border-slate-800">
                    <p className="text-sm text-slate-500 mb-3 uppercase tracking-wider font-semibold">Quick Load</p>
                    <div className="flex gap-2">
                      {SAMPLE_IMAGES.slice(0, 3).map((url, i) => (
                        <button 
                          key={i}
                          onClick={() => loadSample(url)}
                          className="relative w-full aspect-video rounded bg-slate-800 overflow-hidden border border-slate-700 hover:border-cyan-500 transition-all"
                        >
                          <img src={url} alt="" className="w-full h-full object-cover opacity-60 hover:opacity-100" />
                        </button>
                      ))}
                    </div>
                 </div>
              </div>
            </div>
          </div>
        )}

        {/* Active Analysis View */}
        {(image || isSimulating) && (
          <div className="bg-slate-900 rounded-2xl border border-slate-800 p-6 shadow-2xl mb-8">
             {/* Image Display */}
            <div className="relative rounded-lg overflow-hidden bg-black aspect-video mb-6 group">
              {image && <img src={image} alt="Analysis Target" className="w-full h-full object-contain" />}
              
              {/* Scanning Overlay */}
              {status !== AgentStatus.IDLE && status !== AgentStatus.COMPLETE && status !== AgentStatus.ERROR && (
                  <div className="absolute inset-0 pointer-events-none">
                    <div className="w-full h-1 bg-cyan-500/50 shadow-[0_0_15px_rgba(6,182,212,0.8)] animate-scan absolute top-0"></div>
                    <div className="absolute inset-0 bg-cyan-500/10 animate-pulse"></div>
                  </div>
              )}
            </div>
            
            {/* Controls */}
            <div className="flex justify-between items-center">
              <button 
                onClick={reset}
                className="px-4 py-2 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors flex items-center gap-2 text-sm font-medium"
                disabled={isSimulating && status !== AgentStatus.COMPLETE}
              >
                <RotateCcw className="w-4 h-4" />
                {isSimulating ? 'Stop & Reset' : 'Reset Source'}
              </button>
              
              {isSimulating ? (
                <button onClick={stopSimulation} className="flex items-center gap-3 px-6 py-3 rounded-lg bg-red-900/30 border border-red-800 text-red-400 hover:bg-red-900/50 transition-all font-mono text-sm font-bold">
                  <StopCircle className="w-5 h-5" />
                  STOP SIMULATION
                </button>
              ) : status === AgentStatus.IDLE || status === AgentStatus.ERROR ? (
                <button 
                  onClick={startAnalysis}
                  className="px-6 py-3 bg-gradient-to-r from-cyan-500 to-blue-600 hover:from-cyan-400 hover:to-blue-500 text-white rounded-lg font-bold shadow-lg shadow-cyan-500/20 flex items-center gap-2 transition-all transform hover:scale-105"
                >
                  <Play className="w-5 h-5 fill-current" />
                  Initialize Agents
                </button>
              ) : (
                <div className="flex items-center gap-3 px-4 py-2 rounded-lg bg-slate-800 border border-slate-700 text-cyan-400 font-mono text-sm">
                  <span className="w-2 h-2 bg-cyan-400 rounded-full animate-pulse"></span>
                  AGENT {status === AgentStatus.VISION_SCANNING ? '1' : status === AgentStatus.DATA_ANALYSIS ? '2' : '3'} ACTIVE
                </div>
              )}
            </div>
            
            {error && (
              <div className="mt-4 p-4 bg-red-950/30 border border-red-900/50 rounded-lg text-red-300 text-sm flex items-center gap-3">
                <div className="w-2 h-2 bg-red-500 rounded-full" />
                {error}
              </div>
            )}
          </div>
        )}

        {/* Active Pipeline Visualization */}
        {(status !== AgentStatus.IDLE || result) && (
          <div className="mb-8">
             <AgentPipeline status={status} />
          </div>
        )}

        {/* Results View */}
        {result && (
           <div className="space-y-6 animate-fadeIn">
             <div className="flex justify-between items-end">
               <h2 className="text-2xl font-bold text-white">
                 {isSimulating ? "Live Mission Stream" : "Mission Report"}
               </h2>
               {!isSimulating && <button onClick={reset} className="text-sm text-slate-400 hover:text-cyan-400 underline">Start New Analysis</button>}
             </div>
             <ResultsDashboard data={result} />
           </div>
        )}

      </main>
    </div>
  );
}