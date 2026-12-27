"use client";
import {useEffect} from "react";
export default function PwaRegister(){
useEffect(()=>{if("serviceWorker" in navigator){navigator.serviceWorker.register("/sw.js").catch(()=>{/* PWA enhancement is optional; app remains usable without it. */});}},[]);
return null;
}
