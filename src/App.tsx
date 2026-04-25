import React, { useState } from 'react';
import { 
  LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip as RechartsTooltip, Legend, ResponsiveContainer,
  BarChart, Bar
} from 'recharts';
import { Activity, Thermometer, Gauge, Settings, Upload, Download, Flame } from 'lucide-react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

export default function App() {
  const [activeTab, setActiveTab] = useState<'single' | 'profile'>('single');

  // Placeholder state for Single T/P
  const [temperature, setTemperature] = useState(1500);
  const [pressure, setPressure] = useState(1.0);
  
  // Mock data for Single T/P Time Evolution
  const singleTimeData = Array.from({ length: 50 }, (_, i) => {
    const time = Math.pow(10, i * 0.24); // 10^0 to 10^12
    const transition = 1 - Math.exp(-time / 1e5);
    const transitionDown = Math.exp(-time / 1e6);
    
    return {
      time,
      H2O: 1e-3,
      CH4: 1e-6 + (1e-3 - 1e-6) * transition,
      CO: 1e-4 + (5e-3 - 1e-4) * transitionDown,
    };
  });

  // Mock data for Full Profile results
  const profileData = Array.from({ length: 50 }, (_, i) => {
    const p = Math.pow(10, 2 - i * 0.1); // Pressure from 100 bar down to 1e-3 bar
    const t = 2000 - i * 20; // T-P profile approximation
    return {
      pressure: p,
      temperature: t,
      H2O: 1e-3,
      CH4: p > 1 ? 1e-3 : 1e-6 * p, // Mock chemistry shift
      CO: p < 1 ? 5e-3 : 1e-4,     // Mock chemistry shift
    };
  });

  return (
    <div className="min-h-screen bg-slate-50 text-slate-900 flex font-sans overflow-hidden">
      {/* Sidebar */}
      <aside className="w-64 bg-white border-r border-slate-200 flex flex-col p-6">
        <div className="flex items-center gap-2 mb-8 text-indigo-600">
          <div className="w-8 h-8 bg-indigo-600 rounded flex items-center justify-center text-white font-bold">
            <Flame size={18} />
          </div>
          <span className="font-bold tracking-tight text-xl text-slate-900">Vulcan-LSTM</span>
        </div>
        
        <p className="text-xs font-semibold text-slate-400 uppercase tracking-wider mb-2">Modeling</p>
        <div className="space-y-1">
          <button 
            onClick={() => setActiveTab('single')}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors text-left",
              activeTab === 'single' ? "bg-slate-100 text-indigo-600 font-medium" : "text-slate-600 hover:bg-slate-50"
            )}
          >
            <Activity size={18} />
            Single T/P Analysis
          </button>
          <button 
            onClick={() => setActiveTab('profile')}
            className={cn(
              "w-full flex items-center gap-3 px-3 py-2 rounded-md text-sm transition-colors text-left",
              activeTab === 'profile' ? "bg-slate-100 text-indigo-600 font-medium" : "text-slate-600 hover:bg-slate-50"
            )}
          >
            <Thermometer size={18} />
            Full Profile Model
          </button>
        </div>
        
        <div className="mt-auto border-t border-slate-100 pt-6">
          <div className="bg-slate-50 rounded-lg p-3">
            <div className="text-[10px] text-slate-400 uppercase font-bold mb-1">Model Status</div>
            <div className="flex items-center gap-2">
              <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse"></div>
              <span className="text-xs font-medium">LSTM Ready</span>
            </div>
            <div className="mt-3 text-xs text-slate-500 leading-relaxed border-t border-slate-200 pt-2">
              Weights: <span className="font-mono text-slate-600">lstm_v1.onnx</span>
            </div>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 flex flex-col overflow-hidden">
        {/* Header */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-8">
          <h1 className="text-lg font-medium text-slate-700">Chemical Disequilibrium Workspace</h1>
          <div className="flex gap-3">
            <button className="px-4 py-1.5 border border-slate-200 rounded text-sm font-medium text-slate-700 hover:bg-slate-50 transition-colors">
              Export Data
            </button>
          </div>
        </header>

        {/* Workspace */}
        <div className="p-8 flex-1 bg-slate-50 overflow-y-auto">
          {activeTab === 'single' && (
            <div className="max-w-5xl mx-auto grid grid-cols-12 gap-6 animate-in fade-in slide-in-from-bottom-4 duration-500">
              {/* Inputs */}
              <section className="col-span-12 lg:col-span-4 space-y-6">
                <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                  <h3 className="text-sm font-semibold mb-4 flex items-center gap-2 text-slate-800">
                    <span className="w-1 h-4 bg-indigo-500 rounded-full"></span>
                    Model Parameters
                  </h3>
                  
                  <div className="space-y-4">
                    <div>
                      <label className="text-xs text-slate-500 w-full flex justify-between mb-1">
                        Temperature (K)
                        <span className="font-mono text-slate-900">{temperature} K</span>
                      </label>
                      <input 
                        type="range" min="500" max="3000" step="50"
                        value={temperature}
                        onChange={(e) => setTemperature(Number(e.target.value))}
                        className="w-full accent-indigo-600 h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer"
                      />
                    </div>
                    <div>
                      <label className="text-xs text-slate-500 w-full flex justify-between mb-1">
                        Pressure (bar)
                        <span className="font-mono text-slate-900">{pressure.toExponential(1)}</span>
                      </label>
                      <input 
                        type="range" min="-6" max="2" step="0.5"
                        value={Math.log10(pressure)}
                        onChange={(e) => setPressure(Math.pow(10, Number(e.target.value)))}
                        className="w-full accent-indigo-600 h-1.5 bg-slate-100 rounded-lg appearance-none cursor-pointer"
                      />
                    </div>
                    <div className="pt-4">
                      <button className="w-full px-4 py-2 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-sm font-medium shadow-sm transition-colors flex items-center justify-center gap-2">
                        <Activity size={16} /> Run Simulation
                      </button>
                    </div>
                  </div>
                </div>

                <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm">
                  <h3 className="text-sm font-semibold mb-4 flex items-center gap-2 text-slate-800">
                    <span className="w-1 h-4 bg-indigo-500 rounded-full"></span>
                    Training Source
                  </h3>
                  <div className="flex items-center gap-4">
                    <div className="p-3 bg-indigo-50 rounded-lg text-indigo-600">
                      <Settings size={20} />
                    </div>
                    <div>
                      <div className="text-sm font-medium text-slate-800">lstm_disequilibrium_v1.pth</div>
                      <div className="text-xs text-slate-400">1,000 data points • 48 Features</div>
                    </div>
                  </div>
                  <button className="mt-4 w-full py-1.5 bg-white hover:bg-slate-50 text-slate-600 border border-slate-200 rounded text-xs font-medium transition-colors flex items-center justify-center gap-2">
                    <Upload size={14} /> Upload Custom Weights
                  </button>
                </div>
              </section>

              {/* Single Output */}
              <section className="col-span-12 lg:col-span-8 flex flex-col gap-6">
                <div className="bg-white rounded-xl border border-slate-200 p-6 shadow-sm flex flex-col flex-1 min-h-[350px]">
                   <div className="flex justify-between items-center mb-6">
                     <h3 className="text-sm font-semibold text-slate-800">Time-Evolution of Mixing Ratios</h3>
                   </div>
                   <div className="flex-1 w-full relative pl-6 pb-6 pt-4">
                    <p className="absolute -left-6 top-1/2 -rotate-90 text-[10px] text-slate-400 font-bold uppercase tracking-wider">Mixing Ratio</p>
                    <ResponsiveContainer width="100%" height="100%">
                      <LineChart data={singleTimeData} margin={{ top: 0, right: 30, left: 30, bottom: 20 }}>
                        <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                        <XAxis type="number" scale="log" dataKey="time" domain={['auto', 'auto']} stroke="#94a3b8" tick={{fontSize: 12, fill: '#64748b'}} />
                        <YAxis type="number" scale="log" domain={['auto', 'auto']} stroke="#94a3b8" tick={{fontSize: 12, fill: '#64748b'}} />
                        <RechartsTooltip 
                          contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                          labelFormatter={(label) => `Time: ${Number(label).toExponential(2)} s`}
                          formatter={(value: number) => value.toExponential(2)}
                        />
                        <Legend wrapperStyle={{ fontSize: '12px', color: '#64748b' }} iconType="circle" />
                        <Line type="monotone" dataKey="H2O" stroke="#22c55e" strokeWidth={2} dot={false} />
                        <Line type="monotone" dataKey="CH4" stroke="#3b82f6" strokeWidth={2} dot={false} />
                        <Line type="monotone" dataKey="CO" stroke="#f97316" strokeWidth={2} dot={false} />
                      </LineChart>
                    </ResponsiveContainer>
                    <p className="w-full text-center absolute bottom-0 left-0 text-[10px] text-slate-400 font-bold uppercase tracking-wider">Time (s)</p>
                   </div>
                </div>

                <div className="grid grid-cols-3 gap-4">
                  <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Model Variance</div>
                    <div className="text-2xl font-light text-indigo-600 mt-1">0.0031</div>
                  </div>
                  <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Inference Time</div>
                    <div className="text-2xl font-light text-indigo-600 mt-1">42ms</div>
                  </div>
                  <div className="bg-white rounded-xl border border-slate-200 p-4 shadow-sm">
                    <div className="text-[10px] font-bold text-slate-400 uppercase tracking-tighter">Data Points</div>
                    <div className="text-2xl font-light text-indigo-600 mt-1">1,000</div>
                  </div>
                </div>
              </section>
            </div>
          )}

          {activeTab === 'profile' && (
            <div className="max-w-6xl mx-auto bg-white rounded-xl border border-slate-200 p-6 shadow-sm animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="flex items-center justify-between mb-8">
                <div>
                  <h3 className="text-sm font-semibold flex items-center gap-2 text-slate-800">
                    <span className="w-1 h-4 bg-indigo-500 rounded-full"></span>
                    Abundance Profile (Predicted)
                  </h3>
                  <p className="text-slate-500 text-xs mt-1">Vertical abundance profile across atmospheric pressure levels.</p>
                </div>
                <div className="flex gap-3">
                  <button className="px-4 py-1.5 bg-white hover:bg-slate-50 text-slate-700 rounded text-sm font-medium border border-slate-200 transition-colors shadow-sm flex items-center gap-2">
                    <Upload size={14} /> Upload Profile
                  </button>
                  <button className="px-4 py-1.5 bg-indigo-600 hover:bg-indigo-700 text-white rounded text-sm font-medium shadow-sm transition-colors flex items-center gap-2">
                    <Activity size={14} /> Run Simulation
                  </button>
                </div>
              </div>

              <div className="h-[500px] w-full relative pt-4 flex items-end">
                <p className="absolute -left-6 top-1/2 -rotate-90 text-[10px] text-slate-400 font-bold uppercase tracking-wider">Pressure (bar)</p>
                <ResponsiveContainer width="100%" height="100%">
                  <LineChart data={profileData} layout="vertical" margin={{ top: 20, right: 30, left: 30, bottom: 20 }}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#f1f5f9" />
                    <XAxis type="number" scale="log" domain={['auto', 'auto']} stroke="#94a3b8" tick={{fontSize: 12, fill: '#64748b'}} />
                    <YAxis type="number" scale="log" dataKey="pressure" domain={['auto', 'auto']} stroke="#94a3b8" reversed tick={{fontSize: 12, fill: '#64748b'}} />
                    <RechartsTooltip 
                       contentStyle={{ backgroundColor: '#ffffff', border: '1px solid #e2e8f0', borderRadius: '8px', boxShadow: '0 4px 6px -1px rgb(0 0 0 / 0.1)' }}
                       labelFormatter={(label) => `Pressure: ${Number(label).toExponential(2)} bar`}
                       formatter={(value: number) => value.toExponential(2)}
                    />
                    <Legend wrapperStyle={{ fontSize: '12px', color: '#64748b' }} iconType="circle" />
                    <Line type="monotone" dataKey="H2O" stroke="#22c55e" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="CH4" stroke="#3b82f6" strokeWidth={2} dot={false} />
                    <Line type="monotone" dataKey="CO" stroke="#f97316" strokeWidth={2} dot={false} />
                  </LineChart>
                </ResponsiveContainer>
                <p className="w-full text-center absolute bottom-[-10px] left-0 text-[10px] text-slate-400 font-bold uppercase tracking-wider">Mixing Ratio (LogScale)</p>
              </div>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
