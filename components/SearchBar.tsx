'use client'
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Search } from "lucide-react";

export const SearchBar = () => {
const [query, setQuery] = useState('');
const router = useRouter();

const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();

    if(!query.trim()) return;

    //redirigimos a la pagina de resultados
    router.push(`/search?q=${encodeURIComponent(query)}`);
};

return (
    <form onSubmit={handleSearch} className="flex w-full max-w-xl items-center gap-2">
        <div className="relative w-full">
        <input
        type="text"
        value={query}
        onChange={(e) => setQuery(e.currentTarget.value)}
        placeholder="buscar..."
        className="w-full rounded-full border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-zinc-900 px-4 py-2.5 pr-10 text-zinc-900 dark:text-white text-sm outline-none focus:ring-2 focus:ring-indigo-600 dark:focus:ring-cyan-400 focus:border-transparent transition-all placeholder:text-zinc-400 dark:placeholder:text-zinc-500 shadow-sm"
        />
        <button
        type="submit"
        className="absolute right-3.5 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-indigo-600 dark:hover:text-cyan-400 transition-colors"
        title="buscar">
        <Search size={20} />    
        </button>
        </div>
    </form>
)
}