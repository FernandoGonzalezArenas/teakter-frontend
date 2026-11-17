'use client'
import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import { subscriptionApi } from "@/api/subscription";

interface Props {
    userId: string;
    onActionComplete?: () => void;
}

export default function SubscribeButton({ userId, onActionComplete}: Props) {
 const queryClient = useQueryClient();
 
 const {data: status, isLoading } = useQuery({
queryKey: ['sub-status', userId],
queryFn: () => subscriptionApi.getStatusSubscription(userId),
 });

 //mutacion para el comportamiento de el boton de subscripcion
 const mutation = useMutation({
mutationFn: () => subscriptionApi.toggleSubscription(userId),
onSuccess: () => {
    queryClient.invalidateQueries({ queryKey: ['sub-status', userId]});
    if(onActionComplete) onActionComplete();
}
 });

 if(isLoading) return <div className="h-9 w-24 bg-zinc-200 dark:bg-zinc-800 animate-pulse rounded-full" />

 return (
    <button
    onClick={() => mutation.mutate() }
    disabled={mutation.isPending}
    className={`px-5 py-2 rounded-full font-bold text-xs transition-all active:scale-95 duration-200 shrink-0 ${
        status?.subscriptionByUser ?
        'bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-900 dark:hover:bg-zinc-800 text-zinc-600 dark:text-zinc-300 border border-zinc-200 dark:border-zinc-800' :
        'bg-zinc-950 text-white hover:bg-zinc-900 dark:bg-white dark:text-zinc-950 dark:hover:bg-zinc-100 shadow-sm'
    }`}
    >
        {status?.subscriptionByUser ? 'subscrito' : 'subscribirse'}
    </button>
 )
}