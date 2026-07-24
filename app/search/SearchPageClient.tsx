'use client'
import { useRouter, useSearchParams } from "next/navigation";
import { useInfiniteQuery } from "@tanstack/react-query";
import { videoApi } from "@/api/video";
import VideoCard from "@/components/VideoCard";
import { Video } from "@/types/video";
import { useEffect, useMemo, useRef } from "react";

export default function SearchPageClient () {
    const searchParams = useSearchParams();
    const query = searchParams.get('q') || '';
    const videoType = searchParams.get('type') || '';
    const router = useRouter();
    const loadMoreRef = useRef<HTMLDivElement>(null);

    const {data: infiniteData, 
        fetchNextPage,
        hasNextPage,
        isFetchingNextPage,
        isLoading } = useInfiniteQuery({
        queryKey: ['search', query, videoType],
        queryFn: ({ pageParam = 0 }) => videoApi.search(query, videoType, pageParam),
        initialPageParam: 0,
        getNextPageParam: (lastPage) => {
        //en busqueda se usa Page, asi que se busca una nueva pagina de resultados si existe
        return lastPage.last ? undefined : lastPage.number + 1;
        },
        enabled: !!query,
    });

const results = useMemo(() => infiniteData?.pages.flatMap(p => p.content) || [], [infiniteData]);

//observer interseptor para cargar mas contenido
useEffect(() => {
const el = loadMoreRef.current;
if(!el) return;

    const observer = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
            fetchNextPage();
        }
    },
{threshold: 0.5});

    observer.observe(el);

return () => observer.disconnect();
}, [fetchNextPage, hasNextPage, isFetchingNextPage]);

const updateFilter = (type: string) => {
router.push(`/search?q=${query}&type=${type}`);
};

    return (
        <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 p-6 pt-24 transition-colors duration-300">
            <div className="max-w-7xl mx-auto">
            <h1 className="mb-6 text-xl font-bold tracking-tight">resultados para: <span className="text-indigo-600 dark:text-cyan-400">{query}</span></h1>

            {/* filtros de busqueda */}
            <div className="mb-8 flex gap-3 text-sm font-semibold">
                <button
                onClick={() => updateFilter('')}
                className={`px-4 py-2 rounded-xl border transition-all ${!videoType ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-white dark:text-zinc-950 dark:border-white shadow-sm' : 'bg-white text-zinc-800 border-zinc-200 hover:bg-zinc-100 dark:bg-zinc-900 dark:text-zinc-200 dark:border-zinc-800 dark:hover:bg-zinc-800'}`}
                >
                    todo
                </button>

                <button
                onClick={() => updateFilter('videos')}
                className={`px-4 py-2 rounded-xl border transition-all ${videoType==='videos' ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-white dark:text-zinc-950 dark:border-white shadow-sm' : 'bg-white text-zinc-800 border-zinc-200 hover:bg-zinc-100 dark:bg-zinc-900 dark:text-zinc-200 dark:border-zinc-800 dark:hover:bg-zinc-800'}`}
                >
                    videos largos
                </button>

                <button
                onClick={() => updateFilter('shorts')}
                className={`px-4 py-2 rounded-xl border transition-all ${videoType==='shorts' ? 'bg-zinc-900 text-white border-zinc-900 dark:bg-white dark:text-zinc-950 dark:border-white shadow-sm' : 'bg-white text-zinc-800 border-zinc-200 hover:border-zinc-100 dark:bg-zinc-900 dark:text-zinc-200 dark:border-zinc-800 dark:hover:bg-zinc-800'}`}
                >
                    shorts
                </button>
                        </div>

                        {isLoading ? (
<div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
{[1, 2, 3, 4].map(n => (
    <div key={n} className="aspect-video bg-zinc-200 dark:bg-zinc-800 animate-pulse rounded-xl" />
))}
</div>
) : results.length > 0 ? (
                            <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-x-6 gap-y-10">
{results?.map((video: Video) => (
    <VideoCard key={video.id} video={video} />
))}
        </div>
                        ) : (
 <div className="text-center py-24 text-zinc-500 dark:text-zinc-400 font-medium">
no se encontraron resultados para tu busqueda.
</div>                               
                        )}

                        {/* div invisible que dispara la siguiente pagina de resultados */}
                        <div ref={loadMoreRef} className="h-14 w-full flex items-center justify-center mt-6">
                            {isFetchingNextPage && <p className="text-indigo-600 dark:text-cyan-400 text-xs font-bold animate-pulse">Cargando...</p>}
</div>
                        </div>
        </div>
    )
}