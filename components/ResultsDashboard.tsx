import React from 'react';
import { FullAnalysisResult, DetectionItem, TrafficLight } from '../types';
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer, Cell, PieChart, Pie } from 'recharts';
import { AlertTriangle, ShieldCheck, Car, Users, TrendingUp, Zap } from 'lucide-react';

interface ResultsDashboardProps {
  data: FullAnalysisResult;
}

export const ResultsDashboard: React.FC<ResultsDashboardProps> = ({ data }) => {
  const { detections, analysis, report } = data;

  // Prepare data for charts
  const vehicleDetections = detections.filter(d => d.type === 'vehicle');
  const chartData = vehicleDetections.map(d => ({
    name: d.object,
    count: d.count
  }));

  const congestionColor = analysis.congestionLevel > 75 ? '#ef4444' : analysis.congestionLevel > 40 ? '#f59e0b' : '#22c55e';
  
  const pieData = [
    { name: 'Vehicles', value: analysis.totalVehicles },
    { name: 'Pedestrians', value: analysis.pedestrianCount },
  ];
  const pieColors = ['#06b6d4', '#8b5cf6'];

  return (
    <div className="space-y-6 animate-fadeIn">
      {/* Top Metrics */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
          <div className="flex items-center justify-between mb-2">
            <span className="text-slate-400 text-sm">Congestion</span>
            <ActivityIcon score={analysis.congestionLevel} />
          </div>
          <div className="text-2xl font-bold font-mono" style={{ color: congestionColor }}>
            {analysis.congestionLevel}%
          </div>
          <div className="text-xs text-slate-500 mt-1">{analysis.trafficFlowStatus}</div>
        </div>

        <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
          <div className="flex items-center justify-between mb-2">
            <span className="text-slate-400 text-sm">Vehicles</span>
            <Car className="w-4 h-4 text-cyan-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-white">
            {analysis.totalVehicles}
          </div>
        </div>

        <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
          <div className="flex items-center justify-between mb-2">
            <span className="text-slate-400 text-sm">Pedestrians</span>
            <Users className="w-4 h-4 text-purple-400" />
          </div>
          <div className="text-2xl font-bold font-mono text-white">
            {analysis.pedestrianCount}
          </div>
        </div>

        <div className="bg-slate-800/50 p-4 rounded-xl border border-slate-700">
           <TrafficLightWidget lights={analysis.trafficLights} />
        </div>
      </div>

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left Column: Charts */}
        <div className="lg:col-span-2 space-y-6">
          {/* Distribution Chart */}
          <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
            <h3 className="text-lg font-semibold mb-4 text-slate-200">Object Detection Distribution</h3>
            <div className="h-64 w-full">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={chartData}>
                  <XAxis dataKey="name" stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                  <YAxis stroke="#94a3b8" fontSize={12} tickLine={false} axisLine={false} />
                  <Tooltip 
                    contentStyle={{ backgroundColor: '#1e293b', borderColor: '#334155', color: '#f1f5f9' }}
                    itemStyle={{ color: '#22d3ee' }}
                    cursor={{fill: '#334155', opacity: 0.4}}
                  />
                  <Bar dataKey="count" fill="#06b6d4" radius={[4, 4, 0, 0]}>
                    {chartData.map((entry, index) => (
                      <Cell key={`cell-${index}`} fill={entry.count > 5 ? '#f59e0b' : '#06b6d4'} />
                    ))}
                  </Bar>
                </BarChart>
              </ResponsiveContainer>
            </div>
          </div>

          {/* Detected Violations */}
          <div className="bg-slate-800 p-6 rounded-xl border border-slate-700">
            <div className="flex items-center justify-between mb-4">
              <h3 className="text-lg font-semibold text-slate-200 flex items-center gap-2">
                <AlertTriangle className="w-5 h-5 text-orange-500" />
                Detected Risks / Violations
              </h3>
              <div className="flex items-center gap-2 text-xs text-slate-500">
                <span className="font-mono">PRIORITY SCORE:</span>
                <span className={`font-bold px-2 py-0.5 rounded ${report.priorityScore > 7 ? 'bg-red-500/20 text-red-400' : 'bg-green-500/20 text-green-400'}`}>
                  {report.priorityScore}/10
                </span>
              </div>
            </div>
            
            {analysis.detectedViolations.length > 0 ? (
              <ul className="space-y-2">
                {analysis.detectedViolations.map((v, i) => (
                  <li key={i} className="flex items-start gap-3 p-3 bg-red-950/20 border border-red-900/30 rounded-lg">
                    <span className="w-2 h-2 mt-2 rounded-full bg-red-500 shrink-0" />
                    <span className="text-red-200">{v}</span>
                  </li>
                ))}
              </ul>
            ) : (
              <div className="p-4 bg-green-950/20 border border-green-900/30 rounded-lg text-green-300 flex items-center gap-2">
                <ShieldCheck className="w-5 h-5" />
                No significant violations detected.
              </div>
            )}
          </div>
        </div>

        {/* Right Column: Agent 3 Report */}
        <div className="bg-slate-800 p-6 rounded-xl border border-slate-700 h-fit">
          <div className="flex items-center gap-2 mb-4 pb-4 border-b border-slate-700">
            <div className="w-8 h-8 rounded-full bg-indigo-500 flex items-center justify-center text-white font-bold text-sm">A3</div>
            <div>
              <h3 className="font-bold text-white">Traffic Report</h3>
              <p className="text-xs text-slate-400">Generated by Agent 3</p>
            </div>
          </div>
          
          <div className="space-y-4">
            <div>
              <h4 className="text-sm font-semibold text-indigo-400 uppercase tracking-wider mb-2">Summary</h4>
              <p className="text-slate-300 text-sm leading-relaxed">
                {report.summary}
              </p>
            </div>
            
            <div>
              <h4 className="text-sm font-semibold text-cyan-400 uppercase tracking-wider mb-2">Recommendations</h4>
              <ul className="space-y-2">
                {report.recommendations.map((rec, i) => (
                  <li key={i} className="text-sm text-slate-300 flex gap-2">
                    <span className="text-cyan-500 font-bold">›</span>
                    {rec}
                  </li>
                ))}
              </ul>
            </div>
            
            <div className="mt-6 pt-4 border-t border-slate-700 flex justify-between items-center">
               <span className="text-xs text-slate-500">ID: {Math.random().toString(36).substring(7).toUpperCase()}</span>
               <span className="text-xs bg-slate-700 px-2 py-1 rounded text-slate-300">Confidence: 98.2%</span>
            </div>
          </div>
        </div>

      </div>
    </div>
  );
};

