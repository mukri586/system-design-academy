import LessonExperience from "@/components/lesson-experience";
export default async function LessonPage({params}:{params:Promise<{lessonId:string}>}){const {lessonId}=await params;return <LessonExperience lessonId={lessonId}/>;}
