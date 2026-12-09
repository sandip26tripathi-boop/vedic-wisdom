import React from 'react';
import type {
  Zone16ScoreItem,
  PanchtatvaBalanceItem,
  EntranceGeometryResult,
  PlotGeometryAnalysis
} from '../../data/comprehensiveVastuEngine';
import {
  buildScoreGaugeSvg,
  build16ZoneBarChartSvg,
  buildPanchtatvaRingChartSvg,
  buildEntrance32PadaArcSvg,
  buildPlotGeometrySvg
} from '../../utils/vastuChartSvgStrings';

export const VastuScoreGaugeChart: React.FC<{
  score: number;
  isHi: boolean;
  className?: string;
}> = ({ score, isHi, className = 'w-36 mx-auto' }) => (
  <div
    className={className}
    dangerouslySetInnerHTML={{ __html: buildScoreGaugeSvg(score, isHi) }}
  />
);

export const Zone16BarChart: React.FC<{
  zones: Zone16ScoreItem[];
  isHi: boolean;
  className?: string;
}> = ({ zones, isHi, className = '' }) => (
  <div
    className={`w-full overflow-x-auto [&>svg]:w-full [&>svg]:h-auto [&>svg]:min-w-[500px] ${className}`}
    dangerouslySetInnerHTML={{ __html: build16ZoneBarChartSvg(zones, isHi) }}
  />
);

export const PanchtatvaRingChart: React.FC<{
  elements: PanchtatvaBalanceItem[];
  isHi: boolean;
  className?: string;
}> = ({ elements, isHi, className = '' }) => (
  <div
    className={`w-full [&>svg]:w-full [&>svg]:h-auto ${className}`}
    dangerouslySetInnerHTML={{ __html: buildPanchtatvaRingChartSvg(elements, isHi) }}
  />
);

export const Entrance32PadaArcChart: React.FC<{
  entrance: EntranceGeometryResult;
  isHi: boolean;
  className?: string;
}> = ({ entrance, isHi, className = '' }) => (
  <div
    className={`w-full [&>svg]:w-full [&>svg]:h-auto ${className}`}
    dangerouslySetInnerHTML={{ __html: buildEntrance32PadaArcSvg(entrance, isHi) }}
  />
);

export const PlotGeometryDiagram: React.FC<{
  plot: PlotGeometryAnalysis;
  isHi: boolean;
  className?: string;
}> = ({ plot, isHi, className = '' }) => (
  <div
    className={`w-full [&>svg]:w-full [&>svg]:h-auto ${className}`}
    dangerouslySetInnerHTML={{ __html: buildPlotGeometrySvg(plot, isHi) }}
  />
);
