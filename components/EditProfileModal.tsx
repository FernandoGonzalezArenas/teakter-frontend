'use client'
import { useState, useRef } from "react";
import { userApi } from "@/api/user";
import { useQueryClient } from "@tanstack/react-query";
import { X, User, Camera, Loader2, Eye, EyeOff } from "lucide-react";
import Image from "next/image";
import { user } from "@/types/user";
import { createPortal } from "react-dom";

interface Props {
    perfil: user;
    onClose: () => void;
}

export default function EditProfileModal({perfil, onClose }: Props) {
    const [bio, setBio] = useState(perfil.bio || "");
    const [isUploading, setIsUploading] = useState(false);
    const [imagePreview, setImagePreview ] = useState<string | null>(null);
    const [selectedFile, setSelectedFile] = useState<File | null>(null);
    const [privacyLikes, setPrivacyLikes] = useState(perfil.privacyLikes ?? false);
    const [privacySubs, setPrivacySubs] = useState(perfil.privacySubs ?? false);
const fileInputRef =useRef<HTMLInputElement>(null);

const queryClient = useQueryClient();

    const handleSave = async () => {

        setIsUploading(true);

        try {
let finalImageUrl = perfil.profilePictureUrl;

if(selectedFile){
    const profileUpload = await userApi.uploadUrlProfile(selectedFile.name);
//    console.log('datos para la subida de la foto de perfil: ', profileUpload);
    await fetch(profileUpload.uploadUrl, {
        method: 'PUT',
        body: selectedFile,
        headers: {'Content-Type': selectedFile.type}
    }) 
finalImageUrl = profileUpload.filename;
//console.log('foto subida con exito a AWS');
}
//actualizar los datos de el perfil
await userApi.updateProfile({
bio,
profilePictureUrl: finalImageUrl,
privacyLikes,
privacySubs
});
//console.log('datos de el perfil actualizados con exito');

//refrescar datos y cerrar el modal de edicion
queryClient.invalidateQueries({ queryKey: ['user', perfil.id] });
onClose();
        }catch(error) {
console.error("error actualizando perfil: ", error);
alert("error guardando los cambios");
        } finally {
setIsUploading(false);
        }
            }

const currentImage = imagePreview || perfil?.profilePictureUrl || null;

const modalContent =(
        <div className="w-screen h-screen fixed inset-0 z-50 flex items-center justify-center bg-zinc-950/70 backdrop-blur-sm p-4">
        <div className="bg-white dark:bg-zinc-900 border border-zinc-200 dark:border-zinc-800 w-full max-w-md rounded-2xl overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
<div className="flex items-center justify-between p-4 border-b border-zinc-200 dark:border-zinc-800">
    <h2 className="text-xl font-black text-zinc-900 dark:text-white">Editar perfil</h2>
    <button onClick={onClose} title="cerrar" className="p-2 hover:bg-zinc-100 dark:hover:bg-zinc-800 text-zinc-500 dark:text-zinc-400 rounded-full transition-colors">
    <X size={20} />    
    </button>
</div>

<div className="p-6 space-y-6 overflow-y-auto flex-1">
    {/* cambio de foto */}
    <div className="flex flex-col items-center gap-3">
<input
type="file"
ref={fileInputRef}
className="hidden"
accept="image/*"
onChange={(e) => {
    const file = e.target.files?.[0];
    if (file) {
        if(imagePreview) URL.revokeObjectURL(imagePreview);
        setSelectedFile(file);
        setImagePreview(URL.createObjectURL(file));
    }
}}
/>
<button
type="button"
onClick={() => fileInputRef.current?.click()}
className="relative group w-24 h-24 rounded-full focus:outline-none focus:ring-2 focus:ring-indigo-600 dark:focus:ring-cyan-400 focus:ring-offset-2 focus:ring-offset-white dark:focus:ring-offset-zinc-900 transition-all"
aria-label="actualizar foto de perfil">
<div className="relative w-full h-full rounded-full overflow-hidden border-2 border-zinc-200 dark:border-zinc-700">
    {currentImage ? (
    <Image
 src={currentImage}
 alt="preview"
 fill
 className="object-cover"
 unoptimized
 />
    ) : (
        <div 
        className="w-full h-full flex items-center justify-center bg-zinc-100 dark:bg-zinc-800"
>
<User size={36} className="text-zinc-400 dark:text-zinc-500" />
            </div>
    )}   
</div>
<div className="absolute inset-0 flex items-center justify-center bg-black/40 opacity-0 group-hover:opacity-100 rounded-full transition-opacity cursor-pointer">
<Camera className="text-white" size={24} />
</div>
</button>
<span className="text-[11px] text-zinc-400 dark:text-zinc-500 font-medium">has click para cambiar la foto</span>
    </div>

{/* biografía */}
<div className="space-y-1.5">
    <label className="text-sm font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">biografía</label>
    <textarea
    value={bio}
    onChange={(e) => setBio(e.target.value)}
    className="w-full bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl p-3 text-sm text-zinc-950 dark:text-white focus:ring-2 focus:ring-indigo-600 dark:focus:ring-cyan-400 outline-none h-28 resize-none transition-all placeholder:text-zinc-400"
    placeholder="cuentale al mundo sobre ti..."
    />
</div>

{/* ajustes de privacidad */}
<div className="space-y-4 pt-4 border-t border-zinc-200 dark:border-zinc-800/80">
    <h3 className="text-sm font-bold text-zinc-500 dark:text-zinc-400 uppercase tracking-wider">ajustes de privacidad</h3>

    {/* conmutador videos gustados */}
    <div className="flex items-center justify-between p-3.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl gap-4">
    <div className="flex items-start gap-3">
        {privacyLikes ? (
        <Eye className="text-indigo-600 dark:text-cyan-400 mt-0.5 shrink-0" size={18} /> 
        ) : (
        <EyeOff className="text-zinc-400 dark:text-zinc-500 mt-0.5 shrink-0" size={18} />
        )}
        <div>
            <p className="text-sm font-bold text-zinc-800 dark:text-zinc-200 ">videos que te gustan</p>
            <p className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-0.5">{privacyLikes ? 'cualquiera puede ver tu lista de videos gustados' : 'solo tu puedes ver tu lista de videos gustados'}</p>
        </div>
    </div>
<label htmlFor="checkPrivLikes" className="relative inline-flex items-center cursor-pointer select-none shrink-0">
    <input
    id="checkPrivLikes"
    type="checkbox"
    checked={privacyLikes}
    onChange={(e) => setPrivacyLikes(e.target.checked)}
    className="sr-only peer"
    aria-label={privacyLikes ? 'ocultar lista de videos gustados' : 'mostrar lista de videos gustados'}
    />
    <div className="w-11 h-6 bg-zinc-200 dark:bg-zinc-800 rounded-full  peer peer-checked:after:translate-x-5 peer-checked:after:border-white
    after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:w-5 after:h-5 after:transition-all peer-checked:bg-indigo-600 dark:peer-checked:bg-cyan-500"></div>
</label>
    </div>

{/* privacidad de subscripciones */}
    <div className="flex items-center justify-between p-3.5 bg-zinc-50 dark:bg-zinc-950 border border-zinc-200 dark:border-zinc-800 rounded-xl gap-4">
    <div className="flex items-start gap-3">
        {privacySubs ? (
        <Eye className="text-indigo-600 dark:text-cyan-400 mt-0.5 shrink-0" size={18} /> 
    ) : (
        <EyeOff className="text-zinc-400 dark:text-zinc-500 mt-0.5 shrink-0" size={18} />
    )}
        <div>
            <p className="text-sm font-bold text-zinc-800 dark:text-zinc-200">tus subscripciones</p>
            <p className="text-[11px] text-zinc-400 dark:text-zinc-500 mt-0.5">{privacySubs ? 'cualquiera puede ver tu lista de videos de subscripciones' : 'solo tu puedes ver tu lista de videos de subscripciones'}</p>
        </div>
    </div>
<label htmlFor="checkPrivSubs" className="relative inline-flex items-center cursor-pointer select-none shrink-0">
    <input
    id="checkPrivSubs"
    type="checkbox"
    checked={privacySubs}
    onChange={(e) => setPrivacySubs(e.target.checked)}
    className="sr-only peer"
    aria-label={privacySubs ? 'ocultar lista de subscripciones' : 'mostrar lista de subscripciones'}
    />
    <div className="w-11 h-6 bg-zinc-200 dark:bg-zinc-800 rounded-full peer peer-checked:after:translate-x-5 peer-checked:after:border-white
    after:content-[''] after:absolute after:top-0.5 after:left-0.5 after:bg-white after:rounded-full after:w-5 after:h-5 after:transition-all peer-checked:bg-indigo-600 dark:peer-checked:bg-cyan-500"></div>
</label>
    </div>

    </div>
</div>

<div className="p-4 bg-zinc-50 dark:bg-zinc-900/50 border-t border-zinc-200 dark:border-zinc-800  flex gap-3">
    <button
    onClick={onClose}
    className="flex-1 py-2.5 rounded-xl text-sm font-bold bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-700 dark:text-zinc-300 transition-colors"
    >
        cancelar
    </button>
    <button
    onClick={handleSave}
    disabled={isUploading}
    className="flex-1 py-2.5 text-sm bg-indigo-600 hover:bg-indigo-700 dark:bg-cyan-500 dark:hover:bg-cyan-400 disabled:opacity-50 disabled:cursor-not-allowed rounded-xl font-bold text-white dark:text-zinc-950 transition-colors flex items-center justify-center gap-2"
    >
        {isUploading && <Loader2 className="animate-spin" size={18} />}
        guardar
    </button>
</div>

        </div>
    </div>
);

//solo ejecutar en el cliente
if(typeof window === "undefined") return;

return createPortal(modalContent, document.body);

}