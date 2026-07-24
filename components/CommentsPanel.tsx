import { useEffect, useRef } from "react";
import { X, Send } from "lucide-react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { commentApi } from "@/api/comment";
import { createPortal } from "react-dom";
import CommentsList from "./CommentsList";

interface Props {
    videoId: number;
    onClose: () => void;
}

export default function CommentsPanel({videoId, onClose}: Props) {
const queryClient = useQueryClient();
const inputRef = useRef<HTMLInputElement>(null);
const panelRef = useRef<HTMLDivElement>(null);

//enfocamos el panel al abrir para que resiba las teclas
useEffect(() => {

const timer = setTimeout(() => {
panelRef.current?.focus();
}, 50);
return () => clearTimeout(timer);
}, []);

const handleKeyDown= (e: React.KeyboardEvent) => {
    //evitamos que las teclas se propaguen a los componentes padres
    e.stopPropagation();

    //tecla escape para salir de el panel
    if (e.key === "Escape") {
        onClose();
    }
};

const mutation = useMutation({
    mutationFn: (content: string) => commentApi.create({videoId, content}),
    onSuccess: () => {
        queryClient.invalidateQueries({queryKey: ['interactions-comments', videoId]});
        queryClient.invalidateQueries({queryKey: ['interactions-meta', videoId]});
        if(inputRef.current) inputRef.current.value = "";
    }
});

const modalContent = (
    <div
    ref={panelRef}
    tabIndex={0} //permite que el div resiba foco por el tab
    onKeyDown={handleKeyDown}
    role="dialog" //define esto como un dialogo modal
    aria-labelledby="comments_title" //ancla el ID de el hencabezado H3 de el titulo de comentarios
    aria-modal="true" //le indica a el foco que debe quedarce aqui
    className="fixed right-0 top-0 h-full w-full md:w-96 bg-white dark:bg-zinc-950 text-zinc-900 dark:text-zinc-50 shadow-2xl z-50 flex flex-col animate-in slide-in-from-right duration-300 outline-none border-l border-zinc-200 dark:border-zinc-800">
        {/* Header */}
        <div className="p-4 border-b border-zinc-200 dark:border-zinc-800 flex justify-between items-center bg-zinc-50/50 dark:bg-zinc-900/30">
            <h3 id="comments_title" className="font-black text-lg tracking-tight">comentarios</h3>
            <button onClick={onClose} title="cerrar" className="text-zinc-400 hover:text-zinc-900 dark:hover:text-white p-1.5 rounded-full hover:bg-zinc-100 dark:hover:bg-zinc-800 transition">
                <X size={20} />
            </button>
        </div>

        {/* formulario superior */}
        <form
        className="p-4 border-b border-zinc-200 dark:border-zinc-800 flex gap-2"
        onSubmit={(e) => {
            e.preventDefault();
            const val = inputRef.current?.value;
            if(val) mutation.mutate(val);
        }}>
        <input
        ref={inputRef}
        type="text"
        placeholder="Añadir comentario"
        className="flex-1 bg-zinc-50 dark:bg-zinc-900 text-zinc-900 dark:text-white border border-zinc-200 dark:border-zinc-800 px-3 py-2 rounded-xl text-sm outline-none focus:ring-2 focus:ring-indigo-600 dark:focus:ring-cyan-400 transition-all placeholder:text-zinc-400" />
        <button type="submit" title="enviar" className="text-indigo-600 dark:text-cyan-400 hover:scale-105 active:scale-95 p-2 rounded-xl hover:bg-indigo-50 dark:hover:bg-cyan-500/10 transition-all shrink-0">
            <Send size={18} />
            </button>    
        </form>

{/* lista de comentarios */}
<CommentsList
videoId={videoId} />
    </div>
);

if(typeof window === "undefined") return;

return createPortal(modalContent, document.body);
}