'use client'
import { videoApi } from "@/api/video";
import { useInfiniteQuery } from "@tanstack/react-query";
import { useEffect, useMemo, useRef } from "react";

export default function CommentsList({videoId}: {videoId: number}) {
    const loadMoreRef = useRef<HTMLDivElement>(null);
    const containerRef = useRef<HTMLDivElement>(null);

const {
    data: infiniteInteractionsData, 
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading,
error } = useInfiniteQuery({
    queryKey: ['interactions-comments', videoId],
    queryFn: ({ pageParam }) => videoApi.getInteractions(videoId, pageParam),
    initialPageParam: undefined as number | undefined,
    getNextPageParam: (lastPage) => {
        if(!lastPage || !lastPage.comments || lastPage.comments?.length< 10) return undefined;

        return lastPage.comments[lastPage.comments?.length-1].id;
    },
    staleTime: 1000 * 60 * 5, //5 minutos de cache 
});

const interactions = useMemo(() => {
return infiniteInteractionsData?.pages.flatMap(p => p.comments || []) || [];
}, [infiniteInteractionsData]);

//extraemos el total de comentarios desde el primer objeto de la consulta
const totalComments = infiniteInteractionsData?.pages?.[0]?.totalComments ?? 0;

//intersection observer para el scrol infinito automatico
useEffect(() => {
const container = containerRef.current;
const target = loadMoreRef.current;
if(!target || !container) return;

const observer = new IntersectionObserver((entries) => {
if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
    fetchNextPage();
}
},
{
    root: container, //el scroll escucha a este div especifico
    threshold: 0.1 
}
 );

    observer.observe(target);

 return () => observer.disconnect();
}, [fetchNextPage, hasNextPage, isFetchingNextPage]);

if(error) return <p className="text-red-500 dark:text-red-400 p-4 text-center font-semibold text-sm">Error al cargar comentarios</p>;

if (totalComments === 0 && !isLoading) {
    return <p className="text-zinc-500 dark:text-zinc-400 text-center py-10 text-sm font-medium">se el primero en comentar...</p>;
}

const parseUtcDate = (dateStr: string) =>{
if(!dateStr) return '';
const formattedStr= dateStr.endsWith('Z') ? dateStr : `${dateStr}Z`;
return new Date(formattedStr).toLocaleString();
};

console.log('objeto de el primer comentario: ', interactions[0]);

return (    
            <div ref={containerRef} className="flex-1 overflow-y-auto p-4 space-y-4">

                {/* lista de comentarios */}
                {isLoading ? <p className="text-zinc-500 dark:text-zinc-400 text-center py-4 text-sm animate-pulse">Cargando... </p> : 
                interactions?.map((c) => (
                    <article key={c.id} className="flex flex-col border-b border-zinc-200 dark:border-zinc-800/60 pb-3 last:border-0">
                        <div className="flex items-baseline justify-between gap-2 mb-1">
                        <h4 className="text-zinc-900 dark:text-zinc-100 text-sm font-bold">{c.usernameAuthor}</h4>
                        <span className="text-zinc-400 dark:text-zinc-500 text-[10px]">{parseUtcDate(c.createdAt)}</span>
</div>
                        <p className="text-zinc-700 dark:text-zinc-300 text-sm leading-relaxed whitespace-pre-wrap">{c.content}</p>
    </article>
                ))
                }

                {/* elemento invisible que dispara la carga de la siguiente pagina */}
                <div ref={loadMoreRef} className="h-10 w-full flex items-center justify-center">
 {isFetchingNextPage && <p className="text-indigo-600 dark:text-cyan-400 text-xs font-bold animate-pulse">Cargando...</p>}                   
                </div>
            </div>
    )
}