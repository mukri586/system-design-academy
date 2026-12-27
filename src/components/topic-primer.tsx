import {BookOpen,CheckCircle2,Compass,Lightbulb} from "lucide-react";
import {lessonConcepts} from "@/data/lesson-concepts";
export default function TopicPrimer({lessonId}:{lessonId:string}){
const concept=lessonConcepts[lessonId];
if(!concept)return null;
return <section className="topic-primer" aria-labelledby="topic-primer-title">
<div className="topic-primer-heading"><div><span className="eyebrow"><BookOpen size={13}/> CONCEPT PRIMER</span><h2 id="topic-primer-title">Understand the concept</h2><p>A plain-language foundation before you explore the interactive architecture.</p></div><span className="topic-primer-tag">What · Why · How</span></div>
<div className="topic-primer-grid">
<article><div className="topic-primer-label"><BookOpen size={15}/> WHAT IS IT?</div><p>{concept.whatItIs}</p></article>
<article><div className="topic-primer-label"><Compass size={15}/> WHAT DOES IT DO?</div><p>{concept.whatItDoes}</p></article>
<article><div className="topic-primer-label"><Lightbulb size={15}/> WHY DOES IT MATTER?</div><p>{concept.whyItMatters}</p></article>
<article className="topic-primer-example"><div className="topic-primer-label"><CheckCircle2 size={15}/> REAL-WORLD EXAMPLE</div><p>{concept.example}</p></article>
</div>
<div className="topic-primer-footer"><b>Key ideas to understand</b><ul>{concept.keyIdeas.map(item=><li key={item}>{item}</li>)}</ul></div>
</section>;
}
