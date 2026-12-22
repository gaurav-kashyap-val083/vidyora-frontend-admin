import { User } from 'lucide-react';
import { useState, type ImgHTMLAttributes } from 'react';

import { cn } from '@/lib/utils/cn';
import { getInitials } from '@/lib/utils/initials';

type AvatarSize = 'xs' | 'sm' | 'md' | 'lg' | 'xl';

export interface AvatarProps extends Omit<ImgHTMLAttributes<HTMLImageElement>, 'src' | 'alt'> {
  src?: string | null;
  alt: string;
  name?: string;
  size?: AvatarSize;
}

const sizeClasses: Record<AvatarSize, string> = {
  xs: 'h-6 w-6 text-xs',
  sm: 'h-8 w-8 text-xs',
  md: 'h-10 w-10 text-sm',
  lg: 'h-12 w-12 text-base',
  xl: 'h-16 w-16 text-lg',
};

export function Avatar({ src, alt, name, size = 'md', className, ...props }: AvatarProps) {
  const [failed, setFailed] = useState(false);
  const initials = getInitials(name, alt);
  const showImage = Boolean(src) && !failed;

  return (
    <div
      className={cn(
        'relative inline-flex shrink-0 items-center justify-center overflow-hidden rounded-full bg-primary-soft text-primary ring-1 ring-line',
        sizeClasses[size],
        className,
      )}
      aria-label={showImage ? undefined : alt}
      role={showImage ? undefined : 'img'}
    >
      {showImage ? (
        <img
          src={src ?? undefined}
          alt={alt}
          className="h-full w-full object-cover"
          onError={() => setFailed(true)}
          {...props}
        />
      ) : initials ? (
        <span aria-hidden="true" className="font-semibold">
          {initials}
        </span>
      ) : (
        <User aria-hidden="true" className="h-2/5 w-2/5" strokeWidth={1.75} />
      )}
    </div>
  );
}
