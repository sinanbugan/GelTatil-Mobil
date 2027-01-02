import {EmailVerification} from './src/EmailVerification';
import {isSession,requireSession,registrationChallenge as parseRegistrationChallenge,readPendingVerification,registrationTimeout,type PendingVerification} from './src/authFlow';
import {BoatDetails} from './src/BoatDetails';
import {filterParams} from './src/BoatFilters';
import * as SecureStore from 'expo-secure-store';
import { Account } from './src/Extras';
import {ManagerFleet} from './src/ManagerFleet';
import {ManagerBookings,ManagerReservation} from './src/ManagerBookings';
import {ManagerCatalog} from './src/ManagerCatalog';
import { GoogleLogin } from './src/GoogleLogin';
import { useEffect, useRef, useState } from 'react';
import { AppState, Modal, Pressable, BackHandler, KeyboardAvoidingView, Platform, StyleSheet, Image, ScrollView, Text, View, type ScrollViewInstance } from 'react-native';
import { SafeAreaProvider, SafeAreaView } from 'react-native-safe-area-context';
import { StatusBar } from 'expo-status-bar';
import { Discovery, Results, Trips, FeaturedBoats } from './src/Discovery';
import { Planner, type Api, type PlanDetails } from './src/Planner';
import { bookingPaid, currency, dayCount, type Boat, type Booking, type CartStatus, type Ingredient, type Meal, type Plan, type Recipe, type Search, type Session, type Profile, type PlanAccess, type Draft, type Invitation, type Notifications, type FeaturedBoat } from './src/models';
import { Button, Card, Field, Loading, Message, ui } from './src/ui';

declare const process: { env: { EXPO_PUBLIC_API_URL?: string } };

const configuredOrigin = (process.env.EXPO_PUBLIC_API_URL ||
  'https://api.geltatil.com').replace(/\/+$/, '');
const browserHost=(globalThis as {location?:{hostname:string}}).location?.hostname;
const apiOrigin=Platform.OS==='web'&&browserHost&&/^http:\/\/(localhost|127\.|192\.168\.|10\.)/.test(configuredOrigin)?configuredOrigin.replace(/^(http:\/\/)[^:/]+/,'$1'+browserHost):configuredOrigin;
type Screen = 'boatDetail'|'home'|'filters'|'results'|'signin'|'verifyEmail'|'review'|'trips'|'plans'|'plan'|'account'|'notifications'|'fleet'|'admin'|'incoming'|'customerReservation';
const initialSearch: Search = { location:'', start:'', end:'', guests:2 };

