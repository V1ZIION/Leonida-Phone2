(function(){
const style=document.createElement('style');
style.textContent='.plugin-tile{display:flex;align-items:center;gap:12px;padding:13px;background:#ffffff0b;border:1px solid #ffffff18;border-radius:15px;margin:9px 0}.plugin-symbol{width:43px;height:43px;border-radius:14px;display:grid;place-items:center;font-size:22px;background:linear-gradient(145deg,#d35b9b,#574b8c)}.plugin-tile strong{font-size:12px}.plugin-tile small{display:block;color:#aeb4c6;font-size:10px;margin-top:4px}.radio-log{height:245px;overflow:auto;background:#080d12;border:1px solid #34424b;border-radius:13px;padding:12px;font:11px/1.6 ui-monospace,monospace;color:#a9e5c5}.radio-line{padding:4px 0;border-bottom:1px solid #ffffff0d}.radio-line.dispatch{color:#82d5ff}.radio-line.unit{color:#f4d58a}.radio-line.system{color:#a9e5c5}.scanbar{height:7px;background:#303547;border-radius:9px;overflow:hidden;margin:12px 0}.scanbar>i{display:block;height:100%;width:0;background:linear-gradient(90deg,#4dd9c4,#ff5c9c);transition:width .2s}.vehicle-stat{display:flex;justify-content:space-between;padding:9px 0;border-bottom:1px solid #ffffff12;font-size:11px}';
document.head.appendChild(style);
const vehicles=[
['’97 Penumbra FF','Sports coupe','Unlocked','Alarmed','Standard',38500,620,2,'Small','Good'],
['8F Drafter','Sports coupe','Unlocked','Alarmed','Advanced',72000,1150,2,'Small','Excellent'],
['Aleutian','Luxury SUV','Unlocked','Alarmed','Advanced',94000,1450,5,'Large','Excellent'],
['Asterope GZ','Sedan','Unlocked','Basic alarm','Standard',18500,320,4,'Medium','Good'],
['Banshee','Sports','Unlocked','Alarmed','Standard',68000,980,2,'Small','Good'],
['Blista','Compact','Unlocked','None','None',9500,180,2,'Small','Fair'],
['Cavalcade XL','SUV','Unlocked','Alarmed','Advanced',58500,920,5,'Large','Good'],
['Chavos XS','Sports sedan','Unlocked','Alarmed','Standard',42000,710,4,'Medium','Excellent'],
['Comet S2','Sports','Key Cloner','Alarmed','Advanced',126000,1850,2,'Small','Excellent'],
['Coquette','Sports classic','Unlocked','Basic alarm','Standard',75500,1100,2,'Small','Good'],
['Dorado','SUV','Unlocked','Alarmed','Standard',34500,560,5,'Large','Good'],
['Emerus','Super','Key Cloner','Advanced alarm','Advanced',220000,3200,2,'Small','Excellent'],
['Furia','Super','Key Cloner','Advanced alarm','Advanced',245000,3600,2,'Small','Excellent'],
['Itali RSX','Super','Key Cloner','Advanced alarm','Advanced',198000,2900,2,'Small','Excellent'],
['Tempesta','Super','Key Cloner','Advanced alarm','Advanced',175000,2550,2,'Small','Excellent'],
['Thrax','Super','Key Cloner','Advanced alarm','Advanced',205000,3050,2,'Small','Excellent'],
['Carbon RS','Motorcycle','Unlocked','Basic alarm','Standard',18500,280,2,'None','Good'],
['Duster','Aircraft','Hangar access','None','None',165000,2400,2,'Cargo','Good'],
['Dodo','Aircraft','Hangar access','None','None',210000,3100,2,'Cargo','Good'],
['Airboat 09','Airboat','Unlocked','None','None',32000,480,2,'Open deck','Fair']
];
const incidents=[
['10-31 Armed robbery','A reported robbery at a convenience store near Little Havana. Units in the area respond when available.'],
['Vehicle theft','A vehicle theft has been reported near Ocean Beach. Patrol units are checking nearby streets.'],
['Disturbance','Reports of a disturbance outside a late-night venue in Vice Point. One unit is making contact.'],
['Vehicle pursuit','A traffic unit reports a vehicle failing to stop near the downtown interchange. Supervisor notified.'],
['Burglary alarm','An alarm activation at a closed business in the industrial district. Units are responding.'],
['Reckless driver','Multiple calls about a reckless driver along the coastal highway.']
];
let running=false,timer=null,audio=null,keyTimer=null,keyProgress=0;
function beep(f,d,v){if(localStorage.getItem('lp_sounds')==='off')return;try{const C=window.AudioContext||window.webkitAudioContext;if(!audio)audio=new C();if(audio.state==='suspended')audio.resume();const o=audio.createOscillator(),g=audio.createGain();o.type='sawtooth';o.frequency.value=f;g.gain.setValueAtTime(v||.025,audio.currentTime);g.gain.exponentialRampToValueAtTime(.001,audio.currentTime+d);o.connect(g);g.connect(audio.destination);o.start();o.stop(audio.currentTime+d)}catch(e){}}
function voice(t){if(!('speechSynthesis'in window))return;try{speechSynthesis.cancel();let u=new SpeechSynthesisUtterance(t);u.rate=1;u.pitch=.85;u.volume=.8;speechSynthesis.speak(u)}catch(e){}}
document.addEventListener('click',e=>{if(e.target.closest('button'))beep(520,.045,.012)},true);
window.settings=function(){page='Settings';$('#screen').innerHTML=header('Settings','LEONIDA PHONE SYSTEM')+
'<div class="card"><label>PERSONALISE</label><div class="transaction"><span>Wallpaper</span><strong>Vice City Neon</strong></div><div class="transaction"><span>Ringtone</span><strong>Leonida Default</strong></div><div class="transaction"><span>Interface sounds</span><strong>Enabled</strong></div></div>'+
'<div class="sectionhead"><h2>Third-party plugins</h2><small>INSTALLED · 2</small></div>'+
'<div class="plugin-tile" onclick="openCopScanner()"><div class="plugin-symbol">📻</div><div style="flex:1"><strong>Cop Scanner v3.1.9</strong><small>Police dispatch radio · ambient scanner</small></div><span class="pill">OPEN</span></div>'+
'<div class="plugin-tile" onclick="openKeyCloner()"><div class="plugin-symbol">🔑</div><div style="flex:1"><strong>Key Cloner v1.6.9</strong><small>Vehicle key scan simulator</small></div><span class="pill">OPEN</span></div>'+
'<div class="card"><div class="sectionhead"><h2>Device</h2><small>V2 DEVELOPMENT</small></div><div class="transaction"><span>Phone software</span><strong>Leonida OS 2.0</strong></div><div class="transaction"><span>Storage</span><strong>Local device storage</strong></div><div class="transaction"><span>Network</span><strong>Simulation mode</strong></div><button class="btn secondary" onclick="if(confirm(\'Clear local chats, posts and photos?\')){localStorage.clear();location.reload()}">Reset demo data</button></div><p class="note">Unofficial fan-made simulator. Fictional services and characters. Not affiliated with Rockstar Games.</p>';};
window.openCopScanner=function(){page='Cop Scanner';$('#screen').innerHTML=header('Cop Scanner','THIRD-PARTY PLUGIN · V3.1.9')+
'<div class="card"><div style="display:flex;justify-content:space-between"><span class="eyebrow">VICE CITY POLICE RADIO</span><span class="pill" id="scannerState">STANDBY</span></div><div class="radio-log" id="radioLog"><div class="radio-line system">[SYSTEM] Scanner ready. Select START SCAN to monitor fictional radio traffic.</div></div><div class="btnrow" style="margin-top:12px"><button class="btn cyan" id="scannerToggle" onclick="toggleCopScanner()">▶ START SCAN</button><button class="btn secondary" onclick="clearRadioLog()">CLEAR LOG</button></div><p class="note">Radio audio is generated inside the app. No Android notifications and no connection to real police radio.</p></div>';};
window.clearRadioLog=function(){let l=$('#radioLog');if(l)l.innerHTML='<div class="radio-line system">[SYSTEM] Log cleared.</div>';};
function log(kind,who,msg){let l=$('#radioLog');if(!l)return;let r=document.createElement('div');r.className='radio-line '+kind;r.textContent='['+new Date().toLocaleTimeString()+'] '+who+': '+msg;l.appendChild(r);l.scrollTop=l.scrollHeight;}
function dispatch(){if(!running)return;let c=incidents[Math.floor(Math.random()*incidents.length)];beep(430,.13,.04);setTimeout(()=>beep(610,.1,.03),180);log('dispatch','DISPATCH',c[0]+'. '+c[1]);voice('Dispatch to all units. '+c[1]);setTimeout(()=>{if(!running)return;let reply=['Unit twelve copies. En route.','Copy dispatch. I am two blocks away.','Unit seven responding. Stand by for update.','Received. Proceeding to the location.'][Math.floor(Math.random()*4)];log('unit','UNIT '+(Math.floor(Math.random()*18)+2),reply);beep(780,.08,.02);voice(reply);},3500);timer=setTimeout(dispatch,18000+Math.random()*22000);}
window.toggleCopScanner=function(){running=!running;let b=$('#scannerToggle'),s=$('#scannerState');if(running){b.textContent='Ⅱ STOP SCAN';s.textContent='SCANNING';log('system','SYSTEM','Scanner active. Monitoring fictional Vice City channels.');beep(660,.18,.04);timer=setTimeout(dispatch,2500);}else{clearTimeout(timer);if(window.speechSynthesis)speechSynthesis.cancel();b.textContent='▶ START SCAN';s.textContent='STANDBY';log('system','SYSTEM','Scanner stopped.');beep(390,.15,.03);}};
window.openKeyCloner=function(){page='Key Cloner';$('#screen').innerHTML=header('Key Cloner','THIRD-PARTY PLUGIN · V1.6.9')+
'<div class="card" style="text-align:center"><div style="font-size:62px;margin:18px">🔑</div><span class="eyebrow">FICTIONAL VEHICLE KEY SIMULATOR</span><h2>Clone a demo key</h2><p class="note">Hold the button to run a fictional scan animation. This does not clone real keys or teach real vehicle-access methods.</p><div class="scanbar"><i id="keyProgress"></i></div><div id="keyStatus" class="tiny muted">READY · WAITING FOR INPUT</div><button class="btn" id="keyButton" style="margin-top:15px;width:100%;touch-action:none" onpointerdown="beginKeyScan(event)" onpointerup="endKeyScan()" onpointerleave="endKeyScan()" onpointercancel="endKeyScan()">HOLD TO SCAN</button></div>';};
window.beginKeyScan=function(e){e.preventDefault();if(keyTimer)return;keyProgress=0;let p=$('#keyProgress'),s=$('#keyStatus'),b=$('#keyButton');if(!p)return;s.textContent='SCANNING… KEEP HOLDING';b.textContent='SCANNING…';beep(330,.08,.025);keyTimer=setInterval(()=>{keyProgress=Math.min(100,keyProgress+2.5);p.style.width=keyProgress+'%';if(keyProgress>=100){clearInterval(keyTimer);keyTimer=null;s.textContent='SCAN COMPLETE · DEMO KEY CREATED';b.textContent='SCAN COMPLETE';beep(740,.16,.04);setTimeout(()=>beep(980,.2,.04),180);voice('Scan complete. Demo key created.');}},110);};
window.endKeyScan=function(){if(!keyTimer)return;clearInterval(keyTimer);keyTimer=null;if(keyProgress<100){let p=$('#keyProgress'),s=$('#keyStatus'),b=$('#keyButton');if(p)p.style.width='0%';if(s)s.textContent='SCAN CANCELLED · HOLD TO TRY AGAIN';if(b)b.textContent='HOLD TO SCAN';beep(250,.1,.02);}};
window.waink=function(){page='WAiNK';$('#screen').innerHTML=header('WAiNK','VEHICLE SECURITY DATABASE')+
'<div class="card"><div style="font-size:44px;text-align:center;padding:8px">🚘</div><label>SELECT A VEHICLE</label><select id="vehicleChoice" class="field">'+vehicles.map((v,i)=>'<option value="'+i+'">'+v[0]+'</option>').join('')+'</select><button class="btn cyan" onclick="inspectVehicle()">INSPECT VEHICLE</button><div id="vehicleResult"></div></div><p class="note">Fictional vehicle records for roleplay. No real registration or law-enforcement databases.</p>';window.inspectVehicle();};
window.inspectVehicle=function(){let el=$('#vehicleChoice'),out=$('#vehicleResult');if(!el||!out)return;let v=vehicles[Number(el.value)];out.innerHTML='<div style="margin-top:15px"><span class="pill">FICTIONAL DATABASE MATCH</span><h3>'+v[0]+'</h3>'+[['Vehicle class',v[1]],['Access',v[2]],['Security',v[3]],['Tracker',v[4]],['Estimated sell value','$'+v[5].toLocaleString()],['Registration cost','$'+v[6].toLocaleString()],['Seats / storage',v[7]+' / '+v[8]],['Body condition',v[9]]].map(x=>'<div class="vehicle-stat"><span>'+x[0]+'</span><strong>'+x[1]+'</strong></div>').join('')+'</div>';};
})();