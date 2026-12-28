import type {MetadataRoute} from "next";
import {lessons} from "@/data/lessons";
export default function sitemap():MetadataRoute.Sitemap{
const base=process.env.NEXT_PUBLIC_SITE_URL;
if(!base)return [];
return[{url:base,lastModified:new Date()},{url:`${base}/case-studies`,lastModified:new Date()},{url:`${base}/mentor`,lastModified:new Date()},{url:`${base}/challenges`,lastModified:new Date()},{url:`${base}/account`,lastModified:new Date()},{url:`${base}/progress`,lastModified:new Date()},{url:`${base}/interview`,lastModified:new Date()},{url:`${base}/advanced`,lastModified:new Date()},{url:`${base}/mentor`,lastModified:new Date()},{url:`${base}/challenges`,lastModified:new Date()},...lessons.map(l=>({url:`${base}/learn/${l.id}`,lastModified:new Date()}))];
}
