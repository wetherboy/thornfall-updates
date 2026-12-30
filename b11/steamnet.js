/* friends connect through Steam: a party is a Steam lobby, and everyone in it sends their own player to everyone else */
(()=>{const S=window.steamParty;let st=null,cur=null;const ready=S?S.ask('state').then(v=>st=v).catch(()=>null):Promise.resolve(null),okP=p=>p&&typeof p==='object'&&!Array.isArray(p);
const row=(id,p,t,me)=>({peer:'s'+id,by:null,isMe:me,sameTab:me,kind:'viewer',guest:false,presence:p,updatedAt:t});
S&&S.on((k,v)=>{if(k==='invited'){const go=()=>{if(M&&M.ph==='play'){setTimeout(go,1000);return}if(M)toLobby();if(v!==party.toUpperCase())setParty(v,true)};go()}else if(cur)cur.hear(k,v)});
function open(code,members){let mine={},n=0,dead=false,last=0,wait=0,seen=new Map();const others=new Map(),here=new Set(members);
 const tx=()=>{wait=0;if(dead)return;last=performance.now();S.send(JSON.stringify({t:'thornfall1',n:++n,p:mine}))},soon=()=>{if(!wait)wait=setTimeout(tx,Math.max(0,33-(performance.now()-last)))};
 const beat=setInterval(()=>{if(Object.keys(mine).length&&performance.now()-last>900)tx();const t=Date.now();for(const[k,o]of others)if(t-o.updatedAt>15000)others.delete(k)},500);
 const self={hear(k,v){if(k==='members'){here.clear();for(const m of v)here.add(m);for(const id of[...others.keys()])if(!here.has(id)){others.delete(id);seen.delete(id)}soon();return}
   if(k!=='data')return;let d;try{d=JSON.parse(v.text)}catch{return}if(!okP(d)||d.t!=='thornfall1'||!okP(d.p)||!(d.n>(seen.get(v.from)||0)))return;here.add(v.from);seen.set(v.from,d.n);others.set(v.from,row(v.from,d.p,Date.now(),false))},
  end(){dead=true;clearInterval(beat);clearTimeout(wait)}};
 return{self,room:{name:code,peers:()=>[row(st.me,mine,Date.now(),true),...others.values()],presence:async o=>{mine={...mine,...o};for(const k in mine)if(mine[k]===null)delete mine[k];soon()},onPeers:()=>()=>{},connected:()=>!dead,onConnection:f=>{setTimeout(()=>f(!dead),0);return()=>{}},leave:async()=>{self.end()}}}}
let lobby='';
const main={peers:()=>[],presence:async()=>{},onPeers:()=>()=>{},connected:()=>true,onConnection:f=>{setTimeout(()=>f(true),0);return()=>{}},
 join:async name=>{const want=name.replace(/^p-/,'').toUpperCase();let r;
  if(want===lobby)r={ok:true,code:lobby};else if(joinedAt){r=await S.ask('join',want);if(!r||!r.ok){const w=r&&r.why;r=lobby?{ok:true,code:lobby}:await S.ask('create');note(w==='code'?'That code has a typo. Check it with your friend.':'That party is not open. Your friend has to keep the game open.');noteT=now()+9000;joinedAt=0}}else r=await S.ask('create');
  if(!r||!r.ok)throw Error('Steam could not open a party');lobby=r.code;party=r.code;const o=open(r.code,await S.ask('members')||[]);if(cur)cur.end();cur=o.self;return o.room}};
addEventListener('DOMContentLoaded',async()=>{const v=await ready;if(v&&v.build)$('setx').insertAdjacentHTML('beforebegin','<p id="ver" style="margin:0;text-align:center;font-size:14px;color:var(--soft)">Version '+(+v.build)+'</p>')});window.steamReady=ready;window.claude={use:async n=>{if(n!=='room')return null;await ready;if(!st||!st.on)return null;
 const named=/^(Scout|Rover|Ranger|Drifter) \d\d$/;if(st.name&&named.test(me.n)){me.n=cleanName(st.name);$('name').value=me.n;save()}
 if(st.invite){$('sinv').hidden=false;$('sinv').onclick=()=>S.ask('invite')}
 if(st.invited){party=st.invited;wantCode=true}return main}}})();
