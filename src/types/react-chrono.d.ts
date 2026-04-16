declare module 'react-chrono' {
  import * as React from 'react';

  interface ChronoProps {
    items: Array<{
      title?: string;
      cardTitle?: string;
      cardSubtitle?: string;
      cardDetailedText?: string;
    }>;
    mode?: 'HORIZONTAL' | 'VERTICAL' | 'VERTICAL_ALTERNATING';
    theme?: {
      primary?: string;
      secondary?: string;
      cardBgColor?: string;
      titleColor?: string;
      titleColorActive?: string;
    };
    onItemSelect?: (index: number) => void;
  }

  const Chrono: React.FC<ChronoProps>;
  export default Chrono;
}
