import React from 'react';
import {
  Bar,
  BarChart,
  Cell,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import type { DomainObservation } from '../../types/scoring';

interface DomainProfileChartProps {
  observations: DomainObservation[];
}

export const DomainProfileChart: React.FC<DomainProfileChartProps> = ({ observations }) => {
  const data = observations
    .filter((o) => o.domain !== 'family')
    .map((o) => ({
      name: o.labelEn.split(' ')[0],
      pct: o.isMissingData || o.maxScore <= 0 ? 0 : Math.round((o.score / o.maxScore) * 100),
      status: o.status,
      raw: o.isMissingData ? 'Missing' : `${o.score}/${o.maxScore}`,
    }));

  const getFill = (status: string) => {
    if (status === 'usual') return '#14545D';
    if (status === 'borderline') return '#D49B2A';
    if (status === 'low') return '#A54520';
    return '#D6CFC2';
  };

  return (
    <div className="rounded-2xl border border-[#D6CFC2] bg-[#F8F4EA]/70 p-3">
      <div className="flex items-center justify-between mb-2">
        <h3 className="text-xs font-bold uppercase tracking-wide text-[#1C2433]/75">
          Cognitive Domain Profile (% of prototype max · higher = better)
        </h3>
      </div>
      <div className="h-44 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 6, bottom: 4 }}>
            <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: '#1C2433' }} />
            <YAxis
              type="category"
              dataKey="name"
              width={86}
              tick={{ fontSize: 11, fill: '#1C2433', fontWeight: 600 }}
            />
            <Tooltip
              formatter={(value: number, _name: string, props: { payload?: { raw?: string } }) => [
                `${value}% (${props.payload?.raw ?? ''})`,
                'Score',
              ]}
            />
            <Bar dataKey="pct" radius={[0, 6, 6, 0]} barSize={20}>
              {data.map((entry, idx) => (
                <Cell key={idx} fill={getFill(entry.status)} />
              ))}
            </Bar>
          </BarChart>
        </ResponsiveContainer>
      </div>
    </div>
  );
};
