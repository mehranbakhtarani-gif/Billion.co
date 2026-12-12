import React from 'react';
import { FigmaDashboardExperience } from './FigmaDashboardExperience';
import type { ActiveModule } from '../types/accounting';

type DashboardViewProps = {
  onNavigate: (mod: ActiveModule, intent?: string, subKey?: string) => void;
  [key: string]: any;
};

export const DashboardView: React.FC<DashboardViewProps> = ({ onNavigate }) => (
  <FigmaDashboardExperience onNavigate={onNavigate} />
);
