import { useState } from 'react';
import { Image as ImageIcon } from 'lucide-react';

export function ContentImage({ src, alt, className = '' }: { src?: string; alt: string; className?: string }) {
  const [failed, setFailed] = useState<string>();
  return <div className={`content-image ${className}`}>
    {src && failed !== src ? <img src={src} alt={alt} loading="lazy" decoding="async" onError={() => setFailed(src)}/> : <span className="content-image-placeholder" role="img" aria-label={alt || 'Image placeholder'}><ImageIcon size={28} strokeWidth={1.5}/></span>}
  </div>;
}
