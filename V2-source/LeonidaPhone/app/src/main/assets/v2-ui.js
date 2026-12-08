(function(){
const gameApps=[
 ['WhatUp','💬','c-chat'],['Contacts','☎','c-contact'],['Camera','📷','c-camera'],['Fitness','▥','c-fitness'],
 ['Gallery','🌈','c-gallery'],['Snapmatic','📸','c-snap'],['News','📰','c-news'],['Weather','☁','c-weather'],
 ['WAiNK','✿','c-waink'],['Settings','⚙','c-settings']
];
const extraApps=[['BuckMe','💳','c-bank'],['Scooter Bros','🛵','c-scoot'],['RydeMe','🚕','c-ride'],['Motormarket','🚘','c-market'],['Vice City Real Estate','🏠','c-property']];
iconAssets['Fitness']='https://six.mics.dev/explorer/assets/ui_art/phone_apps/blip_app_fitness.webp';
iconAssets['News']='https://six.mics.dev/explorer/assets/ui_art/phone_apps/blip_app_news.webp';
iconAssets['Snapmatic']='https://six.mics.dev/explorer/assets/ui_art/phone_apps/blip_app_social_media.webp';
iconAssets['BuckMe']='https://six.mics.dev/explorer/assets/ui_art/phone_apps/blip_app_payment.webp';
iconAssets['WAiNK']='https://six.mics.dev/explorer/assets/ui_art/phone_apps/blip_app_ai_assistant.webp';
iconAssets['Motormarket']='https://six.mics.dev/explorer/assets/ui_art/phone_apps/blip_app_vehicle_management.webp';
iconAssets['RydeMe']='https://six.mics.dev/explorer/assets/ui_art/phone_apps/blip_app_taxi.webp';
iconAssets['Vice City Real Estate']='https://six.mics.dev/explorer/assets/ui_art/phone_apps/blip_app_property.webp';
let selected='WhatUp';
const css=document.createElement('style');
css.textContent='.appgrid{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:22px 10px}.appicon{width:42px;height:42px;border-radius:50%;overflow:hidden;background:#222;border:0;box-shadow:none}.appicon img{width:100%;height:100%;object-fit:cover;border-radius:50%}.app:focus-visible .appicon{outline:2px solid #fff;outline-offset:3px}.v2-home{background:linear-gradient(135deg,#e4e4e7 0%,#b9d5d0 42%,#d5c9e5 100%);color:#20232a}.v2-home .status{display:none}.v2-home .screen{height:100%;padding:23px 22px 54px;color:#20232a}.v2-home .topbar{margin:0 0 14px;color:#222}.v2-home .brand{font-size:11px;letter-spacing:1px;color:#222}.v2-home .date{font-size:12px;color:#353943}.v2-home .hero{background:transparent;border:0;box-shadow:none;padding:0;margin:0 0 12px;color:#20232a}.v2-home .hero .eyebrow{color:#4c5c65}.v2-home .hero .clock{color:#20232a}.v2-home .home-reminders{background:#303640d9;border:1px solid #ffffff28;color:#fff;border-radius:12px;margin:8px 0 22px;padding:12px 14px}.v2-home .home-reminders small{color:#d9dde4}.v2-home .appgrid{gap:20px 8px}.v2-home .app{gap:0}.v2-home .appicon{width:39px;height:39px}.v2-home .appname{display:none}.v2-home .home-app-label{display:table;margin:19px auto 0;background:#303640d9;color:white;padding:6px 15px;border-radius:20px;font-size:11px;min-height:0}.v2-home .home-prompts{position:absolute;bottom:14px;left:18px;right:18px;color:#252b32}.v2-home .home-prompts span{background:#ffffff77;color:#252b32}.v2-home .sectionhead{display:none}';
document.head.appendChild(css);
function appIcon(a){const src=iconAssets[a[0]];return '<button class="app" onclick="setV2Selected(\''+a[0]+'\');openApp(\''+a[0]+'\')"><span class="appicon '+a[2]+'">'+(src?'<img src="'+src+'" alt="" onerror="this.style.display=\'none\';this.nextElementSibling.hidden=false"><span hidden>'+a[1]+'</span>':a[1])+'</span><span class="appname">'+a[0]+'</span></button>'}
window.setV2Selected=function(name){selected=name;const n=document.getElementById('selectedAppName');if(n)n.textContent=name};
window.renderHome=function(){
 page='home';$('#phone').classList.add('v2-home');applyWallpaperV2(localStorage.getItem('lp_wallpaper_v2')||'livid');const d=clock();const all=gameApps.concat(extraApps);$('#screen').innerHTML=
 '<div class="topbar"><div class="date">'+d.toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})+'</div><div class="date">☾ 69°</div></div>'+
 '<div class="hero"><div class="eyebrow">VICE CITY</div></div>'+
 '<button class="home-reminders" onclick="openRemindersV2()"><span><strong>✿ &nbsp;Reminders</strong><small>'+unreadTotalV2()+' Notifications</small></span><span class="count">'+unreadTotalV2()+'</span></button>'+
 '<div class="appgrid">'+all.map(appIcon).join('')+'</div><div class="home-app-label" id="selectedAppName">'+selected+'</div>'+
 '<div class="home-prompts"><span>REMINDERS □</span><span>SELECT ×</span><span>EXIT ○</span></div>';
};
window.openRemindersV2=function(){page='Reminders';const entries=Object.entries(unreadMessagesV2).filter(([n,count])=>Number(count)>0);const items=entries.map(([name,count])=>{const last=(chats[name]||[]).slice(-1)[0];return '<div class="contact" onclick="openChat(\''+name+'\')">'+avatarV2(people.find(x=>x.name===name)||{name:'',tag:name.slice(0,2),color:'#56647a'},42)+'<div class="meta"><strong>'+esc(name)+'</strong><small>'+(last?esc(last.text):'New message')+'</small></div><span class="pill">'+count+' NEW</span></div>'}).join('');$('#screen').innerHTML=header('Reminders','RECENT PHONE ACTIVITY')+'<div class="card">'+(items||'<p class="note">You are all caught up. New messages and calls will appear here.</p>')+'<div class="contact" onclick="openApp(\'News\')"><div class="avatar">NEWS</div><div class="meta"><strong>Leonida News</strong><small>Latest stories from around Leonida</small></div><button>View</button></div></div><p class="note">Fictional reminders and activity for the Leonida Phone simulator.</p>'};
/* GTA VI character portraits and richer in-phone app interactions */
const leonidaNpcContactsV2=[
{name:'DWNPLY',tag:'DW',role:'Local personality',number:'(305) 555-0201',status:'Around town',color:'#527d78',about:'A familiar face around Leonida.'},
{name:'Lori',tag:'LO',role:'Local contact',number:'(305) 555-0202',status:'Available',color:'#a16d8d',about:'A local contact in Leonida.'},
{name:'Cesar Navarro',tag:'CN',role:'Local contact',number:'(305) 555-0203',status:'Available',color:'#6c8b9e',about:'A member of the Navarro family.'},
{name:'Danny',tag:'DA',role:'Local contact',number:'(305) 555-0204',status:'Away',color:'#92745c',about:'A local contact.'},
{name:'DJ Tipdollaz',tag:'DJ',role:'Music',number:'(305) 555-0205',status:'In the mix',color:'#8064a8',about:'A familiar name in the music scene.'},
{name:'Evelyn',tag:'EV',role:'Local contact',number:'(305) 555-0206',status:'Available',color:'#a96c7d',about:'A local contact in Leonida.'},
{name:'Ghost',tag:'GH',role:'Local contact',number:'(305) 555-0207',status:'Unavailable',color:'#697b91',about:'A mysterious contact.'},
{name:'Iris',tag:'IR',role:'Local contact',number:'(305) 555-0208',status:'Available',color:'#b47a58',about:'A local contact in Leonida.'},
{name:'Kent Paul',tag:'KP',role:'Entertainment',number:'(305) 555-0209',status:'Busy',color:'#7c7b62',about:'A familiar name around Vice City.'},
{name:'Petra Navarro',tag:'PN',role:'Local contact',number:'(305) 555-0210',status:'Available',color:'#9a6685',about:'Part of the Navarro family.'},
{name:'Ricky Diaz',tag:'RD',role:'Local contact',number:'(305) 555-0211',status:'Around town',color:'#5f8c91',about:'A local contact in Leonida.'},
{name:'Shanese',tag:'SH',role:'Local contact',number:'(305) 555-0212',status:'Available',color:'#ab765a',about:'A local contact in Leonida.'}
];
leonidaNpcContactsV2.forEach(p=>{if(!people.some(x=>x.name===p.name))people.push(p)});
const portraitV2={
'Jason Duval':'https://six.mics.dev/explorer/assets/ui_art/hud/switch_jason.webp',
'Lucia Caminos':'https://six.mics.dev/explorer/assets/ui_art/hud/switch_lucia.webp',
'Cal Hampton':'https://www.rockstargames.com/VI/_next/static/media/Cal_Hampton_01.0xlil231_osh4.jpg?akim=1&imdensity=1&imwidth=512',
'Boobie Ike':'https://www.rockstargames.com/VI/_next/static/media/Boobie_Ike_01.0-wji2pg5anfs.jpg?akim=1&imdensity=1&imwidth=512',
'Dre’Quan Priest':'https://www.rockstargames.com/VI/_next/static/media/DreQuan_Priest_01.0_0~wi-ipdj35.jpg?akim=1&imdensity=1&imwidth=512',
'Real Dimez':'https://www.rockstargames.com/VI/_next/static/media/Real_Dimez_01.0djwwboo8-glx.jpg?akim=1&imdensity=1&imwidth=512',
'Raul Bautista':'https://www.rockstargames.com/VI/_next/static/media/Raul_Bautista_01.0md1ii-yrn96r.jpg?akim=1&imdensity=1&imwidth=512',
'Brian Heder':'https://www.rockstargames.com/VI/_next/static/media/Brian_Heder_01.0r.ute88os9k-.jpg?akim=1&imdensity=1&imwidth=512'
};
const portraitCss=document.createElement('style');
portraitCss.textContent='.avatar.portrait-v2{padding:0;overflow:hidden;display:grid;place-items:center;background:#222}.avatar.portrait-v2{position:relative}.avatar.portrait-v2 img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center 24%}.portrait-fallback-text{font-size:13px;font-weight:800;color:#fff}.profile-portrait-v2{position:relative;width:116px;height:116px;border-radius:32px;overflow:hidden;margin:0 auto 12px;background:#252a37;border:1px solid #ffffff30;box-shadow:0 10px 30px #0005;display:grid;place-items:center}.profile-portrait-v2 img{position:absolute;inset:0;width:100%;height:100%;object-fit:cover;object-position:center 20%}.profile-fallback{font-size:34px;font-weight:800;color:#fff}.chat-top-v2{display:flex;align-items:center;gap:10px;padding:9px 2px 14px;border-bottom:1px solid #ffffff18;margin-bottom:12px}.chat-top-v2 .avatar{width:39px;height:39px;flex:0 0 39px}.chat-top-v2 small{display:block;color:#aab1c4;font-size:10px;margin-top:3px}.chatbubble{max-width:82%;width:max-content;padding:10px 13px;border-radius:16px;margin:8px 0;background:#303545;border:1px solid #ffffff0d;font-size:12px;line-height:1.45}.chatbubble.me{margin-left:auto;background:#a9d7ce;color:#172323;border:0;border-bottom-right-radius:5px}.chatbubble:not(.me){border-bottom-left-radius:5px}.chatmeta{font-size:9px;color:#a6acbc;margin:0 4px 8px}.typing-v2{display:inline-flex;gap:4px;padding:10px 13px;border-radius:14px;background:#303545;margin:5px 0}.typing-v2 i{width:5px;height:5px;border-radius:50%;background:#c4c9d3;animation:typingDot 1s infinite alternate}.typing-v2 i:nth-child(2){animation-delay:.2s}.typing-v2 i:nth-child(3){animation-delay:.4s}@keyframes typingDot{to{opacity:.25;transform:translateY(-3px)}}.profile-actions-v2{display:flex;gap:8px;justify-content:center;margin:15px 0}.profile-actions-v2 button{min-width:90px}';
document.head.appendChild(portraitCss);
function avatarV2(p,size){const src=portraitV2[p.name];return src?'<div class="avatar portrait-v2" style="'+(size?'width:'+size+'px;height:'+size+'px;':'')+'"><span class="portrait-fallback-text">'+esc(p.tag)+'</span><img src="'+src+'" alt="'+esc(p.name)+'" onerror="this.style.display=\'none\';"></div>':'<div class="avatar" style="background:'+p.color+';'+(size?'width:'+size+'px;height:'+size+'px;':'')+'">'+esc(p.tag)+'</div>'}
window.contactRow=function(p){return '<div class="contact" data-name="'+esc(p.name.toLowerCase())+'" onclick="contactDetail(\''+p.name.replace(/'/g,"\\'")+'\')">'+avatarV2(p,48)+'<div class="meta"><strong>'+esc(p.name)+'</strong><small>'+esc(p.role)+' · '+esc(p.number)+'</small></div><button>View</button></div>'};
window.contactDetail=function(name){const p=people.find(x=>x.name===name);if(!p)return contacts();const portrait=portraitV2[p.name];$('#screen').innerHTML=header('Contact profile','LEONIDA DIRECTORY')+'<div class="card" style="text-align:center;padding:25px"><div class="profile-portrait-v2">'+(portrait?'<span class="profile-fallback">'+esc(p.tag)+'</span><img src="'+portrait+'" alt="'+esc(p.name)+'">':'<div class="avatar" style="width:100%;height:100%;border-radius:0;background:'+p.color+';font-size:34px">'+esc(p.tag)+'</div>')+'</div><h2>'+esc(p.name)+'</h2><span class="pill">'+esc(p.status)+'</span><p class="muted tiny">'+esc(p.role)+'</p><p class="note">'+esc(p.about)+'</p><div class="profile-actions-v2"><button class="btn secondary" onclick="openChat(\''+p.name.replace(/'/g,"\\'")+'\')">Message</button><button class="btn" onclick="startCallV2(\''+p.name.replace(/'/g,"\\'")+'\')">Call</button></div><div class="transaction"><span>Phone</span><strong>'+esc(p.number)+'</strong></div></div>'};
window.startCallV2=function(name){incomingCall(name)};
const chatThemesV2={
'Jason Duval':{bg:'linear-gradient(155deg,#1a3041,#111923)',mine:'#7db5d1',ink:'#10202b'},
'Lucia Caminos':{bg:'linear-gradient(155deg,#3a1d2b,#17131b)',mine:'#d18ba7',ink:'#28131d'},
'Cal Hampton':{bg:'linear-gradient(155deg,#1c3636,#121b23)',mine:'#8ab9a9',ink:'#10221e'},
'Brian Heder':{bg:'linear-gradient(155deg,#3b3023,#191714)',mine:'#c1a27c',ink:'#251c12'},
'Boobie Ike':{bg:'linear-gradient(155deg,#382b18,#1c1711)',mine:'#d2aa62',ink:'#2a1e0b'},
'Dre’Quan Priest':{bg:'linear-gradient(155deg,#28203f,#151421)',mine:'#ad9be0',ink:'#211638'},
'Real Dimez':{bg:'linear-gradient(155deg,#401d3c,#1c1420)',mine:'#e59bd2',ink:'#2d1228'},
'Raul Bautista':{bg:'linear-gradient(155deg,#1d2938,#10151e)',mine:'#8da7c8',ink:'#111c2b'},
default:{bg:'linear-gradient(155deg,#222b3b,#121722)',mine:'#a9d7ce',ink:'#172323'}
};
let typingChatV2='';
const originalOpenChatV2=window.openChat;
window.openChat=function(name){activeChat=name;page='chat';unreadMessagesV2[name]=0;saveUnreadV2();const p=people.find(x=>x.name===name)||people[0],msgs=chats[name]||[],theme=chatThemesV2[name]||chatThemesV2.default;$('#screen').innerHTML=header(name,'WHATUP · LOCAL CHAT SIMULATION')+'<div class="chat-top-v2">'+avatarV2(p,39)+'<div><strong>'+esc(name)+'</strong><small>available · local device chat</small></div><span style="margin-left:auto;color:#7ed7bd;font-size:10px">●</span></div><div id="messages" style="background:'+theme.bg+';padding:12px;border-radius:15px;min-height:220px">'+msgs.map(m=>'<div class="chatbubble '+(m.from==='me'?'me':'')+'"'+(m.from==='me'?' style="background:'+theme.mine+';color:'+theme.ink+';"':'')+'>'+esc(m.text)+'</div><div class="chatmeta" style="text-align:'+(m.from==='me'?'right':'left')+'">'+(m.from==='me'?'You · '+esc(m.time)+' · Read':esc(name)+' · '+esc(m.time))+'</div>').join('')+(typingChatV2===name?'<div class="typing-v2"><i></i><i></i><i></i></div><div class="chatmeta">'+esc(name)+' is typing…</div>':'')+'</div><div class="composer"><input id="msgInput" placeholder="Message '+esc(name)+'…" onkeydown="if(event.key===\'Enter\')sendMessage()"><button class="btn" onclick="sendMessage()">Send</button></div>';$('#screen').scrollTop=$('#screen').scrollHeight};
const previousSendV2=window.sendMessage;
window.sendMessage=function(){const name=activeChat;previousSendV2();if(!name)return;typingChatV2=name;openChat(name);const online=aiEndpointV2()&&localStorage.getItem('lp_ai_access_v2');if(!online)setTimeout(()=>{if(typingChatV2===name){typingChatV2='';if(page==='chat'&&activeChat===name)openChat(name)}},Math.max(9000,11000+Math.random()*4000))};



function randomItem(items){return items[Math.floor(Math.random()*items.length)]}
function addIncomingText(name,message){chats[name]=chats[name]||[];const time=new Date().toLocaleTimeString([],{hour:'2-digit',minute:'2-digit'});chats[name].push({from:'them',text:message,time});save();if(page==='chat'&&activeChat===name)openChat(name);else toast(name+' sent you a message')}
window.addIncomingText=addIncomingText;
function incomingCall(name){if(document.getElementById('incomingCall'))return;const p=people.find(x=>x.name===name),layer=document.createElement('div');layer.className='incoming-call';layer.id='incomingCall';layer.innerHTML='<div class="callbox"><div class="eyebrow">INCOMING CALL · LEONIDA MOBILE</div><div class="callavatar">'+(p?p.tag:'VC')+'</div><h2>'+esc(name)+'</h2><p class="note">Leonida Phone simulated call</p><div class="btnrow" style="justify-content:center;margin-top:22px"><button class="btn secondary" onclick="dismissCallV2(false)">Decline</button><button class="btn" onclick="dismissCallV2(true)">Answer</button></div></div>';document.body.appendChild(layer);if(window.playRingtoneSound)window.playRingtoneSound(localStorage.getItem('lp_ringtone_v2')||'Dreamy')}
window.incomingCall=incomingCall;
const characterTexts={
'Jason Duval':['You around later?','Found something worth checking out.','Vice City is busy tonight.'],
'Lucia Caminos':['You still coming by?','I just got back. Call me when you can.','This city never slows down.'],
'Cal Hampton':['You seen the forecast?','Got a weird feeling about tonight.','Send me a pin when you are free.'],
'Brian Heder':['Need to talk business soon.','The marina is looking good today.'],
'Boobie Ike':['Got a minute? There might be an opportunity.','Keep your eyes open out there.'],
'Dre’Quan Priest':['Studio is sounding good tonight.','I have something new for you to hear.'],
'Real Dimez':['We just posted something. Go check the feed.','Vice City, you already know!'],
'Raul Bautista':['Stay sharp. Things are moving.','We should catch up soon.'],
'DWNPLY':['You seen what is happening around town?','I might have something for you.'],
'Lori':['Hey, just checking in.','Let me know when you are nearby.'],
'Cesar Navarro':['Family is family. Keep that in mind.','I will see what I can find out.'],
'Danny':['You around? Need to ask you something.','I will message you later.'],
'DJ Tipdollaz':['Got a new mix coming.','The set tonight is going to be loud.'],
'Evelyn':['I have been meaning to call you.','Maybe we can catch up soon.'],
'Ghost':['Keep your eyes open.','I will be in touch.'],
'Iris':['Hope everything is going well.','Talk to you soon.'],
'Kent Paul':['I have a few ideas for the city.','You should come by sometime.'],
'Petra Navarro':['I will speak to Cesar and get back to you.','Let me know if you need anything.'],
'Ricky Diaz':['You heard the latest?','I will keep you posted.'],
'Shanese':['Hey! Hope you are doing alright.','I have news for you soon.']
};
function scheduleCharacterActivity(){setTimeout(()=>{const name=randomItem(Object.keys(characterTexts));addIncomingText(name,randomItem(characterTexts[name]));scheduleCharacterActivity()},180000+Math.random()*240000)}
function scheduleSnapmaticPost(){setTimeout(()=>{const samples=[['Lucia Caminos','@lucia.c','Sun going down over the city. 🌅','🌅'],['Jason Duval','@jduval','Taking the long way home tonight.','🌴'],['Real Dimez','@realdimez','New sounds coming soon. 💎','💎'],['Cal Hampton','@calhampton','Quiet corner of Leonida.','🌊'],['Dre’Quan Priest','@drequan','Late night studio hours. 🎧','🎧'],['Boobie Ike','@boobieike','Business first. Always. 💼','💼'],['Brian Heder','@brianheder','Another day on the water. ⚓','⚓'],['Raul Bautista','@raulb','Keep your circle close.','🕶️'],['DWNPLY','@dwnply','Vice City never sleeps.','🌴'],['DJ Tipdollaz','@djtips','Soundcheck done. Doors soon. 🎚️','🎚️'],['Kent Paul','@kentpaul','A little culture never hurt anybody.','🎭'],['Shanese','@shanese','Beautiful day in Leonida.','☀️']];const p=randomItem(samples);posts.unshift({who:p[0],tag:p[1],text:p[2],likes:Math.floor(Math.random()*500)+20,art:p[3]});posts=posts.slice(0,40);save();if(page==='Snapmatic')snap();scheduleSnapmaticPost()},300000+Math.random()*300000)}
function scheduleIncomingCall(){setTimeout(()=>{if(page!=='chat'&&page!=='WhatUp'&&page!=='Cop Scanner')incomingCall(randomItem(['Jason Duval','Lucia Caminos','Cal Hampton','Brian Heder','Boobie Ike','Dre’Quan Priest','DWNPLY','Lori','Kent Paul','Cesar Navarro']));scheduleIncomingCall()},600000+Math.random()*480000)}
/* Persistent in-app unread counters for character messages */
let unreadMessagesV2=JSON.parse(localStorage.getItem('lp_unread_v2')||'{}');
function unreadTotalV2(){return Object.values(unreadMessagesV2).reduce((a,b)=>a+(Number(b)||0),0)}
function saveUnreadV2(){localStorage.setItem('lp_unread_v2',JSON.stringify(unreadMessagesV2))}
const incomingBeforeUnreadV2=window.addIncomingText||addIncomingText;
window.addIncomingText=function(name,message){const alreadyReading=page==='chat'&&activeChat===name;incomingBeforeUnreadV2(name,message);if(!alreadyReading&&window.playUiSound)window.playUiSound('notify');if(!alreadyReading){unreadMessagesV2[name]=(unreadMessagesV2[name]||0)+1;saveUnreadV2()}};
const snapScenesV2=["https://www.rockstargames.com/VI/_next/static/media/Vice_City_10.0f1q-xa_4q8r2.jpg?akim=1&imdensity=1&imwidth=768","https://www.rockstargames.com/VI/_next/static/media/Vice_City_12.0qdgemgi_uypg.jpg?akim=1&imdensity=1&imwidth=768","https://www.rockstargames.com/VI/_next/static/media/Leonida_Keys_06.0eapr3hbeyewx.jpg?akim=1&imdensity=1&imwidth=768","https://www.rockstargames.com/VI/_next/static/media/Port_Gellhorn_06.13ghhmb440r6e.jpg?akim=1&imdensity=1&imwidth=768","https://www.rockstargames.com/VI/_next/static/media/Grassrivers_05.0.dx9~67tljry.jpg?akim=1&imdensity=1&imwidth=768","https://www.rockstargames.com/VI/_next/static/media/Grassrivers_06.0bdeicllwisnc.jpg?akim=1&imdensity=1&imwidth=768"];
/* Snapmatic profile, likes and comments */
window.postCard=function(p,i){const comments=Array.isArray(p.comments)?p.comments:[],scene=p.image||snapScenesV2[(i||0)%snapScenesV2.length];return '<div class="card"><div class="posthead" onclick="openSocialProfileV2(\''+String(p.who).replace(/'/g,"\\'")+'\')">'+avatarV2(people.find(x=>x.name===p.who)||{name:'',tag:String(p.who||'VC').split(' ').map(x=>x[0]).join('').slice(0,2),color:'#58637b'},38)+'<div><strong style="font-size:11px">'+esc(p.who)+'</strong><div class="tiny muted">'+esc(p.tag||'@leonida')+' · Vice City</div></div><span style="margin-left:auto;color:#aeb5c6">•••</span></div><p style="font-size:12px;line-height:1.5">'+esc(p.text)+'</p><div class="postart" style="min-height:155px;background:#26394a;position:relative;overflow:hidden"><img src="'+scene+'" alt="Grand Theft Auto VI scene" loading="lazy"><small style="position:absolute;bottom:9px;left:11px;color:#fff;text-shadow:0 1px 4px #0008">LEONIDA · SNAPMATIC</small></div><div class="btnrow"><button class="btn secondary" onclick="likePost('+i+')">'+(liked[i]?'♥':'♡')+' '+p.likes+'</button><button class="btn secondary" onclick="commentPost('+i+')">Comment · '+comments.length+'</button></div>'+(comments.length?'<div class="comments-v2">'+comments.slice(-2).map(x=>'<p><strong>'+esc(x.who)+'</strong> '+esc(x.text)+'</p>').join('')+'</div>':'')+'</div>'};
window.commentPost=function(i){const t=prompt('Write a comment');if(!t||!t.trim())return;posts[i].comments=posts[i].comments||[];posts[i].comments.push({who:'You',text:t.trim()});save();snap();toast('Comment posted')};
window.openSocialProfileV2=function(name){const p=people.find(x=>x.name===name);const own=posts.filter(x=>x.who===name);$('#screen').innerHTML=header(name,'SNAPMATIC PROFILE')+'<div class="card" style="text-align:center;padding:20px">'+(p?avatarV2(p,72):'<div class="avatar" style="margin:auto">VC</div>')+'<h2>'+esc(name)+'</h2><span class="pill">VICE CITY</span><p class="note">'+(p?esc(p.about):'Leonida social profile')+'</p><div class="widgetrow"><div class="widget"><small>POSTS</small><strong>'+own.length+'</strong></div><div class="widget"><small>FOLLOWERS</small><strong>'+Math.floor(1200+Math.random()*8500).toLocaleString()+'</strong></div></div></div>'+own.map(p=>postCard(p,posts.indexOf(p))).join('')};
const snapCss=document.createElement('style');snapCss.textContent='.comments-v2{border-top:1px solid #ffffff18;margin-top:10px;padding-top:6px}.comments-v2 p{font-size:10px;color:#c9ced9;margin:7px 2px}.posthead{cursor:pointer}.postart{border-radius:13px;display:grid;place-items:center}.postart img{width:100%;height:100%;min-height:155px;max-height:260px;object-fit:cover;display:block}';document.head.appendChild(snapCss);
const originalHomeForSoundsV2=window.home;window.home=function(){if(window.playUiSound)window.playUiSound('close');originalHomeForSoundsV2()};

/* Interactive fictional calls with distinct synthetic character voices */
const callLinesV2={
'Jason Duval':['I was just checking in. You been around the city?','Listen, I found something that might interest you.','You free later? We should talk in person.'],
'Lucia Caminos':['Hey, I wanted to make sure everything is good.','I have a plan, but I need to know if you are in.','Call me when you get a chance.'],
'Cal Hampton':['I picked up something strange on the radio.','You might want to stay away from the coast for a bit.','I will explain when I see you.'],
'Brian Heder':['I have a little job that needs handling.','The marina has been busy. Keep your eyes open.','We should talk business soon.']
};
let activeCallNameV2='';
function speakCharacterV2(name,line){if(!('speechSynthesis'in window))return;try{speechSynthesis.cancel();const u=new SpeechSynthesisUtterance(line);u.rate=name==='Cal Hampton'?.92:.98;u.pitch=name==='Lucia Caminos'?1.22:name==='Jason Duval'?.82:name==='Brian Heder'?.76:.96;u.volume=.9;speechSynthesis.speak(u)}catch(e){}}
function onlineCharacterCallV2(name,message,onReply){const endpoint=aiEndpointV2(),code=localStorage.getItem('lp_ai_access_v2')||'';if(!endpoint||!code)return false;const key='lp_ai_conv_v2_'+name,conversationId=localStorage.getItem(key)||null;fetch(endpoint+'/api/call',{method:'POST',headers:{'Content-Type':'application/json','x-leonida-access-code':code},body:JSON.stringify({character:name,message,conversationId})}).then(async response=>{const data=await response.json();if(!response.ok)throw new Error(data.error||'Call failed');if(data.conversationId)localStorage.setItem(key,data.conversationId);return data}).then(data=>onReply(data.reply)).catch(()=>onReply('The connection dropped. Call me back in a bit.'));return true}
window.dismissCallV2=function(answer){const layer=document.getElementById('incomingCall');if(!layer)return;activeCallNameV2=layer.querySelector('h2').textContent;if(!answer){layer.remove();toast('Call declined');return}const name=activeCallNameV2,line=randomItem(callLinesV2[name]||['Hey, just checking in.']);layer.querySelector('.callbox').innerHTML='<div class="eyebrow">CONNECTED · LEONIDA MOBILE</div><div class="callavatar">'+(people.find(x=>x.name===name)?.tag||'VC')+'</div><h2>'+esc(name)+'</h2><p class="note" id="callTranscriptV2">Connecting…</p><div class="card" style="margin-top:18px"><button class="btn secondary" style="width:100%;margin:4px 0" onclick="replyCallV2(0)">What is going on?</button><button class="btn secondary" style="width:100%;margin:4px 0" onclick="replyCallV2(1)">Tell me more.</button><button class="btn secondary" style="width:100%;margin:4px 0" onclick="replyCallV2(2)">I will call you back.</button></div><button class="btn" style="width:100%;background:#bd465b;margin-top:14px" onclick="endCallV2()">End call</button>';const p=document.getElementById('callTranscriptV2');if(!onlineCharacterCallV2(name,'You just answered the phone. Greet me and start a brief conversation in your own personality.',reply=>{if(p)p.textContent=reply;speakCharacterV2(name,reply)})){if(p)p.textContent=line;speakCharacterV2(name,line)}};
window.replyCallV2=function(choice){if(choice===2){endCallV2();return}const name=activeCallNameV2,p=document.getElementById('callTranscriptV2'),message=choice===0?'I ask what is going on. Respond to me.':'I ask you to tell me more. Continue the conversation.';if(p)p.textContent='…';if(!onlineCharacterCallV2(name,message,reply=>{if(p)p.textContent=reply;speakCharacterV2(name,reply)})){const line=randomItem(callLinesV2[name]||['I will fill you in later.']);if(p)p.textContent=line;speakCharacterV2(name,line)}};
window.endCallV2=function(){const layer=document.getElementById('incomingCall');if(layer)layer.remove();if('speechSynthesis'in window)speechSynthesis.cancel();activeCallNameV2='';toast('Call ended')};
function pollNativeMessagesV2(){try{if(!window.LeonidaNative)return;const raw=window.LeonidaNative.takePendingMessages();const incoming=JSON.parse(raw||'[]');incoming.forEach(x=>{if(x&&x.name&&x.type==='call')incomingCall(x.name);else if(x&&x.name&&x.text)addIncomingText(x.name,x.text)})}catch(e){}}
if(window.LeonidaNative){setTimeout(pollNativeMessagesV2,1200);setInterval(pollNativeMessagesV2,20000)}
scheduleCharacterActivity();scheduleSnapmaticPost();scheduleIncomingCall();
window.renderHome();
})();