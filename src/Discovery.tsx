import {BoatFilterSheet,filterParams,type Filters} from './BoatFilters';
import type {Api} from './Planner';
import { useState } from 'react';
import { Image, ImageBackground, Modal, Pressable, ScrollView, StyleSheet, Text, View } from 'react-native';
import { bookingPaid, currency, dateKey, dayAfter, dayCount, parseDate, todayInTurkey, type Boat, type Booking, type Search, type Translate, type FeaturedBoat } from './models';
import { Button, Card, Message, colors, ui } from './ui';

const hero = require('../assets/aegean-bay.jpg');

export function DateField({ label, value, minimum, change, t, disabled }: {
  label:string; value:string; minimum:string; change:(date:string)=>void; t:Translate; disabled:boolean;
}) {
  const [open,setOpen]=useState(false);
  const [month,setMonth]=useState(minimum.slice(0,7)+'-01');
  const first=parseDate(month),offset=(first.getDay()+6)%7;
  const count=new Date(first.getFullYear(),first.getMonth()+1,0).getDate();
  function move(delta:number){const next=parseDate(month);next.setMonth(next.getMonth()+delta);setMonth(dateKey(next));}
  return <View style={ui.field}>
    <Pressable accessibilityRole="button" accessibilityLabel={label+t(' için takvimi aç',': open calendar')} disabled={disabled} onPress={()=>{setMonth((value&&value>=minimum?value:minimum).slice(0,7)+'-01');setOpen(true);}} style={[styles.dateInput,disabled&&{opacity:.5}]}>
      <Text style={styles.fieldLabel}>{label}</Text><Text style={styles.dateValue}>{value?parseDate(value).toLocaleDateString(t('tr-TR','en-GB')):t('Tarih seç','Choose date')}  ▦</Text>
    </Pressable>
    <Modal visible={open} transparent animationType="slide" onRequestClose={()=>setOpen(false)}>
      <View style={styles.scrim}><View accessibilityViewIsModal style={styles.sheet}>
        <View style={ui.split}><Text style={ui.heading}>{label}</Text><Button compact kind="text" label={t('Kapat','Close')} onPress={()=>setOpen(false)}/></View>
        <View style={ui.split}><Button compact kind="secondary" label="‹" disabled={month<=minimum.slice(0,7)+'-01'} onPress={()=>move(-1)}/><Text style={ui.label}>{first.toLocaleDateString(t('tr-TR','en-GB'),{month:'long',year:'numeric'})}</Text><Button compact kind="secondary" label="›" onPress={()=>move(1)}/></View>
        <View style={styles.calendarGrid}>{t('Pzt,Sal,Çar,Per,Cum,Cmt,Paz','Mon,Tue,Wed,Thu,Fri,Sat,Sun').split(',').map(d=><Text key={d} style={styles.weekday}>{d}</Text>)}</View>
        <View style={styles.calendarGrid}>{Array.from({length:offset},(_,i)=><View key={'blank'+i} style={styles.calendarDay}/>)}{Array.from({length:count},(_,i)=>{const day=month.slice(0,8)+String(i+1).padStart(2,'0'),off=day<minimum,selected=value===day;return <Pressable key={day} accessibilityRole="button" accessibilityLabel={parseDate(day).toLocaleDateString(t('tr-TR','en-GB'),{dateStyle:'full'})} accessibilityState={{disabled:off,selected}} disabled={off} onPress={()=>{change(day);setOpen(false);}} style={[styles.calendarDay,selected&&{backgroundColor:colors.ink}]}><Text style={{fontSize:16,fontWeight:'600',color:off?'#bdc7cf':selected?'#fff':colors.ink}}>{i+1}</Text></Pressable>;})}</View>
        <Text style={ui.muted}>{t('Takvimden bir gün seç. Geçmiş tarihler seçilemez.','Choose a day. Past dates are unavailable.')}</Text>
      </View></View>
    </Modal>
  </View>;
}

