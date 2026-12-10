    'use client'
    import { useCallback, useEffect, useRef, useState } from "react";
    import Hls from "hls.js";
    import { VideoPlayback } from "@/types/video";
    import { Heart, MessageCircle, Share2, User } from "lucide-react";
import CommentsPanel from "./CommentsPanel";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { videoApi } from "@/api/video";
import { likesApi } from "@/api/likes";
import SubscribeButton from "./SubscribeButton";
import Link from "next/link";
import { userApi } from "@/api/user";
import Image from "next/image";
import { useRouter } from "next/navigation";
import ReportButton from "./ReportButton";
import { useAuth } from "@/hooks/useAuth";

    interface Props {
        video: VideoPlayback;
        onNext: () => void;
        onPrev: () => void;
    }

    export default function VideoPlayer({video, onNext, onPrev}: Props) {
        const containerRef = useRef<HTMLDivElement>(null);
    const videoRef= useRef<HTMLVideoElement>(null);
    const [isPlaying, setIsPlaying] = useState(true);
const [showComments, setShowComments] = useState(false);
const queryClient = useQueryClient();
const router = useRouter();
const { user, isOwner} = useAuth();
const [errorState, setErrorState]=useState(false);

//efecto HLS, carga el manifiesto .m3u8 en el elemento video
useEffect(() => {
    const videoElement=videoRef.current;
    if(!videoElement || !video.videoUrl) return;

    let hls: Hls | null = null;

if(Hls.isSupported()) {
//Chrome, Firefox, Edge en PC y Android
hls=new Hls({
    //limite de reintentos para error de carga de manifiestos (.m3u8)
    manifestLoadingMaxRetry: 4,
    //limite de reintentos para error de carga de segmentos (.ts)
    levelLoadingMaxRetry: 4,
    //limite de reintentos para licensias / claves de fracmentos
    fragLoadingMaxRetry: 4,
//opcional: tiempo de espera antes de el primer reintento (en milisegundos ms)
manifestLoadingRetryDelay: 1000,

    enableWorker: true,
lowLatencyMode: true,
backBufferLength: 90
 });
hls.loadSource(video.videoUrl);
hls.attachMedia(videoElement);

//manejo basico de errores de red o medios
hls.on(Hls.Events.ERROR, (event, data) => {
    if (data.fatal) {
        switch (data.type) {
            case Hls.ErrorTypes.NETWORK_ERROR:
setErrorState(true);
hls?.destroy();
            break;
        case Hls.ErrorTypes.MEDIA_ERROR:
            hls?.recoverMediaError();
            break;
            default:
                setErrorState(true);
                hls?.destroy();
                break;
        }
    }
});
    } else     if (videoElement.canPlayType('application/vnd.apple.mpegurl')) {
        //safari / iOS reproduce contenido m3u8 nativamente
        videoElement.src = video.videoUrl;
    } 

    return() => {
        if (hls) {
            hls.stopLoad(); //detiene la carga de fracmentos pendientes en la red
            hls.detachMedia(); //desmonta el elemento video
            hls.destroy(); //libera la memoria de el componente si el usuario se muebe hacia fuera de la pagina
        }
        setErrorState(false);
    }
}, [video.videoUrl]);


useEffect(() => {
    const timer = setTimeout(() => {
    //forsamos a el navegador a enfocarse en el reproductor para que asepte teclas
    containerRef.current?.focus();
    }, 100);
    return () => clearTimeout(timer);
}, [video.id]);

//cargamos todo de las interacciones al principio
const {data: interactions, isLoading} = useQuery({
queryKey: ['interactions-meta', video.id, user?.userId ?? 'guest'],
queryFn: () => videoApi.getInteractions(video.id),
refetchOnWindowFocus: false,
staleTime: 1000*60*5,
});

//mutacion de el like (usar el microservicio likes directamente)
const likeMutation = useMutation({
    mutationFn: () => likesApi.toggleLike(video.id),
    onSuccess: () => {
        //refrescamos e invalidamos interactions para ver el nuevo conteo y estado
        queryClient.invalidateQueries({queryKey: ['interactions-meta', video.id, user?.userId ?? 'guest']});
    },
    onError: (err) => {
console.error('Error al alternar el like en el reproductor de shorts: ', err);
    },
});

const isLiked= !!interactions?.status?.isLikedByUser;
const totalLikes=interactions?.status?.totalLikes || 0;

const btnTitle=isLiked ?
`quitar like (a ${totalLikes} personas les gusta esto   )` :
`dar like (a ${totalLikes} personas les gusta esto)`;

const {data: autor} = useQuery({
    queryKey: ['usuario_autor', video.userId],
    queryFn: () => userApi.getProfile(video.userId),
    refetchOnWindowFocus: false,
    staleTime: 1000*60*5,
});

const isMyVideo = isOwner(video.userId);

//usar flechas laterales para atrasar o adelantar el video
const handleSec = useCallback((seconds: number) =>{
    if (videoRef.current) {
        videoRef.current.currentTime+=seconds;
    }
}, []);

    useEffect(() => {
        const handleKeyDown = (e: KeyboardEvent) => {
    
//si el panel de comentarios esta mostrandoce (abierto) el reproductor libera las teclas para que el panel las use
if(showComments) return;

//si el usuario esta escribiendo un comentario, no se disparan los controles
if(e.target instanceof HTMLInputElement || e.target instanceof HTMLTextAreaElement) return;

//usamos una variable local para el ref
const player=videoRef.current;
if(!player) return;

            switch(e.key){
                case "ArrowDown":
                    e.preventDefault();
                    onNext();
                    break;
                    case "ArrowUp":
                        e.preventDefault();
                        onPrev();
                        break;
                        case "ArrowRight":
                            e.preventDefault();
                            handleSec(5);
                            break;
                            case "ArrowLeft":
                                e.preventDefault();
                                handleSec(-5);
                                break;
                        case " ":
                            e.preventDefault();
if(videoRef.current){
                            if (videoRef.current.paused) {
videoRef.current.play().catch(() => {}); // Evita el error de "Uncaught (in promise)"                                
 setIsPlaying(true);
                            }else {
                                videoRef.current.pause();
                                setIsPlaying(false);
                            }
                        }
                            break;
                            case "t":
                                e.preventDefault();
                                router.push('/');
                                break;
                            default:
                                break;
            }
        }

        window.addEventListener("keydown", handleKeyDown);
        return() => {
            window.removeEventListener("keydown", handleKeyDown);
        }
    }, [onNext, onPrev, showComments, router, handleSec]);

    return(
        <div className="relative h-screen w-full bg-zinc-950 flex items-center justify-center overflow-hidden outline-none"
        ref={containerRef}
        role="application" //esto indica que es un widget interactivo
        aria-roledescription="Reproductor" //descripcion de el componente / widget interactivo
        aria-label={video.title}
        tabIndex={0} //muy importante
        >
            {/* contenedor de el video */}
            {errorState ? (
<div className="flex flex-col items-center justify-center h-full text-white">
<p>Ocurrio un error al cargar el video...</p>
<button onClick={() => setErrorState(false)} className="mt-2 text-indigo-400 underline">
    Reintentar
</button>
</div>
            ) : (
            <video
            ref={videoRef}
            className="h-full w-auto max-w-full bg-black"
            aria-hidden="true" //evitamos repeticion de texto
            autoPlay
            loop
            playsInline
            onPlay={() => setIsPlaying(true)}
            onPause={() => setIsPlaying(false)}
            />
            )}

{/* controles adicionales para accesibilidad si fueran necesarios */}
<div className="sr-only">
    presiona flechas arriba o abajo para cambiar de video, espacio para pausar o reproducir
</div>

                {/* lateral de interacciones (Accesible por Tab) */}
                <div className="absolute right-4 bottom-20 flex flex-col gap-6 items-center z-10">
                    <div className="flex flex-col items-center gap-2">
                    {/* perfil de el autor */}
                        <Link href={`/profile/${video.userId}`} 
                        className="group flex flex-col items-center gap-2"
                        title={`ir al perfil de ${autor?.username || 'este usuario'}`}>
                            <div                         className="shrink-0 bg-zinc-800 rounded-full border border-zinc-600 hover:scale-110 transition-transform overflow-hidden w-12 h-12 flex items-center justify-center"> 
                            {autor?.profilePictureUrl ? (
<Image
src={autor.profilePictureUrl}
alt={autor.username}
width={48}
height={48}
className="object-cover"
/>
                            ) : (
                        <User className="text-white" size={28} />
                            )}
</div>
                        <span className="text-white font-bold text-sm shadow-md group-hover:text-cyan-400 dark:group-hover:text-cyan-400 transition-colors">{autor?.username}</span>
</Link>

{/* boton de subscripcion */}
{
 video.userId &&
 <SubscribeButton 
 userId={video.userId}
 onActionComplete={() => containerRef.current?.focus()} />
 }
</div>
                {/* boton de like */}
                <div className="flex flex-col items-center">
                    <button 
                    className={`p-3 rounded-full hover:bg-indigo-600/50 dark:hover:bg-cyan-400/50 transition-colors shadow-lg ${isLiked ? 'bg-indigo-600 dark:bg-cyan-400 text-white dark:text-zinc-950' : 'bg-zinc-900/80 border border-zinc-700 text-white'} ${likeMutation.isPending || isLoading ? 'opacity-50 cursor-not-allowed' : ''}`} 
                    title={btnTitle}
                    onClick={(e) => {
                        e.stopPropagation();
                        likeMutation.mutate();
                        containerRef.current?.focus();                        
                    }}
                    disabled={likeMutation.isPending || isLoading} //evita el spam de clicks
                    aria-pressed={isLiked}
                    aria-label={btnTitle}
                    >
                    <Heart className={isLiked ? 'fill-current' : ''} size={30} />
                    </button>
<span className="text-white text-xs font-bold shadow-md mt-1">{totalLikes || 0}</span>                    
</div>

                    {/* boton de comentarios */}
    <div className="flex flex-col items-center">
        <button 
        className="p-3 bg-zinc-900/80 border border-zinc-700 rounded-full hover:bg-indigo-600/50 dark:hover:bg-cyan-400/50 transition-colors text-white shadow-lg" 
        title={`comentarios (${interactions?.totalComments})`}
        onClick={(e) => {
e.stopPropagation();
            setShowComments(true);
        }}
                >
        <MessageCircle size={30} />
        </button>
<span className="text-white text-xs font-bold shadow-md mt-1">{interactions?.totalComments || 0}</span>
    </div>

                {/* boton compartir */}
                <button className="p-3 bg-zinc-900/80 border border-zinc-700 rounded-full hover:bg-indigo-600/50 dark:hover:bg-cyan-400/50 transition-colors text-white shadow-lg" title="compartir">
                <Share2 className="text-white" size={30} />
                </button>

{!isMyVideo && (
            <ReportButton 
            type="VIDEO" 
            targetId={video.id} 
            onlyIcon={true}
            onActionComplete={() => containerRef.current?.focus()}/>                    
)}
        </div>

{/* panel de comentarios */}
{showComments && (
    <CommentsPanel
    videoId={video.id}
    onClose={() => {
        setShowComments(false);
        containerRef.current?.focus();
    }}
    />
)}

    {/* informacion de el video (abajo a la izquierda) */}
        <div className="absolute bottom-8 left-8 max-w-[75%] text-white z-10 bg-linear-to-r from-black/60 via-black/30 to-transparent p-4 rounded-xl backdrop-blur-xs">
        <h2 className="text-xl font-black drop-shadow-md">{video.title}</h2>
        <p className="text-xs text-zinc-300 mt-2 line-clamp-2 drop-shadow-sm">{video.description}</p>    
        </div>
                </div>
    )
    }