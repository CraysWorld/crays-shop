"use client";
import {useEffect,useState} from "react";

export function useStoreRead(reader){
  const [state,show]=useState(null);
  const [attempt,retry]=useState(0);
  useEffect(()=>{
    let controller;
    const reset=()=>{controller?.abort();show(null)};
    const load=async()=>{
      reset();
      if(document.hidden)return;
      const request=new AbortController();
      controller=request;
      const {signal}=request;
      const timer=setTimeout(()=>{if(!signal.aborted){request.abort();show({reader,error:"UNAVAILABLE"})}},12000);
      try{
        const data=await reader(signal);
        if(!signal.aborted)show({reader,value:data});
      }catch(e){if(!signal.aborted)show({reader,error:e.message||"UNAVAILABLE"})}
      finally{clearTimeout(timer)}
    };
    const restore=e=>{if(e.persisted)load()};
    const events=[[window,"pagehide",reset],[window,"pageshow",restore],[document,"visibilitychange",load],[window,"storage",load],[window,"focus",load]];
    events.forEach(([target,event,fn])=>target.addEventListener(event,fn));
    load();
    return ()=>{controller?.abort();events.forEach(([target,event,fn])=>target.removeEventListener(event,fn))};
  },[reader,attempt]);
  return [state?.reader===reader?state:null,()=>retry(n=>n+1)];
}
