'use client'
import { useInfiniteQuery, useQuery } from "@tanstack/react-query";
import { videoApi } from "@/api/video";
import VideoCard from "@/components/VideoCard";
import { userApi } from "@/api/user";
import Link from "next/link";
import Image from "next/image";
import { useAuth } from "@/hooks/useAuth";
import { useEffect, useMemo, useRef } from "react";

export default function HomePageClient() {
const { user } = useAuth();
const userId = user?.userId ? String(user?.userId) : null;
const loadMoreRef = useRef<HTMLDivElement>(null);

const {data: usuario, error: errorusuario } = useQuery({
queryKey: ['current_user', userId],
queryFn: () => userApi.getProfile(userId!),
enabled: !!userId,
});

/*
if (errorusuario) {
  console.log('error con el usuario actual en la HomePage');
}
*/

  const {data: infiniteData, 
    fetchNextPage,
    hasNextPage,
    isFetchingNextPage,
    isLoading, error} = useInfiniteQuery({
    queryKey: ['video-feed'],
    queryFn: ({ pageParam}) => videoApi.getLongsFeed(pageParam),
    initialPageParam: undefined as string| undefined,
    getNextPageParam: (lastPage) => {
      if(lastPage.length<10) return;
      return lastPage[lastPage.length-1].createdAt;
    },
  });

const videos = useMemo(() => {
  return infiniteData?.pages.flat() || [];
}, [infiniteData]);

useEffect(() => {
const el = loadMoreRef.current;
if(!el) return;

const observer = new IntersectionObserver((entries) => {
  if (entries[0].isIntersecting && hasNextPage && !isFetchingNextPage) {
    fetchNextPage();
  }
},
{threshold: 0.5}
);

  observer.observe(el);

return () => observer.disconnect();
}, [fetchNextPage, hasNextPage, isFetchingNextPage]);

  if (error) return <div className="p-10 text-center text-red-500">error al conectar con el microservicio</div>

  return (
    <main className="p-6 bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 min-h-screen transition-colors duration-300">
      <div className="max-w-7xl mx-auto">

        <header className="flex justify-between items-center mb-10 border-b border-zinc-200 dark:border-zinc-800 pb-6">
          {user && usuario && (
       <Link href={`/profile/${userId}`} className="group  flex items-center gap-3 bg-white dark:bg-zinc-900 hover:bg-zinc-100 dark:hover:bg-zinc-800 p-2 pt-4 rounded-full border border-zinc-200 dark:border-zinc-800 transition-all shadow-sm">
       <div className="relative w-10 h-10 rounded-full overflow-hidden border border-zinc-300 dark:border-zinc-700">
{usuario?.profilePictureUrl ? (
<Image
src={usuario.profilePictureUrl}
alt={usuario.username}
fill
className="object-cover"
/>
) : (
        <div className="w-full h-full flex items-center justify-center font-bold bg-indigo-600 dark:bg-cyan-600 text-white">
            {usuario?.username?.charAt(0).toUpperCase()}
</div>
)}
       </div>
       <span className="font-medium group-hover:text-indigo-600 dark:group-hover:text-cyan-400 transition-colors">
       {usuario?.username}
</span>
       </Link>
          )}
          
          </header>
<h2 className="text-2xl font-bold text-zinc-800 dark:text-zinc-200 mb-8">Recomendados</h2>

{/* grid de videos: 1 columna en celular, 2 en tablet, 3 o 4 en PC */}
{isLoading ? (
  <div className="p-10 text-center text-zinc-400">Cargando videos... </div>
) :(
<div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
  {videos?.map((video) => (
    <VideoCard key={video.id} video={video} />
  ))}
</div>
)}
</div>

{/* div invisible que dispara la carga de la siguiente pagina de videos */}
<div ref={loadMoreRef} className="h-10 w-full flex items-center justify-center">
  {isFetchingNextPage && <p className="text-indigo-600 dark:text-cyan-400 text-xs animate-pulse">Cargando... </p>}
</div>
    </main>
  );
}