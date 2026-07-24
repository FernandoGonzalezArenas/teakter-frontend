'use client'
import React, { useEffect, useRef, useState } from "react";
import { adminApi } from "@/api/admin";
import { PREDEFINED_REASONS, ReportType } from "@/types/admin";
import { Flag } from "lucide-react";
import { createPortal } from "react-dom";

interface ReportButtonProps {
    type: ReportType;
    targetId: number | string;
    onlyIcon?: boolean;
    onActionComplete?: () => void;
}

export default function ReportButton ({type, targetId, onlyIcon, onActionComplete}: ReportButtonProps){
const [isOpen, setIsOpen] = useState(false);
const [selectedReason, setSelectedReason] = useState(PREDEFINED_REASONS[0].value);
const [description, setDescription] = useState("");
const [isSubmitting, setIsSubmitting] =useState(false);
const reportRef= useRef<HTMLDivElement>(null);

//enfocamos el panel al abrir para que resiba las teclas
useEffect(() => {
if(!isOpen) return;

const timer = setTimeout(() => {
reportRef.current?.focus();
}, 50);
return () => clearTimeout(timer);
}, [isOpen]);

const handleKeyDown = (e: React.KeyboardEvent) => {
    //se detiene la propagacion para que el reproductor de shorts no capture las teclas
    e.stopPropagation();

    //se sale de el modal con la tecla Escape
    if (e.key === 'Escape') {
        setIsOpen(false);
        if(onActionComplete) onActionComplete();
    }
};

const handleReport = async (e: React.FormEvent) => {
    e.preventDefault();

    setIsSubmitting(true);
    try {
await adminApi.createReport(type, targetId,  {reason: selectedReason, description });
alert("reporte creado con exito");
setIsOpen(false);
setDescription("");
if(onActionComplete) onActionComplete();
    } catch(error) {
console.error("error al crear el reporte: ", error);
alert("no se pudo crear el reporte");
    } finally {
 setIsSubmitting(false);       
    }
    }

if(typeof window === "undefined") return null;

return (
    <>
{/* boton desencadenador */}
<button
onClick={() => {
    setIsOpen(true);
    reportRef.current?.focus();
}}
className={onlyIcon 
?    "p-3 bg-zinc-100 hover:bg-red-50 dark:bg-zinc-900/60 dark:hover:bg-red-950/30 text-zinc-500 hover:text-red-600 dark:text-zinc-400 dark:hover:text-red-400 rounded-full transition-all"
: "flex items-center gap-2 px-4 py-2 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 rounded-full text-xs text-zinc-700 dark:text-zinc-300 font-bold transition-all"}
title={`reportar ${type === 'VIDEO' ? 'Video' : 'Usuario'}`}
>
    <Flag className={onlyIcon ? "" : "text-zinc-500 dark:text-zinc-400"} size={16} />
{!onlyIcon && <span>reportar { type === 'VIDEO' ? 'Video' : 'Usuario'}</span> }
</button>
{/* modal para reportar */}
{isOpen && createPortal (
    <div 
    ref={reportRef}
    tabIndex={0}
    onKeyDown={handleKeyDown} //detiene borbujeo de teclas hacia el reproductor
    role="dialog"
    aria-labelledby="report_title" //soluciona el error de accesibilidad de el dialog
    aria-modal="true" //indica a los lectores de pantalla que el foco pertenece al modal
    className="fixed inset-0 bg-zinc-950/70 flex items-center justify-center z-50 p-4"
    >
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 rounded-2xl p-6 w-full max-w-md shadow-2xl text-zinc-900 dark:text-white">
            <h3 id="report_title" className="text-xl font-black mb-5 flex items-center gap-2.5 tracking-tight">
<Flag className="text-red-500" size={20} />
reportar {type === 'VIDEO' ? 'Video' : 'Usuario'}
            </h3>

            <form onSubmit={handleReport} className="flex flex-col gap-4">
                <div>
                    <label className="block text-xs font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-2">Selecciona el motivo del reporte</label>

<select
value={selectedReason}
onChange={(e) => setSelectedReason(e.target.value)}
className="w-full bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 focus:outline-none focus:ring-2 focus:ring-red-500 text-sm font-medium transition-all"
>
    {PREDEFINED_REASONS.map((reason) =>(
        <option key={reason.value} value={reason.value}>{reason.label}</option>
    ))}
</select>
                </div>

<div>
    <label className="block text-sm font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider mb-2">descripcion detallada (opcional)</label>
    <textarea
    value={description}
    onChange={(e) => setDescription(e.target.value)}
    placeholder="proporciona mas contexto sobre el reporte"
    rows={3}
    className="w-full bg-zinc-50 dark:bg-zinc-950 text-zinc-900 dark:text-white p-3 rounded-xl border border-zinc-200 dark:border-zinc-800 focus:outline-none focus:ring-2 focus:ring-red-500 text-xs resize-none transition-all placeholder:text-zinc-400"
    />
</div>

                <div className="flex justify-end gap-3 text-sm font-bold pt-2 border-t border-zinc-200 dark:border-zinc-800/80">
                 <button
                 type="button"
                 disabled={isSubmitting}
                 onClick={() => {
                    setIsOpen(false);
                if(onActionComplete) onActionComplete();
            }}
                 className="px-4 py-2.5 bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 rounded-xl transition"
                 >
                    cancelar
                    </button>

                    <button
                    type="submit"
                    disabled={isSubmitting}
                    className="px-5 py-2.5 bg-red-600 hover:bg-red-700 text-white transition-all shadow-md shadow-red-600/10 disabled:bg-zinc-300 dark:disabled:bg-zinc-800 rounded-xl"
                    >
                        {isSubmitting ? 'enviando...' : 'enviar reporte'}
                    </button>
                </div>
            </form>
        </div>
    </div>,
    document.body
)}

    </>
)    
}