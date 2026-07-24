import { Metadata } from "next";
import HomePageClient from "./HomePageClient";

export const metadata: Metadata = {
    title: 'Teakter',
};

export default function page() {
    return <HomePageClient/>;
}