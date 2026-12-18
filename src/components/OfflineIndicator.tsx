import React from 'react';
import { WifiOff } from 'lucide-react';
import { useOnlineStatus } from '../hooks/useOnlineStatus';

export const OfflineIndicator: React.FC<{ className?: string }> = ({ className = '' }) => {
  const isOnline = useOnlineStatus();
  if (isOnline) return null;

  return (
    <div
      role="status"
      className={`flex items-center gap-2 border border-[#D4AF37]/50 bg-[#1A1610] px-3 py-1.5 text-xs font-medium text-[#F3D97D] ${className}`}
    >
      <WifiOff className="h-3.5 w-3.5 shrink-0 text-[#D4AF37]" />
      <span>Mode hors connexion actif — jeu & sauvegarde locale disponibles</span>
    </div>
  );
};
