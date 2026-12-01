import type { Theme } from '@/theme/tokens';
import type { SeverityLevel } from './types';

export const severityLabels: Record<SeverityLevel, string> = {
  1: '注意',
  2: '警戒',
  3: '嚴重',
  4: '極嚴重',
};

export interface SeverityColors {
  fg: string;
  soft: string;
}

export function severityColors(theme: Theme, level: SeverityLevel): SeverityColors {
  switch (level) {
    case 1:
      return { fg: theme.color.severityAdvisory, soft: theme.color.severityAdvisorySoft };
    case 2:
      return { fg: theme.color.severityWarning, soft: theme.color.severityWarningSoft };
    case 3:
      return { fg: theme.color.severitySevere, soft: theme.color.severitySevereSoft };
    case 4:
      return { fg: theme.color.severityExtreme, soft: theme.color.severityExtremeSoft };
  }
}
