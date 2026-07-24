import { Metadata } from "next";
import LikedVideosPageClient from "./LikedVideosPageClient";

export const metadata: Metadata = {
title: 'Videos gustados | Teakter',
};

export default function page() {
    return <LikedVideosPageClient />;
}