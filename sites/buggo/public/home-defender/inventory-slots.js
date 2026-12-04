import {weaponVisual} from './weapon-visual-config.js';

export const EQUIPMENT_SLOTS=6;

export const LEVEL_COLORS=Object.freeze([1,2,3,4,5].map(level=>weaponVisual(level).color));

export function createEquipmentSlots(weapons){
 const slots=Array(EQUIPMENT_SLOTS).fill(null);
 for(let index=0;index<Math.min(weapons.length,EQUIPMENT_SLOTS);index++)slots[index]=weapons[index];
 return slots;
}

export function reconcileEquipmentSlots(slots,weapons){
 const active=new Set(weapons),next=slots.map(weapon=>active.has(weapon)?weapon:null);
 for(const weapon of weapons)if(!next.includes(weapon)){
  const empty=next.indexOf(null);
  if(empty<0)throw new RangeError('No free equipment slot');
  next[empty]=weapon;
 }
 return next;
}

export function placeEquipment(slots,weapon,preferred=-1){
 const next=[...slots],index=Number.isInteger(preferred)&&preferred>=0&&preferred<EQUIPMENT_SLOTS&&next[preferred]===null?preferred:next.indexOf(null);
 if(index<0)throw new RangeError('No free equipment slot');
 next[index]=weapon;
 return next;
}
