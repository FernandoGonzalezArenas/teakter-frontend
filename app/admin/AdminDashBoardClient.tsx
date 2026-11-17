'use client'
import { useState } from "react";
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { adminApi } from "@/api/admin";
import VideoCard from "@/components/VideoCard";
import { Check, Trash2, ShieldAlert, Video as VideoIcon, Users, RefreshCw } from "lucide-react";
import { ReportDetail, ReportType } from "@/types/admin";
import { Video } from "@/types/video";
import Image from "next/image";
import Link from "next/link";

type FilterType = 'VIDEO' | 'USER';

export default function AdminDashboardClient () {
    const queryClient = useQueryClient();
    const [activeFilter, setActiveFilter] = useState<FilterType>('VIDEO');

 //cargar reportes pendientes
 const {data: reports, isLoading, isError, refetch, isFetching } = useQuery({
queryKey: ['pending-reports'],
queryFn: () => adminApi.getPendingReports(),
 });

 //mutacion para descartar reporte
 const dismissMutation = useMutation({
    mutationFn: ({targetId, type}: {targetId: string, type: ReportType}) => adminApi.dismissReport(targetId, type),
    onSuccess: () => queryClient.invalidateQueries({queryKey: ['pending-reports']}),
 });

 //mutacion para borrar video
 const deleteVideoMutation = useMutation({
    mutationFn: ({ id, reason}: { id: string, reason: string, videoUserId: string}) => adminApi.deleteVideo(id, { reason }),
    onSuccess: (data, variables) => {
const videoId = variables.id;
const authorId = variables.videoUserId;

        queryClient.invalidateQueries({queryKey: ['pending-reports']});

        // 2. Remueve las interacciones de la caché (evita datos fantasma)
        queryClient.invalidateQueries({ queryKey: ['interactions-meta', videoId] });
        queryClient.invalidateQueries({ queryKey: ['interactions-comments', videoId] });
            queryClient.invalidateQueries({ queryKey: ['video-feed']}); 

        // 3. Actualiza el perfil del creador (para que limpie su lista infinita y reste el contador de videos)
        if (authorId) {
            queryClient.invalidateQueries({ queryKey: ['user-videos', authorId] });
            queryClient.invalidateQueries({ queryKey: ['user', authorId] }); // Para actualizar el total de videos en la bio
        }
    }
 });

//mutacion para banear usuario
const banUserMutation = useMutation({
    mutationFn: ({id, reason}: {id: string, reason: string}) => adminApi.banUser(id, { reason }),
    onSuccess: (data, variables) => {
        const bannedUserId = variables.id;
        
        queryClient.invalidateQueries({queryKey: ['pending-reports']});

        //invalidar por completo los datos y videos de el usuario especifico
        queryClient.invalidateQueries({queryKey: ['user', bannedUserId]});
        queryClient.invalidateQueries({queryKey: ['user-videos', bannedUserId]});
        queryClient.invalidateQueries({queryKey: ['sub-status', bannedUserId]});

        queryClient.setQueryData(['video-feed'], (oldData: { pages: Video[][]; pageParams: unknown[]} | undefined) => {
            if(!oldData) return oldData;
            return {
                ...oldData, 
                pages: oldData.pages.map((page: Video[]) =>
                    page.filter((video: Video) => video.userId !== bannedUserId)
            ),
            };
        });

//invalidar de forma global las interacciones de el usuario baneado
queryClient.invalidateQueries({queryKey: ['interactions-meta']});
queryClient.invalidateQueries({queryKey: ['interactions-comments']});
queryClient.invalidateQueries({queryKey: ['sub-status']});
    }
});

const handleAction = (type: 'DISMISS' | 'DELETE_VIDEO' | 'BAN_USER', targetId: string, reportType: ReportType) => {
const reason = prompt("ingresa el motivo de auditoria para  esta accion: ");
if(reason === null) return; //accion cancelada por el admin

if (type === 'DISMISS') {
    dismissMutation.mutate({targetId, type: reportType});
} else if (type === 'DELETE_VIDEO') {
    if(!reason) return alert("el motivo es obligatorio para borrar el video");
const currentReport = reports?.find((r: ReportDetail) => r.targetId === targetId && r.type === 'VIDEO');
const videoUserId = currentReport?.videoUserId || '';

    deleteVideoMutation.mutate({id: targetId, reason, videoUserId});
} else if (type === 'BAN_USER') {
    if(!reason) return alert("el motivo es obligatorio para banear la cuenta");
    banUserMutation.mutate({id: targetId, reason});
}
}

const filteredReports = reports?.filter((report: ReportDetail) => {
    return report.type=== activeFilter;
}) || [];

if(isLoading) return <div className="p-10 text-zinc-500 dark:text-zinc-400 text-center animate-pulse font-medium">cargando cola de moderacion... </div>;
if(isError) return <div className="p-10 text-red-500 text-center font-semibold">error al validar credenciales o cargar reportes... </div>;

return (
    <main className="min-h-screen bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 p-6 md:p-8 pt-24 transition-colors duration-300">
<div className="max-w-7xl mx-auto">

 {/* hencabezado */}
 <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 border-b border-zinc-200 dark:border-zinc-800 pb-6 mb-8">
<div>
<h1 className="text-3xl font-black -tracking-tight flex items-center gap-3">
    <ShieldAlert className="text-red-500 dark:text-red-400" size={32} />
    panel de administracion
    </h1>
    <p className="text-zinc-500 dark:text-zinc-400 text-sm mt-1">revicion de infracciones reportadas por los usuarios</p>    
</div>
<button
onClick={() => refetch()}
disabled={isFetching}
className="flex items-center justify-center gap-2 bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 px-4 py-2 rounded-full text-xs font-semibold hover:bg-zinc-100 dark:hover:bg-zinc-800 transition disabled:opacity-50 self-start sm:self-center shadow-sm text-zinc-700 dark:text-zinc-200"
>
    <RefreshCw size={14} className={isFetching ? "animate-spin" : ""} />
    actualizar cola
</button>
 </div>

{/* filtros de pestañas (tabs) */}
<div className="flex border-b border-zinc-200 dark:border-zinc-800 gap-2  mb-8 text-sm font-semibold">
    <button
    onClick={() => setActiveFilter('VIDEO')}
    className={`flex items-center gap-2 pb-3 px-4 transition-colors relative font-bold ${activeFilter === 'VIDEO' ? 'text-indigo-600 dark:text-cyan-400 border-b-2 border-indigo-600 dark:border-cyan-400' : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'}`}
    >
        <VideoIcon size={16} />
        videos ({reports?.filter((r: ReportDetail) => r.type=== 'VIDEO').length || 0})
    </button>
    <button
    onClick={() => setActiveFilter('USER')}
    className={`flex items-center gap-2 pb-3 px-4 transition-colors relative font-bold ${activeFilter === 'USER' ? 'text-indigo-600 dark:text-cyan-400 border-b-2 border-indigo-600 dark:border-cyan-400' : 'text-zinc-500 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'}`}
    >
    <Users size={16} />
    cuentas ({reports?.filter((r: ReportDetail) => r.type=== 'USER').length || 0})
    </button>
</div>

{/* grid o lista de reportes */}
{filteredReports.length === 0 ? (
    <div className="text-center py-24 text-zinc-500 dark:text-zinc-400 border border-dashed border-zinc-300 dark:border-zinc-800 rounded-2xl bg-zinc-100/50 dark:bg-zinc-900/10 font-medium">
no se encontraron reportes pendientes en esta categoría
</div>
) : activeFilter === 'VIDEO' ? (

    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-6 gap-y-12">
{filteredReports.map((report: ReportDetail) => {
  //crear el objeto video para la VideoCard
  const mockVideo = {
    id: report.targetId,
    userId: report.videoUserId || '',
    title: report.videoTitle || "video sin titulo",
    description: report.videoDescription || "",
    duration: report.videoDuration || 0,
    videoUrl: report.videoUrl || "",
    thumbnailUrl: report.thumbnailUrl || "",
    status: report.videoStatus,
    createdAt: report.videoCreatedAt || "",
  };

  return (
    <div key={report.targetId} className="flex flex-col bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-4 hover:shadow-lg dark:hover:border-zinc-700 transition gap-4 justify-between">
 <div>       
<VideoCard key={mockVideo.id} video={mockVideo} />

<div className="mt-4 p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/30 rounded-xl text-xs">
<div className="flex justify-between items-center mb-2">
<span className="text-red-600 dark:text-red-400 font-bold">reportes resibidos: {report.totalReports}</span>
</div>

{/* lista de motivos con cantidad de reportes de cada motivo en este recurso */}
<div className="flex flex-wrap gap-1.5 mb-2">
{Object.entries(report.reasonsCount || {}).map(([reasonKey, count]) => (
    <span key={reasonKey} className="px-2 py-0.5 bg-white dark:bg-black/40 border border-red-200 dark:border-red-900/50 rounded text-zinc-700 dark:text-zinc-300 font-mono">
        {reasonKey}: <strong className="text-zinc-900 dark:text-white">{count}</strong>
    </span>
))}
</div>

{/* descripciones de los reportes desplegadas */}
<div className="max-h-20 overflow-y-auto text-zinc-600 dark:text-zinc-400 italic bg-zinc-100 dark:bg-black/20 p-2 rounded border border-zinc-200 dark:border-zinc-800 font-sans">
{report.reportDescriptions.map((desc) => (
    <p key={desc.reportId} className="mb-1 border-b border-zinc-200 dark:border-zinc-900 last:border-0 pb-0.5 text-[11px]">
• <span className="text-zinc-400 dark:text-zinc-500 font-mono text-[9px]">#{desc.reportId}:</span> {desc.description || "sin comentarios"}
    </p>
))}
</div>

</div>
</div>

{/* botonera de acciones */}
<div className="grid grid-cols-2 gap-2 mt-2 pt-3 border-t border-zinc-200 dark:border-zinc-800/60">
<button
onClick={() => handleAction('DISMISS', report.targetId, report.type)}
className="flex items-center justify-center gap-1.5 py-2 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-emerald-600 dark:text-emerald-400 text-xs font-bold rounded-lg transition"
>
    <Check size={14} />
    Descartar
</button>
<button
onClick={() => handleAction('DELETE_VIDEO', report.targetId, report.type)}
className="flex items-center justify-center gap-1.5 py-2 bg-red-600 hover:bg-red-700 text-white text-xs font-bold rounded-lg transition"
>
    <Trash2 size={14} />
    Eliminar
</button>
</div>
</div>
  )
})}
</div>
) : (
    <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
{filteredReports.map((report: ReportDetail) => (
 <div key={report.targetId} className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-5 flex flex-col justify-between gap-5 hover:shadow-lg dark:hover:border-zinc-700 transition">
<Link href={`/profile/${report.targetId}`} className="flex items-center gap-4 group">

{/* foto de perfil o avatar del usuario reportado */}
<div className="relative w-14 h-14 shrink-0 rounded-full overflow-hidden bg-zinc-200 dark:bg-zinc-800 border-2 border-zinc-300 dark:border-zinc-700 flex items-center justify-center text-xl font-black text-white">
    {report.type=== 'USER' && report.profilePictureUrl && report.targetUsername ? (
<Image
src={report.profilePictureUrl}
alt={report.targetUsername}
fill
className="object-cover"
sizes="(max-width: 768px) 100vw, (max-width: 1200px) 50vw, 33vw"
/>
    ) : (
<Users size={24} className="text-zinc-400 dark:text-zinc-500" />
    )}
</div>
<p className="text-sm font-bold text-zinc-800 dark:text-zinc-200 group-hover:text-indigo-600 dark:group-hover:text-cyan-400 transition-colors">{report.targetUsername}</p>
</Link>

<div className="p-3 bg-red-50 dark:bg-red-950/20 border border-red-200 dark:border-red-900/30 rounded-xl text-xs">
<div className="flex justify-between items-center mb-2">
<span className="text-red-600 dark:text-red-400 font-bold">reportes resibidos {report.totalReports}</span>
</div>

<div className="flex flex-wrap gap-1.5 mb-2">
{Object.entries(report.reasonsCount || {}).map(([reasonKey, count]) => (
    <span key={reasonKey} className="px-2 py-0.5 bg-white dark:bg-black/40 border border-red-200 dark:border-red-900/50 rounded text-zinc-700 dark:text-zinc-300 font-mono">
        {reasonKey}: <strong className=" text-zinc-900 dark:text-white">{count}</strong>
    </span>
))}
</div>

<div className="max-h-20 overflow-y-auto text-zinc-600 dark:text-zinc-400 italic  bg-zinc-100 dark:bg-black/20 p-2 rounded border border-zinc-200 dark:border-zinc-800 font-sans">
{report.reportDescriptions.map((desc) => (
    <p key={desc.reportId} className="mb-1 border-b border-zinc-200 dark:border-zinc-900 last:border-0 pb-0.5 text-[11px]">
        • <span className="text-zinc-400 dark:text-zinc-500 font-mono text-[9px]">#{desc.reportId}:</span> {desc.description || "sin comentarios"}
    </p>
))}
</div>
</div>

{/* acciones para cuentas */}
<div className="flex justify-end gap-2 border-t border-zinc-200 dark:border-zinc-800/60 pt-4">
<button
onClick={() => handleAction('DISMISS', report.targetId, report.type)}
className="flex items-center gap-1.5 px-4 py-2 bg-zinc-100 dark:bg-zinc-800 hover:bg-zinc-200 dark:hover:bg-zinc-700 text-emerald-600 dark:text-emerald-400 text-xs font-bold rounded-lg transition"
>
    <Check size={14} />
    mantener cuenta
</button>

<button
onClick={() => handleAction('BAN_USER', report.targetId, report.type)}
className="flex items-center gap-1.5 px-4 py-2 bg-red-50 dark:bg-red-600/10 hover:bg-red-600 text-red-600 dark:text-red-400 hover:text-white text-xs font-bold rounded-lg transition border border-red-200 dark:border-red-900/40"
>
    <ShieldAlert size={14} />
    banear usuario
</button>
</div>
</div>
    ))}
</div>
)}
</div>
    </main>
)

}