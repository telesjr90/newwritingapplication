declare module 'lucide-react' {
    import { SVGProps, ForwardRefExoticComponent, RefAttributes } from 'react';

    interface IconProps extends SVGProps<SVGSVGElement> {
        size?: number | string;
        color?: string;
        strokeWidth?: number | string;
    }

    type Icon = ForwardRefExoticComponent<IconProps & RefAttributes<SVGSVGElement>>;

    export const ThumbsUp: Icon;
    export const ThumbsDown: Icon;
} 