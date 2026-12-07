import type { ImgHTMLAttributes } from 'react';

export default function AppLogoIcon({
    className = 'size-8',
    alt = 'CSWDO Digos City Logo',
    ...props
}: ImgHTMLAttributes<HTMLImageElement>) {
    return (
        <img
            src="/images/digos-logo.png"
            alt={alt}
            className={`object-contain ${className}`}
            {...props}
        />
    );
}
