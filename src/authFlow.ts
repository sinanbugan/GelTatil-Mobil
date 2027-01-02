import type {Session,Translate} from './models';
export type PendingVerification={challengeId:string;email:string;resendAt:number;expiresAt:number};
const object=(value:unknown):value is Record<string,unknown>=>typeof value==='object'&&value!==null&&!Array.isArray(value);
const nonempty=(value:unknown):value is string=>typeof value==='string'&&value.trim().length>0;
export function isSession(value:unknown):value is Session{
 if(!object(value)||!nonempty(value.accessToken)||!nonempty(value.refreshToken)||!object(value.user))return false;
 const u=value.user;return nonempty(u.id)&&nonempty(u.email)&&nonempty(u.name)&&typeof u.role==='string'&&['Guest','BoatOwner','SuperAdmin'].includes(u.role);
}
export function requireSession(value:unknown,t:Translate):Session{
 if(!isSession(value))throw Error(t('Sunucudan geçerli bir giriş yanıtı alınamadı. Lütfen tekrar deneyin.','The server did not return a valid sign-in response. Please try again.'));
 return value;
}
export function registrationChallenge(value:unknown,t:Translate,now=Date.now()):PendingVerification{
 if(!object(value)||!nonempty(value.challengeId)||!/^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(value.challengeId)||!nonempty(value.email)||typeof value.expiresIn!=='number'||!Number.isFinite(value.expiresIn)||value.expiresIn<=0||value.expiresIn>3600||typeof value.resendAfter!=='number'||!Number.isFinite(value.resendAfter)||value.resendAfter<0||value.resendAfter>3600)
  throw Error(t('Sunucudan doğrulama bilgisi alınamadı. Güncel API sürümünün kurulu olduğunu kontrol edin.','The server did not return a verification challenge. Check that the current API is installed.'));
 return {challengeId:value.challengeId,email:value.email,resendAt:now+value.resendAfter*1000,expiresAt:now+value.expiresIn*1000};
}
export function readPendingVerification(raw:string|null):PendingVerification|null{
 if(!raw)return null;
 try{const v:unknown=JSON.parse(raw);if(!object(v)||!nonempty(v.challengeId)||!nonempty(v.email)||typeof v.resendAt!=='number'||!Number.isFinite(v.resendAt)||typeof v.expiresAt!=='number'||!Number.isFinite(v.expiresAt)||v.expiresAt<=Date.now())return null;return v as PendingVerification;}catch{return null;}
}
export function registrationTimeout(path:string,method:string){return method==='POST'&&(path.startsWith('/auth/register')||path.startsWith('/reservation-invitations'))?35000:12000;}
