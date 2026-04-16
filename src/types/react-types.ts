import type { ReactElement, ReactNode } from 'react';

export interface FCProps {
  children?: ReactNode;
}

export type FC<P = {}> = (props: P & FCProps) => ReactElement | null; 