import {group,filterItems} from './core.js';
export const comparisonContext=item=>group(item)+':'+(item.gender||'unisex');
export function comparisonItems(data,selected,filters={},locale='ko'){
 const pool={...data,items:data.items.filter(item=>group(item)===group(selected)&&(!['body','shoes','outfit'].includes(group(selected))||item.gender===selected.gender||item.gender==='unisex'))};
 return filterItems(pool,{category:filters.category||'all',gender:'all',tier:filters.tier||'all',weapon:filters.weapon||'all',locale});
}
