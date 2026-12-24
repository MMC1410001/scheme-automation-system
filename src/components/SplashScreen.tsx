import { useEffect, useRef, useState } from 'react';

interface SplashScreenProps {
  onComplete: () => void;
  authReady?: boolean;
}

export default function SplashScreen({ onComplete, authReady = false }: SplashScreenProps) {
  const [minTimeDone, setMinTimeDone] = useState(false);
  const [fading, setFading] = useState(false);
  const calledComplete = useRef(false);

  useEffect(() => {
    const t = setTimeout(() => setMinTimeDone(true), 1800);
    return () => clearTimeout(t);
  }, []);

  useEffect(() => {
    if (minTimeDone && authReady && !calledComplete.current) {
      calledComplete.current = true;
      setFading(true);
      setTimeout(() => onComplete(), 500);
    }
  }, [minTimeDone, authReady, onComplete]);

  return (
    <div
      className={`fixed inset-0 z-[200] bg-white flex flex-col items-center justify-center transition-opacity duration-500 ${
        fading ? 'opacity-0 pointer-events-none' : 'opacity-100'
      }`}
    >
      <div className="flex flex-col items-center gap-8">
        <div className="animate-fade-in-slow">
          <img src="/logo.png" alt="Acme Paints" className="h-16 object-contain" />
        </div>

        <div className="flex items-center gap-3">
          <span
            className="w-3 h-3 rounded-full bg-brand-green"
            style={{ animationName: 'dotBounce', animationDuration: '1.2s', animationTimingFunction: 'ease-in-out', animationIterationCount: 'infinite', animationDelay: '0s' }}
          />
          <span
            className="w-3 h-3 rounded-full bg-brand-yellow"
            style={{ animationName: 'dotBounce', animationDuration: '1.2s', animationTimingFunction: 'ease-in-out', animationIterationCount: 'infinite', animationDelay: '0.2s' }}
          />
          <span
            className="w-3 h-3 rounded-full bg-brand-orange"
            style={{ animationName: 'dotBounce', animationDuration: '1.2s', animationTimingFunction: 'ease-in-out', animationIterationCount: 'infinite', animationDelay: '0.4s' }}
          />
          <span
            className="w-3 h-3 rounded-full bg-brand-black"
            style={{ animationName: 'dotBounce', animationDuration: '1.2s', animationTimingFunction: 'ease-in-out', animationIterationCount: 'infinite', animationDelay: '0.6s' }}
          />
        </div>

        <p
          className="text-xs text-brand-gray-4 font-medium tracking-widest uppercase animate-fade-in"
          style={{ animationDelay: '0.5s', animationFillMode: 'backwards' }}
        >
          Scheme Gen · Loading
        </p>
      </div>
    </div>
  );
}
