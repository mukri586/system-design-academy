import {notFound} from "next/navigation";
import LessonExperience from "@/components/lesson-experience";
import {lessons} from "@/data/lessons";

// Pre-render every supported lesson URL so direct navigation and refreshes
// resolve deterministically on Vercel as well as during local development.
export const dynamicParams = false;

export function generateStaticParams(){
  return lessons.map(({id})=>({lessonId:id}));
}

export default async function LessonPage({params}:{params:Promise<{lessonId:string}>}){
  const {lessonId}=await params;
  const normalizedLessonId=decodeURIComponent(lessonId).trim().toLowerCase();
  if(!lessons.some(lesson=>lesson.id===normalizedLessonId))notFound();
  return <LessonExperience lessonId={normalizedLessonId}/>;
}
