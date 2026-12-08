import {obj,str} from '../model';
export const label=(s:string)=>s.replace(/_/g,' ').replace(/^./,x=>x.toUpperCase());
export function imageUrl(v:unknown,variant='thumb'){const a=obj(v),u=obj(a.urls);return str(a[variant])||str(u[variant])||str(obj(a[variant]).url)||str(a.url)||str(a.medium)||str(u.medium);}
export function format(v:unknown):string{if(v==null)return 'Unavailable';if(typeof v==='string'||typeof v==='number'||typeof v==='boolean')return String(v);if(Array.isArray(v))return v.map(format).join(', ')||'Unavailable';return Object.entries(obj(v)).map(([k,x])=>label(k)+': '+format(x)).join('\n')||'Unavailable';}
