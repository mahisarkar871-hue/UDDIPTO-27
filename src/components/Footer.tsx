export function Footer({ tone = 'dark' }: { tone?: 'dark' | 'light' }) {
  const styles =
    tone === 'light'
      ? 'border-t border-[#08090C]/10 text-[#08090C]/70'
      : 'border-t border-[#C9A45C]/15 text-[#A0A0A0]';

  return (
    <footer className={`no-print py-6 px-4 text-center text-xs tracking-wide ${styles}`}>
      <p>UDDIPTO 27 | HSC 2027 | Rangpur Government College</p>
    </footer>
  );
}