function MobileApp() {
  const [english,setEnglish]=useState(false);
  const t=(tr:string,en:string)=>english?en:tr;
  const [screen,setScreen]=useState<Screen>('home');
  const [session,setSession]=useState<Session|null>(null);
  const manager=!!session&&['SuperAdmin','BoatOwner'].includes(session.user.role);
  const currentSession=useRef<Session|null>(null);
  const inFlight=useRef(false);
  const scroll=useRef<ScrollViewInstance>(null);
  const [busy,setBusy]=useState(false);
  const [error,setError]=useState('');
  const [notice,setNotice]=useState('');
  const [locations,setLocations]=useState<string[]>([]);
  const [locationsLoaded,setLocationsLoaded]=useState(false);
  const [query,setQuery]=useState<Search>(initialSearch);
  const [boats,setBoats]=useState<Boat[]>([]);
  const [featured,setFeatured]=useState<FeaturedBoat[]>([]);
  const [names,setNames]=useState<Record<string,string>>({});
  const [reservation,setReservation]=useState<Boat|null>(null);
  const [detailBoat,setDetailBoat]=useState<Boat|null>(null),[detailBack,setDetailBack]=useState<Screen>('home');
  const [bookings,setBookings]=useState<Booking[]>([]);
  const [plans,setPlans]=useState<Plan[]>([]);
  const [recipes,setRecipes]=useState<Recipe[]>([]);
  const [details,setDetails]=useState<PlanDetails|null>(null);
  const [register,setRegister]=useState(false);
  const [registrationChallenge,setRegistrationChallenge]=useState<PendingVerification|null>(null);
  async function storePending(next:PendingVerification|null){
    const key='geltatil-email-verification';
    if(Platform.OS==='web'){if(next)sessionStorage.setItem(key,JSON.stringify(next));else sessionStorage.removeItem(key);}
    else if(next)await SecureStore.setItemAsync(key,JSON.stringify(next));else await SecureStore.deleteItemAsync(key);
  }
  function clearRegistration(){setRegistrationChallenge(null);void storePending(null).catch(()=>{});}
  function rememberRegistration(result:unknown){
    const pending=parseRegistrationChallenge(result,t);setRegistrationChallenge(pending);setScreen('verifyEmail');
    void storePending(pending).catch(()=>setNotice(t('Kod ekranı bu cihazda saklanamadı.','Could not save the verification step on this device.')));
  }

  const [name,setName]=useState('');
  const [email,setEmail]=useState('');
  const [password,setPassword]=useState('');
  const [confirm,setConfirm]=useState(''),[role,setRole]=useState('Guest');
  const [profile,setProfile]=useState<Profile|null>(null),[menuOpen,setMenuOpen]=useState(false);
  const [notifications,setNotifications]=useState<Notifications>({items:[],unreadCount:0});
  const [fleet,setFleet]=useState<Boat[]>([]),[managedUsers,setManagedUsers]=useState<Profile[]>([]);
  const [cartCount,setCartCount]=useState(0),[cartRequest,setCartRequest]=useState(0);
  const [boatInfo,setBoatInfo]=useState<Record<string,Boat>>({});
  async function storeSession(next:Session|null){
    if(Platform.OS==='web'){if(next)sessionStorage.setItem('boatvacation-mobile',JSON.stringify(next));else sessionStorage.removeItem('boatvacation-mobile');}
    else if(next)await SecureStore.setItemAsync('boatvacation-mobile',JSON.stringify(next));
    else await SecureStore.deleteItemAsync('boatvacation-mobile');
  }

  function updateSession(value:unknown) {
    const next=value===null?null:requireSession(value,t);
    currentSession.current=next;setSession(next);void storeSession(next).catch(()=>setNotice(t('Oturum bu cihazda saklanamadı.','Session could not be saved on this device.')));
    if(!next){setBookings([]);setPlans([]);setDetails(null);setProfile(null);setNotifications({items:[],unreadCount:0});setCartCount(0);setFleet([]);setManagedUsers([]);}
  }

  const refreshing=useRef<Promise<Session>|null>(null);
  const api:Api=async<T,>(path:string,method='GET',body?:unknown):Promise<T>=>{
    async function send(route:string, verb:string, data?:unknown, token?:string) {
      const controller=new AbortController();
      const timeout=setTimeout(()=>controller.abort(),registrationTimeout(route,verb));
      try{
        return await fetch(apiOrigin+'/api'+route,{
          method:verb,signal:controller.signal,credentials:'include',
          headers:{...(data===undefined?{}:{'Content-Type':'application/json'}),...(token?{Authorization:'Bearer '+token}:{})},
          body:data===undefined?undefined:JSON.stringify(data),
        });
      }catch{
        throw Error(t('Sunucuya bağlanılamadı. İnternet bağlantını kontrol edip tekrar dene.',
          'Could not reach the server. Check your internet connection and try again.'));
      }finally{clearTimeout(timeout);}
    }
    const active=currentSession.current;
    let response=await send(path,method,body,active?.accessToken);
    if(response.status===401&&active&&!['/auth/login','/auth/register','/auth/refresh','/auth/google'].includes(path)){
      if(!refreshing.current){refreshing.current=(async()=>{
        const refreshed=await send('/auth/refresh','POST',{refreshToken:active.refreshToken});
        if(!refreshed.ok){updateSession(null);setScreen('signin');throw Error(t('Oturumun sona erdi.','Your session expired.'));}
        const next=requireSession(await refreshed.json(),t);updateSession(next);return next;
      })().finally(()=>{refreshing.current=null;});}
      const next=await refreshing.current;
      response=await send(path,method,body,next.accessToken);
    }

    if(!response.ok){
      const failure=await response.json().catch(()=>({}));
      throw Object.assign(Error(failure.error||failure.title||t('İstek başarısız','Request failed')+' ('+response.status+')'),{status:response.status});
    }
    return (response.status===204?null:await response.json()) as T;
  };

  async function run(operation:()=>Promise<void>) {
    if(inFlight.current)return;
    inFlight.current=true;setBusy(true);setError('');setNotice('');
    try{await operation();}
    catch(error){setError(error instanceof Error?error.message:String(error));scroll.current?.scrollTo({y:0,animated:true});}
    finally{inFlight.current=false;setBusy(false);}
  }

  function rememberBoats(items:Boat[]) {
    setBoatInfo(previous=>({...previous,...Object.fromEntries(items.map(item=>[item.id,item]))}));
    setNames(previous=>({...previous,...Object.fromEntries(items.map(item=>[item.id,item.name]))}));
  }

  async function refreshLocations() {
    setLocations(await api<string[]>('/boats/locations'));setLocationsLoaded(true);
  }
  async function refreshTrips() {
    const own=currentSession.current?.user.id;
    const all=await api<Booking[]>('/bookings');
    setBookings(all);
    setPlans(await api<Plan[]>('/plans'));
    setProfile(await api<Profile>('/auth/me'));
    setNotifications(await api<Notifications>('/notifications'));
  }
  async function loadPlan(planId:string, booking:Booking, knownPlans?:Plan[], background=false) {
    const available=knownPlans??await api<Plan[]>('/plans');
    const plan=available.find(item=>item.id===planId);
    if(!plan)throw Error(t('Plan bulunamadı.','Plan could not be found.'));
    const path='/plans/'+planId;
    const access=await api<PlanAccess>(path+'/access');
    const availableRecipes=await api<Recipe[]>(path+'/recipes');
    const meals=await api<Meal[]>(path+'/meals');
    const ingredients=await api<Ingredient[]>(path+'/shopping');
    const status=access.canShop?await api<CartStatus>(path+'/store/cart-status'):null;
    const draft=access.canShop?await api<Draft|null>(path+'/store/draft'):null;
    const owner=plan.userId===currentSession.current?.user.id||currentSession.current?.user.role==='SuperAdmin';
    const invitations=owner?await api<Invitation[]>(path+'/invitations'):[];
    const info=boatInfo[booking.boatId];
    const display={...plan,name:booking.start.split('-').reverse().join('-')+' '+(info?.location??'').toLocaleUpperCase('tr')};
    if(background&&(latest.current.screen!=='plan'||latest.current.details?.plan.id!==planId))return;
    setPlans(available);setDetails({plan:display,booking,meals,ingredients,status,availableRecipes,access,draft,invitations});
  }

  useEffect(()=>{void run(async()=>{
    try{
      const raw=Platform.OS==='web'?sessionStorage.getItem('boatvacation-mobile'):await SecureStore.getItemAsync('boatvacation-mobile');
      const saved:unknown=raw?JSON.parse(raw):null;
      if(isSession(saved)){updateSession(saved);clearRegistration();}else if(raw)updateSession(null);
    }catch{updateSession(null);}
    if(!currentSession.current){
      try{const raw=Platform.OS==='web'?sessionStorage.getItem('geltatil-email-verification'):await SecureStore.getItemAsync('geltatil-email-verification');const pending=readPendingVerification(raw);if(pending){setRegistrationChallenge(pending);setEmail(pending.email);setScreen('verifyEmail');}else if(raw)clearRegistration();}catch{clearRegistration();}
    }
    await refreshLocations();rememberBoats(await api<Boat[]>('/boats'));setFeatured(await api<FeaturedBoat[]>('/boats/featured'));
    const saved=currentSession.current;
    if(saved){if(['BoatOwner','SuperAdmin'].includes(saved.user.role)){navigate('incoming');await refreshManagement();}else await refreshTrips();}
  });},[]);
  useEffect(()=>{scroll.current?.scrollTo({y:0,animated:false});},[screen]);
  useEffect(()=>{
    const back=BackHandler.addEventListener('hardwareBackPress',()=>{
      if(busy)return true;
      switch(screen){
        case 'verifyEmail':setRegister(false);setScreen('signin');break;
        case 'signin':case 'review':setReservation(null);setScreen(reservation&&detailBoat?'boatDetail':reservation?'results':'home');break;
        case 'boatDetail':setScreen(detailBack);break;
        case 'filters':setScreen('results');break;
        case 'plan':setScreen('plans');break;
        case 'home':return false;
        default:setScreen(manager?'incoming':'home');
      }
      return true;
    });
    return ()=>back.remove();
  },[screen,busy,reservation,manager]);

  function navigate(next:Screen) {setError('');setNotice('');const role=currentSession.current?.user.role;setScreen(['BoatOwner','SuperAdmin'].includes(role??'')&&['home','results','filters','boatDetail','review','trips','plans','plan'].includes(next)?'incoming':next);}
  function search(next:Search) {
    void run(async()=>{
      const params=new URLSearchParams({start:next.start,end:next.end,guests:String(next.guests)});
      if(next.location)params.set('location',next.location);
      const response=await api<{items:Boat[];total:number}>('/boats/search?'+filterParams(next.filters??{},next));
      const available=response.items;
      rememberBoats(available);setBoats(available);setQuery(next);navigate('results');
    });
  }
  function openBoat(boat:Boat){void run(async()=>{const full=await api<Boat>('/boats/'+boat.id);setDetailBoat(full);setDetailBack(screen==='results'?'results':'home');navigate('boatDetail');});}
  function startReservation(boat:Boat) {
    setReservation(boat);setRegister(false);navigate(session?'review':'signin');
  }
  async function completeSignIn(value:unknown){
    const next=requireSession(value,t);updateSession(next);setProfile(next.user);clearRegistration();setPassword('');setConfirm('');
    if(['BoatOwner','SuperAdmin'].includes(next.user.role)){setReservation(null);navigate('incoming');await refreshManagement();}
    else{navigate(reservation?'review':'home');await refreshTrips();}
  }
  function signIn() {
    void run(async()=>{
      if(register&&(password.length<8||password!==confirm))throw Error(t('Şifre en az 8 karakter olmalı ve tekrarıyla eşleşmeli.','Use at least 8 characters and matching passwords.'));
      if(register){const challenge=await api<{challengeId:string;email:string;resendAfter:number}>('/auth/register','POST',{email:email.trim(),password,name:name.trim(),role});rememberRegistration(challenge);setPassword('');setConfirm('');return;}
      await completeSignIn(await api<Session>('/auth/login','POST',{email:email.trim(),password}));
    });
  }
  function reserve() {
    if(!reservation)return;
    void run(async()=>{
      const booked=await api<Booking>('/bookings','POST',{boatId:reservation.id,start:query.start,end:query.end,guests:query.guests});
      setBookings(current=>[booked,...current]);setReservation(null);setScreen('trips');
      setNotice(t('Rezervasyon oluşturuldu. Demo ödemeyi rezervasyon kartından yapabilirsin.','Reservation created. You can make the demo payment from its card.'));
      await refreshTrips();
    });
  }
  function openTripTab(next:'trips'|'plans') {
    navigate(next);
    void run(async()=>{
      await refreshTrips();
      if(Object.keys(names).length===0)rememberBoats(await api<Boat[]>('/boats'));
    });
  }
  function openPlan(booking:Booking) {
    void run(async()=>{
      if(!bookingPaid(booking))throw Error(t('Plan için rezervasyon ödemesi gerekiyor.','Pay for the reservation before planning.'));
      const available=await api<Plan[]>('/plans');
      const existing=available.find(item=>item.bookingId===booking.id);
      if(!existing&&!canManage(booking))throw Error(t('Bu rezervasyonun yemek planı henüz oluşturulmamış.','The owner has not created a meal plan yet.'));
      const plan=existing??await api<Plan>('/plans','POST',{bookingId:booking.id,name:booking.start.split('-').reverse().join('-')+' '+(boatInfo[booking.boatId]?.location??''),participants:booking.guests});
      if(!recipes.length)setRecipes(await api<Recipe[]>('/recipes'));
      await loadPlan(plan.id,booking,existing?available:[...available,plan]);
      navigate('plan');
    });
  }
  function changeBooking(booking:Booking, action:string) {
    void run(async()=>{await api('/bookings/'+booking.id+'/'+action,'POST');await refreshTrips();});
  }

  function canManage(booking:Booking){return booking.userId===currentSession.current?.user.id||currentSession.current?.user.role==='SuperAdmin';}
  async function refreshManagement(){
    if(currentSession.current?.user.role!=='Guest')setFleet(await api<Boat[]>('/boats/mine'));
    if(currentSession.current?.user.role==='SuperAdmin')setManagedUsers(await api<Profile[]>('/admin/users'));
    setRecipes(await api<Recipe[]>('/recipes'));
  }
  function menuNavigate(next:Screen){setMenuOpen(false);navigate(next);void run(async()=>{
    if(next==='account')setProfile(await api<Profile>('/auth/me'));
    if(next==='trips'){await refreshTrips();rememberBoats(await api<Boat[]>('/boats'));}
    if(next==='notifications')setNotifications(await api<Notifications>('/notifications'));
    if(['fleet','admin','incoming','customerReservation'].includes(next))await refreshManagement();
  });}
  async function sharedPlan(id:string){
    const available=await api<Plan[]>('/plans');const plan=available.find(p=>p.id===id);
    if(!plan)throw Error(t('Paylaşım artık kullanılabilir değil.','Shared plan is no longer available.'));
    const all=await api<Booking[]>('/bookings');setBookings(all);
    const booking=all.find(b=>b.id===plan.bookingId);if(!booking)throw Error(t('Rezervasyon bulunamadı.','Booking not found.'));
    setRecipes(await api<Recipe[]>('/recipes'));await loadPlan(id,booking,available);navigate('plan');
  }
  async function globalCart(){let opened=false;await run(async()=>{
    let booking=details?.access.canShop?details.booking:undefined;
    if(!booking){for(const candidate of bookings.filter(b=>canManage(b)&&bookingPaid(b))){
      const plan=plans.find(p=>p.bookingId===candidate.id);if(!plan)continue;
      const draft=await api<Draft|null>('/plans/'+plan.id+'/store/draft');
      if(draft&&Object.values(draft.packs).some(n=>n>0)){booking=candidate;break;}
    }}
    if(!booking){navigate('trips');await refreshTrips();setNotice(t('Ödenmiş rezervasyonundan yemek planını aç.','Open a meal plan from a paid booking.'));return;}
    const plan=plans.find(p=>p.bookingId===booking!.id);if(!plan)return;
    await loadPlan(plan.id,booking);navigate('plan');opened=true;
  });if(opened)setCartRequest(n=>n+1);}
  const latest=useRef({screen,details,api});latest.current={screen,details,api};
  useEffect(()=>{
    if(!session||manager)return;
    let active=true,pending=false;
    async function poll(){
      if(pending||inFlight.current)return;pending=true;
      try{
        const n=await latest.current.api<Notifications>('/notifications');if(active)setNotifications(n);
        if(latest.current.screen==='plan'&&latest.current.details){
          const d=latest.current.details;await loadPlan(d.plan.id,d.booking,undefined,true);
        }
        if(latest.current.screen==='trips')await refreshTrips();
      }catch(e){if((e as {status?:number}).status===403&&latest.current.screen==='plan'){setDetails(null);setScreen('trips');try{await refreshTrips();}catch{}}}
      finally{pending=false;}
    }
    const timer=setInterval(()=>{if(AppState.currentState==='active'||Platform.OS==='web')void poll();},15000);
    const listener=AppState.addEventListener('change',state=>{if(state==='active')void poll();});
    return()=>{active=false;clearInterval(timer);listener.remove();};
  },[session?.user.id]);

  return <SafeAreaView style={ui.root}>
    <StatusBar style="dark"/>
    <View style={ui.header}><View style={{flexDirection:'row',alignItems:'center',gap:7,flexShrink:1}}><Image source={require('./assets/geltatil-icon.jpg')} accessibilityLabel="GelTatil ikonu" style={{width:36,height:36,borderRadius:9}} resizeMode="contain"/><Text style={[ui.logo,{fontSize:20,flexShrink:1}]}>Gel<Text style={{color:'#007f83'}}>Tatil</Text></Text></View>
      <View style={[ui.row,{justifyContent:'flex-end',gap:5,flexWrap:'nowrap'}]}>
        {session?<>{!manager&&<Button compact label={'🔔'+(notifications.unreadCount?' '+notifications.unreadCount:'')} kind="secondary" disabled={busy} onPress={()=>menuNavigate('notifications')}/>}

        <Text style={[ui.label,{color:'#007f83'}]}>{profile?.code||session.user.code}</Text></>:<Button compact label={t('Giriş / Üye ol','Sign in / Sign up')} kind="secondary" onPress={()=>{setRegister(false);navigate(registrationChallenge?'verifyEmail':'signin');}}/>}
      </View>
    </View>
    <Modal visible={menuOpen} transparent animationType="fade" onRequestClose={()=>setMenuOpen(false)}>
      <Pressable style={{flex:1,backgroundColor:'#102b4e55',justifyContent:'flex-start',padding:24,paddingTop:70}} onPress={()=>setMenuOpen(false)}>
        <Card><Text style={ui.heading}>{profile?.name} · {profile?.code}</Text>
        {!manager&&<Button label={t('Tekne kirala','Explore boats')} kind="secondary" onPress={()=>{setMenuOpen(false);navigate('home');}}/>}
        <Button label={t('Hesabım','Account')} kind="secondary" onPress={()=>menuNavigate('account')}/>
        <Button label={manager?'Gelen rezervasyonlar':t('Rezervasyonlar','Bookings')} kind="secondary" onPress={()=>menuNavigate(manager?'incoming':'trips')}/>
        {manager&&<Button label={t('Tekne yönetimi','Manage boats')} kind="secondary" onPress={()=>menuNavigate('fleet')}/>}
        {session?.user.role==='SuperAdmin'&&<Button label={t('Yönetim','Administration')} kind="secondary" onPress={()=>menuNavigate('admin')}/>}
        <Button label={english?'Türkçe':'English'} kind="text" onPress={()=>setEnglish(v=>!v)}/>
        <Button label={t('Çıkış','Sign out')} kind="text" onPress={()=>void run(async()=>{await api('/auth/logout','POST',{refreshToken:session?.refreshToken});updateSession(null);setMenuOpen(false);navigate('home');})}/>
        </Card>
      </Pressable>
    </Modal>
    <KeyboardAvoidingView style={{flex:1}} behavior={Platform.OS==='ios'?'padding':undefined}>
      <ScrollView ref={scroll} contentContainerStyle={ui.page} keyboardShouldPersistTaps="handled">
        {!!error&&<Message kind="error">{error}</Message>}
        {!!notice&&<Message>{notice}</Message>}
        {busy&&<Loading/>}
        {(screen==='home'||screen==='filters')&&<>
          {!locationsLoaded&&!busy&&<Button kind="secondary" label={t('Konumları yeniden yükle','Reload locations')} onPress={()=>run(refreshLocations)}/>}
          <Discovery key={screen} initial={query} locations={locations} busy={busy} t={t} onSearch={search} onBack={screen==='filters'?()=>navigate('results'):undefined}/>
          {screen==='home'&&<FeaturedBoats api={api} items={featured} english={english} t={t} choose={openBoat}/>}
        </>}
        {screen==='results'&&<Results api={api} onFilter={filters=>search({...query,filters})} boats={boats} query={query} english={english} t={t} onEdit={()=>navigate('filters')} onReserve={openBoat}/>}
        {screen==='boatDetail'&&detailBoat&&<BoatDetails key={detailBoat.id} boat={detailBoat} api={api} english={english} t={t} back={()=>navigate(detailBack)} reserve={next=>{setQuery(next);startReservation(detailBoat);}}/>}
        {screen==='verifyEmail'&&registrationChallenge&&<EmailVerification key={registrationChallenge.challengeId+':'+registrationChallenge.resendAt} pending={registrationChallenge} busy={busy} t={t} verify={code=>void run(async()=>{const next=await api<unknown>('/auth/register/verify','POST',{challengeId:registrationChallenge.challengeId,code});await completeSignIn(next);setNotice(t('E-postan doğrulandı. Hoş geldin!','Email verified. Welcome!'));})} resend={()=>void run(async()=>{rememberRegistration(await api('/auth/register/resend','POST',{challengeId:registrationChallenge.challengeId}));setNotice(t('Yeni kod gönderildi.','A new code was sent.'));})} edit={()=>{clearRegistration();setRegister(true);setPassword('');setConfirm('');navigate('signin');}}/>}
        {screen==='signin'&&<Card>
          {registrationChallenge&&<Button kind="secondary" label={t('E-posta doğrulamaya devam et','Continue email verification')} disabled={busy} onPress={()=>navigate('verifyEmail')}/>}
          <Text style={ui.muted}>GelTatil 1.1.7</Text>
          <Text style={ui.heading}>{register?t('Üye ol','Sign up'):t('Giriş yap','Sign in')}</Text>
          {reservation&&<Text style={ui.muted}>{t('Tekne ve tarih seçimin korunacak.','Your boat and dates will be kept.')}</Text>}
          {register&&<Field label={t('Ad soyad','Full name')} value={name} onChangeText={setName} autoComplete="name"/>}
          <Field label={t('E-posta','Email')} value={email} onChangeText={setEmail} keyboardType="email-address" autoComplete="email" autoCapitalize="none"/>
          <Field label={t('Şifre','Password')} value={password} onChangeText={setPassword} secureTextEntry autoComplete={register?'new-password':'current-password'}/>
          {register&&<><Field label={t('Şifre tekrar','Confirm password')} value={confirm} onChangeText={setConfirm} secureTextEntry/><View style={ui.row}><Button label={t('Misafir','Guest')} kind={role==='Guest'?'primary':'secondary'} onPress={()=>setRole('Guest')}/><Button label={t('Tekne sahibi','Boat owner')} kind={role==='BoatOwner'?'primary':'secondary'} onPress={()=>setRole('BoatOwner')}/></View></>}
          <GoogleLogin api={api} run={run} role={register?role:'Guest'} t={t} success={next=>{void completeSignIn(next).catch(e=>setError(e.message));}}/>
          <Button label={register?t('Doğrulama kodu gönder','Send verification code'):t('Giriş yap','Sign in')} disabled={busy||!email.trim()||!password||(register&&!name.trim())} onPress={signIn}/>
          <Button kind="text" label={register?t('Zaten hesabım var','I already have an account'):t('Yeni hesap oluştur','Create an account')} disabled={busy} onPress={()=>{setRegister(value=>!value);clearRegistration();}}/>
          <Button kind="text" label={t('Geri dön','Go back')} disabled={busy} onPress={()=>{navigate(reservation&&detailBoat?'boatDetail':reservation?'results':'home');setReservation(null);}}/>
        </Card>}
        {screen==='review'&&reservation&&session&&<Card>
          <Text style={ui.heading}>{t('Rezervasyon özeti','Reservation summary')}</Text>
          <Text style={ui.body}>{reservation.name} · {reservation.location}</Text>
          <Text style={ui.body}>{query.start} → {query.end} · {query.guests} {t('misafir','guests')}</Text>
          <Text style={ui.heading}>{currency(dayCount(query.start,query.end)*reservation.dailyPrice,english)}</Text>
          <Button label={t('Rezervasyonu oluştur','Create reservation')} disabled={busy} onPress={reserve}/>
          <Button kind="text" label={t('Tekneye dön','Back to boat')} disabled={busy} onPress={()=>{setReservation(null);navigate(detailBoat?'boatDetail':'results');}}/>
        </Card>}
        {session&&screen==='trips'&&<Trips canManage={canManage} bookings={bookings} names={names} planFor={booking=>plans.some(plan=>plan.bookingId===booking.id)}
          busy={busy} english={english} t={t} pay={booking=>changeBooking(booking,'pay-demo')}
          cancel={booking=>changeBooking(booking,bookingPaid(booking)?'refund-demo':'cancel')} openPlan={openPlan}/>}
        {session&&screen==='plans'&&<>
          <Text style={ui.title}>{t('Tatil planlarım','My trip plans')}</Text>
          {!plans.some(plan=>bookings.some(booking=>booking.id===plan.bookingId&&bookingPaid(booking)))&&
            <Text style={ui.muted}>{t('Ödemesi tamamlanan rezervasyondan tatil planı oluşturabilirsin.','Create a trip plan from a paid reservation.')}</Text>}
          {plans.map(plan=>{
            const booking=bookings.find(item=>item.id===plan.bookingId);
            return booking&&bookingPaid(booking)&&<Card key={plan.id}>
              <Text style={ui.heading}>{plan.name}</Text><Text style={ui.muted}>{booking.start} → {booking.end}</Text>
              <Button label={t('Planı aç','Open plan')} disabled={busy} onPress={()=>openPlan(booking)}/>
            </Card>;
          })}
        </>}
        {session&&screen==='plan'&&details&&<Planner onNavigate={()=>scroll.current?.scrollTo({y:0,animated:false})} key={details.plan.id} details={details} recipes={recipes} english={english} busy={busy} t={t} api={api}
          userId={session.user.id} cartRequest={cartRequest} onCount={setCartCount} run={run} reload={()=>loadPlan(details.plan.id,details.booking)} close={()=>navigate('trips')}/>}
        {session&&screen==='account'&&profile&&<Account onDeleted={()=>{updateSession(null);setMenuOpen(false);setScreen('home');setNotice(t('Hesabın ve giriş bilgilerin silindi.','Your account and sign-in details have been deleted.'));}} onProfile={setProfile} profile={profile} api={api} run={run} busy={busy} t={t}/>}
        {manager&&screen==='fleet'&&<ManagerFleet boats={fleet} recipes={recipes} api={api} refresh={refreshManagement} busy={busy} t={t}/>}
        {manager&&screen==='incoming'&&<ManagerBookings api={api} boats={fleet} t={t}/>}
        {manager&&screen==='customerReservation'&&<ManagerReservation api={api} boats={fleet} t={t}/>}
        {session?.user.role==='SuperAdmin'&&screen==='admin'&&<ManagerCatalog api={api} refresh={refreshManagement} users={managedUsers} userId={session.user.id} t={t}/>}
        {session&&screen==='notifications'&&<><Text style={ui.title}>{t('Bildirimler','Notifications')}</Text>{!notifications.items.length&&<Message>{t('Henüz bildirim yok.','No notifications yet.')}</Message>}{notifications.items.map(invite=><Card key={invite.id}><Text style={ui.heading}>{invite.senderName} · {invite.senderCode}</Text><Text style={ui.body}>{invite.boatName} · {invite.start} → {invite.end}</Text><Text style={ui.muted}>{t('Rezervasyonu görüntüleyebilir, yemek ekleyebilir ve kendi eklediklerini çıkarabilirsin.','View the booking, add dishes and remove your own additions.')}</Text>{invite.status==='Pending'?<><Button label={t('Kabul et ve planı aç','Accept and open plan')} disabled={busy} onPress={()=>void run(async()=>{await api('/notifications/'+invite.id+'/accept','POST',{});await sharedPlan(invite.planId);setNotifications(await api('/notifications'));})}/><Button kind="text" label={t('Reddet','Decline')} disabled={busy} onPress={()=>void run(async()=>{await api('/notifications/'+invite.id+'/decline','POST',{});setNotifications(await api('/notifications'));})}/></>:invite.status==='Accepted'?<Button label={t('Yemek planını aç','Open meal plan')} disabled={busy} onPress={()=>void run(()=>sharedPlan(invite.planId))}/>:<Text style={ui.muted}>{invite.status==='Revoked'?t('Paylaşım kapatıldı','Access revoked'):t('Reddedildi','Declined')}</Text>}</Card>)}</>}
        <Text style={ui.muted}>{t('GelTatil · Demo rezervasyon ve market','GelTatil · Demo reservations and groceries')}</Text>
      </ScrollView>
    </KeyboardAvoidingView>
    {screen!=='verifyEmail'&&<View style={navigationStyles.bar}>
      {(manager?[
        {key:'incoming',icon:'▤',label:'Gelen Rezervasyonlar',action:()=>menuNavigate('incoming'),active:screen==='incoming'},
        {key:'fleet',icon:'⚓',label:'Tekne Yönetimi',action:()=>menuNavigate('fleet'),active:screen==='fleet'},
        {key:'customerReservation',icon:'＋',label:'Müşteri için Rezervasyon',action:()=>menuNavigate('customerReservation'),active:screen==='customerReservation'},
        {key:'account',icon:'♙',label:'Hesabım',action:()=>setMenuOpen(true),active:['account','admin'].includes(screen)}
      ]:[
        {key:'home',icon:'⌂',label:t('Ana sayfa','Home'),action:()=>navigate('home'),active:['home','results','filters'].includes(screen)},
        {key:'trips',icon:'▤',label:t('Rezervasyonlar','Bookings'),action:()=>session?menuNavigate('trips'):navigate('signin'),active:['trips','plans','plan'].includes(screen)},
        {key:'cart',icon:'🛒',label:t('Sepet','Cart')+(cartCount?' · '+cartCount:''),action:()=>session?void globalCart():navigate('signin'),active:false},
        {key:'account',icon:'♙',label:session?t('Hesabım','Account'):t('Giriş yap','Sign in'),action:()=>session?setMenuOpen(true):navigate('signin'),active:['account','fleet','admin','signin'].includes(screen)}
      ]).map(item=><Pressable key={item.key} accessibilityRole="tab" accessibilityState={{selected:item.active,disabled:busy}} aria-selected={item.active} accessibilityLabel={item.label} disabled={busy} onPress={item.action} style={[navigationStyles.item,busy&&{opacity:.5}]}><View style={[navigationStyles.iconBox,item.active&&navigationStyles.activeIcon]}><Text style={[navigationStyles.icon,item.active&&navigationStyles.activeText]}>{item.icon}</Text></View><Text numberOfLines={2} adjustsFontSizeToFit minimumFontScale={0.85} maxFontSizeMultiplier={1.3} style={[navigationStyles.label,item.active&&navigationStyles.activeText]}>{manager?({incoming:'Gelen\nrezervasyon',fleet:'Tekne\nyönetimi',customerReservation:'Rezervasyon\noluştur',account:'Hesabım'} as Record<string,string>)[item.key]:item.label}</Text></Pressable>)}
    </View>}
  </SafeAreaView>;
}

export default function App(){return <SafeAreaProvider><MobileApp/></SafeAreaProvider>;}

const navigationStyles=StyleSheet.create({
 bar:{flexDirection:'row',alignItems:'stretch',backgroundColor:'#fff',borderTopWidth:1,borderColor:'#dce9ef',paddingHorizontal:8,paddingTop:8,paddingBottom:6,flexShrink:0},
 item:{flex:1,flexBasis:0,minWidth:0,alignItems:'center',justifyContent:'flex-start',paddingHorizontal:2,gap:4,minHeight:72},
 iconBox:{height:30,width:48,borderRadius:15,alignItems:'center',justifyContent:'center'},
 activeIcon:{backgroundColor:'#e3f8f7'},
 icon:{fontSize:22,lineHeight:28,textAlign:'center',color:'#5c7188'},
 label:{fontSize:11,lineHeight:14,minHeight:28,textAlign:'center',width:'100%',fontWeight:'600',color:'#5c7188'},
 activeText:{color:'#007f83',fontWeight:'800'}
});
