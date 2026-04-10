import { motion } from 'framer-motion';
import { 
  Stethoscope, 
  AlertTriangle, 
  TrendingUp, 
  TrendingDown,
  Activity,
  Heart,
  Brain,
  Wind,
  TrendingDown as FallIcon,
  Users,
  BarChart3
} from 'lucide-react';
import { Panel, RiskIndicator } from '@/components/common';
import { RadarChart, BarChart, LineChart } from '@/components/charts';
import { mockDiseaseRisks, mockElderly } from '@/data/mock';
import { useState } from 'react';

interface DiseaseProps {
  onNavigate?: (page: string, params?: Record<string, string>) => void;
}

export function DiseaseCenter({ onNavigate }: DiseaseProps) {
  const [selectedDisease, setSelectedDisease] = useState<string | null>(null);

  // Disease radar data
  const diseaseRadarData = mockDiseaseRisks.map(risk => ({
    subject: risk.name,
    value: Math.min((risk.highRiskCount / 10) * 100, 100),
  }));

  // Risk distribution by disease
  const riskDistributionData = mockDiseaseRisks.map(risk => ({
    name: risk.name,
    value: risk.highRiskCount,
    color: risk.trend === 'up' ? '#ef4444' : risk.trend === 'down' ? '#22c55e' : '#eab308',
  }));

  // Disease trend
  const diseaseTrend = [
    { label: '1月', value: 8, timestamp: '1月' },
    { label: '2月', value: 10, timestamp: '2月' },
    { label: '3月', value: 9, timestamp: '3月' },
    { label: '4月', value: 12, timestamp: '4月' },
    { label: '5月', value: 11, timestamp: '5月' },
    { label: '6月', value: 14, timestamp: '6月' },
  ];

  const diseaseIcons: Record<string, React.ReactNode> = {
    heart_attack: <Heart className="w-5 h-5 text-red-400" />,
    stroke: <Brain className="w-5 h-5 text-purple-400" />,
    respiratory_failure: <Wind className="w-5 h-5 text-cyan-400" />,
    fall_complication: <FallIcon className="w-5 h-5 text-orange-400" />,
  };

  return (
    <div className="h-full overflow-auto p-4">
      <div className="space-y-4">
        {/* Disclaimer Banner */}
        <div className="p-3 rounded-lg bg-yellow-500/10 border border-yellow-500/20 flex items-center gap-3">
          <AlertTriangle className="w-5 h-5 text-yellow-400 flex-shrink-0" />
          <p className="text-sm text-yellow-400/80">
            本页面为风险预警辅助判断，基于AI算法分析生命体征数据，不替代临床诊断。如有异常请及时联系医护人员。
          </p>
        </div>

        {/* Stats Cards */}
        <div className="grid grid-cols-5 gap-4">
          {mockDiseaseRisks.map((risk, index) => (
            <motion.div
              key={risk.type}
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              transition={{ delay: index * 0.05 }}
              onClick={() => setSelectedDisease(selectedDisease === risk.type ? null : risk.type)}
              className={`
                p-4 rounded-xl border cursor-pointer transition-all
                ${selectedDisease === risk.type
                  ? 'bg-cyan-500/10 border-cyan-500/50'
                  : 'bg-slate-800/50 border-slate-700/50 hover:border-cyan-500/30'
                }
              `}
            >
              <div className="flex items-center gap-2 mb-2">
                {diseaseIcons[risk.type]}
                <span className="text-sm text-gray-400">{risk.name}</span>
              </div>
              <div className="text-3xl font-bold text-white font-mono-num">{risk.highRiskCount}</div>
              <div className="flex items-center gap-1 mt-1">
                <span className="text-xs text-gray-500">高风险</span>
                {risk.trend === 'up' && <TrendingUp className="w-3 h-3 text-red-400" />}
                {risk.trend === 'down' && <TrendingDown className="w-3 h-3 text-green-400" />}
              </div>
            </motion.div>
          ))}
        </div>

        {/* Main Content */}
        <div className="grid grid-cols-12 gap-4">
          {/* Left - Radar Chart */}
          <div className="col-span-4">
            <Panel 
              title="疾病风险雷达图" 
              icon={<Stethoscope className="w-4 h-4" />}
              className="h-full"
            >
              <RadarChart data={diseaseRadarData} height={250} />
              <div className="mt-4 space-y-2">
                {mockDiseaseRisks.map(risk => (
                  <div key={risk.type} className="flex items-center justify-between p-2 rounded-lg bg-slate-800/30">
                    <div className="flex items-center gap-2">
                      {diseaseIcons[risk.type]}
                      <span className="text-sm text-gray-300">{risk.name}</span>
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-xs text-red-400">{risk.highRiskCount} 高</span>
                      <span className="text-xs text-yellow-400">{risk.mediumRiskCount} 中</span>
                      <span className="text-xs text-green-400">{risk.lowRiskCount} 低</span>
                    </div>
                  </div>
                ))}
              </div>
            </Panel>
          </div>

          {/* Center - Risk Distribution */}
          <div className="col-span-4 space-y-4">
            <Panel title="高风险人数分布" icon={<BarChart3 className="w-4 h-4" />}>
              <BarChart data={riskDistributionData} height={180} barSize={40} />
            </Panel>

            <Panel title="疾病风险趋势" icon={<Activity className="w-4 h-4" />}>
              <LineChart data={diseaseTrend} height={150} color="#ef4444" />
            </Panel>
          </div>

          {/* Right - High Risk List */}
          <div className="col-span-4">
            <Panel 
              title="重点风险老人" 
              icon={<Users className="w-4 h-4" />}
              className="h-full"
              glowColor="red"
            >
              <div className="space-y-2 p-4">
                {mockElderly
                  .filter(e => e.riskLevel === 'high' || e.riskLevel === 'critical')
                  .slice(0, 6)
                  .map((elderly, index) => (
                    <motion.div
                      key={elderly.id}
                      initial={{ opacity: 0, x: 20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: index * 0.05 }}
                      onClick={() => onNavigate?.('elderly-detail', { elderlyId: elderly.id })}
                      className="p-3 rounded-lg bg-slate-800/50 border border-slate-700/50 cursor-pointer hover:border-cyan-500/30 transition-colors"
                    >
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-full bg-gradient-to-br from-red-500/30 to-orange-500/30 flex items-center justify-center">
                            <span className="text-sm text-red-400">{elderly.name[0]}</span>
                          </div>
                          <div>
                            <div className="text-sm font-medium text-white">{elderly.name}</div>
                            <div className="text-xs text-gray-500">{elderly.roomNumber}室 · {elderly.age}岁</div>
                          </div>
                        </div>
                        <RiskIndicator level={elderly.riskLevel} showLabel />
                      </div>

                      <div className="mt-2 flex flex-wrap gap-1">
                        {elderly.medicalHistory.map((disease, i) => (
                          <span key={i} className="px-2 py-0.5 rounded-full bg-red-500/10 text-red-400 text-xs">
                            {disease}
                          </span>
                        ))}
                      </div>

                      <div className="mt-2 flex items-center justify-between text-xs">
                        <span className="text-gray-500">护理等级: {elderly.careLevel}级</span>
                        {elderly.isNightMonitor && (
                          <span className="text-cyan-400">夜间重点监测</span>
                        )}
                      </div>
                    </motion.div>
                  ))}
              </div>
            </Panel>
          </div>
        </div>

        {/* Risk Factors */}
        <Panel title="风险因素分析" icon={<Activity className="w-4 h-4" />}>
          <div className="grid grid-cols-4 gap-4 p-4">
            {[
              { 
                name: '年龄因素', 
                description: '80岁以上高龄老人',
                count: mockElderly.filter(e => e.age >= 80).length,
                icon: <Users className="w-5 h-5" />,
                color: 'text-orange-400'
              },
              { 
                name: '心血管疾病', 
                description: '高血压、心脏病史',
                count: mockElderly.filter(e => e.medicalHistory.some(h => h.includes('高血压') || h.includes('心脏病') || h.includes('冠心病'))).length,
                icon: <Heart className="w-5 h-5" />,
                color: 'text-red-400'
              },
              { 
                name: '呼吸系统疾病', 
                description: '哮喘、慢阻肺等',
                count: mockElderly.filter(e => e.medicalHistory.some(h => h.includes('哮喘') || h.includes('呼吸'))).length,
                icon: <Wind className="w-5 h-5" />,
                color: 'text-cyan-400'
              },
              { 
                name: '跌倒高风险', 
                description: '骨质疏松、行动不便',
                count: mockElderly.filter(e => e.medicalHistory.some(h => h.includes('骨质疏松') || h.includes('帕金森'))).length,
                icon: <FallIcon className="w-5 h-5" />,
                color: 'text-yellow-400'
              },
            ].map((factor, index) => (
              <motion.div
                key={factor.name}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: 0.3 + index * 0.05 }}
                className="p-4 rounded-xl bg-slate-800/50 border border-slate-700/50"
              >
                <div className={`flex items-center gap-2 mb-2 ${factor.color}`}>
                  {factor.icon}
                  <span className="text-sm font-medium">{factor.name}</span>
                </div>
                <div className="text-2xl font-bold text-white font-mono-num">{factor.count}</div>
                <div className="text-xs text-gray-500">{factor.description}</div>
              </motion.div>
            ))}
          </div>
        </Panel>
      </div>
    </div>
  );
}
