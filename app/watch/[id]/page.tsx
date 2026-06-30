import { Metadata } from "next";
import WatchPageClient from "./WatchPageClient";

interface Props {
params: { id: string};
}

export async function generateMetadata({ params}: Props): Promise<Metadata> {
    const id = params.id;

    try {
const res = await fetch(`http://localhost:8080/videos/${id}/play`, {
    next: { revalidate: 30}
});

if(res.ok) throw new Error();

const video= await res.json();

return {
    title: `${video.title} | WeTube`,
};
    } catch {
return {
title: `| WeTube`,
};
    }
}

export default function page() {
    return <WatchPageClient />;
}