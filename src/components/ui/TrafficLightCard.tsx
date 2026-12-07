import React from 'react';
import { AlertCircle, CheckCircle2, HelpCircle, RotateCw } from 'lucide-react';
import type { TrafficLight } from '../../types/scoring';

interface TrafficLightCardProps {
  trafficLight: TrafficLight;
  headline: string;
  recommendation: string;
}

export const TrafficLightCard: React.FC<TrafficLightCardProps> = ({
  trafficLight,
  headline,
  recommendation,
}) => {
  const lights: Array<{ key: 'green' | 'amber' | 'red'; bg: string }> = [
    { key: 'green', bg: 'bg-[#D6EBDD]' },
    { key: 'amber', bg: 'bg-[#F7E3AC]' },
    { key: 'red', bg: 'bg-[#F4D1C5]' },
  ];

  const Icon =
    trafficLight === 'green'
      ? CheckCircle2
      : trafficLight === 'amber'
        ? RotateCw
        : trafficLight === 'red'
          ? AlertCircle
          : HelpCircle;

  const badgeStyles =
    trafficLight === 'green'
      ? 'bg-[#D6EBDD] border-[#14545D]/30 text-[#14545D]'
      : trafficLight === 'amber'
        ? 'bg-[#F7E3AC] border-[#A54520]/30 text-[#1C2433]'
        : trafficLight === 'red'
          ? 'bg-[#F4D1C5] border-[#A54520]/50 text-[#8C240B]'
          : 'bg-[#E8DCEE] border-[#1C2433]/25 text-[#1C2433]';

  return (
    <div className={`rounded-2xl border p-4 flex flex-col items-center text-center gap-2.5 ${badgeStyles}`}>
      {/* Three-circle traffic light indicator matching wireframe 15 */}
      <div className="flex items-center gap-3" aria-hidden="true">
        {lights.map((l) => {
          const isActive = trafficLight === l.key;
          return (
            <div
              key={l.key}
              className={`w-11 h-11 rounded-full flex items-center justify-center border-2 transition-transform ${
                l.bg
              } ${isActive ? 'border-[#1C2433] scale-110 shadow-sm' : 'border-[#D6CFC2] opacity-45'}`}
            >
              {isActive && <Icon className="w-5 h-5 text-[#1C2433]" />}
            </div>
          );
        })}
      </div>

      <div className="flex items-center gap-1.5">
        <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
        <h2 className="text-lg font-bold">{headline}</h2>
      </div>
      <p className="text-sm font-medium leading-snug">{recommendation}</p>
    </div>
  );
};
