/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useMemo } from 'react';
import { 
  Shield, 
  AlertTriangle, 
  CheckCircle, 
  Activity, 
  BarChart3, 
  FileText, 
  Settings, 
  Plus, 
  Search,
  ChevronRight,
  Clock,
  Lock,
  Globe,
  Database,
  Users,
  ArrowUpRight,
  ArrowDownRight
} from 'lucide-react';
import { 
  BarChart, 
  Bar, 
  XAxis, 
  YAxis, 
  CartesianGrid, 
  Tooltip, 
  ResponsiveContainer, 
  PieChart, 
  Pie, 
  Cell,
  LineChart,
  Line,
  AreaChart,
  Area
} from 'recharts';
import { motion, AnimatePresence } from 'motion/react';
import { clsx, type ClassValue } from 'clsx';
import { twMerge } from 'tailwind-merge';

// --- Utility ---
function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

// --- Types ---
type Tab = 'dashboard' | 'risks' | 'compliance' | 'incidents';

interface Risk {
  id: string;
  title: string;
  category: 'Technical' | 'Operational' | 'Legal' | 'Strategic';
  impact: number; // 1-5
  likelihood: number; // 1-5
  status: 'Identified' | 'Assessed' | 'Mitigated' | 'Accepted';
  owner: string;
}

interface ComplianceStandard {
  id: string;
  name: string;
  progress: number;
  controls: number;
  compliant: number;
}

interface Incident {
  id: string;
  title: string;
  severity: 'Critical' | 'High' | 'Medium' | 'Low';
  status: 'Open' | 'Investigating' | 'Resolved' | 'Closed';
  detectedAt: string;
}

// --- Mock Data ---
const INITIAL_RISKS: Risk[] = [
  { id: '1', title: 'Data Breach via Phishing', category: 'Technical', impact: 5, likelihood: 4, status: 'Assessed', owner: 'Security Team' },
  { id: '2', title: 'Unpatched Legacy Systems', category: 'Technical', impact: 4, likelihood: 3, status: 'Mitigated', owner: 'IT Ops' },
  { id: '3', title: 'Insider Threat (Data Exfiltration)', category: 'Operational', impact: 4, likelihood: 2, status: 'Identified', owner: 'HR/Security' },
  { id: '4', title: 'GDPR Non-compliance', category: 'Legal', impact: 5, likelihood: 2, status: 'Assessed', owner: 'Legal' },
  { id: '5', title: 'Cloud Misconfiguration', category: 'Technical', impact: 4, likelihood: 4, status: 'Mitigated', owner: 'Cloud Team' },
];

const COMPLIANCE_STANDARDS: ComplianceStandard[] = [
  { id: 'nist', name: 'NIST CSF 2.0', progress: 75, controls: 108, compliant: 81 },
  { id: 'iso', name: 'ISO/IEC 27001', progress: 62, controls: 93, compliant: 58 },
  { id: 'soc2', name: 'SOC 2 Type II', progress: 90, controls: 45, compliant: 41 },
  { id: 'gdpr', name: 'GDPR', progress: 85, controls: 99, compliant: 84 },
];

const INCIDENTS: Incident[] = [
  { id: 'INC-001', title: 'Suspicious Login Attempt', severity: 'Medium', status: 'Resolved', detectedAt: '2024-03-20 10:30' },
  { id: 'INC-002', title: 'Malware Detected on Endpoint', severity: 'High', status: 'Investigating', detectedAt: '2024-03-21 14:15' },
  { id: 'INC-003', title: 'Unauthorized Access to S3 Bucket', severity: 'Critical', status: 'Open', detectedAt: '2024-03-22 09:00' },
];

const RISK_LEVELS = [
  { name: 'Low', value: 10, color: '#22c55e' },
  { name: 'Medium', value: 25, color: '#eab308' },
  { name: 'High', value: 45, color: '#f97316' },
  { name: 'Critical', value: 20, color: '#ef4444' },
];

