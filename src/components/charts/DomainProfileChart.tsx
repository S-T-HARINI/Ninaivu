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
    .map((o) => {
      const pct =
        typeof o.percentage === 'number'
          ? o.percentage
          : o.isMissingData || o.maxScore <= 0
            ? 0
            : Math.round((o.score / o.maxScore) * 100);
      return {
        name: `${o.labelEn.split(' ')[0]} (/${o.maxScore})`,
        pct: Math.max(0, Math.min(100, pct)),
        status: o.status,
        raw: o.isMissingData && o.score === 0 ? 'Missing' : `${o.score}/${o.maxScore}`,
      };
    });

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
          Cognitive Domain Profile (% of each domain max · higher = better)
        </h3>
      </div>
      <div className="h-44 w-full">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data} layout="vertical" margin={{ top: 4, right: 16, left: 6, bottom: 4 }}>
            <XAxis type="number" domain={[0, 100]} tick={{ fontSize: 11, fill: '#1C2433' }} />
            <YAxis
              type="category"
              dataKey="name"
              width={110}
              tick={{ fontSize: 11, fill: '#1C2433', fontWeight: 600 }}
            />
            <Tooltip
              formatter={(value: number, _name: string, props: { payload?: { raw?: string } }) => [
                `${value}% (${props.payload?.raw ?? ''})`,
                'Domain Score',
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
