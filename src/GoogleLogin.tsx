import { Platform } from 'react-native';
import * as AuthSession from 'expo-auth-session';
import * as WebBrowser from 'expo-web-browser';
import type { Api } from './Planner';
import type { Session, Translate } from './models';
import { Button } from './ui';
declare const process:{env:{EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID?:string;EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID?:string;EXPO_PUBLIC_GOOGLE_REDIRECT_URI?:string}};
WebBrowser.maybeCompleteAuthSession();
export function GoogleLogin<T=Session>({api,run,role,success,t,link=false,reauth=false}:{api:Api;run:(fn:()=>Promise<void>)=>Promise<void>;role:string;success:(session:T)=>void;t:Translate;link?:boolean;reauth?:boolean}){
 const clientId=Platform.OS==='ios'?process.env.EXPO_PUBLIC_GOOGLE_IOS_CLIENT_ID:process.env.EXPO_PUBLIC_GOOGLE_ANDROID_CLIENT_ID;
 return <Button kind="secondary" label={reauth?t('Google ile kimliğimi doğrula','Verify my Google identity'):t('Google ile devam et','Continue with Google')} disabled={!clientId} onPress={()=>void run(async()=>{
  const config=await api<{enabled:boolean}>('/auth/google/config');if(!config.enabled)throw Error(t('Google girişi henüz etkinleştirilmedi.','Google sign-in is not configured.'));
  const challenge=await api<{nonce:string}>('/auth/google/challenge','POST',{role});
  const discovery=await AuthSession.fetchDiscoveryAsync('https://accounts.google.com');
  const redirectUri=process.env.EXPO_PUBLIC_GOOGLE_REDIRECT_URI||AuthSession.makeRedirectUri({scheme:'boatvacation',path:'oauthredirect'});
  const request=new AuthSession.AuthRequest({clientId:clientId!,redirectUri,responseType:AuthSession.ResponseType.Code,scopes:['openid','email','profile'],usePKCE:true,extraParams:{nonce:challenge.nonce,...(reauth?{prompt:'select_account',max_age:'0'}:{})}});
  const result=await request.promptAsync(discovery);
  if(result.type!=='success')return;
  const tokens=await AuthSession.exchangeCodeAsync({clientId:clientId!,code:result.params.code,redirectUri,extraParams:{code_verifier:request.codeVerifier!}},discovery);
  if(!tokens.idToken)throw Error(t('Google kimliği alınamadı.','Google did not return an identity token.'));
  success(await api<T>('/auth/google'+(reauth?'/reauth':link?'/link':''),'POST',{credential:tokens.idToken}));
 })}/>;
}
