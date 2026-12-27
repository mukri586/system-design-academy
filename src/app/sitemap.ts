import type {MetadataRoute} from "next";
import {lessons} from "@/data/lessons";
export default function sitemap():MetadataRoute.Sitemap{const base=process.env.NEXT_PUBLIC_SITE_URL??"https://system-design-academy.example";return[{url:base,lastModified:new Date()},...lessons.map(l=>({url:`${base}/learn/${l.id}`,lastModified:new Date()}))];}
