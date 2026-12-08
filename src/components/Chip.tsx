import React from 'react';
import {Pressable,Text} from 'react-native';
import {s} from '../ui/styles';
import {useColors} from '../ui/theme';
export default function Chip({title,active=false,onPress}:{title:string;active?:boolean;onPress:()=>void}){const c=useColors();return <Pressable accessibilityRole="button" accessibilityState={{selected:active}} onPress={onPress} style={[s.chip,{backgroundColor:active?c.soft:c.card,borderColor:active?c.primary:c.border}]}><Text style={{color:active?c.primary:c.text,fontWeight:'600',fontSize:13}}>{title}</Text></Pressable>}