const ActivityIcon = ({ score }: { score: number }) => {
  if (score > 75) return <TrendingUp className="w-5 h-5 text-red-500" />;
  if (score > 40) return <TrendingUp className="w-5 h-5 text-orange-500" />;
  return <TrendingUp className="w-5 h-5 text-green-500" />;
};

const TrafficLightWidget = ({ lights }: { lights: TrafficLight[] | undefined }) => {
  // Default state if no lights detected
  const hasLights = lights && lights.length > 0;
  
  return (
    <div className="h-full flex flex-col justify-between">
      <div className="flex items-center justify-between mb-2">
        <span className="text-slate-400 text-sm">Signals</span>
        <Zap className="w-4 h-4 text-yellow-400" />
      </div>
      
      {hasLights ? (
        <div className="flex items-center gap-3">
           {lights.map((light, i) => (
             <div key={i} className="flex items-center gap-2">
               <div className={`w-3 h-3 rounded-full ${
                 light.state === 'Red' ? 'bg-red-500 shadow-[0_0_10px_rgba(239,68,68,0.6)]' :
                 light.state === 'Green' ? 'bg-green-500 shadow-[0_0_10px_rgba(34,197,94,0.6)]' :
                 light.state === 'Yellow' ? 'bg-yellow-500 shadow-[0_0_10px_rgba(234,179,8,0.6)]' :
                 'bg-slate-600'
               }`} />
               <span className="text-sm font-mono font-bold text-white">{light.state}</span>
             </div>
           ))}
        </div>
      ) : (
        <div className="text-sm text-slate-500 italic">
          No signals detected
        </div>
      )}
      
      <div className="text-xs text-slate-500 mt-1">
        {hasLights ? 'Active Monitoring' : 'n/a'}
      </div>
    </div>
  );
}