export function Discovery({ initial, locations, busy, t, onSearch, onBack }: {
  initial:Search; locations:string[]; busy:boolean; t:Translate; onSearch:(query:Search)=>void; onBack?:()=>void;
}) {
  const [location,setLocation]=useState(initial.location);
  const [start,setStart]=useState(initial.start);
  const [end,setEnd]=useState(initial.end);
  const [guestText,setGuests]=useState(String(initial.guests));
  const [error,setError]=useState('');
  const [locationOpen,setLocationOpen]=useState(false),[expanded,setExpanded]=useState(false);
  const today=todayInTurkey();
  function search() {
    const guests=Number(guestText);
    const nights=dayCount(start,end);
    if (!start || !end || start < today || !Number.isInteger(nights) || nights < 1 || nights > 90) {
      setError(t('Geçerli giriş ve çıkış tarihleri seç. Konaklama 1–90 gece olabilir.','Choose valid start and end dates for a 1–90 night stay.'));
      return;
    }
    if (!Number.isInteger(guests) || guests < 1 || guests > 100) {
      setError(t('Misafir sayısı 1 ile 100 arasında olmalı.','Choose between 1 and 100 guests.'));
      return;
    }
    setError('');
    onSearch({location,start,end,guests});
  }
  return <>
    {onBack ? <>
      <View style={ui.row}><Button kind="text" label={t('‹ Sonuçlara dön','‹ Back to results')} onPress={onBack}/></View>
      <Text style={ui.title}>{t('Aramayı düzenle','Edit search')}</Text>
    </> : <ImageBackground source={hero} style={[styles.hero,expanded&&{height:440}]} accessibilityIgnoresInvertColors>
      <View style={styles.heroCopy}>
        <Text style={styles.heroKicker}>{t('TÜRKİYE KIYILARINI KEŞFET','EXPLORE TÜRKIYE’S COAST')}</Text>
        <Text style={styles.heroTitle}>{t('Türkiye\nTekne & Yat Kiralama','Türkiye\nBoat & Yacht Rental')}</Text>
        <Text style={styles.heroText} numberOfLines={expanded?undefined:2}>{t('Göcek, Bodrum, Fethiye ve Marmaris’ten denize açıl. Sana uygun tekneyi bul, rotanı belirle ve tatilinin yemeklerini birlikte planla.','Set sail from Göcek, Bodrum, Fethiye and Marmaris. Find your boat, choose your route and plan your holiday meals together.')}</Text>
        <Pressable accessibilityRole="button" accessibilityState={{expanded}} onPress={()=>setExpanded(v=>!v)}><Text style={styles.readMore}>{expanded?t('Daha az göster ⌃','Read less ⌃'):t('Tümünü oku ⌄','Read more ⌄')}</Text></Pressable>
      </View>
    </ImageBackground>}
    <View style={[styles.searchCard,!onBack&&styles.overlap]}>
      <Text style={styles.searchTitle}>{t('Türkiye kıyılarında\ntekne ara','Find your boat\non Türkiye’s coast')}</Text>
      <Text style={styles.popularLabel}>{t('Popüler konumlar','Popular destinations')}</Text>
      <View style={styles.popularRow}>{locations.filter(p=>['Göcek','Bodrum','Fethiye','Marmaris'].includes(p)).map(place=><Pressable key={place} accessibilityRole="button" disabled={busy} onPress={()=>setLocation(place)}><Text style={[styles.popularLink,location===place&&{color:colors.brand,fontWeight:'800'}]}>{place}</Text></Pressable>)}</View>
      <Pressable accessibilityRole="button" accessibilityLabel={t('Lokasyon seç','Select location')} disabled={busy} onPress={()=>setLocationOpen(true)} style={styles.locationField}><View><Text style={styles.fieldLabel}>{t('LOKASYON','LOCATION')}</Text><Text style={styles.locationValue}>{location||t('Türkiye · Tüm konumlar','Türkiye · All destinations')}</Text></View><Text style={styles.chevron}>⌄</Text></Pressable>
      <View style={styles.dateRow}><View style={styles.dateCell}><DateField label={t('Giriş tarihi','Check-in')} minimum={today} value={start} change={next=>{setStart(next);if(end<=next)setEnd('');}} t={t} disabled={busy}/></View><View style={styles.dateCell}><DateField label={t('Çıkış tarihi','Check-out')} minimum={start?dayAfter(start,1):dayAfter(today,1)} value={end} change={setEnd} t={t} disabled={busy}/></View></View>
      <View style={styles.guestField}><Text style={styles.fieldLabel}>{t('MİSAFİR','GUESTS')}</Text><View style={styles.guestStepper}><Pressable accessibilityRole="button" accessibilityLabel={t('Misafir azalt','Fewer guests')} disabled={busy||Number(guestText)<=1} onPress={()=>setGuests(String(Math.max(1,Number(guestText)-1)))} style={styles.guestButton}><Text style={styles.guestSymbol}>−</Text></Pressable><Text style={styles.guestCount}>{guestText}</Text><Pressable accessibilityRole="button" accessibilityLabel={t('Misafir artır','More guests')} disabled={busy||Number(guestText)>=100} onPress={()=>setGuests(String(Math.min(100,Number(guestText)+1)))} style={styles.guestButton}><Text style={styles.guestSymbol}>+</Text></Pressable></View></View>
      {!!error&&<Message kind="error">{error}</Message>}
      <Pressable accessibilityRole="button" disabled={busy} onPress={search} style={[styles.searchButton,busy&&{opacity:.5}]}><Text style={styles.searchButtonText}>⌕  {t('Tekne ara','Search boats')}</Text></Pressable>
    </View>
    <Modal visible={locationOpen} transparent animationType="slide" onRequestClose={()=>setLocationOpen(false)}><Pressable style={styles.scrim} onPress={()=>setLocationOpen(false)}><View style={styles.sheet}><Text style={ui.heading}>{t('Nereye gitmek istersin?','Where would you like to go?')}</Text><ScrollView>{['',...locations].map(place=><Pressable key={place} accessibilityRole="button" accessibilityState={{selected:location===place}} onPress={()=>{setLocation(place);setLocationOpen(false);}} style={styles.locationOption}><Text style={[ui.body,location===place&&{color:colors.brand,fontWeight:'800'}]}>{place||t('Türkiye · Tüm konumlar','Türkiye · All destinations')}{location===place?'  ✓':''}</Text></Pressable>)}</ScrollView><Button kind="text" label={t('Kapat','Close')} onPress={()=>setLocationOpen(false)}/></View></Pressable></Modal>
  </>;
}