// --- Components ---

const SidebarItem = ({ icon: Icon, label, active, onClick }: { icon: any, label: string, active: boolean, onClick: () => void }) => (
  <button
    onClick={onClick}
    className={cn(
      "flex items-center w-full gap-3 px-4 py-3 rounded-xl transition-all duration-200 group",
      active 
        ? "bg-blue-600 text-white shadow-lg shadow-blue-200" 
        : "text-slate-500 hover:bg-slate-100 hover:text-slate-900"
    )}
  >
    <Icon className={cn("w-5 h-5", active ? "text-white" : "text-slate-400 group-hover:text-slate-900")} />
    <span className="font-medium">{label}</span>
  </button>
);

const StatCard = ({ label, value, trend, icon: Icon, color }: { label: string, value: string | number, trend?: string, icon: any, color: string }) => (
  <div className="bg-white p-6 rounded-2xl border border-slate-100 shadow-sm hover:shadow-md transition-shadow">
    <div className="flex justify-between items-start mb-4">
      <div className={cn("p-3 rounded-xl", color)}>
        <Icon className="w-6 h-6 text-white" />
      </div>
      {trend && (
        <span className={cn(
          "flex items-center text-xs font-semibold px-2 py-1 rounded-full",
          trend.startsWith('+') ? "bg-green-50 text-green-600" : "bg-red-50 text-red-600"
        )}>
          {trend.startsWith('+') ? <ArrowUpRight className="w-3 h-3 mr-1" /> : <ArrowDownRight className="w-3 h-3 mr-1" />}
          {trend}
        </span>
      )}
    </div>
    <h3 className="text-slate-500 text-sm font-medium mb-1">{label}</h3>
    <p className="text-2xl font-bold text-slate-900">{value}</p>
  </div>
);

