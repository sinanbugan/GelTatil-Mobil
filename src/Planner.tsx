import {MealPlanView} from './MealPlanView';
import { Storefront } from './Storefront';
import { useEffect, useState } from 'react';
import { BackHandler, ScrollView, Text, View } from 'react-native';
import { currency, dateTime, formatDay, todayInTurkey, dayAfter, ingredientName, quantity, type Booking, type CartStatus, type Catalog, type Comparison, type Draft, type Ingredient, type Invitation, type Meal, type Plan, type PlanAccess, type Recipe, type SavedCart, type PaymentMethod, type Slot, type Translate } from './models';
import { Button, Card, Field, Message, colors, ui } from './ui';
export type PlanDetails = {plan:Plan;booking:Booking;meals:Meal[];ingredients:Ingredient[];status:CartStatus|null;availableRecipes:Recipe[];access:PlanAccess;draft:Draft|null;invitations:Invitation[]};
export type Api = <T>(path:string,method?:string,body?:unknown)=>Promise<T>;
type Props={onNavigate?:()=>void;details:PlanDetails;recipes:Recipe[];english:boolean;busy:boolean;t:Translate;api:Api;userId:string;cartRequest:number;onCount:(count:number)=>void;run:(op:()=>Promise<void>)=>Promise<void>;reload:()=>Promise<void>;close:()=>void};
export function Planner({onNavigate,details,recipes,english,busy,t,api,userId,cartRequest,onCount,run,reload,close}:Props){
 const {plan,booking,meals,ingredients,access}=details;
 const path='/plans/'+plan.id;
 const [mode,setMode]=useState<'plan'|'recipes'|'ingredients'|'sharing'|'store'|'cart'|'checkout'>('plan');
 useEffect(()=>{onNavigate?.();},[mode]);
 useEffect(()=>{if(mode==='plan')return;const listener=BackHandler.addEventListener('hardwareBackPress',()=>{setMode(mode==='checkout'?'cart':mode==='store'?'ingredients':'plan');return true;});return()=>listener.remove();},[mode]);
 const [day,setDay]=useState(todayInTurkey()>=booking.start&&todayInTurkey()<=booking.end?todayInTurkey():booking.start),[slot,setSlot]=useState<Slot>('Breakfast'),[recipeId,setRecipeId]=useState('');
 const [catalog,setCatalog]=useState<Catalog|null>(details.draft?.catalog??null);
 const [packs,setPacks]=useState<Record<string,number>>(details.draft?.packs??{});
 const [status,setStatus]=useState(details.status),[category,setCategory]=useState<number|null>(null);
 const [comparison,setComparison]=useState<Comparison|null>(null),[saved,setSaved]=useState<SavedCart|null>(details.status?.cart??null);
 const [method,setMethod]=useState<PaymentMethod>('Card'),[code,setCode]=useState(''),[added,setAdded]=useState('');
 const [cardName,setCardName]=useState('DEMO KULLANICI'),[cardNumber,setCardNumber]=useState('4111 1111 1111 1111'),[expiry,setExpiry]=useState('12/30'),[cvv,setCvv]=useState('123');
 useEffect(()=>{setStatus(details.status);if(details.status?.cart)setSaved(details.status.cart);},[details.status]);
 useEffect(()=>{if(mode==='plan'){setPacks(details.draft?.packs??{});setCatalog(details.draft?.catalog??null);}},[details.draft]);
 const count=Object.values(packs).reduce((sum,n)=>sum+n,0);
 useEffect(()=>onCount(saved?.paidAt?0:count),[count,saved?.paidAt,onCount]);
 useEffect(()=>{if(cartRequest&&access.canShop)openStore('cart');},[cartRequest]);
 const slots:Record<Slot,string>={Breakfast:t('Kahvaltı','Breakfast'),Lunch:t('Öğle','Lunch'),Dinner:t('Akşam','Dinner')};
 async function refreshStatus(){const next=await api<CartStatus>(path+'/store/cart-status');setStatus(next);return next;}
 function openStore(nextMode:'store'|'cart') {void run(async()=>{
  const next=await api<Catalog>(path+'/store');const draft=await api<Draft|null>(path+'/store/draft');
  setCatalog(next);setPacks(draft?.packs??{});await refreshStatus();setMode(nextMode);setCategory(null);setAdded('');
 });}
 function changePack(id:string,delta:number){void run(async()=>{
  if(!status?.canEdit)return;
  const next={...packs,[id]:Math.max(0,Math.min(999,(packs[id]??0)+delta))};
  await api(path+'/store/draft','PUT',{items:Object.entries(next).filter(([,n])=>n>0).map(([productId,packs])=>({productId,packs}))});
  setPacks(next);setComparison(null);if(delta>0)setAdded(t('Ürün sepetine eklendi.','Added to your cart.'));
 });}
 function mealChange(verb:string,suffix:string,body?:unknown){void run(async()=>{await api(path+'/meals'+suffix,verb,body);await reload();});}
 async function checkout(){const cart=await api<SavedCart>(path+'/store/cart/confirm','POST',{items:selected.map(p=>({productId:p.id,packs:packs[p.id]}))});setSaved(cart);await refreshStatus();setMode('checkout');}
 const selected=(catalog?.products??[]).filter(p=>packs[p.id]>0);
 const total=selected.reduce((sum,p)=>sum+p.price*packs[p.id],0);
 function summary(amount:number,action:()=>void,label:string,disabled=false){return <Card><Text style={ui.heading}>{t('Sipariş özeti','Order summary')}</Text><View style={ui.split}><Text style={ui.body}>{t('Ürünler toplamı','Subtotal')}</Text><Text style={ui.label}>{currency(amount,english)}</Text></View><View style={[ui.split,ui.divider]}><Text style={ui.label}>{t('Ödenecek tutar','Total')}</Text><Text style={ui.heading}>{currency(amount,english)}</Text></View><Button label={label} onPress={action} disabled={busy||disabled}/></Card>;}
 if(mode==='checkout'&&saved){
  if(saved.paidAt)return <Card><Text style={[ui.title,{color:colors.brand}]}>✓ {t('Demo ödeme tamamlandı','Demo payment complete')}</Text><Text style={ui.heading}>{currency(saved.total,english)}</Text><Text style={ui.muted}>{dateTime(saved.paidAt)}</Text><Button label={t('Plana dön','Back to plan')} onPress={()=>{setMode('plan');void run(reload);}}/></Card>;
  return <><Button kind="text" label={t('‹ Sepete dön','‹ Back to cart')} disabled={busy} onPress={()=>setMode('cart')}/><Text style={ui.title}>{t('Ödeme','Payment')}</Text><Card><Text style={ui.heading}>{t('Ödeme yöntemi','Payment method')}</Text><View style={ui.row}>{(['Cash','Card','Transfer'] as PaymentMethod[]).map(m=><Button key={m} label={m==='Card'?t('Kart','Card'):m==='Cash'?t('Nakit','Cash'):t('Havale','Transfer')} kind={m===method?'primary':'secondary'} onPress={()=>setMethod(m)} disabled={busy}/>)}</View><Text style={ui.muted}>{t('Demo ödeme. Örnek kart bilgilerini kullanabilirsin.','Demo payment. Use sample card details.')}</Text>{method==='Card'&&<><Field label={t('Kart üzerindeki ad','Name on card')} value={cardName} onChangeText={setCardName}/><Field label={t('Kart numarası','Card number')} value={cardNumber} onChangeText={setCardNumber} keyboardType="number-pad" maxLength={23}/><View style={ui.split}><View style={{flex:1}}><Field label={t('Son kullanma','Expiry')} value={expiry} onChangeText={setExpiry} maxLength={5}/></View><View style={{flex:1}}><Field label="CVV" value={cvv} onChangeText={setCvv} keyboardType="number-pad" maxLength={4}/></View></View></>}{method==='Transfer'&&<View style={{minHeight:100,borderWidth:1,borderColor:colors.line,borderRadius:12}}/>}{!saved.comparison.complete&&<Message kind="warning">{t('Bazı malzemeler eksik. Yine de ödeme yapabilirsin.','Some ingredients are missing. You can still pay.')}</Message>}{status&&!status.canPay&&<Message>{Date.parse(status.now)<Date.parse(status.opensAt)?t('Ödeme başlangıcı: ','Payment opens: ')+dateTime(status.opensAt):t('Ödeme süresi doldu.','Payment window closed.')}</Message>}<Text style={ui.muted}>{t('Son ödeme · Türkiye saati','Payment deadline · Türkiye time')} {status&&dateTime(status.closesAt)}</Text></Card>{summary(saved.total,()=>void run(async()=>{if(method==='Card'&&(!cardName.trim()||!cardNumber.trim()||!expiry.trim()||!cvv.trim()))throw Error(t('Kart alanlarını doldur.','Complete the card fields.'));const paid=await api<SavedCart>(path+'/store/confirmed-cart/pay','POST',{savedAt:saved.confirmedAt,method});setSaved(paid);await refreshStatus();}),t('Demo ödeme yap','Pay in demo'),!status?.canPay)}</>;
 }
 if(mode==='store')return <Storefront products={catalog?.products??[]} ingredients={ingredients} packs={packs} busy={busy} canEdit={!!status?.canEdit} english={english} t={t} back={()=>{setMode('ingredients');void run(reload);}} cart={()=>setMode('cart')} checkout={()=>void run(checkout)} change={changePack}/>;
 if(mode==='cart')return <>
  <View style={ui.split}><Button kind="text" label={t('‹ Plana dön','‹ Back to plan')} onPress={()=>{setMode('plan');void run(reload);}}/><Button kind="secondary" label={mode==='cart'?t('Ürünler','Products'):t('Sepet','Cart')+' ('+count+')'} onPress={()=>setMode(mode==='cart'?'store':'cart')}/></View>
  <Text style={ui.title}>{t('Sepetim','My cart')}</Text>
  {selected.map(product=>{
   const required=ingredients.filter(i=>i.productGroupId===product.productGroupId&&i.unit===product.unit).reduce((sum,i)=>sum+i.quantity,0);
   const inCart=selected.filter(p=>p.productGroupId===product.productGroupId&&p.unit===product.unit).reduce((sum,p)=>sum+p.packQuantity*packs[p.id],0);
   const remaining=Math.max(0,Math.round((required-inCart)*100)/100),recommended=Math.ceil(remaining/product.packQuantity);
   return <Card key={product.id}>{false&&recommended>0&&<Text style={{backgroundColor:'#bc2439',color:'white',padding:9,borderRadius:9,fontWeight:'700'}}>★ {recommended} {t('paket önerilir','packs recommended')}</Text>}<View style={ui.split}><View style={{flex:1}}><Text style={ui.heading}>{product.name}</Text><Text style={ui.muted}>{product.brandName} · {quantity(product.packQuantity,product.unit,t)}</Text><Text style={ui.label}>{currency(product.price*packs[product.id],english)}</Text></View><View style={ui.row}>{packs[product.id]>0?<><Button kind="secondary" label={packs[product.id]===1?'⌫':'−'} disabled={busy||!status?.canEdit} onPress={()=>changePack(product.id,-1)}/><Text style={ui.label}>{packs[product.id]}</Text><Button kind="secondary" label="+" disabled={busy||!status?.canEdit||packs[product.id]>=999} onPress={()=>changePack(product.id,1)}/></>:<Button label={t('Sepete ekle','Add')} disabled={busy||!status?.canEdit} onPress={()=>changePack(product.id,1)}/>}</View></View>{false&&recommended>0&&<Text style={[ui.label,{color:colors.brand}]}>{t('Plan için eksik','Still needed')} · {quantity(remaining,product.unit,t)}</Text>}</Card>;
  })}
  {mode==='cart'&&<>{!selected.length&&<Message>{t('Sepetin boş.','Your cart is empty.')}</Message>}<Button kind="text" label={t('Planla karşılaştır','Compare with plan')} disabled={busy} onPress={()=>void run(async()=>setComparison(await api<Comparison>(path+'/store/cart/check','POST',{items:selected.map(p=>({productId:p.id,packs:packs[p.id]}))})))}/>{comparison&&comparison.rows.map(row=><Text key={row.productGroupId+row.productId+row.unit} style={ui.body}>{ingredientName(row.name,t)} · {t('Eksik','Missing')} {quantity(row.missing,row.unit,t)}</Text>)}{summary(total,()=>void run(checkout),t('Alışverişi tamamla','Checkout'),!count||!status?.canEdit)}<Button kind="text" label={t('Sepeti boşalt','Empty cart')} disabled={busy||!status?.canEdit||!count} onPress={()=>void run(async()=>{await api(path+'/store/draft','PUT',{items:[]});setPacks({});setComparison(null);})}/></>}
 </>;
 function changeDish(id:string,delta:number){
  const entries=meals.filter(m=>m.day===day&&m.slot===slot&&m.recipeId===id);
  const removable=access.canRemoveMeals?entries[entries.length-1]:entries.filter(m=>m.addedByUserId===userId).at(-1);
  if(delta>0)mealChange('POST','',{day,slot,recipeId:id});
  else if(removable)mealChange('DELETE','/'+removable.id);
 }
 if(mode==='sharing')return <><Button kind="text" label={t('‹ Yemek planına dön','‹ Back to meal plan')} onPress={()=>setMode('plan')}/>
  {(access.canShare||details.invitations.length>0)&&<Card><Text style={ui.heading}>{t('Birlikte yemek planla','Plan together')}</Text>{access.canShare&&<><Field label={t('Kullanıcı kodu','User code')} value={code} onChangeText={v=>setCode(v.toUpperCase())} autoCapitalize="characters" placeholder="EG980013"/><Button label={t('Davet gönder','Invite')} disabled={busy||!code.trim()} onPress={()=>void run(async()=>{await api(path+'/invitations','POST',{code});setCode('');await reload();})}/></>}{details.invitations.map(invite=><View key={invite.id} style={ui.divider}><Text style={ui.label}>{invite.recipientName} · {invite.recipientCode}</Text><Text style={ui.muted}>{invite.status}</Text>{(invite.status==='Pending'||invite.status==='Accepted')&&<Button label={t('Paylaşımı kapat','Revoke access')} kind="text" disabled={busy} onPress={()=>void run(async()=>{await api(path+'/invitations/'+invite.id+'/revoke','POST',{});await reload();})}/>}</View>)}</Card>}</>;
 if(mode==='ingredients')return <><Button kind="text" label={t('‹ Yemek planına dön','‹ Back to meal plan')} onPress={()=>setMode('plan')}/><Text style={ui.title}>{t('Malzeme listesi','Ingredient list')}</Text><Text style={ui.muted}>{formatDay(booking.start)} → {formatDay(booking.end)}</Text><Text style={ui.muted}>{access.canShop?t('Planındaki tüm öğünler için gerekenleri sepetinle karşılaştır. Ardından marketten eksiklerini tamamla.','Compare ingredients for all meals with your cart, then shop for what is missing.'):t('Planındaki tüm öğünler için gereken malzemeler.','Ingredients for every meal in the plan.')}</Text>
  <Card><Text style={ui.heading}>{t('Planın malzemeleri','Plan ingredients')}</Text><View style={ui.split}><Text style={[ui.label,{flex:2}]}>{t('Planda','Required')}</Text>{access.canShop&&<><Text style={[ui.label,{flex:1}]}>{t('Sepette','In cart')}</Text><Text style={[ui.label,{flex:1}]}>{t('Eksik','Missing')}</Text></>}</View>{ingredients.map(item=>{
   const current=(details.draft?.catalog.products??[]).filter(p=>p.productGroupId===item.productGroupId&&p.unit===item.unit).reduce((sum,p)=>sum+p.packQuantity*(details.draft?.packs[p.id]??0),0);
   const paid=status?.cart?.paidAt?status.cart.comparison.rows.find(r=>r.productGroupId===item.productGroupId&&r.unit===item.unit)?.inCart:undefined;
   const n=paid??current;
   return <View key={item.productGroupId+item.unit} style={[ui.split,ui.divider]}><View style={{flex:2}}><Text style={ui.label}>{ingredientName(item.name,t)}</Text><Text style={ui.muted}>{quantity(item.quantity,item.unit,t)}</Text></View>{access.canShop&&<><Text style={[ui.body,{flex:1}]}>{quantity(n,item.unit,t)}</Text><Text style={[ui.body,{flex:1,color:item.quantity>n?'#b42338':colors.brand}]}>{quantity(Math.max(0,item.quantity-n),item.unit,t)}</Text></>}</View>;
  })}{access.canShop&&<Button label={t('Ürünleri gör','Browse products')} disabled={busy||!ingredients.length} onPress={()=>openStore('store')}/>}</Card>
</>;
 return <MealPlanView booking={booking} day={day} slot={slot} setDay={setDay} setSlot={setSlot} meals={meals} recipes={recipes} available={details.availableRecipes} userId={userId} canEdit={access.canAddMeals} canRemoveAll={access.canRemoveMeals} busy={busy} selecting={mode==='recipes'} t={t} onSelect={()=>setMode('recipes')} onBack={()=>setMode('plan')} close={close} change={changeDish} ingredients={()=>setMode('ingredients')} hasIngredients={ingredients.length>0} share={access.canShare||details.invitations.length?()=>setMode('sharing'):undefined}/>;
}