export function FeaturedBoats({items,english,t,choose,api}:{api:Api;items:FeaturedBoat[];english:boolean;t:Translate;choose:(boat:Boat)=>void}) {
 const [sort,setSort]=useState(false),[filterOpen,setFilterOpen]=useState(false),[filters,setFilters]=useState<Filters>({}),[filtered,setFiltered]=useState<FeaturedBoat[]|null>(null),[filterError,setFilterError]=useState('');
 const visibleItems=filtered??items;
 const ordered=sort?[...visibleItems].sort((a,b)=>Number(b.sponsored)-Number(a.sponsored)||a.boat.dailyPrice-b.boat.dailyPrice):visibleItems;
 if(!items.length)return null;
 return <View style={{gap:18,paddingTop:20}}><View style={{gap:8}}><Text style={ui.kicker}>{t('BİR SONRAKİ ROTAN','YOUR NEXT ESCAPE')}</Text><Text style={[ui.title,{fontSize:27}]}>{t('Öne çıkan tekneler','Featured boats')}</Text><Text style={ui.muted}>{t('Türkiye kıyılarından tatiline ilham veren tekneler.','Boats along Türkiye’s coast to inspire your next holiday.')}</Text></View><View style={ui.split}><Button kind="secondary" label={t('☷ Filtreler','☷ Filters')} onPress={()=>setFilterOpen(true)}/><Text style={ui.label}>{visibleItems.length}</Text><Button kind="secondary" label={sort?t('↑ Fiyata göre','↑ Price'):t('↕ Önerilen','↕ Recommended')} onPress={()=>setSort(v=>!v)}/></View>{ordered.map(({boat,sponsored})=><Pressable accessibilityRole="button" accessibilityLabel={boat.name+t(' detayını aç',' open details')} onPress={()=>choose(boat)} key={boat.id} style={{backgroundColor:'#fff',borderWidth:1,borderColor:colors.line,borderRadius:19,overflow:'hidden'}}><View><Image source={boat.imageUrl?{uri:boat.imageUrl}:hero} style={{height:210,width:'100%'}} resizeMode="cover"/>{sponsored&&<Text style={{position:'absolute',top:13,left:13,backgroundColor:colors.ink,color:'#fff',fontSize:11,fontWeight:'800',paddingVertical:7,paddingHorizontal:12,borderRadius:20}}>{t('SPONSORLU','SPONSORED')}</Text>}{!boat.imageUrl&&<Text style={{position:'absolute',bottom:10,right:10,color:'#fff',fontSize:10,backgroundColor:'#102b4e99',padding:5,borderRadius:5}}>{t('Temsili koy görseli','Illustrative bay image')}</Text>}</View><View style={{padding:17,gap:11}}><Text style={ui.kicker}>⌖ {boat.location}</Text><Text style={ui.heading}>{boat.name}</Text><View style={ui.row}><Text style={{backgroundColor:colors.pale,paddingHorizontal:12,paddingVertical:6,borderRadius:20,fontSize:12,color:colors.brand}}>{boat.capacity} {t('misafire kadar','guests max')}</Text></View><Text numberOfLines={2} style={ui.muted}>{boat.description}</Text></View><View style={{padding:17,backgroundColor:'#eff6f8',gap:12}}><View style={ui.split}><Text style={ui.muted}>{t('Günlük fiyat','Daily price')}</Text><Text style={ui.heading}>{currency(boat.dailyPrice,english)}</Text></View></View></Pressable>)}<BoatFilterSheet visible={filterOpen} initial={filters} api={api} t={t} close={()=>setFilterOpen(false)} apply={next=>{setFilterError('');void api<{items:Boat[]}>('/boats/search?'+filterParams(next)).then(result=>{setFilters(next);setFiltered(result.items.map(boat=>({boat,sponsored:items.find(i=>i.boat.id===boat.id)?.sponsored??false})));setFilterOpen(false);}).catch(()=>setFilterError(t('Filtreler uygulanamadı. Tekrar dene.','Could not apply filters. Try again.')));}}/>{!!filterError&&<Text style={ui.error}>{filterError}</Text>}<Text style={[ui.muted,{fontSize:12}]}>{t('Sponsorlu tekneler ücretli tanıtım alanlarında gösterilir. Sıralama müsaitlik garantisi vermez.','Sponsored boats appear in paid placements. Listings do not guarantee availability.')}</Text></View>;
}

