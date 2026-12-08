import React from 'react';
import {Pressable,Text} from 'react-native';
import {s} from '../ui/styles';
export default function Button({title,onPress}:{title:string;onPress:()=>void}){return <Pressable accessibilityRole="button" onPress={onPress} style={s.button}><Text style={{color:'#fff',fontWeight:'800',fontSize:16}}>{title}</Text></Pressable>}
