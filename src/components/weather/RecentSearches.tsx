import { RecentSearch } from '@/types/weather';
import { Clock, MapPin, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { formatDistanceToNow } from 'date-fns';

interface RecentSearchesProps {
  searches: RecentSearch[];
  onSelect: (city: string) => void;
  onDelete: (id: number) => void;
  onClearAll: () => void;
  isLoading?: boolean;
}

export function RecentSearches({
  searches,
  onSelect,
  onDelete,
  onClearAll,
  isLoading,
}: RecentSearchesProps) {
  if (!searches || searches.length === 0) {
    return null;
  }

  return (
    <div className="glass-card rounded-3xl p-6 animate-slide-up">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Clock className="h-5 w-5 text-muted-foreground" />
          <h3 className="text-lg font-heading font-semibold text-foreground">
            Recent Searches
          </h3>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onClearAll}
          disabled={isLoading}
          className="text-muted-foreground hover:text-destructive text-sm"
        >
          Clear All
        </Button>
      </div>

      {/* List */}
      <div className="flex flex-wrap gap-3">
        {searches.map((search) => (
          <div
            key={search.id}
            className="flex items-center gap-2 bg-secondary/60 hover:bg-secondary/80 rounded-xl px-4 py-2 border border-white/5 transition-all cursor-pointer"
            onClick={() => onSelect(search.city)}
          >
            <MapPin className="h-4 w-4 text-primary" />
            <span className="font-medium text-foreground">{search.city}</span>
            <span className="text-xs text-muted-foreground">
              {formatDistanceToNow(new Date(search.searchedAt), {
                addSuffix: true,
              })}
            </span>
            <button
              type="button"
              aria-label={`Remove ${search.city} from recent searches`}
              disabled={isLoading}
              onClick={(e) => {
                e.stopPropagation();
                onDelete(search.id);
              }}
              className="ml-1 text-destructive hover:opacity-80"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
