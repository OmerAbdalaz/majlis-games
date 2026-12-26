import { OnlineComingSoon } from './OnlineComingSoon';

interface OnlineViewProps {
  onBackToGames: () => void;
}

export function OnlineView({ onBackToGames }: OnlineViewProps) {
  return (
    <div className="min-h-full heritage-surface-pattern pb-24 flex items-center justify-center px-4 pt-safe">
      <div className="w-full py-8 animate-pop-in">
        <OnlineComingSoon onBackToGames={onBackToGames} />
      </div>
    </div>
  );
}
