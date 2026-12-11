import firstChapter from './chapters/1.js';
import {normalizeChapter} from './level-schema.js';
export const SPIDER_STEP=1/60;
export const SPIDER_ROUND_SECONDS=20;
const names=["First Cut","Three Garden Stars","Cut Together","Swing Right","Swing Left","Leaf Detour","Slippery Branch","Three Threads","Fence Window","Garden Reversal","First Mushroom Bounce","Tilted Cap","Double Bounce","Reach the Canopy","Around the Giant Cap","Living Vine","Moving Mushroom","Spore Updraft","Swing Bounce Window","Forest Bounce Chain","Crate Bypass","Workshop Spring","Crosswind","Against the Wind","Turning Teeth","Cargo Lift","Counterweight Lift","Switch and Door","Domino Workshop","Warehouse Assembly","Four Silk Threads","Automatic Hook","Anchor Relay","Elastic Silk","Fragile Thread","Release the Rock","Crystal Passage","Floating Bubble","Silk Combination","Cave Master","Two Flies One Spider","Matching Spiders","Golden Guest First","Ant Carriers","Beetle Crossing","Dragonfly Breeze","Turn Gravity","Moving Royal Spider","Kingdom Labyrinth","Royal Web Finale"];
export const SPIDER_WORLDS=[{"id":1,"name":"Khu vườn xanh","tone":"#79b86b"},{"id":2,"name":"Rừng nấm kỳ bí","tone":"#9b7ac9"},{"id":3,"name":"Nhà kho bỏ hoang","tone":"#c58b58"},{"id":4,"name":"Hang động tơ nhện","tone":"#6f83bd"},{"id":5,"name":"Vương quốc côn trùng","tone":"#e2a84b"}];
export const SPIDER_LEVELS=names.map((name,i)=>({id:i+1,name,world:Math.ceil((i+1)/10),roundSeconds:20,pending:true}));
const initialChapter=normalizeChapter(firstChapter,1);
for(const level of initialChapter)SPIDER_LEVELS[level.id-1]=level;
export const FIRST_WEB=initialChapter.slice(0,5);
const loaded=new Map([[1,Promise.resolve(initialChapter)]]);
export function loadChapter(chapter){if(!Number.isInteger(chapter)||chapter<1||chapter>5)return Promise.reject(Error('Unknown chapter'));if(!loaded.has(chapter))loaded.set(chapter,import('./hard-chapters/'+chapter+'.js').then(({default:levels})=>{const normalized=normalizeChapter(levels,chapter);for(const level of normalized)SPIDER_LEVELS[level.id-1]=level;return normalized;}).catch(error=>{loaded.delete(chapter);throw error;}));return loaded.get(chapter);}
export const loadAllChapters=()=>Promise.all([1,2,3,4,5].map(loadChapter));