export function Results({ boats, query, english, t, onEdit, onReserve,api,onFilter }: {
  api:Api;onFilter:(filters:Filters)=>void;
  boats:Boat[]; query:Search; english:boolean; t:Translate; onEdit:()=>void; onReserve:(boat:Boat)=>void;
}) {
  const [filterOpen,setFilterOpen]=useState(false);
  const nights=dayCount(query.start,query.end);
  return <>
    <View style={ui.split}>
      <Text style={[ui.title,{flex:1}]}>{query.location || t('Kiralık tekneler','Boats to rent')}</Text>
      <Button kind="secondary" label={t('Aramayı düzenle','Edit search')} onPress={onEdit}/>
    </View>
    <Button kind="secondary" label={t('☷ Filtreler','☷ Filters')} onPress={()=>setFilterOpen(true)}/><BoatFilterSheet visible={filterOpen} initial={query.filters??{}} query={query} api={api} t={t} close={()=>setFilterOpen(false)} apply={filters=>{setFilterOpen(false);onFilter(filters);}}/>
    <Text style={ui.muted}>{query.start} → {query.end} · {query.guests} {t('misafir','guests')} · {boats.length} {t('müsait tekne','available boats')}</Text>
    {!boats.length && <Card><Text style={ui.heading}>{t('Uygun tekne bulunamadı','No boats found')}</Text>
      <Text style={ui.muted}>{t('Konumu, tarihleri veya misafir sayısını değiştirip tekrar ara.','Try a different location, dates or guest count.')}</Text></Card>}
    {boats.map(boat=><Card key={boat.id}>
      {boat.imageUrl ? <Image source={{uri:boat.imageUrl}} style={styles.boatImage} resizeMode="cover"/>
        : <View style={styles.placeholder}><Text style={styles.sail}>⛵</Text></View>}
      <Text style={ui.kicker}>{boat.location}</Text><Text style={ui.heading}>{boat.name}</Text>
      <Text style={ui.muted}>{boat.capacity} {t('misafire kadar','guests max')} · {boat.description}</Text>
      <Text style={ui.body}>{currency(boat.dailyPrice,english)} / {t('gece','night')}</Text>
      <Text style={ui.heading}>{currency(nights*boat.dailyPrice,english)} · {nights} {t('gece toplamı','night total')}</Text>
      <Button label={t('Rezervasyon yap','Reserve')} onPress={()=>onReserve(boat)}/>
    </Card>)}
  </>;
}

