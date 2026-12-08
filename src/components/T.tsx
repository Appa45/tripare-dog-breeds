import React from 'react';
import {Text} from 'react-native';
import {useColors} from '../ui/theme';
export default function T({children,small=false,bold=false}:{children:React.ReactNode;small?:boolean;bold?:boolean}){const c=useColors();return <Text style={{color:small?c.muted:c.text,fontSize:small?12:15,fontWeight:bold?'700':'400'}}>{children}</Text>}
