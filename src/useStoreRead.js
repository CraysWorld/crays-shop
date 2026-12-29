"use client";
import {createContext,useContext,useEffect,useState} from "react";

// Undefined is the standalone storefront. Inside the account boundary, null
// suspends reads and each successful verification issues a new revision.
export const StoreReadRevision=createContext(undefined);

export function useStoreRead(reader){
  const revision=useContext(StoreReadRevision);
  const paused=revision===null||!reader;
  const [state,show]=useState(null);
  const [attempt,retry]=useState(0);
  useEffect(()=>{
    if(paused)return;
    let controller;
    const reset=()=>{controller?.abort();show(null)};
    const load=async()=>{
      reset();
      if(document.hidden)return;
      const request=new AbortController();
      controller=request;
      const {signal}=request;
      const timer=setTimeout(()=>{if(!signal.aborted){request.abort();show({revision,reader,error:"UNAVAILABLE"})}},12000);
      try{
        const data=await reader(signal);
        if(!signal.aborted)show({revision,reader,value:data});
      }catch(e){if(!signal.aborted)show({revision,reader,error:e.message||"UNAVAILABLE"})}
      finally{clearTimeout(timer)}
    };
    const restore=e=>{if(e.persisted)load()};
    const events=revision!==undefined?[]:[[window,"pagehide",reset],[window,"pageshow",restore],[document,"visibilitychange",load],[window,"storage",load],[window,"focus",load]];
    events.forEach(([target,event,fn])=>target.addEventListener(event,fn));
    load();
    return ()=>{controller?.abort();events.forEach(([target,event,fn])=>target.removeEventListener(event,fn))};
  },[reader,attempt,revision,paused]);
  return [!paused&&state?.reader===reader&&state.revision===revision?state:null,()=>retry(n=>n+1),paused];
}
