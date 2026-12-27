import {notFound} from "next/navigation";
import LessonExperience from "@/components/lesson-experience";
import {lessons} from "@/data/lessons";
export default async function LessonPage({params}:{params:Promise<{lessonId:string}>}){
const {lessonId}=await params;
if(!lessons.some(lesson=>lesson.id===lessonId))notFound();
return <LessonExperience lessonId={lessonId}/>;
}
