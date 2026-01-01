// import { useState, FormEvent } from 'react';
// import { Search, MapPin, Loader2 } from 'lucide-react';
// import { Input } from '@/components/ui/input';
// import { Button } from '@/components/ui/button';

// interface SearchInputProps {
//   onSearch: (city: string) => void;
//   isLoading?: boolean;
// }

// export function SearchInput({ onSearch, isLoading }: SearchInputProps) {
//   const [city, setCity] = useState('');

//   const handleSubmit = (e: FormEvent) => {
//     e.preventDefault();
//     if (city.trim()) {
//       onSearch(city.trim());
//     }
//   };

//   return (
//     <form onSubmit={handleSubmit} className="w-full max-w-xl mx-auto">
//       <div className="relative flex items-center gap-3">
//         <div className="relative flex-1">
//           <MapPin className="absolute left-4 top-1/2 -translate-y-1/2 h-5 w-5 text-muted-foreground" />
//           <Input
//             type="text"
//             placeholder="Search for a city..."
//             value={city}
//             onChange={(e) => setCity(e.target.value)}
//             className="pl-12 pr-4 h-14 text-lg bg-secondary/50 border-white/10 rounded-2xl backdrop-blur-sm focus:ring-2 focus:ring-primary/50 focus:border-primary/50 transition-all placeholder:text-muted-foreground/60"
//             disabled={isLoading}
//           />
//         </div>
//         <Button
//           type="submit"
//           size="lg"
//           disabled={!city.trim() || isLoading}
//           className="h-14 px-6 rounded-2xl bg-primary hover:bg-primary/90 text-primary-foreground font-semibold transition-all hover:scale-105 active:scale-95 disabled:opacity-50 disabled:hover:scale-100"
//         >
//           {isLoading ? (
//             <Loader2 className="h-5 w-5 animate-spin" />
//           ) : (
//             <Search className="h-5 w-5" />
//           )}
//         </Button>
//       </div>
//     </form>
//   );
// }


// import { useState } from "react";
// import { cities } from "@/data/cities";

// export const SearchInput = ({ onSearch, isLoading }: any) => {
//   const [value, setValue] = useState("");
//   const [suggestions, setSuggestions] = useState<string[]>([]);

//   const onChange = (e: any) => {
//     const input = e.target.value;
//     setValue(input);

//     if (input.length > 1) {
//       const filtered = cities.filter(city =>
//         city.toLowerCase().startsWith(input.toLowerCase())
//       );
//       setSuggestions(filtered.slice(0, 5));
//     } else {
//       setSuggestions([]);
//     }
//   };

//   return (
//     <div className="relative">
//       <input
//         value={value}
//         onChange={onChange}
//         placeholder="Search city..."
//         className="w-full p-3 rounded-lg"
//       />

//       {suggestions.length > 0 && (
//         <ul className="absolute z-10 w-full bg-white shadow-lg rounded-lg">
//           {suggestions.map(city => (
//             <li
//               key={city}
//               onClick={() => {
//                 setValue(city);
//                 setSuggestions([]);
//                 onSearch(city);
//               }}
//               className="px-4 py-2 hover:bg-gray-100 cursor-pointer"
//             >
//               {city}
//             </li>
//           ))}
//         </ul>
//       )}
//     </div>
//   );
// };

import { useState } from "react";
import { cities } from "@/data/cities";
import { Search } from "lucide-react";

interface SearchInputProps {
  onSearch: (city: string) => void;
  isLoading?: boolean;
}

export const SearchInput = ({ onSearch, isLoading }: SearchInputProps) => {
  const [value, setValue] = useState("");
  const [suggestions, setSuggestions] = useState<string[]>([]);

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const input = e.target.value;
    setValue(input);

    if (input.length >= 2) {
      const filtered = cities
        .filter(city =>
          city.toLowerCase().startsWith(input.toLowerCase())
        )
        .slice(0, 6);

      setSuggestions(filtered);
    } else {
      setSuggestions([]);
    }
  };

  const handleSearch = (city?: string) => {
    const finalCity = city ?? value;
    if (!finalCity.trim()) return;

    onSearch(finalCity.trim());
    setSuggestions([]);
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      handleSearch();
    }
  };

  return (
    <div className="relative max-w-xl mx-auto">
      {/* Input */}
      <div className="flex items-center gap-2 bg-background rounded-xl border px-4 py-3 shadow-sm">
        <Search className="h-5 w-5 text-muted-foreground" />
        <input
          type="text"
          value={value}
          onChange={handleChange}
          onKeyDown={handleKeyDown}
          placeholder="Search for a city..."
          className="flex-1 bg-transparent outline-none text-base"
          disabled={isLoading}
        />
        <button
          onClick={() => handleSearch()}
          disabled={isLoading}
          className="text-primary font-medium disabled:opacity-50"
        >
          Search
        </button>
      </div>

      {/* Suggestions dropdown */}
      {suggestions.length > 0 && (
        <ul className="absolute z-20 mt-2 w-full bg-background border rounded-xl shadow-lg overflow-hidden">
          {suggestions.map(city => (
            <li
              key={city}
              onClick={() => {
                setValue(city);
                handleSearch(city);
              }}
              className="px-4 py-2 cursor-pointer hover:bg-muted"
            >
              {city}
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};


