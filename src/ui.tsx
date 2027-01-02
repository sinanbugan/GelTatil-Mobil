import { ActivityIndicator, Pressable, StyleSheet, Text, TextInput, View, type TextInputProps } from 'react-native';
import type { ReactNode } from 'react';

export const colors = { ink:'#102b4e', brand:'#007f83', muted:'#5c7188', paper:'#f5fafb', line:'#dce9ef', pale:'#e3f8f7', warning:'#77500e' };
export const ui = StyleSheet.create({
  root:{flex:1,backgroundColor:colors.paper}, page:{width:'100%',maxWidth:700,alignSelf:'center',padding:18,paddingBottom:42,gap:16},
  header:{paddingHorizontal:18,paddingVertical:10,flexDirection:'row',alignItems:'center',justifyContent:'space-between',gap:12,backgroundColor:'#fff',borderBottomWidth:1,borderColor:colors.line},
  logo:{fontSize:22,fontWeight:'800',color:colors.ink,letterSpacing:-.8},
  tabbar:{paddingHorizontal:12,paddingVertical:8,flexDirection:'row',justifyContent:'center',gap:5,backgroundColor:'#fff',borderBottomWidth:1,borderColor:colors.line},
  title:{fontSize:29,fontWeight:'800',letterSpacing:-.65,color:colors.ink}, heading:{fontSize:20,fontWeight:'800',color:colors.ink},
  body:{fontSize:15,lineHeight:22,color:colors.ink}, muted:{fontSize:14,lineHeight:20,color:colors.muted},
  kicker:{fontSize:11,letterSpacing:1.8,fontWeight:'800',color:colors.brand},
  row:{flexDirection:'row',alignItems:'center',flexWrap:'wrap',gap:9}, split:{flexDirection:'row',justifyContent:'space-between',alignItems:'center',gap:12},
  card:{backgroundColor:'#fff',borderWidth:1,borderColor:colors.line,borderRadius:17,padding:16,gap:11},
  field:{gap:5}, label:{color:colors.ink,fontSize:13,fontWeight:'700'},
  input:{minHeight:48,paddingHorizontal:13,paddingVertical:10,borderWidth:1,borderColor:'#bcd5cc',backgroundColor:'#fff',borderRadius:10,color:colors.ink,fontSize:16},
  button:{minHeight:46,paddingHorizontal:15,paddingVertical:10,borderRadius:11,alignItems:'center',justifyContent:'center',backgroundColor:colors.ink},
  secondary:{backgroundColor:colors.pale}, textButton:{backgroundColor:'transparent',paddingHorizontal:9},
  buttonText:{fontWeight:'800',fontSize:14,color:'#fff',textAlign:'center'}, secondaryText:{color:colors.brand},
  disabled:{opacity:.47}, error:{color:'#8a2534',backgroundColor:'#fbe8e9',padding:12,borderRadius:10},
  notice:{color:'#007f83',backgroundColor:'#e3f8f7',padding:12,borderRadius:10},
  warning:{color:colors.warning,backgroundColor:'#fff2d6',padding:12,borderRadius:10},
  divider:{borderTopWidth:1,borderColor:colors.line,paddingTop:10}
});
export function Button({ label, onPress, disabled = false, compact = false, kind = 'primary' }: {
  label: string; onPress: () => void; disabled?: boolean; compact?: boolean; kind?: 'primary'|'secondary'|'text'|'danger';
}) {
  return <Pressable accessibilityRole="button" accessibilityState={{disabled}} disabled={disabled} onPress={onPress}
    style={({pressed})=>[ui.button,compact&&{paddingHorizontal:9},kind==='secondary'&&ui.secondary,kind==='danger'&&{backgroundColor:'#a52d42'},kind==='text'&&ui.textButton,(disabled||pressed)&&ui.disabled]}>
    <Text style={[ui.buttonText,kind!=='primary'&&kind!=='danger'&&ui.secondaryText]}>{label}</Text>
  </Pressable>;
}
export function Field({ label, ...props }: TextInputProps & { label: string }) {
  return <View style={ui.field}><Text style={ui.label}>{label}</Text><TextInput accessibilityLabel={label}
    placeholderTextColor={colors.muted} style={ui.input} {...props}/></View>;
}
export function Card({ children }: {children:ReactNode}) { return <View style={ui.card}>{children}</View>; }
export function Message({ children, kind = 'notice' }: {children:ReactNode;kind?:'notice'|'warning'|'error'}) {
  return <Text accessibilityRole={kind==='error'?'alert':undefined} style={[ui.body,ui[kind]]}>{children}</Text>;
}
export function Loading() { return <ActivityIndicator accessibilityLabel="Loading" color={colors.brand}/>; }
