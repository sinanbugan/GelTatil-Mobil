import test from 'node:test';
import assert from 'node:assert/strict';
import {isSession,requireSession,registrationChallenge,readPendingVerification,registrationTimeout} from '../src/authFlow.ts';
const t=(tr,en)=>tr;
const session={accessToken:'access',refreshToken:'refresh',user:{id:'user-id',name:'Deniz',email:'deniz@example.com',role:'Guest',code:'DK980012'}};
const challenge={challengeId:'4d29bd0d-b5e7-4e28-a7f5-2a359641f22c',email:'deniz@example.com',resendAfter:60,expiresIn:600};
test('registration challenge cannot become a session or trigger user.role access',()=>{
 assert.equal(isSession(challenge),false);assert.throws(()=>requireSession(challenge,t),/geçerli bir giriş yanıtı/);
});
test('malformed cached sessions are rejected safely',()=>{
 for(const value of [null,undefined,{},[],{user:null},{user:{}},{...session,user:undefined},{...session,user:{...session.user,role:'Deleted'}},{...session,accessToken:''}])assert.equal(isSession(value),false);
});
test('verified session is accepted without changing its identity',()=>{
 assert.equal(isSession(session),true);assert.equal(requireSession(session,t),session);
});
test('registration response produces a pending step, never authentication tokens',()=>{
 const pending=registrationChallenge(challenge,t,1000);assert.equal(pending.resendAt,61000);assert.equal(pending.expiresAt,601000);assert.equal(pending.challengeId,challenge.challengeId);assert.equal('accessToken' in pending,false);assert.equal('password' in pending,false);
});
test('legacy login-shaped registration response becomes an error, not a silent sign-in',()=>{
 assert.throws(()=>registrationChallenge(session,t),/doğrulama bilgisi alınamadı/);
});
test('malformed challenges fail before the verification screen is opened',()=>{
 for(const value of [{},{...challenge,challengeId:'bad'},{...challenge,expiresIn:0},{...challenge,resendAfter:NaN},{...challenge,expiresIn:Infinity},{...challenge,email:null}])assert.throws(()=>registrationChallenge(value,t));
});
test('pending verification resumes after an app restart without a password or OTP',()=>{
 const pending=registrationChallenge(challenge,t);assert.deepEqual(readPendingVerification(JSON.stringify(pending)),pending);
});
test('expired or corrupt pending data is discarded',()=>{
 assert.equal(readPendingVerification('{broken'),null);assert.equal(readPendingVerification(null),null);assert.equal(readPendingVerification(JSON.stringify({...challenge,resendAt:0,expiresAt:1})),null);assert.equal(readPendingVerification(JSON.stringify(session)),null);
});
test('SMTP-backed registration requests have enough time for the server send timeout',()=>{
 assert.equal(registrationTimeout('/auth/register','POST'),35000);assert.equal(registrationTimeout('/auth/register/resend','POST'),35000);assert.equal(registrationTimeout('/auth/login','POST'),12000);
});