export function Trips({ bookings, names, planFor, canManage, busy, english, t, pay, cancel, openPlan }: {
  bookings:Booking[];names:Record<string,string>;planFor:(booking:Booking)=>boolean;busy:boolean;english:boolean;t:Translate;
  canManage:(booking:Booking)=>boolean; pay:(booking:Booking)=>void;cancel:(booking:Booking)=>void;openPlan:(booking:Booking)=>void;
}) {
  return <>
    <Text style={ui.title}>{t('Rezervasyonlarım','My bookings')}</Text>
    {!bookings.length&&<Text style={ui.muted}>{t('Henüz rezervasyonun yok.','You have no reservations yet.')}</Text>}
    {bookings.map(booking=><Card key={booking.id}>
      <Text style={ui.heading}>{names[booking.boatId] || t('Tekne rezervasyonu','Boat reservation')}</Text>
      {!canManage(booking)&&<Text style={ui.kicker}>{t('Paylaşılan rezervasyon','Shared reservation')}</Text>}
      <Text style={ui.body}>{booking.start} → {booking.end} · {booking.guests} {t('misafir','guests')}</Text>
      <Text style={ui.muted}>{currency(booking.total,english)} · {booking.status==='Cancelled' ? t('İptal edildi','Cancelled') :
        bookingPaid(booking) ? (booking.paymentStatus==='NotRequired'?t('Tekne sahibi rezervasyonu · ödeme gerekmiyor','Owner reservation · no payment required'):t('Demo ödeme tamamlandı','Demo payment complete')) : t('Ödeme bekleniyor','Awaiting payment')}</Text>
      {booking.status!=='Cancelled' && <>
        {bookingPaid(booking) ? <Button disabled={busy} label={planFor(booking) ? t('Tatil planını aç','Open trip plan') : t('Tatil planı oluştur','Create trip plan')} onPress={()=>openPlan(booking)}/>
          : canManage(booking)&&<Button disabled={busy} label={t('Rezervasyon için demo ödeme','Demo reservation payment')} onPress={()=>pay(booking)}/>}
        {canManage(booking)&&<Button kind="text" disabled={busy} label={bookingPaid(booking)?t('Demo iade ve iptal','Demo refund and cancel'):t('Rezervasyonu iptal et','Cancel reservation')} onPress={()=>cancel(booking)}/>}
      </>}
    </Card>)}
  </>;
}

