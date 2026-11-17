'use client'
import { useParams } from "next/navigation";
import { useQuery, useInfiniteQuery } from "@tanstack/react-query";
import { useMemo, useEffect, useRef } from "react";
import { useAuth } from "@/hooks/useAuth";
import { userApi } from "@/api/user";
import { videoApi } from "@/api/video";
import VideoCard from "@/components/VideoCard";
import Link from "next/link";
import { Tv, Lock } from "lucide-react";

export default function SubscriptionsPageClient() {
 const { id } = useParams();
 const userId = String(id);
 const { isOwner} = useAuth();
 const isMyProfile = isOwner(userId);
const loadMoreRef = useRef<HTMLDivElement>(null);

const {data: perfil, isLoading: loadingUser} = useQuery({
queryKey: ['user', userId],
queryFn: () => userApi.getProfile(userId),
});

const canSeeSubs = isMyProfile || perfil?.privacySubs;

const { data: infiniteData,
    fetchNextPage,
    hasNextPage, 
    isFetchingNextPage,
    isLoading: loadingVideos
} = useInfiniteQuery({
queryKey: ['user-subs-videos', userId],
queryFn: ({ pageParam }) => videoApi.getSubsChannelVideos(userId, pageParam),
initialPageParam: undefined as string| undefined,
getNextPageParam: (lastPage) => {
    if(!lastPage || lastPage.length<10) return;

    return lastPage[lastPage.length-1].createdAt;
},
enabled: !!canSeeSubs,
});

const videos = useMemo(() => infiniteData?.pages.flat() || [], [infiniteData]);

useEffect(() => {
    const el = loadMoreRef.current;
    if(!el || !canSeeSubs) return;

    const observer = new IntersectionObserver((entries) => {
        if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
            fetchNextPage();
        }
    },
{threshold: 0.3});

observer.observe(el);
return () => observer.disconnect();
}, [fetchNextPage, hasNextPage, isFetchingNextPage, canSeeSubs]);

if(loadingUser) return <div className="p-10 text-zinc-500 text-center animate-pulse font-medium">Cargando...</div>;

if (!canSeeSubs) {
    return (
        <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 flex flex-col items-center justify-center p-6 text-center transition-colors duration-300">
            <Lock size={64} className="text-zinc-400 dark:text-zinc-600 mb-4" />
            <h2 className="text-2xl font-black tracking-tight">subscripciones privadas</h2>
            <p className="text-zinc-500 dark:text-zinc-400 mt-2 max-w-sm text-sm">las subscripciones de <span className="font-bold text-indigo-600 dark:text-cyan-400">@{perfil?.username}</span> son privadas</p>
            <Link href={`/profile/${userId}`} className="mt-6 font-bold text-indigo-600 dark:text-cyan-400 hover:underline">volver al perfil de {perfil?.username}</Link>
        </div>
    )
}

return (
    <div className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 pt-24 px-4 max-w-6xl mx-auto transition-colors duration-300">
<div className="flex items-center gap-3 border-b border-zinc-200 dark:border-zinc-800 pb-4 mb-8">
    <Tv className="text-indigo-600 dark:text-cyan-400" size={28} />
    <h1 className="text-3xl font-black tracking-tight">subscripciones</h1>
</div>

{loadingVideos ? (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-3">
{[1, 2, 3].map(n => <div key={n} className="aspect-video bg-zinc-200 dark:bg-zinc-800 animate-pulse rounded-xl" />)}
    </div>
) : videos.length>0 ? (
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-10">
{videos.map((v) => <VideoCard key={v.id} video={v} />)}

<div ref={loadMoreRef} className="h-10 col-span-full flex items-center justify-center">
{isFetchingNextPage && <p className="text-indigo-600 dark:text-cyan-400 text-xs font-bold animate-pulse">Cargando...</p>}
     </div>   
    </div>
) : (
    <div className="py-20 text-center text-zinc-400 dark:text-zinc-500">
<Tv size={48} className="mx-auto mb-4 opacity-30 dark:opacity-20" />
<p className="font-medium text-sm">aun no hay contenido de subscripciones para mostrar...</p>
    </div>
)}
    </div>
)

}