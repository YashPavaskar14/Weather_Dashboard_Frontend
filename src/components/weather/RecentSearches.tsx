// import { RecentSearch } from '@/types/weather';
// import { Clock, MapPin, Trash2, X } from 'lucide-react';
// import { Button } from '@/components/ui/button';
// import { formatDistanceToNow } from 'date-fns';

// interface RecentSearchesProps {
//   searches: RecentSearch[];
//   onSelect: (city: string) => void;
//   onDelete: (id: number) => void;
//   onClearAll: () => void;
//   isLoading?: boolean;
// }

// export function RecentSearches({ 
//   searches, 
//   onSelect, 
//   onDelete, 
//   onClearAll,
//   isLoading 
// }: RecentSearchesProps) {
//   if (searches.length === 0) {
//     return null;
//   }

//   return (
//     <div className="glass-card rounded-3xl p-6 animate-slide-up">
//       <div className="flex items-center justify-between mb-4">
//         <div className="flex items-center gap-2">
//           <Clock className="h-5 w-5 text-muted-foreground" />
//           <h3 className="text-lg font-heading font-semibold text-foreground">
//             Recent Searches
//           </h3>
//         </div>
//         <Button
//           variant="ghost"
//           size="sm"
//           onClick={onClearAll}
//           disabled={isLoading}
//           className="text-muted-foreground hover:text-destructive text-sm"
//         >
//           <Trash2 className="h-4 w-4 mr-1" />
//           Clear All
//         </Button>
//       </div>

//       <div className="flex flex-wrap gap-3">
//         {searches.map((search) => (
//           <div
//             key={search.id}
//             className="group flex items-center gap-2 bg-secondary/50 hover:bg-secondary/80 rounded-xl px-4 py-2 border border-white/5 transition-all cursor-pointer"
//             onClick={() => onSelect(search.city)}
//           >
//             <MapPin className="h-4 w-4 text-primary" />
//             <span className="text-foreground font-medium">{search.city}</span>
//             <span className="text-xs text-muted-foreground">
//               {formatDistanceToNow(new Date(search.searchedAt), { addSuffix: true })}
//             </span>
//             <button
//               onClick={(e) => {
//                 e.stopPropagation();
//                 onDelete(search.id);
//               }}
//               className="opacity-0 group-hover:opacity-100 ml-1 p-1 hover:bg-destructive/20 rounded-full transition-all"
//             >
//               <X className="h-3 w-3 text-destructive" />
//             </button>
//           </div>
//         ))}
//       </div>
//     </div>
//   );
// }

import { RecentSearch } from "@/types/weather";
import { Clock, MapPin, Trash2, X } from "lucide-react";
import { Button } from "@/components/ui/button";
import { formatDistanceToNow } from "date-fns";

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
    <div className="glass-card rounded-3xl p-6">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Clock className="h-5 w-5 text-muted-foreground" />
          <h3 className="text-lg font-semibold">Recent Searches</h3>
        </div>

        {/* ✅ SIMPLE CLEAR ALL */}
        {/* <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={onClearAll}
          disabled={isLoading}
        >
          <Trash2 className="h-4 w-4 mr-1" />
          Clear All
        </Button> */}
              <Button
            type="button"
            variant="ghost"
            size="sm"
            onClick={() => {
              console.log("CLEAR ALL CLICKED"); // 🔴 DEBUG LINE
              onClearAll();
            }}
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
            className="flex items-center gap-2 bg-secondary/60 rounded-xl px-4 py-2 cursor-pointer"
            onClick={() => onSelect(search.city)}
          >
            <MapPin className="h-4 w-4 text-primary" />

            {/* ✅ CITY FIRST */}
            <span className="font-medium">
              {search.city}
            </span>

            {/* ✅ TIME SECOND */}
            <span className="text-xs text-muted-foreground">
              {formatDistanceToNow(new Date(search.searchedAt), {
                addSuffix: true,
              })}
            </span>

            {/* Delete single */}
            <button
              type="button"
              onClick={(e) => {
                e.stopPropagation();
                onDelete(search.id);
              }}
              className="ml-1 text-destructive"
            >
              <X className="h-3 w-3" />
            </button>
          </div>
        ))}
      </div>
    </div>
  );
}
