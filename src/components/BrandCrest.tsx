import { useEffect, useState } from 'react';
import { useSiteMedia } from '../context/SiteMediaContext';

export function BrandCrest({
  variant = 'dark',
  size = 'md',
}: {
  variant?: 'dark' | 'light';
  size?: 'sm' | 'md' | 'lg';
}) {
  const { media } = useSiteMedia();
  const [imgFailed, setImgFailed] = useState(false);

  useEffect(() => {
    setImgFailed(false);
  }, [media.brandLogo]);

  const dimensions =
    size === 'sm' ? 'h-9 w-9 text-sm' : size === 'lg' ? 'h-16 w-16 text-2xl' : 'h-11 w-11 text-base';

  const frameStyle =
    variant === 'light'
      ? 'bg-[#08090C] text-[#C9A45C] border-[#C9A45C]'
      : 'bg-[#101D39] text-[#C9A45C] border-[#C9A45C]/60';

  return (
    <div
      className={`relative inline-flex items-center justify-center overflow-hidden rounded-xl border ${dimensions} ${frameStyle} shadow-sm shrink-0 select-none`}
      aria-hidden="true"
    >
      {!imgFailed && media.brandLogo ? (
        <img
          src={media.brandLogo}
          alt="UDDIPTO 27 Logo"
          referrerPolicy="no-referrer"
          onError={() => setImgFailed(true)}
          className="h-full w-full object-cover"
        />
      ) : (
        <span className="font-serif font-bold tracking-tight leading-none">27</span>
      )}
    </div>
  );
}
