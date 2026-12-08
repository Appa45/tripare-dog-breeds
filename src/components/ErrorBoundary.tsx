import React from 'react';
import {SafeAreaView} from 'react-native-safe-area-context';
import Button from './Button';
export default class Boundary extends React.Component<{children:React.ReactNode},{failed:boolean}>{state={failed:false};static getDerivedStateFromError(){return {failed:true}}render(){return this.state.failed?<SafeAreaView><Button title="Retry screen" onPress={()=>this.setState({failed:false})}/></SafeAreaView>:this.props.children}}
