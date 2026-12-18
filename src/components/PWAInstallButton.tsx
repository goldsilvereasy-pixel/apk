import React from 'react';
import { Download } from 'lucide-react';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  compact?: boolean;
  className?: string;
}

export const PWAInstallButton: React.FC<PWAInstallButtonProps> = ({
  compact = false,
  className = '',
}) => {
  const { canInstall, promptInstall } = usePWAInstall();

  if (!canInstall) return null;

  return (
    <button
      type="button"
      onClick={() => void promptInstall()}
      className={`flex min-h-[44px] items-center justify-center gap-2 border border-[#2DD4BF]/55 bg-[#102629] px-3 text-xs font-semibold text-[#2DD4BF] transition hover:bg-[#17363A] active:scale-[0.98] ${className}`}
      aria-label="Installer l'application mobile"
    >
      <Download className="h-4 w-4 shrink-0" />
      <span>{compact ? 'Installer' : 'Installer l’Application'}</span>
    </button>
  );
};