const styles=StyleSheet.create({
  hero:{height:375,overflow:'hidden',marginHorizontal:-18,marginTop:-18,backgroundColor:'#123d40'},
  heroCopy:{flex:1,paddingHorizontal:25,paddingTop:35,paddingBottom:100,backgroundColor:'#062a426b',alignItems:'center',gap:14},
  heroKicker:{color:'#b9f5ed',fontWeight:'800',fontSize:10,letterSpacing:1.7,textAlign:'center'},
  heroTitle:{color:'#fff',fontWeight:'800',fontSize:32,letterSpacing:-.7,lineHeight:39,textAlign:'center'},
  heroText:{color:'#fff',fontSize:15,lineHeight:23,textAlign:'center'},
  readMore:{color:'#fff',fontWeight:'700',fontSize:14,textDecorationLine:'underline',padding:4},
  searchCard:{backgroundColor:'#fff',borderRadius:22,padding:20,gap:14,borderWidth:1,borderColor:colors.line,shadowColor:'#102b4e',shadowOpacity:.08,shadowRadius:16,shadowOffset:{width:0,height:5},elevation:3},
  overlap:{marginTop:-86},searchTitle:{fontSize:25,fontWeight:'700',lineHeight:32,color:colors.ink,letterSpacing:-.4},popularLabel:{fontSize:13,color:colors.muted,fontWeight:'600',marginBottom:-8},popularRow:{flexDirection:'row',flexWrap:'wrap',gap:10},popularLink:{fontSize:13,color:colors.muted,textDecorationLine:'underline'},
  locationField:{minHeight:77,borderWidth:1,borderColor:'#cbdce4',borderRadius:14,padding:15,flexDirection:'row',alignItems:'center',justifyContent:'space-between'},fieldLabel:{fontSize:10,fontWeight:'800',letterSpacing:1,color:colors.muted},locationValue:{fontSize:16,color:colors.ink,marginTop:7},chevron:{fontSize:22,color:colors.brand},
  dateInput:{minHeight:82,borderWidth:1,borderColor:'#cbdce4',borderRadius:14,padding:12,justifyContent:'center',gap:10},dateValue:{fontSize:14,color:colors.ink,fontWeight:'600'},calendarGrid:{flexDirection:'row',flexWrap:'wrap'},calendarDay:{width:'14.2857%',height:44,alignItems:'center',justifyContent:'center',borderRadius:10},weekday:{width:'14.2857%',textAlign:'center',fontSize:11,color:colors.muted,paddingVertical:8},
  dateRow:{flexDirection:'row',gap:10},dateCell:{flex:1,minWidth:0},guestField:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',borderWidth:1,borderColor:'#cbdce4',borderRadius:14,padding:12},guestStepper:{flexDirection:'row',gap:12,alignItems:'center'},guestButton:{width:34,height:34,backgroundColor:colors.pale,borderRadius:10,alignItems:'center',justifyContent:'center'},guestSymbol:{color:colors.brand,fontSize:22},guestCount:{fontSize:16,fontWeight:'700',color:colors.ink,minWidth:20,textAlign:'center'},searchButton:{backgroundColor:colors.brand,borderRadius:14,paddingVertical:17,alignItems:'center'},searchButtonText:{color:'#fff',fontSize:18,fontWeight:'800'},scrim:{flex:1,backgroundColor:'#102b4e66',justifyContent:'flex-end'},sheet:{backgroundColor:'#fff',borderTopLeftRadius:24,borderTopRightRadius:24,padding:24,maxHeight:'75%',gap:12},locationOption:{paddingVertical:15,borderBottomWidth:1,borderColor:colors.line},
  boatImage:{height:180,width:'100%',borderRadius:10,backgroundColor:colors.pale},
  placeholder:{height:96,borderRadius:10,alignItems:'center',justifyContent:'center',backgroundColor:colors.pale},
  sail:{fontSize:37},
});
