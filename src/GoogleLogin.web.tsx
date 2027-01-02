import { useEffect, useRef, useState } from 'react';
import { View, Text } from 'react-native';
import type { Api } from './Planner';
import type { Session,Translate } from './models';
import { ui, Button } from './ui';
export function GoogleLogin<T=Session>({api,run,role,success,t,link=false,reauth=false}:{api:Api;run:(fn:()=>Promise<void>)=>Promise<void>;role:string;success:(session:T)=>void;t:Translate;link?:boolean;reauth?:boolean}){
 const root=useRef<any>(null),latest=useRef({api,run,success});latest.current={api,run,success};
 const [available,setAvailable]=useState<boolean|null>(null);
 useEffect(()=>{let active=true;async function setup(){try{
  const config=await latest.current.api<{enabled:boolean;clientId:string}>('/auth/google/config');if(!active)return;
  if(!config.enabled){setAvailable(false);return;}
  const w=globalThis as any;
  if(!w.google){await new Promise<void>((resolve,reject)=>{const script=w.document.createElement('script');script.src='https://accounts.google.com/gsi/client';script.onload=()=>resolve();script.onerror=()=>reject();w.document.head.appendChild(script);});}
  const {nonce}=await latest.current.api<{nonce:string}>('/auth/google/challenge','POST',{role});if(!active||!root.current)return;
  w.google.accounts.id.initialize({client_id:config.clientId,nonce,auto_select:false,callback:(response:{credential:string})=>{if(active)void latest.current.run(async()=>latest.current.success(await latest.current.api<T>('/auth/google'+(reauth?'/reauth':link?'/link':''),'POST',response)));}});
  w.google.accounts.id.renderButton(root.current,{theme:'outline',size:'large',width:280,locale:t('tr','en')});setAvailable(true);
 }catch{if(active)setAvailable(false);}}void setup();return()=>{active=false;};},[role,link,reauth]);
 return <View><View ref={root}/>{available===false&&<><Button label={t('Google ile devam et','Continue with Google')} disabled onPress={()=>{}}/><Text style={ui.muted}>{t('Google girişi henüz etkinleştirilmedi.','Google sign-in is not configured yet.')}</Text></>}</View>;
}