export default function App() {
  const [activeTab, setActiveTab] = useState<Tab>('dashboard');
  const [risks, setRisks] = useState<Risk[]>(INITIAL_RISKS);

  const riskScoreData = useMemo(() => {
    return risks.map(r => ({
      name: r.title.substring(0, 15) + '...',
      score: r.impact * r.likelihood
    })).sort((a, b) => b.score - a.score);
  }, [risks]);

  return (
    <div className="flex min-h-screen bg-slate-50 font-sans text-slate-900">
      {/* Sidebar */}
      <aside className="w-72 bg-white border-r border-slate-200 p-6 flex flex-col gap-8 sticky top-0 h-screen">
        <div className="flex items-center gap-3 px-2">
          <div className="bg-blue-600 p-2 rounded-lg">
            <Shield className="w-6 h-6 text-white" />
          </div>
          <h1 className="text-xl font-bold tracking-tight text-slate-900">CyberGuard</h1>
        </div>

        <nav className="flex flex-col gap-2 flex-1">
          <SidebarItem 
            icon={BarChart3} 
            label="Dashboard" 
            active={activeTab === 'dashboard'} 
            onClick={() => setActiveTab('dashboard')} 
          />
          <SidebarItem 
            icon={AlertTriangle} 
            label="Risk Register" 
            active={activeTab === 'risks'} 
            onClick={() => setActiveTab('risks')} 
          />
          <SidebarItem 
            icon={CheckCircle} 
            label="Compliance" 
            active={activeTab === 'compliance'} 
            onClick={() => setActiveTab('compliance')} 
          />
          <SidebarItem 
            icon={Activity} 
            label="Incidents" 
            active={activeTab === 'incidents'} 
            onClick={() => setActiveTab('incidents')} 
          />
        </nav>

        <div className="pt-6 border-t border-slate-100">
          <SidebarItem icon={Settings} label="Settings" active={false} onClick={() => {}} />
          <div className="mt-6 p-4 bg-slate-50 rounded-xl">
            <div className="flex items-center gap-3 mb-3">
              <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                <Users className="w-4 h-4 text-blue-600" />
              </div>
              <div>
                <p className="text-xs font-bold text-slate-900">Security Admin</p>
                <p className="text-[10px] text-slate-500">Premium Plan</p>
              </div>
            </div>
            <button className="w-full py-2 text-xs font-semibold text-blue-600 bg-white border border-blue-100 rounded-lg hover:bg-blue-50 transition-colors">
              Upgrade Access
            </button>
          </div>
        </div>
      </aside>

      {/* Main Content */}
      <main className="flex-1 p-10 overflow-y-auto">
        <header className="flex justify-between items-center mb-10">
          <div>
            <h2 className="text-3xl font-bold text-slate-900 capitalize">{activeTab}</h2>
            <p className="text-slate-500 mt-1">
              {activeTab === 'dashboard' && "Real-time overview of your security posture."}
              {activeTab === 'risks' && "Identify and assess organizational cybersecurity risks."}
              {activeTab === 'compliance' && "Track adherence to regulatory and industry standards."}
              {activeTab === 'incidents' && "Monitor and respond to security events."}
            </p>
          </div>
          <div className="flex items-center gap-4">
            <div className="relative">
              <Search className="w-4 h-4 absolute left-3 top-1/2 -translate-y-1/2 text-slate-400" />
              <input 
                type="text" 
                placeholder="Search assets, risks..." 
                className="pl-10 pr-4 py-2 bg-white border border-slate-200 rounded-xl text-sm focus:outline-none focus:ring-2 focus:ring-blue-500/20 focus:border-blue-500 transition-all w-64"
              />
            </div>
            <button className="bg-blue-600 text-white px-4 py-2 rounded-xl text-sm font-semibold flex items-center gap-2 hover:bg-blue-700 transition-colors shadow-lg shadow-blue-200">
              <Plus className="w-4 h-4" />
              New Assessment
            </button>
          </div>
        </header>

        <AnimatePresence mode="wait">
          <motion.div
            key={activeTab}
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -10 }}
            transition={{ duration: 0.2 }}
          >
            {activeTab === 'dashboard' && (
              <div className="space-y-8">
                {/* Stats Grid */}
                <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
                  <StatCard label="Overall Risk Score" value="64/100" trend="-4%" icon={Shield} color="bg-blue-600" />
                  <StatCard label="Active Risks" value={risks.length} trend="+2" icon={AlertTriangle} color="bg-amber-500" />
                  <StatCard label="Compliance Rate" value="78%" trend="+12%" icon={CheckCircle} color="bg-emerald-500" />
                  <StatCard label="Open Incidents" value={INCIDENTS.filter(i => i.status !== 'Closed').length} trend="-1" icon={Activity} color="bg-rose-500" />
                </div>

                {/* Charts Section */}
                <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
                  <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
                    <div className="flex justify-between items-center mb-8">
                      <h3 className="font-bold text-lg">Top Strategic Risks</h3>
                      <button className="text-blue-600 text-sm font-semibold hover:underline">View All</button>
                    </div>
                    <div className="h-80">
                      <ResponsiveContainer width="100%" height="100%">
                        <BarChart data={riskScoreData} layout="vertical" margin={{ left: 20 }}>
                          <CartesianGrid strokeDasharray="3 3" horizontal={false} stroke="#f1f5f9" />
                          <XAxis type="number" hide />
                          <YAxis 
                            dataKey="name" 
                            type="category" 
                            width={100} 
                            axisLine={false} 
                            tickLine={false} 
                            tick={{ fontSize: 12, fill: '#64748b' }} 
                          />
                          <Tooltip 
                            cursor={{ fill: '#f8fafc' }}
                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                          />
                          <Bar dataKey="score" fill="#3b82f6" radius={[0, 4, 4, 0]} barSize={20} />
                        </BarChart>
                      </ResponsiveContainer>
                    </div>
                  </div>

                  <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
                    <div className="flex justify-between items-center mb-8">
                      <h3 className="font-bold text-lg">Risk Distribution</h3>
                      <div className="flex gap-2">
                        {RISK_LEVELS.map(level => (
                          <div key={level.name} className="flex items-center gap-1.5">
                            <div className="w-2 h-2 rounded-full" style={{ backgroundColor: level.color }} />
                            <span className="text-[10px] text-slate-500 font-medium">{level.name}</span>
                          </div>
                        ))}
                      </div>
                    </div>
                    <div className="h-80 flex items-center justify-center">
                      <ResponsiveContainer width="100%" height="100%">
                        <PieChart>
                          <Pie
                            data={RISK_LEVELS}
                            cx="50%"
                            cy="50%"
                            innerRadius={80}
                            outerRadius={120}
                            paddingAngle={8}
                            dataKey="value"
                          >
                            {RISK_LEVELS.map((entry, index) => (
                              <Cell key={`cell-${index}`} fill={entry.color} />
                            ))}
                          </Pie>
                          <Tooltip 
                            contentStyle={{ borderRadius: '12px', border: 'none', boxShadow: '0 10px 15px -3px rgb(0 0 0 / 0.1)' }}
                          />
                        </PieChart>
                      </ResponsiveContainer>
                      <div className="absolute flex flex-col items-center">
                        <span className="text-3xl font-bold">124</span>
                        <span className="text-xs text-slate-500 font-medium">Total Assets</span>
                      </div>
                    </div>
                  </div>
                </div>

                {/* Recent Activity / Compliance Progress */}
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2 bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
                    <h3 className="font-bold text-lg mb-6">Compliance Roadmap</h3>
                    <div className="space-y-6">
                      {COMPLIANCE_STANDARDS.map(standard => (
                        <div key={standard.id} className="space-y-2">
                          <div className="flex justify-between text-sm">
                            <span className="font-semibold text-slate-700">{standard.name}</span>
                            <span className="text-slate-500">{standard.progress}% Complete</span>
                          </div>
                          <div className="h-2 w-full bg-slate-100 rounded-full overflow-hidden">
                            <motion.div 
                              initial={{ width: 0 }}
                              animate={{ width: `${standard.progress}%` }}
                              transition={{ duration: 1, ease: "easeOut" }}
                              className={cn(
                                "h-full rounded-full",
                                standard.progress > 80 ? "bg-emerald-500" : standard.progress > 50 ? "bg-blue-500" : "bg-amber-500"
                              )}
                            />
                          </div>
                          <div className="flex gap-4 text-[10px] text-slate-400 font-medium">
                            <span>{standard.controls} Total Controls</span>
                            <span>{standard.compliant} Compliant</span>
                            <span>{standard.controls - standard.compliant} Gaps</span>
                          </div>
                        </div>
                      ))}
                    </div>
                  </div>

                  <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
                    <h3 className="font-bold text-lg mb-6">Recent Incidents</h3>
                    <div className="space-y-4">
                      {INCIDENTS.map(incident => (
                        <div key={incident.id} className="flex gap-4 p-4 rounded-2xl bg-slate-50 hover:bg-slate-100 transition-colors cursor-pointer group">
                          <div className={cn(
                            "w-10 h-10 rounded-xl flex items-center justify-center shrink-0",
                            incident.severity === 'Critical' ? "bg-rose-100 text-rose-600" :
                            incident.severity === 'High' ? "bg-orange-100 text-orange-600" :
                            "bg-blue-100 text-blue-600"
                          )}>
                            <AlertTriangle className="w-5 h-5" />
                          </div>
                          <div className="min-w-0">
                            <h4 className="text-sm font-bold text-slate-900 truncate group-hover:text-blue-600 transition-colors">{incident.title}</h4>
                            <div className="flex items-center gap-2 mt-1">
                              <span className="text-[10px] font-bold uppercase tracking-wider text-slate-400">{incident.id}</span>
                              <span className="w-1 h-1 rounded-full bg-slate-300" />
                              <span className="text-[10px] text-slate-500">{incident.detectedAt}</span>
                            </div>
                          </div>
                        </div>
                      ))}
                    </div>
                    <button className="w-full mt-6 py-3 text-sm font-bold text-slate-500 hover:text-slate-900 transition-colors flex items-center justify-center gap-2">
                      View Incident Log
                      <ChevronRight className="w-4 h-4" />
                    </button>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'risks' && (
              <div className="space-y-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2 bg-white rounded-3xl border border-slate-100 shadow-sm overflow-hidden">
                    <div className="p-8 border-b border-slate-100 flex justify-between items-center">
                      <div className="flex gap-4">
                        <button className="px-4 py-2 bg-slate-100 text-slate-900 rounded-lg text-sm font-bold">All Risks</button>
                        <button className="px-4 py-2 text-slate-500 hover:bg-slate-50 rounded-lg text-sm font-bold transition-colors">Technical</button>
                        <button className="px-4 py-2 text-slate-500 hover:bg-slate-50 rounded-lg text-sm font-bold transition-colors">Operational</button>
                      </div>
                      <div className="flex gap-2">
                        <button className="p-2 text-slate-400 hover:text-slate-900 transition-colors">
                          <FileText className="w-5 h-5" />
                        </button>
                        <button className="p-2 text-slate-400 hover:text-slate-900 transition-colors">
                          <Globe className="w-5 h-5" />
                        </button>
                      </div>
                    </div>
                    <div className="overflow-x-auto">
                      <table className="w-full text-left">
                        <thead>
                          <tr className="bg-slate-50/50 text-[10px] font-bold text-slate-400 uppercase tracking-widest">
                            <th className="px-8 py-4">Risk Title</th>
                            <th className="px-8 py-4">Category</th>
                            <th className="px-8 py-4 text-center">Impact</th>
                            <th className="px-8 py-4 text-center">Likelihood</th>
                            <th className="px-8 py-4 text-center">Score</th>
                            <th className="px-8 py-4">Status</th>
                            <th className="px-8 py-4">Owner</th>
                            <th className="px-8 py-4"></th>
                          </tr>
                        </thead>
                        <tbody className="divide-y divide-slate-100">
                          {risks.map(risk => {
                            const score = risk.impact * risk.likelihood;
                            return (
                              <tr key={risk.id} className="hover:bg-slate-50/50 transition-colors group">
                                <td className="px-8 py-5">
                                  <div className="flex items-center gap-3">
                                    <div className={cn(
                                      "w-2 h-2 rounded-full",
                                      score >= 20 ? "bg-rose-500" : score >= 12 ? "bg-orange-500" : "bg-emerald-500"
                                    )} />
                                    <span className="text-sm font-bold text-slate-900">{risk.title}</span>
                                  </div>
                                </td>
                                <td className="px-8 py-5">
                                  <span className="text-xs font-medium text-slate-500 bg-slate-100 px-2.5 py-1 rounded-full">
                                    {risk.category}
                                  </span>
                                </td>
                                <td className="px-8 py-5 text-center">
                                  <span className="text-sm font-semibold text-slate-700">{risk.impact}</span>
                                </td>
                                <td className="px-8 py-5 text-center">
                                  <span className="text-sm font-semibold text-slate-700">{risk.likelihood}</span>
                                </td>
                                <td className="px-8 py-5 text-center">
                                  <span className={cn(
                                    "text-sm font-bold",
                                    score >= 20 ? "text-rose-600" : score >= 12 ? "text-orange-600" : "text-emerald-600"
                                  )}>
                                    {score}
                                  </span>
                                </td>
                                <td className="px-8 py-5">
                                  <span className={cn(
                                    "text-[10px] font-bold uppercase tracking-wider px-2 py-1 rounded-md",
                                    risk.status === 'Mitigated' ? "bg-emerald-100 text-emerald-700" :
                                    risk.status === 'Assessed' ? "bg-blue-100 text-blue-700" :
                                    "bg-slate-100 text-slate-600"
                                  )}>
                                    {risk.status}
                                  </span>
                                </td>
                                <td className="px-8 py-5">
                                  <div className="flex items-center gap-2">
                                    <div className="w-6 h-6 rounded-full bg-slate-200 flex items-center justify-center text-[10px] font-bold text-slate-600">
                                      {risk.owner.charAt(0)}
                                    </div>
                                    <span className="text-xs text-slate-600">{risk.owner}</span>
                                  </div>
                                </td>
                                <td className="px-8 py-5 text-right">
                                  <button className="p-2 text-slate-400 hover:text-blue-600 transition-colors opacity-0 group-hover:opacity-100">
                                    <ChevronRight className="w-5 h-5" />
                                  </button>
                                </td>
                              </tr>
                            );
                          })}
                        </tbody>
                      </table>
                    </div>
                  </div>

                  <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
                    <h3 className="font-bold text-lg mb-6">Heat Map</h3>
                    <div className="relative">
                      <div className="grid grid-cols-5 grid-rows-5 gap-1 aspect-square">
                        {Array.from({ length: 25 }).map((_, i) => {
                          const row = 5 - Math.floor(i / 5);
                          const col = (i % 5) + 1;
                          const score = row * col;
                          const risksInCell = risks.filter(r => r.impact === row && r.likelihood === col);
                          
                          return (
                            <div 
                              key={i} 
                              className={cn(
                                "rounded-sm flex items-center justify-center relative group/cell",
                                score >= 20 ? "bg-rose-100" : score >= 12 ? "bg-orange-100" : score >= 6 ? "bg-amber-100" : "bg-emerald-100"
                              )}
                            >
                              {risksInCell.length > 0 && (
                                <div className="w-6 h-6 rounded-full bg-slate-900 text-white text-[10px] font-bold flex items-center justify-center shadow-lg">
                                  {risksInCell.length}
                                </div>
                              )}
                              <div className="absolute inset-0 opacity-0 group-hover/cell:opacity-100 bg-black/5 transition-opacity pointer-events-none" />
                            </div>
                          );
                        })}
                      </div>
                      <div className="absolute -left-8 top-1/2 -translate-y-1/2 -rotate-90 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Impact</div>
                      <div className="absolute -bottom-6 left-1/2 -translate-x-1/2 text-[10px] font-bold text-slate-400 uppercase tracking-widest">Likelihood</div>
                    </div>
                    <div className="mt-12 space-y-4">
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-500">Critical Risks (16-25)</span>
                        <span className="font-bold text-rose-600">{risks.filter(r => r.impact * r.likelihood >= 16).length}</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-500">High Risks (10-15)</span>
                        <span className="font-bold text-orange-600">{risks.filter(r => r.impact * r.likelihood >= 10 && r.impact * r.likelihood < 16).length}</span>
                      </div>
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-slate-500">Medium Risks (5-9)</span>
                        <span className="font-bold text-amber-600">{risks.filter(r => r.impact * r.likelihood >= 5 && r.impact * r.likelihood < 10).length}</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            )}

            {activeTab === 'compliance' && (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
                {COMPLIANCE_STANDARDS.map(standard => (
                  <div key={standard.id} className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm hover:shadow-md transition-all group">
                    <div className="flex justify-between items-start mb-6">
                      <div className="flex items-center gap-4">
                        <div className="w-12 h-12 rounded-2xl bg-blue-50 flex items-center justify-center text-blue-600 group-hover:bg-blue-600 group-hover:text-white transition-colors">
                          <Lock className="w-6 h-6" />
                        </div>
                        <div>
                          <h3 className="font-bold text-xl">{standard.name}</h3>
                          <p className="text-xs text-slate-400 font-medium">Last Audit: 2 weeks ago</p>
                        </div>
                      </div>
                      <div className="text-right">
                        <span className="text-2xl font-black text-slate-900">{standard.progress}%</span>
                        <p className="text-[10px] font-bold text-emerald-500 uppercase tracking-widest">Compliance</p>
                      </div>
                    </div>
                    
                    <div className="space-y-4">
                      <div className="h-3 w-full bg-slate-100 rounded-full overflow-hidden">
                        <motion.div 
                          initial={{ width: 0 }}
                          animate={{ width: `${standard.progress}%` }}
                          className="h-full bg-blue-600 rounded-full"
                        />
                      </div>
                      
                      <div className="grid grid-cols-3 gap-4 pt-4">
                        <div className="text-center p-3 rounded-2xl bg-slate-50">
                          <p className="text-lg font-bold text-slate-900">{standard.controls}</p>
                          <p className="text-[10px] font-bold text-slate-400 uppercase">Total</p>
                        </div>
                        <div className="text-center p-3 rounded-2xl bg-emerald-50">
                          <p className="text-lg font-bold text-emerald-600">{standard.compliant}</p>
                          <p className="text-[10px] font-bold text-emerald-500 uppercase">Passed</p>
                        </div>
                        <div className="text-center p-3 rounded-2xl bg-rose-50">
                          <p className="text-lg font-bold text-rose-600">{standard.controls - standard.compliant}</p>
                          <p className="text-[10px] font-bold text-rose-500 uppercase">Gaps</p>
                        </div>
                      </div>
                    </div>

                    <div className="mt-8 flex gap-3">
                      <button className="flex-1 py-3 bg-slate-900 text-white rounded-xl text-sm font-bold hover:bg-slate-800 transition-colors">
                        Run Audit
                      </button>
                      <button className="px-4 py-3 bg-slate-100 text-slate-600 rounded-xl text-sm font-bold hover:bg-slate-200 transition-colors">
                        Report
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}

            {activeTab === 'incidents' && (
              <div className="space-y-8">
                <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
                  <div className="lg:col-span-2 space-y-6">
                    {INCIDENTS.map(incident => (
                      <div key={incident.id} className="bg-white p-6 rounded-3xl border border-slate-100 shadow-sm flex gap-6 group hover:border-blue-200 transition-all">
                        <div className={cn(
                          "w-16 h-16 rounded-2xl flex items-center justify-center shrink-0",
                          incident.severity === 'Critical' ? "bg-rose-100 text-rose-600" :
                          incident.severity === 'High' ? "bg-orange-100 text-orange-600" :
                          "bg-blue-100 text-blue-600"
                        )}>
                          <Activity className="w-8 h-8" />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex justify-between items-start mb-2">
                            <div>
                              <div className="flex items-center gap-3 mb-1">
                                <span className="text-[10px] font-bold text-slate-400 uppercase tracking-widest">{incident.id}</span>
                                <span className={cn(
                                  "text-[10px] font-bold px-2 py-0.5 rounded uppercase tracking-wider",
                                  incident.severity === 'Critical' ? "bg-rose-600 text-white" :
                                  incident.severity === 'High' ? "bg-orange-500 text-white" :
                                  "bg-blue-500 text-white"
                                )}>
                                  {incident.severity}
                                </span>
                              </div>
                              <h3 className="text-lg font-bold text-slate-900 group-hover:text-blue-600 transition-colors">{incident.title}</h3>
                            </div>
                            <span className={cn(
                              "px-3 py-1 rounded-full text-xs font-bold",
                              incident.status === 'Resolved' ? "bg-emerald-100 text-emerald-700" :
                              incident.status === 'Investigating' ? "bg-blue-100 text-blue-700" :
                              "bg-rose-100 text-rose-700"
                            )}>
                              {incident.status}
                            </span>
                          </div>
                          <div className="flex items-center gap-6 text-xs text-slate-500 font-medium">
                            <span className="flex items-center gap-1.5">
                              <Clock className="w-3.5 h-3.5" />
                              {incident.detectedAt}
                            </span>
                            <span className="flex items-center gap-1.5">
                              <Database className="w-3.5 h-3.5" />
                              Production Cluster A
                            </span>
                            <span className="flex items-center gap-1.5">
                              <Users className="w-3.5 h-3.5" />
                              SOC Team Alpha
                            </span>
                          </div>
                        </div>
                        <div className="flex flex-col justify-center gap-2">
                          <button className="p-2 bg-slate-50 text-slate-400 rounded-xl hover:bg-blue-50 hover:text-blue-600 transition-all">
                            <ChevronRight className="w-6 h-6" />
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>

                  <div className="space-y-8">
                    <div className="bg-slate-900 text-white p-8 rounded-3xl shadow-xl shadow-slate-200">
                      <h3 className="font-bold text-lg mb-6">Incident Summary</h3>
                      <div className="space-y-6">
                        <div className="flex justify-between items-center">
                          <span className="text-slate-400 text-sm">MTTD (Mean Time to Detect)</span>
                          <span className="font-bold">14m</span>
                        </div>
                        <div className="flex justify-between items-center">
                          <span className="text-slate-400 text-sm">MTTR (Mean Time to Resolve)</span>
                          <span className="font-bold">2.4h</span>
                        </div>
                        <div className="pt-6 border-t border-slate-800">
                          <p className="text-xs text-slate-500 mb-4 uppercase font-bold tracking-widest">Severity Breakdown</p>
                          <div className="flex h-2 rounded-full overflow-hidden">
                            <div className="bg-rose-500 w-[15%]" />
                            <div className="bg-orange-500 w-[25%]" />
                            <div className="bg-blue-500 w-[60%]" />
                          </div>
                          <div className="flex justify-between mt-3">
                            <div className="flex items-center gap-1.5">
                              <div className="w-2 h-2 rounded-full bg-rose-500" />
                              <span className="text-[10px] font-bold">15%</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <div className="w-2 h-2 rounded-full bg-orange-500" />
                              <span className="text-[10px] font-bold">25%</span>
                            </div>
                            <div className="flex items-center gap-1.5">
                              <div className="w-2 h-2 rounded-full bg-blue-500" />
                              <span className="text-[10px] font-bold">60%</span>
                            </div>
                          </div>
                        </div>
                      </div>
                    </div>

                    <div className="bg-white p-8 rounded-3xl border border-slate-100 shadow-sm">
                      <h3 className="font-bold text-lg mb-6">On-Call Team</h3>
                      <div className="space-y-4">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-indigo-100 flex items-center justify-center text-indigo-600 font-bold">JD</div>
                            <div>
                              <p className="text-sm font-bold">Jane Doe</p>
                              <p className="text-[10px] text-slate-400 font-bold uppercase">Primary Responder</p>
                            </div>
                          </div>
                          <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]" />
                        </div>
                        <div className="flex items-center justify-between">
                          <div className="flex items-center gap-3">
                            <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center text-amber-600 font-bold">MS</div>
                            <div>
                              <p className="text-sm font-bold">Mike Smith</p>
                              <p className="text-[10px] text-slate-400 font-bold uppercase">Secondary</p>
                            </div>
                          </div>
                          <div className="w-2 h-2 rounded-full bg-emerald-500 shadow-[0_0_8px_rgba(16,185,129,0.6)]" />
                        </div>
                      </div>
                      <button className="w-full mt-8 py-3 bg-rose-50 text-rose-600 rounded-xl text-sm font-bold hover:bg-rose-100 transition-colors">
                        Escalate Incident
                      </button>
                    </div>
                  </div>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </main>
    </div>
  );
}
