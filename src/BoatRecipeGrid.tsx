import {useState} from 'react';
import {Image,Pressable,StyleSheet,Text,View} from 'react-native';
import {Sheet} from './ManagementUI';
import {ingredientName,quantity,type Recipe,type Translate} from './models';
import {colors,ui} from './ui';
function tile(name:string):number|null {
 const n=name.toLocaleLowerCase('tr');
 if(/menemen/.test(n))return 0;
 if(/sahanda|sunny/.test(n))return 1;
 if(/omlet|omelette/.test(n))return 2;
 if(/tavuk|chicken/.test(n))return 3;
 if(/pilav|rice/.test(n))return 4;
 if(/makarna|pasta/.test(n))return 5;
 if(/salata|salad/.test(n))return 6;
 if(/cacık|cacik/.test(n))return 7;
 return null;
}
function RecipePhoto({recipe,hero=false}:{recipe:Recipe;hero?:boolean}) {
 const [size,setSize]=useState({width:0,height:0}),[failed,setFailed]=useState(false);
 const index=tile(recipe.name),cell=Math.max(size.width,size.height);
 return <View style={hero?s.hero:s.photo} onLayout={e=>{const {width,height}=e.nativeEvent.layout;setSize(old=>old.width===width&&old.height===height?old:{width,height});}}>{recipe.imageUrl&&!failed?<Image source={{uri:recipe.imageUrl}} onError={()=>setFailed(true)} accessibilityLabel={recipe.name} style={StyleSheet.absoluteFill} resizeMode="cover"/>:index!==null?<Image source={require('../assets/dish-atlas.png')} accessible={false} style={{position:'absolute',width:cell*2,height:cell*4,left:-(index%2)*cell+(size.width-cell)/2,top:-Math.floor(index/2)*cell+(size.height-cell)/2}} resizeMode="stretch"/>:<View style={s.noPhoto}><Text style={{fontSize:42,color:colors.brand}}>♨</Text><Text style={ui.muted}>Tarif görseli yok</Text></View>}{!recipe.imageUrl&&index!==null&&hero&&<Text style={s.representative}>Temsili sunum</Text>}</View>;
}
export function BoatRecipeGrid({recipes,selected,toggle,busy,t}:{recipes:Recipe[];selected:string[];toggle:(id:string)=>void;busy:boolean;t:Translate}) {
 const [detail,setDetail]=useState<Recipe|null>(null);
 return <><Text style={ui.muted}>Checkbox ile yemekleri seçin; menüyü güncellemek için aşağıdaki kaydet butonunu kullanın. Tarifi görmek için görsele dokunun.</Text><View style={s.grid}>{recipes.map(recipe=>{const checked=selected.includes(recipe.id),name=t(recipe.name,recipe.nameEn);return <View key={recipe.id} style={[s.card,checked&&s.selected]}><Pressable accessibilityRole="button" accessibilityLabel={name+' tarifini görüntüle'} onPress={()=>setDetail(recipe)} style={s.recipeButton}><RecipePhoto recipe={recipe}/><Text style={s.name}>{name}</Text><Text style={s.link}>Tarifi incele ›</Text></Pressable><Pressable accessibilityRole="checkbox" accessibilityLabel={name+' menü seçimi'} accessibilityState={{checked,disabled:busy}} aria-checked={checked} aria-disabled={busy} disabled={busy} onPress={()=>toggle(recipe.id)} hitSlop={5} style={[s.checkbox,checked&&s.checked,busy&&{opacity:.5}]}><Text style={s.checkmark}>{checked?'✓':''}</Text></Pressable></View>;})}</View>{!recipes.length&&<Text style={ui.notice}>Aramanıza uygun yemek bulunamadı.</Text>}{detail&&<Sheet title="Yemek tarifi" close={()=>setDetail(null)}><RecipePhoto recipe={detail} hero/><Text style={ui.title}>{t(detail.name,detail.nameEn)}</Text><View style={s.servings}><Text style={ui.label}>{detail.servings??1} kişilik tarif</Text><Text style={ui.muted}>{selected.includes(detail.id)?'✓ Tekne menüsünde':'Tekne menüsünde seçili değil'}</Text></View><View style={ui.card}><Text style={ui.heading}>Malzemeler</Text>{detail.ingredients?.length?detail.ingredients.map((i,index)=><View key={i.productGroupId+':'+index} style={s.ingredient}><Text style={[ui.body,{flex:1}]}>{ingredientName(i.name,t)}</Text><Text style={ui.label}>{quantity(i.quantity,i.unit,t)}</Text></View>):<Text style={ui.muted}>Bu tarif için malzeme bilgisi henüz eklenmemiş.</Text>}</View><View style={ui.card}><Text style={ui.heading}>Hazırlanışı</Text><Text style={ui.body}>{detail.instructions?.trim()||'Bu tarifin hazırlanış açıklaması henüz eklenmemiş.'}</Text></View></Sheet>}</>;
}
const s=StyleSheet.create({
 grid:{flexDirection:'row',flexWrap:'wrap',justifyContent:'space-between',rowGap:12},
 card:{width:'48%',minWidth:0,backgroundColor:'#fff',borderWidth:1,borderColor:colors.line,borderRadius:16,overflow:'hidden'},
 selected:{borderColor:colors.brand,borderWidth:2},
 recipeButton:{paddingBottom:12,gap:7},
 photo:{width:'100%',aspectRatio:1,overflow:'hidden',backgroundColor:colors.pale},
 hero:{width:'100%',height:230,borderRadius:18,overflow:'hidden',backgroundColor:colors.pale},
 noPhoto:{flex:1,alignItems:'center',justifyContent:'center',padding:10,gap:8},
 name:{fontSize:14,lineHeight:20,fontWeight:'800',color:colors.ink,paddingHorizontal:10},
 link:{fontSize:11,lineHeight:16,color:colors.brand,paddingHorizontal:10,fontWeight:'600'},
 checkbox:{position:'absolute',top:8,right:8,width:32,height:32,borderRadius:9,borderWidth:2,borderColor:colors.ink,backgroundColor:'#fff',alignItems:'center',justifyContent:'center'},
 checked:{backgroundColor:colors.ink,borderColor:colors.ink},
 checkmark:{fontSize:21,lineHeight:24,fontWeight:'800',color:'#fff'},
 servings:{padding:14,borderRadius:14,backgroundColor:colors.pale,gap:6},
 ingredient:{flexDirection:'row',alignItems:'flex-start',gap:10,borderTopWidth:1,borderColor:colors.line,paddingTop:10},
 representative:{position:'absolute',bottom:10,right:10,paddingHorizontal:8,paddingVertical:4,borderRadius:8,backgroundColor:'#ffffffdd',fontSize:10,color:colors.muted}
});
