import { Metadata } from "next";
import SubscriptionsPageClient from "./SubscriptionsPageClient";

export const metadata: Metadata = {
title: 'Subscripciones | Teakter',
};

export default function page(){
    return <SubscriptionsPageClient />;
}