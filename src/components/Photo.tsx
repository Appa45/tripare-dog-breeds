import React,{useEffect,useState} from 'react';
import {View,Text,Image} from 'react-native';
import {useColors} from '../ui/theme';
export default function Photo({uri,height=72,width='100%'}:{uri:string;height?:number;width?:number|'100%'}){const c=useColors();const [failed,setFailed]=useState(false);useEffect(()=>setFailed(false),[uri]);return <View style={{height,width,borderRadius:14,overflow:'hidden',backgroundColor:c.soft,alignItems:'center',justifyContent:'center'}}>{uri&&!failed?<Image source={{uri}} onError={()=>setFailed(true)} style={{width:'100%',height:'100%'}} resizeMode="cover"/>:<Text style={{fontSize:height>100?70:28}}>🐕</Text>}</View>}
