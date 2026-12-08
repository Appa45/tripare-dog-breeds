import {normalize,matches,size} from '../model';
test('normalizes and searches aliases',()=>{const b=normalize({id:'1',attributes:{name:'Dog',other_names:['Pup'],weight:{max:8}}});expect(matches(b,'pup')).toBe(true);expect(size(b)).toBe('Small');});
