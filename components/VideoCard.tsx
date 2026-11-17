'use client'
import Link from "next/link";
import Image from "next/image";
import { Video } from "@/types/video";
import { useQuery } from "@tanstack/react-query";
import { userApi } from "@/api/user";

interface Props {
    video: Video;
}

export default function VideoCard({ video }: Props){
const {data: perfil, error} = useQuery({
    queryKey: ['user', video.userId],
    queryFn: () => userApi.getProfile(video.userId).catch(() => null),
    enabled: !!video,
    staleTime: 1000*60*10, //cache de 10 minutos
    retry: false,
})

if (error) {
    console.log('error en la obtencion de el perfil en la VideoCard');
}

const handleDuration = (tiempo: number): string => {
const horas: number = Math.floor(tiempo / 3600);
const minutos: number = Math.floor((tiempo % 3600) / 60);
const segundos: number = tiempo % 60;

//formateo para que siempre tengan 2 digitos
const h = horas > 0 ? `${horas.toString().padStart(2, '0')}: ` : "";
const m = `${minutos.toString().padStart(2, '0')}:`;
const s= segundos.toString().padStart(2, '0');

return `${h}${m}${s}`;
}

const videoType = video.duration < 60 ? 'shorts' : 'videos';

const timeAgo= (dateString: string): string => {
const date=new Date(dateString);
const now=new Date();
const seconds= Math.floor((now.getTime() - date.getTime())/1000);

//evitar valores negativos por desincronizaciones leves de el reloj
if(seconds < 5) return "hace un momento";

const intervals: {[key: string]: number} = {
    año: 31536000,
    mes: 2592000,
    semana: 604800,
    dia: 86400,
    hora:3600,
    minuto: 60,
    segundo: 1,
};

for(const [unit, secondsInUnit] of Object.entries(intervals)){
    const value= Math.floor(seconds / secondsInUnit);
    if (value >= 1) {
        if(unit === "mes") return `hace ${value} ${value === 1 ? "mes" : "meses"}`;
        const plural = value === 1 ? "" : "s";
        return `hace ${value} ${unit}${plural}`;
    }
}
return "hace un momento";
};

return (
    <div className="flex flex-col w-full gap-3 bg-transparent text-zinc-900 dark:text-zinc-100 transition-colors">
    <Link href={`/watch?id=${video.id}&type=${videoType}`} className="group block">
   <div className="relative aspect-video overflow-hidden rounded-xl bg-zinc-200 dark:bg-zinc-800 border border-zinc-300/50 dark:border-zinc-700/50">
    <Image
    src={video.thumbnailUrl}
    alt={video.title}
    fill
    className="object-cover transition-transform duration-300 group hover:scale-105"
    sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
    />
    </div>
    <div className="mt-2">
        <h3 className="font-semibold text-zinc-900 dark:text-white line-clamp-2 leading-snug group-hover:text-indigo-600 dark:group-hover:text-cyan-400 transition-colors">
            {video.title} 
            <span className="text-zinc-500 dark:text-zinc-400 text-xs ml-2 font-mono bg-zinc-200/60 dark:bg-zinc-800 px-1.5 py-0.5 rounded">{handleDuration(video.duration)}</span>
            <span className="text-zinc-500 dark:text-zinc-400 text-xs ml-2 font-mono bg-zinc-200/60 dark:bg-zinc-800 px-1.5 py-0.5 rounded">{timeAgo(video.createdAt)}</span>
                        </h3>
        </div>     
    </Link>

    <div className="flex flex-col gap-1">
<Link href={`/profile/${video.userId}`} className="flex items-center gap-3 w-fit group/author">
<div className="relative w-9 h-9 shrink-0 overflow-hidden rounded-full bg-zinc-200 dark:bg-zinc-800 border border-zinc-300 dark:border-zinc-700">
    {perfil?.profilePictureUrl ? (
<Image
  src={perfil?.profilePictureUrl}
  alt={perfil?.username}
  fill
  className="object-cover transition-opacity group hover:opacity-85"
    />
    ) : (
<div className="w-full h-full bg-indigo-600 dark:bg-cyan-600 flex items-center justify-center text-white font-bold text-xs">
{perfil?.username?.charAt(0).toUpperCase()}
</div>    
    )}
</div>
    <p className="text-sm font-medium text-zinc-700 dark:text-zinc-300 group-hover/author:text-indigo-600 dark:group-hover/author:text-cyan-400 transition-colors">{perfil?.username || "Cargando..."}</p>
</Link>
</div>

        <p className="text-xs text-zinc-500 dark:text-zinc-400 line-clamp-1 pl-12">{video.description.substring(0, 60)}...</p>
</div>
)
}