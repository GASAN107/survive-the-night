'use strict';
{
const $=i=>document.getElementById(i),V3=THREE.Vector3,LIST='sudasia-worlds',readJ=k=>{try{return JSON.parse(localStorage.getItem(k))}catch(e){return null}};
// every world has its own save; the list keeps the names. The first world keeps the key it always had.
let worlds=(()=>{const l=readJ(LIST);if(Array.isArray(l))return l.filter(w=>w&&/^[a-z0-9]{1,12}$/.test(w.id));const o=readJ('sudasia-save-1');return o&&o.v===1?[{id:'1',n:'عالمي الأول'}]:[]})(),cur=(()=>{const c=readJ('sudasia-current');return worlds.some(w=>w.id===c)?c:worlds[0]?.id||'1'})(),SAVE='sudasia-save-'+cur;
const keepWorlds=()=>{try{localStorage.setItem(LIST,JSON.stringify(worlds));localStorage.setItem('sudasia-current',JSON.stringify(cur))}catch(e){}};
const still=matchMedia('(prefers-reduced-motion:reduce)').matches;
// ---------- Items ----------
const I={gold:{n:'ذهب'},diamond:{n:'ألماس'},star:{n:'المعدن الأسطوري · The God Item'},amber:{n:'عنبر'},crystal:{n:'بلّور'},dust:{n:'غبار الليل'},
 berry:{n:'توت',eat:2},roast:{n:'توت مشوي',eat:4},honey:{n:'عسل',eat:4},milk:{n:'حليب',eat:3,heal:2},wool:{n:'صوف'},cheese:{n:'جبن',eat:7},pie:{n:'فطيرة توت بالعسل',eat:9},tea:{n:'شاي الضوء',eat:1,heal:6},
 glider:{n:'مظلة البتلات'},bow:{n:'قوس',tool:'bow',lv:1},arrow:{n:'سهم'},blade:{n:'سيف الدخان',tool:'spear',lv:5.9,dmg:9,act:()=>smokeDash()},hammer:{n:'مطرقة الجليد',tool:'pick',lv:5,dmg:7,act:()=>quake()},cloak:{n:'عباءة الدخان',wear:'back',def:.05},armor:{n:'درع الصقيع',wear:'chest',def:.4},egg:{n:'بيضة التنين',act:()=>placeEgg()},charm:{n:'حجر «لن تموت»'},fireheart:{n:'قلب النار',act:()=>fireHeart()},iceheart:{n:'قلب الجليد',act:()=>iceHeart()},core:{n:'نواة فكّاك',act:()=>fanPieces()},maul:{n:'مطرقة سندان',tool:'pick',lv:6,dmg:12,act:()=>quake(true)},gloves:{n:'قفازا لكّام',tool:'spear',lv:6.1,dmg:9,fast:1},boulder:{n:'كرة صخران',act:()=>hurl()},rope:{n:'حبل لفّاف',act:()=>whip()}};
// Clothes: three sets, three pieces each
const SETS=[['خشبية','خشبي','خشبي',[.04,.09,.04]],['عنبرية','عنبري','عنبري',[.07,.15,.07]],['بلّورية','بلّوري','بلّوري',[.1,.22,.1]],['ذهبية','ذهبي','ذهبي',[.11,.24,.11]],['ألماسية','ألماسي','ألماسي',[.13,.3,.13]],['أسطورية','أسطوري','أسطوري',[.16,.42,.16]]],PART=['head','chest','feet'],PARTN=['خوذة','صدرية','حذاء'];
SETS.forEach((q,i)=>PART.forEach((p,j)=>{I[p+(i+1)]={n:PARTN[j]+' '+(j===2?q[1]:q[0]),wear:p,def:q[3][j],set:i+1}}));
const SLOTN={head:'الرأس',chest:'الصدر',feet:'القدمان',back:'الظهر'};
['خشبي','حجري','بلّوري','ذهبي','ألماسي','أسطوري'].forEach((m,i)=>{const l=i+1;I['axe'+l]={n:'فأس '+m,tool:'axe',lv:l};I['pick'+l]={n:'معول '+m,tool:'pick',lv:l};I['spear'+l]={n:'رمح '+m,tool:'spear',lv:l}});
for(let i=1;i<30;i++)if(i!==24&&i!==17&&i!==18&&i!==19)I['b'+i]={n:B[i].n,block:i};
for(const i of[33,39,40])I['b'+i]={n:B[i].n,block:i};
['خشبي','حجري','بلّوري','ذهبي','ألماسي','أسطوري'].forEach((m,i)=>{I['sword'+(i+1)]={n:'سيف '+m,tool:'spear',lv:i+1,sw:1,dmg:[2.6,4,6,7.8,9.6,16][i]}});
Object.assign(I,{gapple:{n:'التفاحة الذهبية',eat:6,heal:10,xh:[4,180]},oapple:{n:'تفاحة Owailes',eat:10,heal:10,xh:[10,600]},boat:{n:'قارب',act:()=>useBoat()}});
Object.assign(I,{lheart:{n:'قلب',mod:'steal',craft:1,act:()=>eatHeart()}});
Object.assign(I,{meat:{n:'لحم بقر',eat:2},steak:{n:'لحم مشوي',eat:8,heal:1},chop:{n:'لحم غنم',eat:2},grill:{n:'لحم غنم مشوي',eat:7,heal:1}});
const COOK={meat:'steak',chop:'grill',berry:'roast'};
// ---------- Mods: extra things made for this game. The player downloads one, then turns it on for a world ----------
Object.assign(I,{
 pistol:{n:'مسدس',mod:'guns',gun:{d:5.5,cd:.28,n:1,s:.008,b:1.6}},smg:{n:'رشاش',mod:'guns',gun:{d:3.2,cd:.1,n:1,s:.035,b:1.6}},shotgun:{n:'بندقية واسعة',mod:'guns',gun:{d:4,cd:.8,n:6,s:.09,b:1.6}},sniper:{n:'قنّاصة',mod:'guns',gun:{d:34,cd:1.2,n:1,s:0,zoom:20,b:1.8}},launcher:{n:'قاذف صواريخ',mod:'guns',gun:{d:9,cd:1.2,n:1,s:0,k:'rocket',v:24,use:4,b:2}},
 heavy:{n:'مسدس ثقيل',mod:'guns',gun:{d:15,cd:.5,n:1,s:.003,b:1.8}},rifle:{n:'بندقية سريعة',mod:'guns',gun:{d:5.5,cd:.15,n:1,s:.011,b:1.6}},minigun:{n:'رشاش دوّار',mod:'guns',gun:{d:3.8,cd:.08,n:1,s:.042,b:1.6}},laser:{n:'بندقية ليزر',mod:'guns',gun:{d:8,cd:.2,n:1,s:0,k:'laser',v:40,b:1.7}},icegun:{n:'بندقية الجليد',mod:'guns',gun:{d:6,cd:.24,n:1,s:.006,k:'icy',v:32,pw:'s',pl:2,b:1.6}},flamer:{n:'قاذف اللهب',mod:'guns',gun:{d:4,cd:.1,n:1,s:.07,k:'flame',v:17,pw:'j',pl:2,b:1.6}},plasma:{n:'مدفع البلازما',mod:'guns',gun:{d:14,cd:1,n:1,s:0,k:'plasma',v:22,use:3,b:1.8}},bossgun:{n:'كاسر الزعماء',mod:'guns',gun:{d:32,cd:1.5,n:1,s:0,k:'crush',v:34,use:5,b:3.5}},ammo:{n:'طلقات',mod:'guns'},
 laptop:{n:'حاسوب المخترق',act:()=>openLap()},rocket:{n:'صاروخ',mod:'space',act:()=>launch()},dinoegg:{n:'بيضة ديناصور',mod:'dinos',act:()=>hatchDino()},dz:{n:'جهاز الكوارث',mod:'wild',act:()=>callDis()},
 bomb:{n:'قنبلة',mod:'bombs',act:()=>lob('bomb')},bigbomb:{n:'قنبلة ضخمة',mod:'bombs',act:()=>lob('bigbomb')},icebomb:{n:'قنبلة ثلج',mod:'bombs',act:()=>lob('icebomb')},bounce:{n:'قنبلة قفز',mod:'bombs',act:()=>lob('bounce')},firework:{n:'ألعاب نارية',mod:'bombs',act:()=>lob('firework')},
 drill:{n:'مثقاب',mod:'tools',tool:'pick',lv:5},saw:{n:'منشار سريع',mod:'tools',tool:'axe',lv:5},hook:{n:'خطّاف',mod:'tools',act:()=>hookShot()},spyglass:{n:'منظار',mod:'tools',zoom:16,act:()=>{zoomed=!zoomed}},wand:{n:'عصا البناء',mod:'tools',act:()=>wandBuild()},springs:{n:'حذاء النوابض',mod:'tools',wear:'feet',def:.06},kit:{n:'علبة إسعاف',mod:'tools',eat:.2,heal:8}});
Object.assign(I,{void:{n:'حجر الفراغ',mod:'util'},pick3x:{n:'معول 3×3',mod:'util',tool:'pick',lv:4,wide:3},pick4x:{n:'معول 4×4',mod:'util',tool:'pick',lv:5,wide:4},tntpick:{n:'معول المتفجرات',mod:'util',tool:'pick',lv:5,tnt:1},vpick:{n:'معول الفراغ',mod:'util',tool:'pick',lv:7},
 vaxe:{n:'فأس الفراغ',mod:'util',tool:'axe',lv:7},vshovel:{n:'مجرفة الفراغ',mod:'util',tool:'shovel',lv:7,wide:3},vsword:{n:'سيف الفراغ',mod:'util',tool:'spear',lv:7,sw:1,dmg:18,act:()=>voidPull()},vbow:{n:'قوس الفراغ',mod:'util',act:()=>voidShot()}});
PART.forEach((p,j)=>{I[p+7]={n:PARTN[j]+' الفراغ',mod:'util',wear:p,def:[.18,.44,.18][j],set:7}});
[1,2,3,4].forEach(t=>{I['car'+t]={n:'مفتاح '+['سيارة السباق','الجيب','الشاحنة الكبيرة','سيارة المثلجات'][t-1],mod:'cars',act:()=>carKey(t)}});I.garage={n:'مفتاح الكراج',mod:'cars',act:()=>openGarage()};
const EL=[,{n:'النار',q:{amber:4},c:['#ff8a2e','#ffd24a']},{n:'الجليد',q:{crystal:4},c:['#8fd8ff','#ffffff']},{n:'البرق',q:{gold:3,crystal:2},c:['#ffe27a','#ffffff']},{n:'الريح',q:{petal:6,amber:2},c:['#bff5e4','#ffffff']},{n:'الأشواك',q:{berry:4,crystal:2},c:['#5fd06a','#ff7ab8']},{n:'الألوان',q:{diamond:3,gold:2},c:['#ff5fa2','#ffe27a','#7dffcb','#58c7ff']}],
 ETY={pick:{n:'معول',tool:'pick',lv:5},axe:{n:'فأس',tool:'axe',lv:5},shovel:{n:'مجرفة',tool:'shovel',lv:5},hammer:{n:'مطرقة',tool:'pick',lv:5,dmg:9,ar:1},sword:{n:'سيف',tool:'spear',lv:5,sw:1,dmg:10},spear:{n:'رمح',tool:'spear',lv:5,dmg:9,far:6.6},bow:{n:'قوس',tool:'bow',lv:5}};
for(const t in ETY)for(let e=1;e<7;e++)I['e'+e+t]={...ETY[t],n:ETY[t].n+' '+(t==='hammer'&&e===2?'الثلج':EL[e].n),mod:'tools',el:e,ty:t,act:t==='bow'?()=>elBow(e):()=>elPower(e)};
const MODS={guns:{n:'الأسلحة',ic:'smg',d:'13 سلاحًا: من المسدس إلى الرشاش الدوّار والليزر وقاذف اللهب ومدفع البلازما. وكلها أقوى على الزعماء، وأقواها «كاسر الزعماء».',kit:{pistol:1,ammo:60}},bombs:{n:'القنابل',ic:'bomb',d:'قنبلة عادية وضخمة وقنبلة ثلج وقنبلة قفز وألعاب نارية.',kit:{bomb:6,firework:3}},tools:{n:'أدوات كثيرة',ic:'drill',d:'42 أداة بقوى خاصة: معاول وفؤوس وسيوف ورماح ومجارف ومطارق وأقواس، من النار والجليد والبرق والريح والأشواك والألوان. ومعها مثقاب ومنشار وخطّاف ومنظار وعصا بناء وغيرها.',kit:{hook:1,wand:1,e1sword:1,e3pick:1,e4axe:1}},
 real:{n:'الحياة الواقعية',ic:'b5',d:'عشب وحجر وسماء وبحر مثل الحقيقة. الشجرة تسقط عندما تقطعها، وينزل المطر.'},helper:{n:'أفضل مساعد',ic:'charm',d:'صديق صغير يطير معك. اسأله أي شيء بزر T. كلما كبرت صداقتكما، ساعدك في أشياء أصعب.'},moon:{n:'جاذبية القمر',ic:'springs',d:'تقفز عاليًا وتنزل ببطء، ولا يؤذيك السقوط.'},
 dinos:{n:'الديناصورات',ic:'dinoegg',d:'27 نوعًا من الديناصورات! الطيبة تأكل العشب وتعطيك هدايا. والصيّادة تشمّك وتطاردك وتريد أكلك! ارمِ لها لحمًا لتنشغل. ومن البيضة يخرج ديناصور تركبه.',kit:{dinoegg:1}},wild:{n:'الكوارث',ic:'dz',d:'زلزال ونيازك وإعصار وعاصفة وبركان. لا تكسر بيتك. والجهاز يشغّلها متى تريد.',kit:{dz:1}},scary:{n:'أفضل مساعد (رعب)',ic:'b12',d:'صديق ذكي تتكلم معه في أي شيء. كن لطيفًا… فإذا أغضبته صار مخيفًا! قل له آسف ليهدأ. بدون دم.'},cars:{n:'السيارات',ic:'car1',d:'أكثر من 40 سيارة في كراجك! سيارة Owailes وسيارة أويس وسيارة إلياس، ورياضية وكلاسيكية وشرطة وإطفاء وغيرها. افتح الباب وادخل، واختر أي لون تحبه.',kit:{garage:1,car1:1}},util:{n:'أدوات العالم',ic:'pick3x',d:'معول 3×3 و4×4، ومعول المتفجرات، ومعول الفراغ يكسر قاع العالم. من حجر الفراغ تصنع سيفًا وفأسًا وقوسًا ودروعًا خارقة.',kit:{pick3x:1}},steal:{n:'سرقة القلوب',ic:'lheart',d:'قاتل أصدقاءك في الفريق! من يهزم لاعبًا يأخذ منه قلبًا. أقل عدد 3 قلوب، وأكثر عدد 20. بكل الأسلحة والقنابل والقوى. وإذا خسرت قلوبًا، اصنع قلبًا من الحقيبة. يحتاج لاعبين أو أكثر.'},space:{n:'السفر إلى الفضاء',ic:'rocket',d:'اركب الصاروخ وسافر إلى القمر. اقفز عاليًا، وقابل كائنات الفضاء، واجمع الألماس.',kit:{rocket:1}}};
// ---------- Pirates, deep sea, racing, hide and seek: the things you hold. craft: won in the game, never given for free ----------
Object.assign(I,{ship:{n:'سفينة القراصنة',mod:'pirates',act:()=>callShip()},tmap:{n:'خريطة الكنز',mod:'pirates',act:()=>readMap()},cutlass:{n:'سيف القرصان',mod:'pirates',tool:'spear',lv:5,sw:1,dmg:9},capsword:{n:'سيف القبطان الذهبي',mod:'pirates',craft:1,tool:'spear',lv:6,sw:1,dmg:15,act:()=>capWave()},
 sub:{n:'غواصة',mod:'deep',act:()=>callSub()},trident:{n:'رمح البحر',mod:'deep',craft:1,tool:'spear',lv:6,dmg:13,far:6.2,act:()=>seaBolt()},
 rflag:{n:'علم السباق',mod:'race',act:()=>raceFlag()},cup1:{n:'كأس ذهبي',mod:'race',craft:1,act:()=>cheer(1)},cup2:{n:'كأس فضي',mod:'race',craft:1,act:()=>cheer(2)},cup3:{n:'كأس برونزي',mod:'race',craft:1,act:()=>cheer(3)},
 hflag:{n:'عصا الغميضة',mod:'hide',act:()=>hideFlag()}});
Object.assign(MODS,{pirates:{n:'القراصنة',ic:'ship',d:'اركب سفينتك وأبحر إلى بحر القراصنة. اتبع خريطة الكنز، واحفر عند العلامة الحمراء، وقاتل القبطان موج.',kit:{ship:1,tmap:1,cutlass:1}},deep:{n:'أعماق البحر',ic:'sub',d:'انزل بالغواصة إلى مدينة غارقة. اجمع لآلئ الضوء، ثم واجه الحبّار العملاق.',kit:{sub:1}},race:{n:'سباق السيارات',ic:'rflag',d:'تسابق ثلاث لفّات حول الجزيرة، مع أصحابك أو مع سيارات سريعة، واربح الكؤوس.',kit:{rflag:1}},hide:{n:'الغميضة',ic:'hflag',d:'واحد يدوّر، والباقون يتخفّون على شكل شجرة أو صخرة. وإذا كنت وحدك، ابحث عن الفوفو المتخفّين.',kit:{hflag:1}}});
const modOn=m=>m==='real'&&REAL.on||!!(S&&Array.isArray(S.mods)&&S.mods.includes(m)),okItem=k=>!I[k].mod||modOn(I[k].mod);
// Powers from the light bloom. A charmed item is its own item: base name, then the power letter and its level
const POWER={j:{n:'جمرة لاصقة',u:'الوحش الذي تضربه يبقى يحترق 3 ثوانٍ.',c:'#ff8a2e'},s:{n:'رعشة الصقيع',u:'ضربتك تجمّد الوحش أحيانًا.',c:'#58c7ff'},n:{n:'رشفة قوة',u:'كل ضربة تعيد لك قليلًا من الصحة.',c:'#ff6f8f'},w:{n:'صدى الضربة',u:'ضربتك تصيب الوحوش القريبة أيضًا.',c:'#b48cff'},
 r:{n:'يد العاصفة',u:'تحفر وتقطع أسرع بكثير.',c:'#7be0ff'},m:{n:'كسر العنقود',u:'تكسر قطعة، فتنكسر معها قطع مثلها بجانبها.',c:'#5fd6a8'},b:{n:'كرم الجبل',u:'تأخذ خامًا أكثر من الصخور.',c:'#ffc22e'},
 d:{n:'قشرة الضوء',u:'حماية أكثر.',c:'#ffe27a'},g:{n:'نفَس الصباح',u:'صحتك تعود أسرع.',c:'#8ff0a4'},h:{n:'وثبة الغيمة',u:'تقفز أعلى، والسقوط يؤذيك أقل.',c:'#ffffff'},o:{n:'عين الفجر',u:'ترى في الليل أوضح.',c:'#ffb45a'},p:{n:'ردّة النور',u:'إذا ضربك وحش، تخرج منك موجة نور تضربه.',c:'#ff9db4'}},LVN=['','١','٢','٣'];
const powersOf=k=>{const i=I[k];if(!i||k==='glider')return'';if(i.tool==='spear'||i.tool==='bow'||i.dmg)return'jsnw';if(i.tool)return'rmb';return i.wear?'dg'+({feet:'h',head:'o',chest:'p'}[i.wear]||''):''};
for(const k of Object.keys(I))for(const p of powersOf(k))for(let l=1;l<4;l++){const o=I[k];I[k+'_'+p+l]={...o,n:o.n+' · '+POWER[p].n+' '+LVN[l],base:k,pw:p,pl:l,...(p==='d'?{def:o.def+.03*l}:{})}}
const base=k=>I[k]?.base||k,held=()=>I[S.bar[S.sel]],worn=p=>Object.values(S.wear).reduce((a,k)=>a+(k&&I[k].pw===p?I[k].pl:0),0);
const PET=['b7','b8','b9'];
const USE={laptop:'امسكه واضغط الزر الأيمن، ثم اختر أمرًا: جمّد الوحوش، أو اجعله صباحًا، أو ارجع إلى بيتك. يشحن 25 ثانية.',boat:'قف قرب الماء، وامسكه، واضغط الزر الأيمن، فتركبه. W للتجديف، وH لتنزل عند الشاطئ. لا ينتهي.',rocket:'امسكه تحت السماء واضغط الزر الأيمن، فتطير إلى القمر. استعمله على القمر لترجع. لا ينتهي.',dinoegg:'امسكها واضغط الزر الأيمن، فيخرج ديناصور تركبه. زر H يناديه.',dz:'امسكه واضغط الزر الأيمن لتبدأ كارثة. لا تكسر ما بنيته أنت.',gold:'معدن ثمين. تصنع به أدوات ودروعًا أقوى من البلّور. تجده داخل الجبال بمعول حجري.',diamond:'أقوى من الذهب. تجده في العمق بمعول بلّوري.',star:'أندر مادة في اللعبة! تصنع بها أقوى سلاح ودرع. خامها أسود وفيه نجوم، ويحتاج معولًا ألماسيًا. إذا سمعت رنينًا وأنت تحفر فهو قريب.',amber:'مادة. تصنع بها الفوانيس والدروع، وتفتح بها البوابة البرتقالية (5 قطع).',crystal:'مادة نادرة. تصنع بها أقوى الأدوات والدروع، وتفتح بها البوابة الزرقاء (5 قطع).',dust:'مادة من وحوش الليل. تصنع بها شاي الضوء وحجر «لن تموت».',
 berry:'طعام. امسكه واضغط الزر الأيمن لتأكله. ويحبه تنينك.',roast:'طعام يشبع أكثر من التوت. الزر الأيمن لتأكله.',honey:'طعام حلو. الزر الأيمن لتأكله، أو أطعمه لتنينك.',milk:'من البقرة. الزر الأيمن لتشربه. يشبعك ويشفيك قليلًا.',wool:'من الخروف. تصنع به سريرًا عند طاولة الصنع.',cheese:'يُصنع من الحليب قرب الموقد. يشبعك كثيرًا.',pie:'أفضل طعام. يملأ الطاقة كلها تقريبًا.',tea:'يشفيك بسرعة. اشربه بالزر الأيمن وقت القتال.',
 glider:'تعمل وحدها. اقفز من مكان عالٍ وأبقِ Space مضغوطًا لتنزل ببطء.',bow:'سلاح من بعيد. امسكه واضغط الزر الأيمن. يحتاج سهامًا.',arrow:'للقوس. اترك السهام في حقيبتك وامسك القوس.',
 blade:'أقوى سلاح. الزر الأيسر يضرب، وضغطة قصيرة بالأيمن تنقلك بسرعة إلى الأمام.',hammer:'سلاح ومعول معًا. ضغطة قصيرة بالزر الأيمن تهز الأرض وتضرب كل الوحوش حولك.',cloak:'تلبسها على ظهرك. أبقِ الزر الأيمن مضغوطًا وأنت تمسك سلاحًا أو خانة فارغة، فتلتف حولك كدرع وترد السهام والنار. زر C يعمل مع أي غرض. وتجري بها أسرع، ولا يؤذيك السقوط.',armor:'أقوى درع للصدر. يحميك 40%. اضغط عليه في الحقيبة لتلبسه.',
 rope:'امسكه واضغط الزر الأيمن. يدور الحبل حولك ويضرب كل الوحوش القريبة. لا ينتهي أبدًا.',core:'امسكها واضغط الزر الأيمن. تطير منها خمس قطع حادة وتضرب الوحوش أمامك.',maul:'أقوى مطرقة ومعول. الزر الأيسر ضربة قوية، وضغطة قصيرة بالأيمن تهز أرضًا واسعة حولك.',gloves:'لكمات سريعة جدًا. أبقِ الزر الأيسر يضغط بسرعة ولا تتوقف!',boulder:'امسكها واضغط الزر الأيمن لترمي صخرة ضخمة. لا تنتهي أبدًا.',
 charm:'يعمل وحده وهو في حقيبتك. ينقذك عندما تنتهي صحتك. الوحش الأسود يطفئه وقت القتال.',fireheart:'امسكه واضغط الزر الأيمن لترمي كرة نار تنفجر. وما دام معك، لا تحرقك أرض النار. ومع قلب الجليد يفتح البوابة البنفسجية.',iceheart:'امسكه واضغط الزر الأيمن، فيخرج أمامك طريق من الجليد تمشي عليه فوق البحر وفي السماء! وكل وحش في الطريق يتجمّد. يذوب بعد 22 ثانية. وما دمت تمسكه، تمشي فوق الماء. ومع قلب النار يفتح البوابة البنفسجية.',
 egg:'امسكها، وانظر إلى الأرض، واضغط الزر الأيمن لتضعها. تفقس أسرع قرب موقد أو فانوس.',b12:'يضيء المكان. ضعه حول بيتك.',b20:'ازرعها على الأرض، وسيكبر فيها التوت.',b21:'ضعها على الأرض وقف قربها لتصنع أدوات ودروعًا.',b22:'ضعه على الأرض وقف قربه لتطبخ وتصنع الزجاج.',b23:'ضعه على الأرض. في الليل اضغط عليه بالزر الأيمن لتنام حتى الصباح. وإذا تعبت ترجع إليه.'};
for(let i=1;i<7;i++)USE['sword'+i]='سيف. الزر الأيسر يضرب الوحش الذي أمامك ومن بجانبه.';
Object.assign(USE,{meat:'من البقرة. اطبخه: امسكه واضغط الزر الأيمن على الموقد.',chop:'من الخروف. اطبخه: امسكه واضغط الزر الأيمن على الموقد.',steak:'طعام يشبع كثيرًا. الزر الأيمن لتأكله.',grill:'طعام يشبع كثيرًا. الزر الأيمن لتأكله.',
 pistol:'اضغط الزر الأيسر لتطلق. يحتاج طلقات.',smg:'أبقِ الزر الأيسر مضغوطًا ليطلق بسرعة. يحتاج طلقات.',shotgun:'ست طلقات معًا. قوية من قريب.',sniper:'الزر الأيمن يقرّب الصورة، والزر الأيسر يطلق. قوية جدًا من بعيد.',launcher:'يطلق صاروخًا ينفجر ويكسر القطع. كل صاروخ يحتاج 4 طلقات.',heavy:'طلقة واحدة ثقيلة وقوية.',rifle:'أبقِ الزر الأيسر مضغوطًا. سريعة ودقيقة من بعيد.',minigun:'أسرع سلاح! أبقِ الزر الأيسر مضغوطًا. يستهلك طلقات كثيرة.',laser:'شعاع مستقيم يخترق الوحوش ويصيب من خلفها.',icegun:'طلقاتها تجمّد الوحوش.',flamer:'لهب قوي من قريب. يحرق الوحش حتى بعد أن تتوقف.',plasma:'كرة بلازما تنفجر وتضرب كل من حولها، ولا تكسر القطع. كل كرة تحتاج 3 طلقات.',bossgun:'صُنع للزعماء! ضربته عليهم أقوى بثلاث مرات ونصف. كل طلقة تحتاج 5 طلقات.',ammo:'لكل الأسلحة. اتركها في حقيبتك.',
 bomb:'امسكها واضغط الزر الأيمن لترميها. تضرب الوحوش وتكسر القطع. لا ترمها قرب بيتك!',bigbomb:'انفجار كبير جدًا. ابتعد عن بيتك!',icebomb:'تجمّد الوحوش القريبة، ولا تكسر شيئًا.',bounce:'ارمها عند قدميك لتطير عاليًا!',firework:'تطير إلى السماء وتنفجر بالألوان.',
 drill:'يحفر الصخر بسرعة كبيرة. الزر الأيسر مطولًا.',saw:'يقطع الخشب بسرعة كبيرة. الزر الأيسر مطولًا.',hook:'انظر إلى مكان بعيد واضغط الزر الأيمن، فيسحبك إليه.',spyglass:'اضغط الزر الأيمن لترى البعيد، واضغط مرة أخرى للرجوع.',wand:'انظر إلى جانب قطعة واضغط الزر الأيمن. تبني 5 قطع مثلها مرة واحدة من حقيبتك.',springs:'البسه لتقفز عاليًا جدًا، ولا يؤذيك السقوط.',kit:'تشفيك بسرعة. الزر الأيمن لتستخدمها.'});
const ERIGHT=[,'الزر الأيمن: كرة نار تنفجر.','الزر الأيمن: يجمّد كل الوحوش حولك.','الزر الأيمن: ينزل البرق حيث تنظر.','الزر الأيمن: تطير قفزة كبيرة إلى الأمام.','الزر الأيمن: يشفيك، وتخرج أشواك حولك.','الزر الأيمن: يدلّك على أقرب ألماس أو ذهب.'],
 EDIG={pick:['','الحجر يصير طوبًا جاهزًا، والخام يزيد واحدًا.','كل كسرة تجمّد الوحوش القريبة.','يكسر 9 قطع متشابهة معًا.','أسرع معول، وتجري به أسرع.','كل كسرة تعيد لك قليلًا من الصحة والطاقة.','يعطيك خامًا أكثر بكثير.'],axe:['','الجذع يصير 4 ألواح جاهزة.','كل كسرة تجمّد الوحوش القريبة.','يقطع 9 جذوع معًا.','أسرع فأس، وتجري به أسرع.','كل كسرة تعيد لك قليلًا من الصحة والطاقة.','كل جذع يعطيك 3.'],shovel:['','الرمل يصير زجاجًا، والتراب يصير طوبًا.','كل كسرة تجمّد الوحوش القريبة.','تحفر 9 قطع متشابهة معًا.','أسرع مجرفة، وتجري بها أسرع.','كل كسرة تعيد لك قليلًا من الصحة والطاقة.','تجد كنوزًا صغيرة في التراب والرمل.']},
 EHIT=['','ضربته تحرق الوحش.','ضربته تجمّد الوحش أحيانًا.','ضربته تصيب الوحوش القريبة أيضًا.','ضربته سريعة جدًا.','كل ضربة تعيد لك صحة.','كل ضربة لها قوة مختلفة.'];
for(const t in ETY)for(let e=1;e<7;e++)USE['e'+e+t]=t==='bow'?['','سهم واحد يحرق.','سهم واحد يجمّد.','سهم واحد، وينزل معه البرق.','3 أسهم معًا.','سهم واحد يعيد لك صحة.','5 أسهم بألوان وقوى مختلفة.'][e]+' الزر الأيمن يرمي. يحتاج سهامًا.':(EDIG[t]||EHIT)[e]+(t==='spear'?' يضرب من بعيد.':t==='hammer'?' ويصيب كل من حوله، ويحفر الصخر.':'')+' '+ERIGHT[e];
const TOOLU={axe:'لقطع الخشب بسرعة. الزر الأيسر مطولًا.',pick:'لحفر الحجر والعنبر والبلّور. الزر الأيسر مطولًا.',shovel:'لحفر العشب والتراب والرمل والثلج بسرعة. الزر الأيسر مطولًا.',spear:'سلاح. اضرب الوحوش بالزر الأيسر.'},SETU=['','','البس القطع الثلاث: النار تؤذيك نصف الأذى.','البس القطع الثلاث: الجليد لا يبطئك.','البس القطع الثلاث: تجد خامًا أكثر.','البس القطع الثلاث: ضربتك أقوى.','البس القطع الثلاث: لا نار ولا جليد ولا سقوط يؤذيك، وصحتك تعود بسرعة.','البس القطع الثلاث: لا نار ولا جليد ولا سقوط يؤذيك، وتجري أسرع، وصحتك تعود بسرعة.'];
Object.assign(USE,{lheart:'يعيد لك قلبًا خسرته، حتى 10 قلوب. بعدها لا تزيد قلوبك إلا إذا هزمت لاعبًا. الزر الأيمن لتستعمله.',gapple:'تعطيك 4 قلوب زيادة لمدة 3 دقائق، وتملأ صحتك. الزر الأيمن لتأكلها.',oapple:'أقوى طعام! تعطيك 10 قلوب زيادة لمدة 10 دقائق، وتملأ صحتك وطاقتك. الزر الأيمن لتأكلها.'});
Object.assign(USE,{void:'من قاع العالم. احفر إلى الأسفل حتى القاع، واكسره بمعول الفراغ. تصنع به أدوات الفراغ.',pick3x:'يكسر 9 قطع مرة واحدة. أبقِ Shift مضغوطًا لتكسر قطعة واحدة.',pick4x:'يكسر 16 قطعة مرة واحدة. أبقِ Shift مضغوطًا لتكسر قطعة واحدة.',tntpick:'كل قطعة تكسرها تنفجر وتكسر ما حولها، ولا يؤذيك الانفجار. لا تستعمله في بيتك!',vpick:'أقوى معول. المعول الوحيد الذي يكسر قاع العالم ويعطيك حجر الفراغ.',
 vaxe:'يكسر جذعًا واحدًا فتسقط الشجرة كلها.',vshovel:'تحفر 9 قطع من التراب والرمل والثلج مرة واحدة.',vsword:'أقوى سيف. الزر الأيمن يفتح دوّامة تسحب الوحوش إليك وتضربها.',vbow:'الزر الأيمن يرمي كرة فراغ قوية. لا يحتاج سهامًا.',
 garage:'الزر الأيمن: يفتح الكراج. اختر سيارة ولونًا، فتأتي إليك. المفتاح لا ينتهي.',car1:'الزر الأيمن: تأتي سيارة السباق. Shift للسرعة الكاملة. المفتاح لا ينتهي.',car2:'الزر الأيمن: يأتي الجيب. يصعد الجبال بسهولة. المفتاح لا ينتهي.',car3:'الزر الأيمن: تأتي الشاحنة. اصدم بها الوحوش! المفتاح لا ينتهي.',car4:'الزر الأيمن: تأتي سيارة المثلجات، ولها بوق جميل. المفتاح لا ينتهي.'});
Object.assign(USE,{b33:'ضعه في فتحة ارتفاعها 3 قطع. الزر الأيمن يفتحه ويغلقه. الوحوش لا تفتح الأبواب!',b39:'ضعه على الأرض، واضغط عليه بالزر الأيمن لتحفظ أغراضك فيه.',b40:'ضعها على الأرض، واضغط عليها بالزر الأيمن لتعطي سلاحك أو أدواتك أو دروعك قوة سحرية.'});
Object.assign(USE,{ship:'اقترب من البحر، وامسكها، واضغط الزر الأيمن، فتركب سفينتك. W للأمام، وA وD للدوران، والزر الأيسر يطلق المدفع. H: تنزل.',tmap:'اركب سفينتك، ثم امسك الخريطة واضغط الزر الأيمن لتبحر إلى بحر القراصنة. هناك تدلّك على الكنوز.',cutlass:'سيف سريع. الزر الأيسر يضرب الوحش الذي أمامك ومن بجانبه.',capsword:'من القبطان موج! الزر الأيمن: موجة ذهبية تضرب كل من حولك.',
 sub:'اقترب من البحر، وامسكها، واضغط الزر الأيمن لتنزل إلى الأعماق. Space للصعود، وShift للنزول، والزر الأيسر يطلق. اصعد إلى الأعلى لترجع.',trident:'من الحبّار العملاق! الزر الأيمن يرمي كرة ماء قوية.',rflag:'امسكه واضغط الزر الأيمن لتذهب إلى جزيرة السباق. وهناك اضغط مرة أخرى ليبدأ السباق.',cup1:'المركز الأول! الزر الأيمن: احتفال.',cup2:'المركز الثاني! الزر الأيمن: احتفال.',cup3:'المركز الثالث! الزر الأيمن: احتفال.',
 hflag:'امسكها واضغط الزر الأيمن لتبدأ اللعبة هنا. إذا كنت تتخفّى، اضغط مرة أخرى لتغيّر شكلك.'});
const say4=t=>!touch||!t?t:String(t).replace(/الزر الأيسر يضرب، وضغطة قصيرة بالأيمن/g,'زر الأداة يضرب، وضغطة قصيرة على الزر الأخضر').replace(/وضغطة قصيرة بالأيمن/g,'وضغطة قصيرة على الزر الأخضر').replace(/بالزر الأيمن/g,'بالزر الأخضر').replace(/الزر الأيمن/g,'الزر الأخضر').replace(/بالزر الأيسر/g,'بزر الأداة').replace(/الزر الأيسر/g,'زر الأداة').replace(/بزر E/g,'بزر الحقيبة').replace(/زر C/g,'زر الدرع').replace(/اضغط R/g,'اضغط زر التنين').replace(/Space/g,'زر القفز').replace(/Shift/g,'زر النزول').replace('مرّر الفأرة على','المس').replace('اسحب بالفأرة','اسحب بإصبعك').replace('. اضغط Ctrl و C لتنسخه','. اضغط عليه مطولًا لتنسخه');
const about=k=>say4(about0(k)),about0=k=>I[k].pw?POWER[I[k].pw].n+' (قوة '+LVN[I[k].pl]+' من ٣): '+POWER[I[k].pw].u+' '+about(I[k].base):USE[k]||(I[k].wear?`تحمي ${SLOTN[I[k].wear]} بنسبة ${Math.round(I[k].def*100)}%. اضغط عليها في الحقيبة لتلبسها. ${SETU[I[k].set]}`:I[k].tool?TOOLU[I[k].tool]:'للبناء. امسكه واضغط الزر الأيمن لتضعه.');
const guard=()=>Math.min(.85,Object.values(S.wear).reduce((a,k)=>a+(k?I[k].def:0),0)),fullSet=n=>PART.every(p=>base(S.wear[p])===p+n)||n===6&&fullSet(7);
function dress(k){const p=I[k].wear;if(S.wear[p]===k){delete S.wear[p];log('خلعت '+I[k].n)}else{S.wear[p]=k;S.done.wear=1;log('لبست '+I[k].n);tone(380,.12,.14,'triangle',560)}ui=1}
// out, count, needs, station (1 workbench, 2 fire)
const REC=[['b6',4,{b5:1}],['b21',1,{b6:4}],['axe1',1,{b6:3}],['pick1',1,{b6:4}],['spear1',1,{b6:3}],
 ['b22',1,{b5:3,b3:3}],['sword1',1,{b6:4}],['bow',1,{b6:3}],['arrow',6,{b6:1,b3:1}],['boat',1,{b6:12}],['axe2',1,{b6:2,b3:3},1],['pick2',1,{b6:2,b3:4},1],['spear2',1,{b6:2,b3:3},1],['sword2',1,{b6:1,b3:4},1],['sword3',1,{b6:1,crystal:4},1],['sword4',1,{b6:1,gold:4},1],['sword5',1,{b6:1,diamond:4},1],['sword6',1,{star:2,diamond:4},1],
 ['b12',2,{amber:1,b6:1}],['b23',1,{b6:4,petal:6},1],['b23',1,{b6:3,wool:3},1],['cheese',1,{milk:2},2],['b33',1,{b6:6},1],['b39',1,{b6:8},1],['b40',1,{b3:6,crystal:3,gold:2,petal:6},1],['glider',1,{b6:4,petal:8,amber:2},1],
 ['steak',1,{meat:1},2],['grill',1,{chop:1},2],
 ['ammo',40,{b3:2,amber:1}],['pistol',1,{b3:4,amber:2},1],['smg',1,{gold:3,amber:3},1],['shotgun',1,{b6:3,gold:3},1],['sniper',1,{crystal:4,gold:3},1],['launcher',1,{diamond:3,gold:3,amber:4},1],['heavy',1,{b3:4,gold:3},1],['rifle',1,{gold:5,amber:4},1],['minigun',1,{gold:6,diamond:2,amber:4},1],['laser',1,{crystal:6,diamond:2,gold:2},1],['icegun',1,{crystal:8,gold:3},1],['flamer',1,{amber:8,gold:4},1],['plasma',1,{diamond:4,crystal:4,gold:4},1],['bossgun',1,{star:1,diamond:6,gold:6},1],
 ['bomb',4,{b3:3,amber:1}],['bigbomb',1,{bomb:4,dust:1},1],['icebomb',3,{b3:2,crystal:1},1],['bounce',4,{b3:2,petal:3}],['firework',3,{b6:1,petal:3}],
 ...Object.keys(ETY).flatMap(t=>[1,2,3,4,5,6].map(e=>['e'+e+t,1,{b6:2,...EL[e].q,...(t==='hammer'?{b3:4}:{})},1])),
 ['drill',1,{gold:3,crystal:3,b3:4},1],['saw',1,{gold:2,crystal:2,b6:3},1],['hook',1,{b6:3,b3:3}],['spyglass',1,{b6:2,crystal:1},1],['wand',1,{b6:3,amber:2}],['springs',1,{wool:2,amber:3},1],['kit',2,{wool:1,berry:3}],
 ['dinoegg',1,{meat:6,amber:4,b3:4},1],['dz',1,{gold:2,amber:4,b3:6},1],['rocket',1,{gold:4,crystal:3,diamond:1,b3:6},1],
 ['lheart',1,{berry:4,gold:4,diamond:1},1],['gapple',1,{berry:4,gold:4},1],['oapple',1,{gapple:2,diamond:3},1],['garage',1,{b6:4,amber:2},1],['car1',1,{gold:3,amber:4,b3:4},1],['car2',1,{gold:2,amber:4,b3:6},1],['car3',1,{gold:4,diamond:1,b3:8},1],['car4',1,{gold:2,milk:2,amber:3},1],
 ['pick3x',1,{gold:3,amber:3},1],['pick4x',1,{pick3x:1,gold:3,diamond:2},1],['tntpick',1,{gold:3,amber:4,b3:4},1],['vpick',1,{diamond:3,crystal:4,dust:3},1],['vaxe',1,{void:3,diamond:1},1],['vshovel',1,{void:2,diamond:1},1],['vsword',1,{void:4,diamond:2},1],['vbow',1,{void:3,gold:2},1],['head7',1,{void:4,diamond:1},1],['chest7',1,{void:6,diamond:2},1],['feet7',1,{void:3,diamond:1},1],
 ['roast',1,{berry:2},2],['pie',1,{berry:3,honey:1},2],['tea',1,{berry:1,dust:2},2],
 ['head1',1,{b6:4,petal:2},1],['chest1',1,{b6:8,petal:3},1],['feet1',1,{b6:3,petal:2},1],
 ['head2',1,{amber:4,b6:2},1],['chest2',1,{amber:7,b6:3},1],['feet2',1,{amber:3,b6:1},1],['head3',1,{crystal:4,amber:1},1],['chest3',1,{crystal:7,amber:2},1],['feet3',1,{crystal:3,amber:1},1],
 ['axe4',1,{b6:2,gold:3},1],['pick4',1,{b6:2,gold:3},1],['spear4',1,{b6:2,gold:3},1],['head4',1,{gold:4},1],['chest4',1,{gold:7},1],['feet4',1,{gold:3},1],
 ['axe5',1,{b6:2,diamond:3},1],['pick5',1,{b6:2,diamond:3},1],['spear5',1,{b6:2,diamond:3},1],['head5',1,{diamond:4,gold:1},1],['chest5',1,{diamond:6,gold:2},1],['feet5',1,{diamond:3,gold:1},1],
 ['axe6',1,{star:2,diamond:2},1],['pick6',1,{star:2,diamond:2},1],['spear6',1,{star:2,diamond:3},1],['head6',1,{star:2,diamond:2},1],['chest6',1,{star:3,diamond:3},1],['feet6',1,{star:2,diamond:2},1],
 ['charm',1,{crystal:4,dust:4,amber:2},1],['axe3',1,{b6:2,crystal:3},1],['pick3',1,{b6:2,crystal:4},1],['spear3',1,{b6:2,crystal:3},1],
 ['b10',4,{b2:3},2],['b11',2,{b4:2},2],['b13',4,{b4:2,b3:1},1],['b14',6,{b10:3,crystal:1},1],['b15',4,{b10:3,petal:1},1]];
REC.push(['ship',1,{b6:12,b5:4,wool:2},1],['tmap',1,{b6:2,petal:4}],['cutlass',1,{b6:2,gold:3},1],['sub',1,{gold:3,crystal:3,amber:2},1],['rflag',1,{b6:3,petal:3}],['hflag',1,{b6:3,petal:2}]);
const TASKS=[['اجمع 3 جذوع من شجرة. اضغط الزر الأيسر مطولًا.',()=>has('b5')>=3||S.done.b6],['افتح الحقيبة بزر E واصنع ألواحًا.',()=>S.done.b6],['اصنع معولًا خشبيًا.',()=>S.done.pick1],
 ['احفر بالمعول واجمع 6 أحجار.',()=>has('b3')>=6||S.done.b22],['اصنع موقدًا وضعه قرب بيتك. الضوء يبعد العتمة.',()=>S.done.b22&&S.done.put22],['اصنع سيفًا لتحمي نفسك في الليل.',()=>S.done.spear1||S.done.spear2||S.done.sword1||S.done.sword2],['اصنع قوسًا وسهامًا، واضغط الزر الأيمن لترمي.',()=>S.done.bow&&S.done.arrow||S.done.w1],['اضرب بقرة أو خروفًا لتأخذ لحمًا، ثم اطبخه على الموقد.',()=>S.done.steak||S.done.grill||S.done.w1],
 ['اصنع طاولة الصنع وضعها على الأرض.',()=>S.done.put21],['قف قرب الطاولة واصنع معولًا حجريًا.',()=>S.done.pick2],['ابحث عن صخر العنبر البرتقالي واصنع فوانيس.',()=>S.done.b12],
 ['اصنع سريرًا ونم فيه ليلًا.',()=>S.done.slept],['اصنع قاربًا من 12 لوحًا.',()=>S.mp!==2||S.done.boat||S.done.w1],['اتبع الشارع إلى البحر، واركب القارب إلى الجزيرة البعيدة. الخريطة: G.',()=>S.mp!==2||S.done.isle||S.done.w1],['اهزم هائج، صاحب الجزيرة! يترك لك صندوق كنز.',()=>S.mp!==2||S.beat[0]||S.done.w1],['اجمع 5 قطع عنبر، وادخل البوابة البرتقالية. الخريطة: G.',()=>S.done.w1],['اهزم الوحش الأسود! اتبع العمود الأحمر.',()=>S.beat[1]],['اجمع 5 بلّورات وادخل البوابة الزرقاء.',()=>S.done.w2],['اهزم ثلجون، الوحش الأبيض والأزرق!',()=>S.beat[2]],
 ['معك القلبان. ادخل البوابة البنفسجية.',()=>S.done.w3],['اهزم التنين سرمد! احمل قوسًا وسهامًا كثيرة.',()=>S.beat[3]],['ضع بيضة التنين على الأرض قرب موقد أو فانوس، وانتظر حتى تفقس.',()=>S.pet],['أطعم تنينك الصغير حتى يكبر.',()=>S.pet&&S.pet.g>=GROWN],['اضغط R واركب تنينك!',()=>S.done.ride],['ابحث عن الذهب والألماس في عمق الجبال، واصنع معولًا ألماسيًا.',()=>S.done.pick5],['اتبع الرنين تحت الأرض، واصنع غرضًا أسطوريًا من The God Item.',()=>['axe6','pick6','spear6','head6','chest6','feet6'].some(k=>S.done[k])],['اجمع 3 من غبار الليل وادخل البوابة الوردية. اتبع العمود الوردي.',()=>S.done.w4],['اهزم فكّاك! يعود ثلاث مرات.',()=>S.beat[4]],['اجمع 3 قطع ذهب وادخل البوابة الصفراء.',()=>S.done.w5],['اهزم سندان! انتظر حتى تعلق مطرقته.',()=>S.beat[5]],['اجمع 8 قطع عنبر وادخل البوابة النيلية.',()=>S.done.w6],['اهزم لكّام! ابتعد حتى يدوخ.',()=>S.beat[6]],['اجمع 8 بلّورات وادخل البوابة البنّية.',()=>S.done.w7],['اهزم صخران!',()=>S.beat[7]],['اجمع 20 جذعًا وادخل البوابة الخضراء.',()=>S.done.w8],['اهزم لفّاف! اقفز فوق حبله.',()=>S.beat[8]],['اجمع 5 ذهب و5 بلّور وادخل بوابة المخترق الخضراء. خذ سلاحًا قويًا.',()=>S.done.w10],['اهزم المخترق شِفرة! اضربه عندما يتعطل حاسوبه.',()=>S.beat[10]],['اصنع بابًا وصندوقًا وضعهما في بيتك.',()=>S.done.put33&&S.done.put39],['اصنع زهرة الضوء، وأعطِ أحد أغراضك قوة سحرية.',()=>S.done.magic],['اجمع بذور الضوء. اتبع الأعمدة الصفراء.',()=>wings()],['صارت لك أجنحة! اضغط Space في الهواء وطِر.',()=>false]];
// ---------- State ----------
let clock=0,S,mode='load',edits=new Map(),wed=[],canSave=true;
const fresh=s=>({v:1,seed:s,p:null,yaw:0,pitch:-.1,hp:10,en:10,bag:{},bar:Array(9).fill(null),sel:0,time:.06,day:1,mo:{dug:[],prl:[]},got:[],home:null,done:{},task:0,grow:[],w:0,open:{},beat:{},pet:null,egg:null,wear:{},seedN:0,mz:4,free:0,diff:1,ch:{},dr:[],mods:[],mr:0});
// worlds saved on the first, smaller map keep everything: each cell moves with its island to the middle of the big one
function grown(d){if(d.mz===4)return d;const was3=d.mz===3,w0=was3?1024:d.mz===2?288:160,n0=w0*w0,o0=(W-w0)/2;try{const t=JSON.stringify(d);if(t.length<4e5)localStorage.setItem(SAVE+(was3?'-wide':w0===288?'-mid':'-small'),t)}catch(e){}const f=i=>{const r=i%n0;return(r%w0+o0)+((r/w0|0)+o0)*W+(i/n0|0)*N},mv=p=>Array.isArray(p)?[p[0]+o0*SX,p[1],p[2]+o0*SZ,...p.slice(3)]:p,E=l=>(Array.isArray(l)?l:[]).map(([i,c])=>[f(i),c]);
  if(Array.isArray(d.dr))d.dr=d.dr.map(q=>q&&q.p?{...q,p:mv(q.p)}:q);d.nag=mv(d.nag);if(d.pal&&d.pal.home)d.pal.home=mv(d.pal.home);
  d.edits=E(d.edits);d.ew=(Array.isArray(d.ew)?d.ew:[]).map(E);d.p=mv(d.p);d.home=mv(d.home);if(d.egg)d.egg.p=mv(d.egg.p);d.grow=(d.grow||[]).map(([i,t])=>[f(i),t]);if(d.bd)d.bd=Object.fromEntries(Object.entries(d.bd).map(([k,v])=>[f(+k),v]));if(d.ch)d.ch=Object.fromEntries(Object.entries(d.ch).map(([k,v])=>{const[w,i]=k.split(':');return[w+':'+f(+i),v]}));
  if(d.gs)d.gs=Object.fromEntries(Object.entries(d.gs).map(([k,v])=>{const[w,i]=k.split(':');return[w+':'+f(+i),v]}));if(Array.isArray(d.melt))d.melt=d.melt.map(([i,...r])=>[f(i),...r]);d.pad=mv(d.pad);if(Array.isArray(d.back))d.back=[d.back[0]+o0,d.back[1]+o0];d.mz=4;d.kp=keepOf(d);d.news=1;if(was3)return d;
  d.beat=d.beat||{};const c=d.champ||0;if(d.beat[4])for(let i=4;i<8;i++)d.beat[i]=1;else for(let i=0;i<c;i++)d.beat[4+i]=1;delete d.champ;delete d.g4;return d}
// Squares of 16 cells where the players of an older world built, dug, or left something (and 8 cells round it). New roads and gates stay out of them, for good.
function keepOf(d){const KW=W/16,o=new Set(),add=(x,z)=>{for(const a of[-8,8])for(const b of[-8,8]){const p=(x+a)>>4,q=(z+b)>>4;if(p>=0&&q>=0&&p<KW&&q<KW)o.add(p+q*KW)}},pos=p=>{if(Array.isArray(p)&&Number.isFinite(p[0])&&Number.isFinite(p[2]))add(...toCell(p[0],p[2]))},cell=i=>{const r=i%N;add(r%W,r/W|0)};
  for(const[i]of d.edits)cell(i);for(const[i]of d.grow)cell(i);if(!d.w)pos(d.p);pos(d.home);pos(d.pad);if(d.pal)pos(d.pal.home);if(Array.isArray(d.nag)&&!d.nag[3])pos(d.nag);if(d.egg&&!d.egg.w)pos(d.egg.p);for(const q of d.dr||[])if(q&&!q.w)pos(q.p);if(Array.isArray(d.back))add(...d.back);return[...o].sort((a,b)=>a-b)}
const okKp=l=>(Array.isArray(l)?l:[]).filter(k=>Number.isInteger(k)&&k>=0&&k<(W/16)**2).slice(0,(W/16)**2);
// S.mr: 1 = rich (every item of the world's mods is there and never runs out), 0 = poor (find and craft them)
const richK=k=>!!(S&&S.mr&&I[k]&&I[k].mod&&!I[k].pw&&!I[k].craft&&modOn(I[k].mod)),richAll=()=>S.mr&&!S.free?Object.keys(I).filter(richK):[];
const has=k=>S.free||richK(k)?99:k==='petal'?PET.reduce((a,b)=>a+(S.bag[b]||0),0):S.bag[k]||0;
function take(k,n){if(S.free||richK(k)){ui=1;return}if(k==='petal'){for(const p of PET){const m=Math.min(n,has(p));if(m){take(p,m);n-=m}}return}S.bag[k]-=n;if(S.bag[k]<=0){delete S.bag[k];S.bar=S.bar.map(b=>b===k?null:b)}ui=1}
const LV=a=>a[S.diff??1];
function give(k,n,quiet){quiet=quiet||!!S.free;S.bag[k]=(richK(k)?S.bag[k]||0:has(k))+n;const wr=I[k].wear;if(wr){const o=S.wear[wr];if(!o||I[o].def<I[k].def){S.wear[wr]=k;S.done.wear=1;if(!quiet)log('لبست '+I[k].n)}}else if(!S.bar.includes(k)){let i=S.bar.indexOf(null);const t=I[k].tool;if(t&&t!=='bow'){const o=S.bar.findIndex(b=>b&&I[b].tool===t&&I[b].lv<I[k].lv);if(o>=0)i=o}if(i>=0)S.bar[i]=k}if(!quiet)log('+'+n+' '+I[k].n);ui=1}
function save(){if(!S||!S.p||mode==='load'||mode==='travel')return;if(guest()){if(net.ready)saveGuest();if(!net.ready||!net.home)return}else if(net.room&&S.org&&S.org.k!==myKey)saveGuest();if(!canSave)return;S.p=[P.x,P.y,P.z];S.yaw=yaw;S.pitch=pitch;try{localStorage.setItem(SAVE,JSON.stringify({...S,edits:[...wed[0]],ew:wed.slice(1).map(m=>[...m])}));noteWorld()}catch(e){canSave=false;log('لا توجد مساحة لحفظ العالم. احذف عالمًا قديمًا.')}}
function noteWorld(){let w=worlds.find(q=>q.id===cur);if(!w)worlds.push(w={id:cur,n:S.name||'عالمي الأول'});Object.assign(w,{f:S.free?1:0,m:S.mods,r:S.mr?1:0,d:S.diff,day:S.day,at:Date.now(),...(S.org&&S.org.k!==myKey?{of:S.org.k+S.org.w,ln:(S.ln||[]).at(-1)}:{}),...(net.room&&net.mates.size?{pc:net.code}:{})});keepWorlds()}
function readSave(){try{const d=JSON.parse(localStorage.getItem(SAVE));return d&&d.v===1?d:null}catch(e){return null}}
// ---------- Scene ----------
// On many Windows laptops handing each finished frame to the browser costs more than drawing it (measured: 30 frames a second
// for an empty picture, 60 with this). So on Windows with a real graphics card the picture goes straight to the screen. "العرض السريع" turns it off.
const cv=$('view'),phone=/iPhone|iPad|Android/.test(navigator.userAgent)||navigator.maxTouchPoints>1&&/Macintosh/.test(navigator.userAgent),gpu=(()=>{try{const g=document.createElement('canvas').getContext('webgl',{powerPreference:'high-performance'}),x=g.getExtension('WEBGL_debug_renderer_info'),n=x?String(g.getParameter(x.UNMASKED_RENDERER_WEBGL)):'';g.getExtension('WEBGL_lose_context')?.loseContext();return n}catch(e){return''}})(),
  feeble=/Windows|Linux/.test(navigator.userAgent)&&!phone&&/Intel|Radeon\(TM\) Graphics|Vega/i.test(gpu)&&!/Arc/i.test(gpu),canQuick=!phone&&/Windows/.test(navigator.userAgent)&&/Direct3D|D3D/i.test(gpu)&&!/swiftshader|basic render|warp/i.test(gpu),quick=canQuick&&!(()=>{try{return/^[1b]$/.test(localStorage.getItem('sudasia-slowview'))}catch(e){}})();let ren;if(quick)document.documentElement.classList.add('quick');
try{const at={alpha:false,antialias:!feeble,depth:true,stencil:true,premultipliedAlpha:true,preserveDrawingBuffer:false,powerPreference:'high-performance',desynchronized:quick},context=cv.getContext('webgl2',at)||cv.getContext('webgl',at);ren=new THREE.WebGLRenderer({canvas:cv,...(context?{context}:{}),antialias:!feeble,powerPreference:'high-performance'})}catch(e){$('loadt').textContent='المتصفح لا يستطيع تشغيل الرسوم ثلاثية الأبعاد. جرّب متصفح Chrome أو Edge.';throw e}
const coarse=matchMedia('(pointer:coarse)').matches&&!matchMedia('(any-pointer:fine)').matches||/iPhone|iPad|Android/.test(navigator.userAgent);
const strong=/RTX|GTX 1[0-9]{3}|RX [5-9]\d{3}|Apple M\d|Arc/i.test(gpu);
// a graphics card built into the processor starts light
const START=REAL.on?3:2;
// the saved level belongs to one graphics card: with another card the game tries again
let calm=3;let look0=(()=>{try{const o=JSON.parse(localStorage.getItem('sudasia-look'));if(!o||typeof o!=='object')return{};if(o.g!==gpu)delete o.c;return o}catch(e){return{}}})(),pick=[0,1,2].includes(look0.k)?look0.k:null,lv=Number.isInteger(look0.c)&&look0.c>=0&&look0.c<6?look0.c:coarse?2:strong?0:feeble?START:1,rs=1,gq=pick??Math.max(0,2-lv),pr=1;const ratio=()=>Math.min(devicePixelRatio||1,[coarse?1.25:1,1.25,1.75][gq],Math.sqrt([coarse?1.7e6:2.1e6,2.3e6,4.2e6][gq]/(innerWidth*innerHeight||1)));const FAR=[80,98,115],SPAN=[24,28,34];ren.setPixelRatio(pr=ratio());
ren.shadowMap.enabled=true;ren.shadowMap.type=strong?THREE.PCFSoftShadowMap:THREE.PCFShadowMap;
const scene=new THREE.Scene(),cam=new THREE.PerspectiveCamera(72,1,.08,420);scene.add(cam);
scene.fog=new THREE.Fog(0xffffff,38,115);
const hemi=new THREE.HemisphereLight(0xffffff,0xffffff,.6),sun=new THREE.DirectionalLight(0xffffff,.7);scene.add(hemi,sun,sun.target);
sun.castShadow=true;sun.shadow.mapSize.set(1024,1024);Object.assign(sun.shadow.camera,{left:-34,right:34,top:34,bottom:-34,near:1,far:150});ren.shadowMap.autoUpdate=false;sun.shadow.bias=-.0006;sun.shadow.normalBias=.05;
const lamps=[0,1,2,3].map(()=>{const l=new THREE.PointLight(0xffb45a,0,13,1.6);scene.add(l);return l});
paint();grain();
const tex=new THREE.CanvasTexture(atlas);tex.anisotropy=Math.min(8,ren.capabilities.getMaxAnisotropy());
const plain=new THREE.MeshLambertMaterial({map:tex,vertexColors:true}),rich=new THREE.MeshPhongMaterial({map:tex,vertexColors:true,...(strong?{bumpMap:tex,bumpScale:.03}:{}),specular:0x2c2830,shininess:14}),mats=[gq>1?rich:plain,finish(new THREE.MeshLambertMaterial({map:tex,vertexColors:true,transparent:true,depthWrite:false,side:THREE.DoubleSide}),'glass'),finish(new THREE.MeshBasicMaterial({map:tex,vertexColors:true}),'glow')];finish(plain,'solid');finish(rich,'solid');
const QX=Math.ceil(W/CS),QZ=Math.ceil(D/CS),chunks=[],dirty=new Set(),live=new Set();let line=[];
const chunkAt=(i,x,z)=>(cx(i%QX*CS+8,0)-x)**2+(cz((i/QX|0)*CS+8)-z)**2;
function dropChunk(i){for(const m of chunks[i])if(m){scene.remove(m);REAL.on?REAL.drop(m):m.geometry.dispose()}delete chunks[i];live.delete(i)}
// the map is far too wide to draw at once: pieces of land are made as you come near and put away behind you
function queueLand(X,Z){const f=FAR[gq]+20,a=Math.floor((X-f)/SX/CS),b=Math.floor((Z-f)/SZ/CS),c=Math.floor((X+f)/SX/CS),d=Math.floor((Z+f)/SZ/CS);line=[];for(let z=Math.max(0,b);z<=Math.min(QZ-1,d);z++)for(let x=Math.max(0,a);x<=Math.min(QX-1,c);x++){const i=x+z*QX;if(live.has(i))continue;const q=chunkAt(i,X,Z);if(q<f*f)line.push([q,i])}line.sort((p,q)=>q[0]-p[0]);const g=(f+85)**2;for(const i of live)if(chunkAt(i,X,Z)>g)dropChunk(i)}
function layLand(ms){const t=performance.now();while(line.length){const[q,i]=line[line.length-1];line.pop();if(!live.has(i))buildChunk(i);if(performance.now()-t>(q<1600?12:ms))return}}
function buildChunk(i){live.add(i);
  const old=chunks[i]||[];old.forEach(m=>{if(m){scene.remove(m);REAL.on?REAL.drop(m):m.geometry.dispose()}});if(REAL.on){chunks[i]=REAL.build(i);seeT=0;return}
  chunks[i]=meshChunk(i%QX,i/QX|0).map((o,k)=>{if(!o.ix.length)return null;const m=new THREE.Mesh(toGeo(o),mats[k]);m.castShadow=k!==1;m.receiveShadow=k===0;m.matrixAutoUpdate=false;if(k===1)m.renderOrder=2;scene.add(m);return m});
}
const lights=new Map();
function setCell(x,y,z,id,record=true){
  const i=at(x,y,z),was=cells[i];if(record&&!hush){if(!sameThing(was,id)&&shutOut(i)){lockSay();return}brand(S.w,i,was,id,mineW())}cells[i]=id;retop(x+z*W);if(record){edits.set(i,id);if(MODEL(id))ev('b',S.w,i,id,r2((S.bd&&S.bd[i])||0));else ev('b',S.w,i,id)}
  if(LAMP[id])lights.set(i,[cx(x,z),y*H+H/2,cz(z)]);else lights.delete(i);
  const a=x/CS|0,b=z/CS|0,m=x%CS,n=z%CS;
  if(!(MODEL(id)&&MODEL(was)))for(let q=-1;q<2;q++)for(let r=-1;r<2;r++){const c=a+q,d=b+r;if(c<0||d<0||c>=QX||d>=QZ)continue;if((q<0&&m>0)||(q>0&&m<CS-1)||(r<0&&n>0)||(r>0&&n<CS-1))continue;dirty.add(c+d*QX)}
  {const v=Math.min(255,tops[x+z*W]*5);if(hmap[x+z*W]!==v){hmap[x+z*W]=v;hdirty=true;hdots.add(x+z*W)}}
  hideDecor(i);hideDecor(i+N);if(MODEL(id)||beds.has(i)||REAL.on&&REAL.isThing(id))setBed(i,REAL.on&&!MODEL(id)&&!REAL.isThing(id)?0:id);
}
const wet=(x,y,z)=>{if(S.w===DEEP)return y<31.2;if(y>=SEAY||S.w===3||S.w===SPACE)return false;const [a,b]=toCell(x,z);return a<0||b<0||a>=W||b>=D||!landCol[a+b*W]};
// ---------- Sky ----------
const skyU={hi:{value:new THREE.Color()},lo:{value:new THREE.Color()},sd:{value:new V3(0,1,0)},sc:{value:new THREE.Color()},nt:{value:0},du:{value:0},rl:{value:0},tm:{value:0},rn:{value:0}};
const sky=new THREE.Mesh(new THREE.SphereGeometry(380,32,20),new THREE.ShaderMaterial({uniforms:skyU,side:THREE.BackSide,depthWrite:false,fog:false,
 vertexShader:'varying vec3 d;void main(){d=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
 fragmentShader:`varying vec3 d;uniform vec3 hi,lo,sd,sc;uniform float nt,du,rl,tm,rn;
 float h2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}float vn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){float s=0.,a=.5;for(int i=0;i<5;i++){s+=a*vn(p);p=p*2.03+7.;a*=.5;}return s;}
 float h(vec3 p){return fract(sin(dot(p,vec3(12.9,78.2,37.7)))*43758.5);}
 void main(){vec3 n=normalize(d);float t=clamp(n.y*1.7,0.,1.);vec3 c=mix(lo,hi,pow(t,.65));float s=dot(n,sd);
 // sunset: blue light is scattered away, red and gold stay low and near the sun
 float hz=exp(-max(n.y,0.)*5.),az=.5+.5*dot(normalize(n.xz+1e-4),normalize(sd.xz+1e-4)),ph=.75*(1.+s*s);vec3 wm=mix(vec3(1.,.33,.3),vec3(1.,.68,.26),smoothstep(.35,1.,az)*hz);
 c=mix(c,wm,du*hz*(.1+.62*az*az));c+=vec3(.35,.12,.32)*du*exp(-abs(n.y-.3)*6.)*(1.-az)*.5*ph;
 c+=sc*(pow(max(s,0.),24.)*.22+pow(max(s,0.),180.)*.35);c=mix(c,mix(sc,vec3(1.),.75)*1.25,smoothstep(.9965,.9975,s));
 if(rl>.5&&n.y>.01){vec2 p=n.xz/(n.y+.16)*1.5+vec2(tm*.012,tm*.004);float q=fb(p)+rn*.3,a=smoothstep(.47,.78,q)*smoothstep(.01,.2,n.y);vec3 cc=mix(vec3(1.),vec3(.62,.66,.72),smoothstep(.55,1.05,q))*mix(1.,.62,rn);cc=mix(cc,lo*.55,nt*.8);cc=mix(cc,wm,du*hz*.6);c=mix(c,cc,a*.93);}
 vec3 g=floor(n*110.);float k=h(g);vec3 f=fract(n*110.)-.5;c+=nt*step(.9965,k)*smoothstep(.4,.05,length(f))*step(.02,n.y);gl_FragColor=vec4(c,1.);
#include <tonemapping_fragment>
}`}));
sky.renderOrder=-2;scene.add(sky);
const clouds=new THREE.InstancedMesh(new THREE.CylinderGeometry(1,1,1,6),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.86,fog:false,depthWrite:true}),130);
{const m=new THREE.Matrix4(),q=new THREE.Quaternion();let k=0;for(let c=0;c<18;c++){const x=Math.random()*420-210,z=Math.random()*420-210,y=52+Math.random()*16,n=k+7;for(;k<n;k++){const r=3+Math.random()*6;m.compose(new V3(x+Math.random()*20-10,y+Math.random()*2,z+Math.random()*12-6),q,new V3(r,1.2+Math.random()*2,r));clouds.setMatrixAt(k,m)}}clouds.count=k}
scene.add(clouds);
// ---------- Sea ----------
let hdirty=false;const hdots=new Set(),hdot=new THREE.DataTexture(new Uint8Array(1),1,1,THREE.LuminanceFormat),hmap=new Uint8Array(N),htex=new THREE.DataTexture(hmap,W,D,THREE.LuminanceFormat);htex.magFilter=htex.minFilter=THREE.LinearFilter;htex.unpackAlignment=1;
const ltex=new THREE.DataTexture(landCol,W,D,THREE.LuminanceFormat);ltex.unpackAlignment=1;ltex.magFilter=ltex.minFilter=THREE.NearestFilter;
const seaU={h:{value:htex},ld:{value:ltex},t:{value:0},fc:{value:new THREE.Color()},l:{value:1},sd:skyU.sd,sc:skyU.sc,cp:{value:new V3()},ca:{value:new V3(.33,.87,.82)},cb:{value:new V3(.04,.5,.66)},cf:{value:new V3(1,1,1)},mi:{value:null},mm:{value:new THREE.Matrix4()},mOn:{value:0},hi:skyU.hi,lo:skyU.lo};
const sea=new THREE.Mesh(new THREE.PlaneGeometry(900,900),new THREE.ShaderMaterial({uniforms:seaU,transparent:true,depthWrite:false,side:THREE.DoubleSide,
 vertexShader:'varying vec3 w;varying float z;void main(){vec4 q=modelMatrix*vec4(position,1.);w=q.xyz;q=viewMatrix*q;z=-q.z;gl_Position=projectionMatrix*q;}',
 fragmentShader:`varying vec3 w;varying float z;uniform sampler2D h,ld,mi;uniform mat4 mm;uniform float mOn;uniform vec3 hi,lo;uniform float t,l;uniform vec3 fc,ca,cb,cf,sd,sc,cp;
 bool land(vec2 p){float q=(.57735027*p.x-p.y/3.)/${R},r=(2./3.*p.y)/${R},s=-q-r;vec3 k=floor(vec3(q,r,s)+.5),d=abs(k-vec3(q,r,s));if(d.x>d.y&&d.x>d.z)k.x=-k.y-k.z;else if(d.y>d.z)k.y=-k.x-k.z;vec2 c=vec2(k.x+floor(k.y*.5),k.y);if(c.x<0.||c.y<0.||c.x>=${W}.||c.y>=${D}.)return false;return texture2D(ld,(c+.5)/vec2(${W}.,${D}.)).r>0.;}
 void main(){if(land(w.xz))discard;vec2 u=vec2((w.x/${SX.toFixed(5)}+.25)/${W}.,(w.z/${SZ.toFixed(5)}+.5)/${D}.);float g=1.;if(u.x>0.&&u.x<1.&&u.y>0.&&u.y<1.)g=texture2D(h,u).r*51.;float dp=${SEA}.-g;
 float a=sin(w.x*.9+t*1.1)+sin(w.z*1.1-t*.9)+sin((w.x+w.z)*.55+t*.7);float s=smoothstep(0.,6.,dp+a*.25);
 vec3 c=mix(ca,cb,s);c=mix(c,cf,smoothstep(1.1,.35,dp+a*.17)*.8);
 vec2 q=w.xz;vec3 n=normalize(vec3(.10*cos(q.x*.9+t*1.1)+.07*cos((q.x+q.y)*2.3+t*1.9)+.05*cos(q.x*5.1-q.y*3.3+t*2.7),1.,.10*cos(q.y*1.1-t*.9)+.07*cos((q.x-q.y)*2.1-t*1.7)+.05*cos(q.y*5.7+q.x*2.9+t*2.4)));
 vec3 vd=normalize(cp-w);float fr=pow(1.-max(dot(n,vd),0.),4.);vec3 e=reflect(-vd,n);vec3 rc=mix(lo,hi,pow(clamp(e.y*1.7,0.,1.),.65));
 if(mOn>.5){vec4 m=mm*vec4(w,1.);vec2 mu=m.xy/m.w+n.xz*(.16/(1.+z*.05));rc=texture2D(mi,clamp(mu,.002,.998)).rgb;}
 float k0=mOn>.5?clamp(.24+fr*.95,0.,.9):fr*.65;c*=l;c=mix(c,rc,k0*(1.-smoothstep(1.1,.35,dp+a*.17)*.6));c+=sc*l*pow(max(dot(n,normalize(vd+normalize(sd))),0.),160.)*1.1;float f=smoothstep(45.,160.,z);gl_FragColor=vec4(mix(c,fc,f),mix(mix(mOn>.5?.72:.62,.95,s),1.,f));
#include <tonemapping_fragment>
}`}));
sea.rotation.x=-Math.PI/2;sea.position.set(cx(W/2,0),SEAY,cz(D/2));sea.frustumCulled=false;sea.renderOrder=1;scene.add(sea);
if(REAL.on)REAL.attach({ren,scene,cam,sky,skyU,sea,seaU,clouds,sun,hemi,chunks,q:gq,get bits(){return bits}});
// ---------- Small plants ----------
let decorIdx=new Map(),plants=[];const ZERO=new THREE.Matrix4().makeScale(0,0,0);
function merge(list){const p=[],n=[],c=[];for(let[g,col]of list){g=g.toNonIndexed();p.push(...g.attributes.position.array);n.push(...g.attributes.normal.array);const k=new THREE.Color(col);for(let i=0;i<g.attributes.position.count;i++)c.push(k.r,k.g,k.b)}const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('normal',new THREE.Float32BufferAttribute(n,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));return g}
const windU={value:0},eyeU={value:new V3()},LAWNR=[0,30,46],PLANTR=[46,58,84],leafy=far=>{const m=new THREE.MeshLambertMaterial({vertexColors:true});m.onBeforeCompile=h=>{h.uniforms.wt=windU;h.uniforms.ey=eyeU;h.uniforms.fr=far;h.vertexShader='uniform float wt,fr;uniform vec3 ey;\n'+h.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_INSTANCING\nfloat wa=sin(wt*1.7+instanceMatrix[3].x*.5+instanceMatrix[3].z*.35);transformed.x+=wa*.22*position.y*position.y;transformed.z+=wa*.12*position.y*position.y;transformed*=smoothstep(fr,fr*.8,distance(ey.xz,instanceMatrix[3].xz));\n#endif')};return m},plantFar={value:58},lawnFar={value:30},vmat=leafy(plantFar),lawnMat=leafy(lawnFar);lawnMat.customProgramCacheKey=vmat.customProgramCacheKey=()=>'leafy';
const part=(g,col,x=0,y=0,z=0,rx=0,ry=0,rz=0)=>{g.rotateX(rx);g.rotateY(ry);g.rotateZ(rz);g.translate(x,y,z);return[g,col]};
const tuft=merge([0,1,2,3,4].map(i=>part(new THREE.ConeGeometry(.045,.34+i%3*.09,3,1,true),i%2?'#6fd6a6':'#48b088',Math.cos(i*1.26)*.13,.17,Math.sin(i*1.26)*.13,Math.sin(i*1.26)*.35,0,-Math.cos(i*1.26)*.35)));
const flower=merge([part(new THREE.CylinderGeometry(.02,.025,.42,3,1,true),'#2f9a7b',0,.21,0),...[0,1,2,3,4,5].map(i=>part(new THREE.OctahedronGeometry(.08),'#ffffff',Math.cos(i*1.047)*.11,.43,Math.sin(i*1.047)*.11)),part(new THREE.OctahedronGeometry(.07),'#ffc93c',0,.46,0)]);
// Plants live in patches, so only the patches near the player and in view are drawn.
const PS=24,PX=Math.ceil(W/PS),PZ=Math.ceil(D/PS),PR=20,patchGeo=new Map();
const patchOf=(x,z)=>(x/PS|0)+(z/PS|0)*PX,patchMid=r=>[cx(r%PX*PS+PS/2,0),cz((r/PX|0)*PS+PS/2)];
function patchShape(g,r){let a=patchGeo.get(g);if(!a)patchGeo.set(g,a=[]);if(!a[r]){const o=a[r]=new THREE.BufferGeometry(),[x,z]=patchMid(r);for(const k in g.attributes)o.setAttribute(k,g.attributes[k]);o.boundingSphere=new THREE.Sphere(new V3(x,HT*H/2,z),Math.hypot(PR,HT*H/2))}return a[r]}
function patches(g,mat,list,put,idx){const by=[];for(const d of list)(by[patchOf(d[0],d[2])]||(by[patchOf(d[0],d[2])]=[])).push(d);const out=[],M=new THREE.Matrix4(),c=new THREE.Color();by.forEach((l,r)=>{const m=new THREE.InstancedMesh(patchShape(g,r),mat,l.length);m.setColorAt(0,tc);l.forEach((d,i)=>{put(d,M,c);m.setMatrixAt(i,M);m.setColorAt(i,c);idx.set(at(d[0],d[1],d[2]),[m,i])});m.matrixAutoUpdate=false;m.receiveShadow=true;m.visible=false;m.userData.r=r;scene.add(m);out.push(m)});return out}
const drop=l=>l.forEach(m=>{scene.remove(m);m.dispose()});
let patchLive=new Map(),patchLine=[],oldDecor=new Map();
const placeDecor=k=>(d,M,c)=>{const r=hash(d[0],d[2],9),s=.8+r*.6;M.makeRotationY(r*6.3).scale(tv0.set(s,s,s)).setPosition(cx(d[0],d[2])+(r-.5)*.4,d[1]*H,cz(d[2]));c.set(k?['#ff8fb0','#ffd45e','#ffffff','#b48cff'][r*4|0]:'#ffffff')};
function decorIn(r){const l=oldDecor.get(r)||[],x0=r%PX*PS,z0=(r/PX|0)*PS;if(S.w)return l;const o=l.slice();for(let z=z0;z<Math.min(D-2,z0+PS);z++)for(let x=x0;x<Math.min(W-2,x0+PS);x++){if(!openLand&&x>=OFF&&x<OFF+288&&z>=OFF&&z<OFF+288)continue;const y=tops[x+z*W],h=hash(x,z,23);if(h<.72||y<SEA+2||y>=HT||cells[at(x,y-1,z)]!==1)continue;o.push([x,y,z,h>.955?1:0])}return o}
function buildPatch(r){if(REAL.on){patchLive.set(r,{p:[],l:[]});return}const q={p:decorOf(r),l:gq?lawnOf(r):[]};patchLive.set(r,q);plants.push(...q.p);lawn.push(...q.l)}
const decorOf=r=>{const l=decorIn(r);return[tuft,flower].flatMap((g,k)=>patches(g,vmat,l.filter(d=>d[3]===k&&!cells[at(d[0],d[1],d[2])]&&cells[at(d[0],d[1]-1,d[2])]===1),placeDecor(k),decorIdx))};
function buildPlants(){drop(plants);drop(lawn);plants=[];lawn=[];patchLive=new Map();patchLine=[];decorIdx=new Map();lawnIdx=new Map();oldDecor=new Map();for(const d of decor){const r=patchOf(d[0],d[2]);oldDecor.get(r)?.push(d)||oldDecor.set(r,[d])}}
function queuePlants(X,Z){const f=PLANTR[gq]+PR+6,a=Math.floor((X-f)/SX/PS),b=Math.floor((Z-f)/SZ/PS),c=Math.floor((X+f)/SX/PS),d=Math.floor((Z+f)/SZ/PS),far=r=>{const m=patchMid(r);return(m[0]-X)**2+(m[1]-Z)**2};patchLine=[];
  for(let z=Math.max(0,b);z<=Math.min(PZ-1,d);z++)for(let x=Math.max(0,a);x<=Math.min(PX-1,c);x++){const r=x+z*PX;if(patchLive.has(r))continue;const q=far(r);if(q<f*f)patchLine.push([q,r])}patchLine.sort((p,q)=>q[0]-p[0]);
  let gone=null;for(const[r,q]of patchLive)if(far(r)>(f+45)**2){(gone=gone||new Set()).add(r);drop(q.p);drop(q.l);patchLive.delete(r);patchGeo.forEach(a=>delete a[r])}
  if(gone){const out=m=>!gone.has(m.userData.r);plants=plants.filter(out);lawn=lawn.filter(out);for(const x of[lawnIdx,decorIdx])for(const[i,d]of x)if(gone.has(d[0].userData.r))x.delete(i)}}
function layPlants(ms){const t=performance.now();while(patchLine.length){const[,r]=patchLine.pop();if(!patchLive.has(r))buildPatch(r);if(performance.now()-t>ms)return}}
// short grass: thousands of blades drawn in one go
const blades=(()=>{const p=[],n=[],c=[];for(let i=0;i<6;i++){const a=i*1.05+.3,r=.1+i%3*.13,x=Math.cos(a)*r,z=Math.sin(a)*r,h=.17+i%4*.045,b=a*2.3,w=.034,l=.07;p.push(x-Math.cos(b)*w,0,z-Math.sin(b)*w,x+Math.cos(b)*w,0,z+Math.sin(b)*w,x+Math.cos(a)*l,h,z+Math.sin(a)*l);p.push(...p.slice(-3),...p.slice(-6,-3),...p.slice(-9,-6));for(let j=0;j<6;j++)n.push(0,1,0);c.push(.2,.56,.42,.2,.56,.42,.5,.9,.66,.5,.9,.66,.2,.56,.42,.2,.56,.42)}const g=new THREE.BufferGeometry();for(const[k,v]of[['position',p],['normal',n],['color',c]])g.setAttribute(k,new THREE.Float32BufferAttribute(v,3));return g})();
let lawn=[],lawnIdx=new Map();const tv0=new V3();
const lawnOf=r=>{const l=[],want=gq===2?.95:.5,x0=r%PX*PS,z0=(r/PX|0)*PS;for(let z=z0;z<Math.min(D,z0+PS);z++)for(let x=x0;x<Math.min(W,x0+PS);x++){const i=x+z*W,y=tops[i];if(y<1||y>=HT)continue;for(let q=y;q>y-14&&q>SEA;q--)if(cells[i+(q-1)*N]===1&&!cells[i+q*N]){if(hash(i,q,41)<want)l.push([x,q,z]);break}}
  return patches(blades,lawnMat,l,([x,q,z],M,c)=>{const r=hash(x,z,43),t=.8+r*.5;M.makeRotationY(r*6.3).scale(tv0.set(1.25,t,1.25)).setPosition(cx(x,z),q*H,cz(z));c.setRGB(.82+r*.2,.86+hash(x,z,44)*.2,.8)},lawnIdx)};
function buildLawn(){if(!S)return;buildPlants();seeT=0}
function hideDecor(i){for(const x of[lawnIdx,decorIdx]){const d=x.get(i);if(d){d[0].setMatrixAt(d[1],ZERO);d[0].instanceMatrix.needsUpdate=true;x.delete(i)}}}
// Every 0.3 s: which pieces of land and which patches are close enough, and is there water in front?
let waterNear=true;
function seeNear(){const X=cam.position.x,Z=cam.position.z,f=(FAR[gq]+17)**2;
  queueLand(X,Z);queuePlants(X,Z);for(const i of live){const o=chunks[i],x=cx(i%QX*CS+8,0)-X,z=cz((i/QX|0)*CS+8)-Z,v=x*x+z*z<f;if(REAL.on)REAL.see(o,x*x+z*z,f);else for(const m of o)if(m)m.visible=v}
  for(const[l,far]of[[plants,plantFar.value=PLANTR[gq]],[lawn,lawnFar.value=LAWNR[gq]]])for(const m of l){const[x,z]=patchMid(m.userData.r);m.visible=(x-X)**2+(z-Z)**2<(far+PR+2)**2}
  cam.getWorldDirection(tmp);const n=Math.hypot(tmp.x,tmp.z)||1,dx=tmp.x/n,dz=tmp.z/n;waterNear=cam.position.y>40;for(let k=0;k<9&&!waterNear;k++){const a=(k-4)*.27,c=Math.cos(a),s=Math.sin(a);for(let d=1;d<56;d+=3){const[p,q]=toCell(X+(dx*c-dz*s)*d,Z+(dz*c+dx*s)*d);if(p<0||q<0||p>=W||q>=D||!landCol[p+q*W]){waterNear=true;break}}}}
// ---------- Light seeds ----------
let seeds=[];
const seedGeo=new THREE.OctahedronGeometry(.32),seedMat=new THREE.MeshBasicMaterial({color:0xffe27a,fog:false}),beamMat=REAL.ray(new THREE.MeshBasicMaterial({color:0xffe9a0,transparent:true,opacity:.2,depthWrite:false,fog:false,side:THREE.DoubleSide}));
function buildSeeds(){seeds.forEach(s=>scene.remove(s));seeds=seedSpots.map((p,i)=>{const g=new THREE.Group(),a=REAL.on?new THREE.Sprite(new THREE.SpriteMaterial({map:REAL.glow(),color:0xffdf8a,blending:THREE.AdditiveBlending,depthWrite:false})):new THREE.Mesh(seedGeo,seedMat),b=new THREE.Mesh(new THREE.CylinderGeometry(.22,.4,46,REAL.on?20:6,1,true),beamMat);b.position.y=23;g.add(a,b);g.position.set(...p);g.visible=!S.got.includes(i);scene.add(g);return g})}
// ---------- Particles ----------
const bits=new THREE.InstancedMesh(new THREE.CylinderGeometry(.07,.07,.09,6),new THREE.MeshBasicMaterial(),160);bits.frustumCulled=false;scene.add(bits);
const bit=Array.from({length:160},()=>({l:0,p:new V3,v:new V3}));let bi=0;const tc=new THREE.Color();
function burst(x,y,z,cols,n=10,up=2){if(REAL.on&&REAL.burst(x,y,z,cols,n,up))return;for(let i=0;i<n;i++){const b=bit[bi];b.l=.5+Math.random()*.5;b.p.set(x+(Math.random()-.5)*.8,y+(Math.random()-.5)*.6,z+(Math.random()-.5)*.8);b.v.set((Math.random()-.5)*3,Math.random()*up+.8,(Math.random()-.5)*3);bits.setColorAt(bi,tc.set(cols[i%cols.length]));bi=(bi+1)%160}bits.instanceColor.needsUpdate=true}
for(let i=0;i<160;i++)bits.setColorAt(i,tc);
const COL={33:['#23958c','#8e4f50'],34:['#23958c'],35:['#23958c'],36:['#23958c'],37:['#23958c'],38:['#23958c'],39:['#ff6f61','#c98a4e'],40:['#b48cff','#fff3b0'],1:['#4fbf93','#8a5570'],2:['#8a5570'],3:['#7f86b8','#9aa3d2'],4:['#ffd9a0'],5:['#9a5b52','#e3a97f'],6:['#e2a566'],7:['#ff86a4','#ffb9c6'],8:['#ffc04a','#ffe292'],9:['#a17be6','#cbb0fa'],10:['#f0875c','#fbd9b4'],11:['#c8f5f7'],12:['#ffcf5a'],13:['#fff1e4'],14:['#2b8fd0'],15:['#d8414f'],16:['#ffffff'],17:['#ffab2e','#7f86b8'],18:['#9ff5f2','#7f86b8'],19:['#2aa58d','#c81e5a'],20:['#2aa58d'],21:['#17a398','#e2a566'],22:['#ff7a2f','#7f86b8'],23:['#c98a4e','#ff9db4'],24:['#4b4470'],25:['#8c4a4a','#b0685a'],26:['#ff7a2f','#ffe08a'],27:['#a9e0fb','#ffffff'],28:['#efe2ff','#ffc94a'],29:['#3d2f5c','#56447e'],30:['#ffd34d','#7f86b8'],31:['#a9d8ff','#3f7fd8'],32:['#7dffcb','#ff7ae0','#1d1430']};
if(REAL.on)REAL.earth(COL);
// ---------- Sound ----------
let ac,out,mute=false,nz;
function audio(){if(ac){ac.resume();return}try{ac=new(window.AudioContext||webkitAudioContext)();out=ac.createGain();out.gain.value=mute?0:.5;out.connect(ac.destination);setTimeout(musicOn,0);nz=ac.createBuffer(1,ac.sampleRate*.4,ac.sampleRate);const d=nz.getChannelData(0);for(let i=0;i<d.length;i++)d[i]=Math.random()*2-1}catch(e){ac=null}}
function tone(f,l=.2,v=.2,type='sine',to=f,w=0){if(!ac)return;const t=ac.currentTime+w,o=ac.createOscillator(),g=ac.createGain();o.type=type;o.frequency.setValueAtTime(f,t);o.frequency.exponentialRampToValueAtTime(Math.max(20,to),t+l);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v,t+.008);g.gain.exponentialRampToValueAtTime(.0008,t+l);o.connect(g);g.connect(out);o.start(t);o.stop(t+l+.05)}
function puff(f,l=.12,v=.2){if(!ac)return;const t=ac.currentTime,s=ac.createBufferSource(),q=ac.createBiquadFilter(),g=ac.createGain();s.buffer=nz;q.type='bandpass';q.frequency.value=f;q.Q.value=1.1;g.gain.setValueAtTime(v,t);g.gain.exponentialRampToValueAtTime(.001,t+l);s.connect(q);q.connect(g);g.connect(out);s.start(t,Math.random()*.1,l+.05)}
const pitch0=c=>[3,17,18,10,13,14,15,22].includes(c)?1500:[5,6,21,23,39].includes(c)||isDoor(c)?700:c===11?3200:400;
let nextNote=4;
let beat=0,bn=0;function music(dt){if(boss&&ac){beat-=dt;if(beat<=0){const rg=boss.hp<boss.max*.5;beat=rg?.24:.3;const k=bn++%8;if(k===0||k===3||k===6)tone(75,.22,.4,'sine',38);if(k%2)puff(5200,.04,.07);const b=[98,98,116.5,98,87.3,98,130.8,116.5][k]*(S.w===2?1.122:1);tone(b,.24,.1,'sawtooth',b);if(k===0&&bn%16<8)tone(b*4,.5,.06,'triangle',b*3.8)}return}
 nextNote-=dt;if(!ac||nextNote>0)return;if(!song||song.i>=song.n){if(song){song=null;nextNote=5+Math.random()*6;return}song={i:0,n:(6+(Math.random()*4|0))*8,o:Math.random()*4|0}}
 // our own slow tune: four chords, four short answers, and a lot of air
 const dark=S&&(S.w?S.w===1||S.w===5:night>.5),K0=dark?[[47,54,57,62],[43,50,57,59],[45,52,57,61],[42,49,54,57]]:[[50,57,61,66],[55,59,62,66],[47,54,57,62],[52,59,62,67]],L0=dark?[[74,0,0,73,0,69,0,0],[71,0,69,0,66,0,0,0],[73,0,0,76,0,0,74,0],[69,0,66,0,0,64,0,0]]:[[78,0,76,73,0,74,0,69],[71,0,74,0,78,0,0,81],[79,0,78,0,74,0,73,0],[74,0,76,0,71,0,69,0]],up=[0,-2,3,5,2,-4,1,-5,0][S?S.w:0]||0,i=song.i++,b=(i/8|0),q=i%8,c=K0[(b+(b>3?song.o:0))%4],l=L0[(b*3+song.o)%4],sec=dark?.6:.5;
 if(q===0){keyN(c[0]+up-12,.5,5,0);c.forEach((n,j)=>keyN(n+up,.26,4.4,j*.07))}else if(q===4&&Math.random()<.6)keyN(c[2]+up,.18,3,0);
 if(l[q]&&(b%4!==3||q<4)&&Math.random()<.86){keyN(l[q]+up,.42+Math.random()*.12,3.2,Math.random()*.02);if(q===7&&Math.random()<.4)keyN(l[q]+up+12,.12,3,sec/2)}nextNote=sec}
let song=null,mus=null,mvol=Number.isFinite(look0.m)?clamp(look0.m):.6;for(const n of['pointerup','keydown'])addEventListener(n,function f(){audio();removeEventListener(n,f)});
function keyN(n,v,len,w){if(!mus)return;const f=440*Math.pow(2,(n-69)/12),t=ac.currentTime+w+.02,g=ac.createGain(),lp=ac.createBiquadFilter();lp.type='lowpass';lp.frequency.setValueAtTime(Math.min(4200,f*6),t);lp.frequency.exponentialRampToValueAtTime(Math.max(300,f*1.6),t+len*.6);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(v*.3,t+.014);g.gain.exponentialRampToValueAtTime(v*.09,t+len*.3);g.gain.exponentialRampToValueAtTime(.0005,t+len);for(const[k,a,y]of[[1,1,'sine'],[2.001,.32,'sine'],[.5,.2,'triangle'],[3.003,.08,'sine']]){const o=ac.createOscillator(),h=ac.createGain();o.type=y;o.frequency.value=f*k;h.gain.value=a;o.connect(h);h.connect(lp);o.start(t);o.stop(t+len+.05)}lp.connect(g);g.connect(mus)}
function musicOn(){if(mus||!ac)return;mus=ac.createGain();mus.gain.value=mvol;const n=ac.sampleRate*2.6|0,b=ac.createBuffer(2,n,ac.sampleRate);for(let c=0;c<2;c++){const d=b.getChannelData(c);for(let i=0;i<n;i++)d[i]=(Math.random()*2-1)*Math.pow(1-i/n,2.6)}const r=ac.createConvolver(),w=ac.createGain();r.buffer=b;w.gain.value=.38;mus.connect(out);mus.connect(r);r.connect(w);w.connect(out);nextNote=.4}
// ---------- Player ----------
const P=new V3(),vel=new V3();let yaw=0,pitch=0,ground=false,eye=1.45,eyeOff=0,peak=0,bob=0,hurtT=0,regen=0,starve=0,glide=false;
const TALL=1.62,RAD=.29,keys={},stick={on:false,x:0,y:0};
const NCOS=[0,1,2,3,4,5].map(i=>[Math.cos(i*Math.PI/3),Math.sin(i*Math.PI/3)]);
function hitWall(px,py,pz){ // deepest push out of any solid piece, or null
  const [a,b]=toCell(px,pz),y0=Math.floor(py/H+1e-4),y1=Math.floor((py+TALL)/H-1e-4);let best=null,bd=1e9;
  for(let i=-1;i<6;i++){const x=i<0?a:a+nb(b,i)[0],z=i<0?b:b+nb(b,i)[1];let sol=false;for(let y=y0;y<=y1;y++)if(solid(x,y,z)){sol=true;break}if(!sol)continue;
    const dx=px-cx(x,z),dz=pz-cz(z);let m=-9,mi=0;for(let k=0;k<6;k++){const v=dx*NCOS[k][0]+dz*NCOS[k][1];if(v>m){m=v;mi=k}}
    const o=m-AP;if(o<RAD-1e-4&&o<bd){bd=o;best=[NCOS[mi][0]*(RAD-o),NCOS[mi][1]*(RAD-o)]}}
  return best;
}
function walk(dx,dz){
  const ox=P.x,oz=P.z;P.x+=dx;P.z+=dz;
  P.x=clamp(P.x,3,cx(W-3,0));P.z=clamp(P.z,3,cz(D-3));
  if(!hitWall(P.x,P.y,P.z))return;
  const up=(Math.floor(P.y/H+.02)+1)*H;
  if((ground||swim)&&!boatOn()&&!hitWall(P.x,up,P.z)){eyeOff-=up-P.y;P.y=up;return}
  if(ground&&hoss&&CARS[carOf(hoss.look)]?.climb&&!hitWall(P.x,up+H,P.z)){eyeOff-=up+H-P.y;P.y=up+H;return}
  for(let i=0;i<4;i++){const h=hitWall(P.x,P.y,P.z);if(!h)return;P.x+=h[0]*1.001;P.z+=h[1]*1.001}
  if(hitWall(P.x,P.y,P.z)){P.x=ox;P.z=oz}
}
let swim=false;
const wings=()=>S.seedN>0&&S.got.length>=S.seedN;
let fly=false,spaceT=-9;function tapSky(){if(!S.free||ride||hoss)return;if(clock-spaceT<.34){fly=!fly;vel.y=fly?3:0;spaceT=-9;log(fly?(touch?'أنت تطير! زر القفز للصعود، وزر النزول للهبوط.':'أنت تطير! Space للصعود، وShift للنزول.'):'توقفت عن الطيران')}else spaceT=clock}
function movePlayer(dt){
  if(jaw)return stepJaw(dt);if(boost>0)return stepBoost(dt);if(ride)return moveRide(dt);if(modeMove(dt))return;
  if(S.w===3&&P.y<4){P.set(...spawn);P.y+=.1;vel.set(0,0,0);peak=P.y;hurtT=0;harm(2,null,'سقطت من السماء!');return}
  if(pull&&pulled(dt))return;
  const spring=base(S.wear.feet)==='springs',moon=modOn('moon')||S.w===SPACE,inv=invT>0?-1:1,f=inv*(stick.on?stick.y:(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0)),s=racing()?0:inv*(stick.on?stick.x:(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)),run=(keys.ShiftLeft||keys.ShiftRight)&&S.en>1&&f>.3;
  if(S.free&&fly){const v=dt=>1-Math.exp(-dt*6),up=(keys.Space?1:0)-(keys.ShiftLeft||keys.ShiftRight?1:0),l=Math.max(1,Math.hypot(f,s)),sp=12,k=v(dt);vel.x+=((-Math.sin(yaw)*f+Math.cos(yaw)*s)/l*sp-vel.x)*k;vel.z+=((-Math.cos(yaw)*f-Math.sin(yaw)*s)/l*sp-vel.z)*k;vel.y+=(up*8-vel.y)*k;ground=swim=glide=false;airT=0;const n=Math.max(1,Math.ceil(vel.length()*dt/.2)),q=dt/n;for(let i=0;i<n;i++){walk(vel.x*q,vel.z*q);P.y+=vel.y*q;if(hitWall(P.x,P.y,P.z)){if(vel.y<0){P.y=(Math.floor(P.y/H+1e-4)+1)*H;if(!hitWall(P.x,P.y,P.z)){fly=false;ground=true}}else P.y-=vel.y*q;vel.y=0}}P.y=clamp(P.y,1,75);peak=P.y;S.en=S.hp=10;hurtT=0;return}
  const wasSwim=swim;swim=!boatOn()&&P.y+.75<SEAY&&wet(P.x,P.y,P.z);if(S.w===1&&P.y<SEAY-.1&&wet(P.x,P.y,P.z)&&!has('fireheart')){harm(2,null,'النار حارقة! اخرج بسرعة',true);if(swim)vel.y=9}if(swim&&!wasSwim&&vel.y<-3){puff(600,.35,.3);burst(P.x,SEAY,P.z,['#ffffff','#7ff0e4'],14,4)}
  const l=Math.max(1,Math.hypot(f,s)),car=hoss&&CARS[carOf(hoss.look)],sp=(car?racing()?raceSp():car.boat?(wet(P.x,SEAY-.1,P.z)?run||stick.on?1:.66:.1)*car.sp:swim?2.4:(run||stick.on?1:.66)*car.sp:hoss?swim?3.6:run||stick.on?10.5:7:swim?2.9:run?(HC()?7.8:6.4):4.4)*(!hoss&&fullSet(7)?1.2:1)*(!hoss&&held()?.el===4?1.25:1)*(slowT>0?.5:1)*(1-shield*.5),tx=(-Math.sin(yaw)*f+Math.cos(yaw)*s)/l*sp,tz=(-Math.cos(yaw)*f-Math.sin(yaw)*s)/l*sp,k=1-Math.exp(-dt*(car&&ground?f||s?3:2.2:ground?14:glide?3:6));
  vel.x+=(tx-vel.x)*k;vel.z+=(tz-vel.z)*k;
  const sH=keys.Space;
  if(swim){vel.y+=((sH?2.6:P.y+1.25<SEAY?.9:-.2)-vel.y)*(1-Math.exp(-dt*5));peak=P.y;glide=false}
  else{
    if(sH&&ground&&!boatOn()){vel.y=car?car.up:hoss?9.6:7.6+worn('h')*.95+(spring?4.6:0);ground=false;tone(260,.12,.07,'sine',420)}
    glide=!hoss&&!ground&&sH&&vel.y<0&&(has('glider')>0||wings());
    if(!hoss&&!ground&&wings()&&sH&&airT>.35){vel.y=Math.min(vel.y+dt*24,5);glide=true}
    else{vel.y-=dt*(moon?7:20);if(glide)vel.y=Math.max(vel.y,-1.7)}
    vel.y=Math.max(vel.y,-26);
  }
  airT=ground?0:airT+dt;if(glide)peak=P.y;
  const n=Math.max(1,Math.ceil(Math.max(Math.hypot(vel.x,vel.z),Math.abs(vel.y))*dt/.2)),q=dt/n;
  for(let i=0;i<n;i++){
    walk(vel.x*q,vel.z*q);
    P.y+=vel.y*q;
    if(P.y>75){P.y=75;vel.y=0}
    if(hitWall(P.x,P.y,P.z)){
      if(vel.y<=0){P.y=(Math.floor(P.y/H+1e-4)+1)*H;if(!ground&&vel.y<-3){puff(300,.1,.12);const fall=peak-P.y;if(fall>(hoss?8:5)&&!swim&&!HC()&&!spring&&!moon&&clock>softT)harm(Math.floor((fall-3.4)/1.5*(1-worn('h')*.3)),null,'سقطت من مكان عالٍ')}ground=true;vel.y=0;peak=P.y}
      else{P.y=Math.floor((P.y+TALL)/H)*H-TALL-.002;vel.y=0}
      if(hitWall(P.x,P.y,P.z)){let y=P.y;for(let t=0;t<40&&hitWall(P.x,P.y,P.z);t++)P.y=(Math.floor(P.y/H+.01)+1)*H}
    }else{if(ground&&vel.y<-1.2)ground=false;if(vel.y>0){ground=false;peak=Math.max(peak,P.y)}}
  }
  if(boatOn()&&P.y<SEAY+.05&&wet(P.x,Math.min(P.y,SEAY)-.1,P.z)){P.y=SEAY-.04;vel.y=0;ground=true;peak=P.y}
  if(S.bar[S.sel]==='iceheart'&&wet(P.x,P.y-.1,P.z)&&vel.y<=0&&P.y<SEAY+.03&&P.y>SEAY-.7&&!keys.Space){P.y=SEAY;vel.y=0;ground=true;peak=P.y;if(Math.random()<dt*14)burst(P.x,P.y,P.z,['#dff6ff','#8fd8ff'],3,.4)}
  if(!ground)peak=Math.max(peak,P.y);
  const moving=Math.hypot(vel.x,vel.z);
  if(ground&&moving>1){const b0=Math.floor(bob/Math.PI);bob+=dt*moving*1.9;if(Math.floor(bob/Math.PI)!==b0){const [a,b]=toCell(P.x,P.z);puff(pitch0(get(a,Math.floor(P.y/H-.5),b))*.8,.07,.06)}}
  if(S.free){S.en=S.hp=10}else S.en=Math.max(0,S.en-dt*(run&&moving>3?.055:.022)*LV([.6,1,1.35]));
  if(S.en>6&&S.hp<HM()){regen+=dt;if(regen>(fullSet(6)?1:4)/(1+worn('g')*.3)){regen=0;S.hp=Math.min(HM(),S.hp+1);S.en-=.4;ui=1}}
  if(S.xh){S.xh.t-=dt;if(S.xh.t<=0){S.xh=null;ui=1;log('انتهت القلوب الذهبية.')}else if(S.hp>=HM()&&S.xh.n<S.xh.m&&(xhT+=dt)>3){xhT=0;S.xh.n=Math.min(S.xh.m,S.xh.n+1);ui=1}}
  if(S.en<=0){starve+=dt;if(starve>6){starve=0;if(S.hp>1)harm(1,null,'أنت جائع! كُل شيئًا')}}
  if(S.hp>HM()){S.hp=HM();ui=1}
  hurtT=Math.max(0,hurtT-dt);
}
let airT=0,xhT=0;
let backT=0;
let bossing=false;const TOUGH=1.3; // every blow a boss lands is heavier
// ---------- Life steal: the one who beats another player takes one of their hearts ----------
const HLOW=3,HTOP=20,steal=()=>!!S&&!S.free&&modOn('steal'),fights=()=>!!S&&!S.free&&(!!S.pvp||modOn('steal')),myH=()=>clamp(Math.round(S.lh??10),HLOW,HTOP),HM=()=>steal()?myH():10,hearts=n=>n+(n>10?' قلبًا':' قلوب');
let foeP=null,safeT=0;const aloud=f=>{const h=hush;hush=false;try{return f()}finally{hush=h}};
const rivals=()=>fights()&&!hunt&&net.room&&net.ready?[...net.mates.values()].filter(m=>m.u&&m.w===S.w&&m.awake&&!astray(m.last)):[];
function mateHit(max){let b=null,bt=Math.min(max,held()?.far||4.4);for(const m of rivals()){const t=rayMob({g:{position:m.p},size:TALL,r:.45},O,dir);if(t>0&&t<bt){bt=t;b=m}}return b&&{m:b,t:bt}}
function hitMate(m,d){safeT=0;m.hitMe=m.sent=clock;aloud(()=>ev('pv',m.peer,r2(clamp(.5*Math.pow(d,.65),.5,3.5))));tone(500,.12,.18,'triangle',200);burst(m.p.x,m.p.y+1,m.p.z,['#ff6f8f','#ffffff'],6)}
// shots and blasts on friends are added up and sent at most every .72 s, as long as a hurt player is safe anyway: so many small bullets count together
function hurtMate(m,d){m.acc=(m.acc||0)+d;m.due??=Math.max(clock+.1,(m.sent??-9)+.72)}
function stepHurt(){for(const m of net.mates.values())if(m.due!==undefined&&clock>=m.due){const d=m.acc;m.due=undefined;m.acc=0;if(rivals().includes(m))hitMate(m,d)}}
const blast=(x,y,z,r,f)=>{for(const m of rivals()){const e=Math.max(0,Math.hypot(m.p.x-x,m.p.y+TALL/2-y,m.p.z-z)-.5);if(e<r)hurtMate(m,f.call?f(e):f)}};
const OWNAIM=['fire','spark']; // the small dragon and the helper choose their own target, and never mean a friend
function loseHeart(){const f=foeP;foeP=null;safeT=clock+11;if(!fights()||!f||clock-f.t>8)return;const m=net.mates.get(f.peer);if(!m)return;if(!steal()){aloud(()=>ev('pk',f.peer,3));log(m.n+' هزمك!');return}
  const k=myH()<=HLOW?0:m.mx>=HTOP?2:1;if(k===1)S.lh=myH()-1;aloud(()=>ev('pk',f.peer,k));log(k===1?m.n+' هزمك وأخذ منك قلبًا. بقي لك '+hearts(myH())+'.':m.n+' هزمك، ولم تخسر أي قلب.')}
function eatHeart(){if(!has('lheart'))return;if(!steal()||myH()>=10){log('قلوبك '+hearts(HM())+'. لتزيد عن 10، اهزم لاعبًا.');return}S.lh=myH()+1;S.hp=Math.min(HM(),S.hp+1);take('lheart',1);cool=.5;ui=1;[523,659,880].forEach((f,i)=>tone(f,.4,.12,'sine',f*1.01,i*.08));burst(P.x,P.y+1,P.z,['#ff6f8f','#ffffff'],24,4);log('رجع لك قلب! عندك الآن '+hearts(myH())+'.');save()}
function harm(n,from,why,hot){
  if(bossing)n*=TOUGH;
  if(ghosting)return;if(target){if(n>0&&from)ev('h',target.peer,r2(n),r2(from.x),r2(from.z),hot?1:0);return}
  if(n<=0||hurtT>0||mode!=='play'||S.free)return;n*=LV([.6,1,1.4]);if(fullSet(6)&&(hot||(!from&&why&&why.startsWith('سقطت من مكان'))))return;if(hot&&fullSet(2))n*=.5;if(from&&guarding()){guardHit();hurtT=.35;n*=.15;if(n<.4)return}if(from){n*=1-guard();if(ride)n*=.5;if(hoss&&carOf(hoss.look))n*=.3;const b=worn('p');if(b&&backT<=0){backT=2.5;wave(P.x,P.y,P.z,4.5,1.5*b,0xffe27a,true)}}if(S.xh){const u=Math.min(n,S.xh.n);S.xh.n-=u;n-=u}S.hp-=n;hurtT=.7;ui=1;$('hurt').style.opacity=1;setTimeout(()=>$('hurt').style.opacity=0,120);tone(220,.25,.2,'triangle',110);
  if(why)log(why);
  if(from){const dx=P.x-from.x,dz=P.z-from.z,l=Math.hypot(dx,dz)||1;vel.x+=dx/l*8;vel.z+=dz/l*8;vel.y=4;ground=false}
  if(S.hp<=0){if(has('charm')&&!sealed())return moonSave();faint()}
}
const sealed=()=>boss&&boss.kind==='black';
function moonSave(){foeP=null;S.hp=Math.min(HM(),6);hurtT=2.5;ui=1;log('حجر «لن تموت» أنقذك!');for(let i=0;i<3;i++)setTimeout(()=>{if(mode==='play')wave(P.x,P.y,P.z,5+i*2,3,0xdfe6ff,true)},i*170);burst(P.x,P.y+1,P.z,['#dfe6ff','#9fb4ff','#ffffff'],40,6);[523,784,1046,1568].forEach((f,i)=>tone(f,1.2,.13,'sine',f,i*.09))}
function faint(){loseHeart();mode='faint';{const b=mobs.find(q=>KIND[q.kind].boss&&q.g.position.distanceTo(P)<48);if(b)bossLine(b.kind,'win')}$('fade').style.opacity=1;[392,330,262].forEach((f,i)=>tone(f,.5,.12,'triangle',f,i*.25));setTimeout(()=>{S.hp=HM();S.en=Math.max(S.en,6);jaw=null;$('jaw').hidden=true;dismount();P.set(...(S.w?spawn:S.home||spawn));saddleOff(true);if(boss&&!party()){vanish(boss);boss=null}if(!party())clearFx();slowT=0;ui=1;P.y+=.05;vel.set(0,0,0);peak=P.y;if(!party())clearShades();$('fade').style.opacity=0;mode=document.pointerLockElement||drag?'play':'menu';if(mode==='menu')pause();log('تعبت ونمت قليلًا. أغراضك كلها معك.');ui=1},1300)}
// ---------- Aim ----------
const ray={hit:null,prev:null};
const outline=new THREE.LineSegments(new THREE.EdgesGeometry(new THREE.CylinderGeometry(R*1.012,R*1.012,H*1.012,6)),new THREE.LineBasicMaterial({color:0x3a1f3d}));outline.visible=false;scene.add(outline);
const dir=new V3(),O=new V3();
function aim(){
  cam.getWorldDirection(dir);O.copy(eyeAt);let pa=null;ray.hit=ray.prev=null;
  for(let t=.02;t<5.6;t+=.02){const x=O.x+dir.x*t,y=Math.floor((O.y+dir.y*t)/H),z=O.z+dir.z*t,[a,b]=toCell(x,z);const id=a>=0&&b>=0&&a<W&&b<D?get(a,y,b):0,gap=id>=36&&id<=38;if(pa&&pa[0]===a&&pa[1]===y&&pa[2]===b&&!gap)continue;if(gap&&!onLeaf(a,y,b,id,x,z)){pa=[a,y,b];continue}if(id){ray.hit=[a,y,b,get(a,y,b),t];ray.prev=pa;break}pa=[a,y,b]}
  let m=mobHit(ray.hit?ray.hit[4]:7);{const q=mateHit(ray.hit?ray.hit[4]:7);ray.mate=q&&(!m||rayMob(m,O,dir)>q.t)?q.m:null;if(ray.mate)m=null}ray.mob=m;if(m)tip(m);
  outline.visible=!!ray.hit&&!m&&!ray.mate&&mode==='play';if(REAL.on){REAL.aim(outline.visible,...ringAt());outline.visible=false}if(ray.hit)outline.position.set(cx(ray.hit[0],ray.hit[2]),(ray.hit[1]+.5)*H,cz(ray.hit[2]));
}
const ringAt=()=>ray.hit?[O.x+dir.x*ray.hit[4],O.y+dir.y*ray.hit[4],O.z+dir.z*ray.hit[4]]:[0,-99,0];
function mobHit(max){let best=null,bt=Math.min(max,held()?.far||4.4);for(const m of mobs){const t=rayMob(m,O,dir);if(t>0&&t<bt){bt=t;best=m}}return best}
function rayMob(m,o,d){let b=99;for(const h of[.2,.5,.85]){tv.copy(m.g.position);tv.y+=m.size*h+(m.fly||0);tv.sub(o);const t=tv.dot(d);if(t>0&&t<b&&tv.addScaledVector(d,-t).length()<m.r)b=t}return b}
const tv=new V3();
const eyeAt=new V3();let digI=-1,digT=0,digS=0,btn=0,cool=0,swing=0;
function toolPower(c){const h=I[S.bar[S.sel]],b=B[c],lv=h&&h.tool&&h.tool===b.k?h.lv:0;return[b.need&&lv<b.need?(b.need>lv+1||!lv?.55:.8):[1,2.4,4.2,7,9,13,30,46][lv]*(lv&&h.pw==='r'?1+.45*h.pl:1)*(lv&&h.el===4?2.2:1),!b.need||lv>=b.need]}
function dig(dt){
  if(ride){if(btn===1)rideFire();$('aim').style.background='';return}if(canFire()){if(btn===1)boatFire();$('aim').style.background='';return}
  const ring=$('aim');{const g=held()?.gun;if(g){ring.style.background='';digI=-1;digT=0;if(mode==='play'&&(btn===1||btn===2&&!g.zoom))fireGun(g);return}}
  if(btn!==1||mode!=='play'||!ray.hit||ray.mob||ray.mate||cool>0){digI=-1;digT=0;ring.style.background='';return}
  const [x,y,z,c]=ray.hit,i=at(x,y,z);if(i!==digI){digI=i;digT=0}
  if(c===24?y||base(S.bar[S.sel])!=='vpick':!y){if(c===24&&!y&&clock>dryT&&okItem('vpick')){dryT=clock+4;log('القاع لا يكسره إلا معول الفراغ.')}ring.style.background='';return}
  const [pw,ok]=toolPower(c);digT+=c===24?dt*1e9*(S.free?3:.5):S.free?dt*Math.max(pw,B[c].t*6):dt*pw;digS-=dt;if(digS<=0){digS=.24;swing=1;puff(pitch0(c),.07,.16);burst(cx(x,z),(y+.5)*H,cz(z),COL[c],2,1)}
  const f=digT/B[c].t;ring.style.background=`conic-gradient(${ok?'#ffc93c':'#d8c9e0'} ${f*360}deg,#3a1f3d77 0)`;
  if(f>=1){digI=-1;digT=0;cool=.08;ring.style.background='';breakCell(x,y,z,c,ok);const t=held();if(ok&&t&&c!==24&&!keys.ShiftLeft){if(t.wide&&(t.tool==='pick'?B[c].k!=='axe':B[c].k==='shovel'))wideBreak(x,y,z,t);if(t.tnt&&!(arena&&Math.hypot(P.x-arena.x,P.z-arena.z)<arena.r+4)){boom({kind:'tnt'},new V3(cx(x,z),(y+.5)*H,cz(z)));cool=.3}}}
}
// a square of pieces facing you: across and up when you look ahead, across and forward when you look down or up
function wideBreak(x,y,z,t){const n=t.wide,flat=Math.abs(dir.y)>.72,X=cx(x,z),Z=cz(z),rx=Math.cos(yaw),rz=-Math.sin(yaw),lot={},seen=new Set([at(x,y,z)]),lo=-((n-1)>>1);let big=0;
  for(let i=lo;i<lo+n;i++)for(let j=lo;j<lo+n;j++){const[a,b]=toCell(X+rx*i*SX+(flat?-Math.sin(yaw)*j*SZ:0),Z+rz*i*SX+(flat?-Math.cos(yaw)*j*SZ:0)),e=flat?y:y+j;if(a<2||b<2||a>W-3||b>D-3||e<1||e>=HT)continue;const q=at(a,e,b);if(seen.has(q))continue;seen.add(q);
    const c=cells[q],K0=B[c];if(!c||c===24||c===19||c===21||c===22||LAMP[c]||MODEL(c)||K0.k==='axe'||K0.need>t.lv||t.tool==='shovel'&&K0.k!=='shovel')continue;
    if(shutOut(q))continue;if(c===32){breakCell(a,e,b,c,true);continue}setCell(a,e,b,0);if(!S.w)S.grow=S.grow.filter(g=>g[0]!==q);if(big++%3===0)burst(cx(a,b),(e+.5)*H,cz(b),COL[c],4);const k=K0.d||'b'+c;lot[k]=(lot[k]||0)+(K0.d?oreN():1)}
  for(const k in lot)if(I[k])give(k,lot[k]);if(big)puff(300,.25,.35)}
const oreN=()=>1+(Math.random()<.35?1:0);
let chain=false;
function breakCell(x,y,z,c,ok){
  if(shutOut(at(x,y,z))){lockSay();return}if(digX(x,y,z,c))return;
  S.en=Math.max(0,S.en-.012);puff(pitch0(c)*.7,.18,.3);burst(cx(x,z),(y+.5)*H,cz(z),COL[c],14);
  if(c===19){harvest(x,y,z);return}
  if(isDoor(c)){y-=(c-DOOR)%3;for(let q=2;q>=0;q--)if(isDoor(get(x,y+q,z)))setCell(x,y+q,z,0);give('b33',1);return}
  if(c===CHEST&&Object.keys(chestAt(at(x,y,z))).length){log('الصندوق فيه أغراض. أفرغه أولًا ثم اكسره.');return}
  if(c===24){setCell(x,y,z,29);give('void',1+(Math.random()<.4?1:0));[196,147,98].forEach((f,i)=>tone(f,.6,.15,'sine',f*.5,i*.1));burst(cx(x,z),(y+1)*H,cz(z),['#b48cff','#241738','#7dfff0'],24,4);return}
  setCell(x,y,z,0);if(!S.w)S.grow=S.grow.filter(g=>g[0]!==at(x,y,z));if(c===5&&(modOn('real')||base(S.bar[S.sel])==='vaxe'))timber(x,y,z);
  if(!ok){log('تحتاج معولًا '+['','','حجريًا ','بلّوريًا ','','ألماسيًا '][B[c].need]+'لتأخذ هذا');return}
  const hd=held(),fit=hd&&hd.tool===B[c].k,lk=fit&&hd.pw==='b'?hd.pl:0;if(fit&&(hd.pw==='m'||hd.el===3)&&!chain&&c!==32){chain=true;let left=hd.el===3?8:hd.pl*2,q=[[x,y,z]];while(q.length&&left>0){const[a,b,d]=q.shift();for(const[e,f,g]of[[a,b+1,d],[a,b-1,d],...[0,1,2,3,4,5].map(i=>{const o=nb(d,i);return[a+o[0],b,d+o[1]]})])if(left>0&&f>0&&get(e,f,g)===c&&e>1&&g>1&&e<W-2&&g<D-2){left--;breakCell(e,f,g,c,true);q.push([e,f,g])}}chain=false}
  if(fit&&hd.el){const e=hd.el,p=[cx(x,z),(y+.6)*H,cz(z)];burst(...p,EL[e].c,5,2);
    if(e===1){const k={3:'b10',5:'b6',2:'b10',1:'b10',4:'b11'}[c];if(k){give(k,c===5?4:1);return}if(B[c].d&&c!==32)give(B[c].d,1)}
    if(e===2&&!chain)chill(6,1.6);if(e===5&&(S.hp<HM()||S.en<10)){S.hp=Math.min(HM(),S.hp+.25);S.en=Math.min(10,S.en+.15);ui=1}
    if(e===6){if(B[c].d&&c!==32)give(B[c].d,1+(Math.random()*2|0));if(c===5)give('b5',2);if(hd.ty==='shovel'&&Math.random()<.1)give(['amber','crystal','gold'][Math.random()*3|0],1)}}
  give(B[c].d||'b'+c,B[c].d&&c!==32?oreN()+(fullSet(4)?1:0)+(lk&&Math.random()<.33*lk?1:0):1);if(c===32){starOre=starOre.filter(q=>q!==at(x,y,z));log('وجدت المعدن الأسطوري: The God Item!');[523,784,1046,1568,2093].forEach((f,i)=>tone(f,1,.13,'sine',f,i*.1));burst(cx(x,z),(y+.5)*H,cz(z),['#7dffcb','#ff7ae0','#ffffff'],50,6)}
  if(c>=7&&c<=9&&Math.random()<.14)give('berry',1);
}
function harvest(x,y,z){if(shutOut(at(x,y,z))){lockSay();return}setCell(x,y,z,20);if(!S.w)S.grow.push([at(x,y,z),110]);give('berry',2+(Math.random()<.5?1:0));tone(620,.12,.12,'sine',880)}
function fits(x,y,z){ // would a new piece overlap the player?
  const dx=P.x-cx(x,z),dz=P.z-cz(z);let m=-9;for(const n of NCOS)m=Math.max(m,dx*n[0]+dz*n[1]);return m-AP>RAD-.02||y*H>=P.y+TALL-.01||(y+1)*H<=P.y+.02}
function use(){
  if(cool>0)return;if(!ride&&modeUse())return;if(hoss&&carOf(hoss.look)&&(!held()||held().tool)){cool=.5;return horn(hoss.look)}const h0=held();if(h0&&h0.gun){cool=.25;if(h0.gun.zoom)zoomed=!zoomed;return}cool=.2;swing=1;
  if(!ride&&h0&&h0.eat&&!h0.xh&&rayPet())return feed(S.bar[S.sel]);
  if(ray.mob&&ray.mob.kind==='puff')return pet(ray.mob);if(ray.mob&&KIND[ray.mob.kind].tame)return tend(ray.mob);
  if(base(S.bar[S.sel])==='bow')return shootBow();
  if(ride)return;
  if(rayPet()){const k=S.bar[S.sel];return k&&I[k].eat&&!I[k].xh?feed(k):mount()}
  if(rayShad())return touchShad();if(rayPal())return palTouch();
  if(rayEgg())return eggInfo();
  const h=ray.hit;if(h&&!keys.ShiftLeft){if(h[3]===19)return harvest(h[0],h[1],h[2]);if(h[3]===22&&COOK[S.bar[S.sel]])return cook(S.bar[S.sel],h);if(h[3]===21||h[3]===22)return openBag();if(isDoor(h[3]))return swingDoor(h);if(h[3]===CHEST)return openChest(at(h[0],h[1],h[2]));if(h[3]===FLOWER)return openFlower();if(h[3]===23)return sleep(h)}
  const k=S.bar[S.sel],it=I[k];if(shieldable(k)){shOk=true;swing=0;if(it&&it.act)tapAct=it.act;return}if(!it)return;if(it.act)return it.act();
  if(it.xh){const[n,t]=it.xh,o=S.xh||{n:0,m:0,t:0};S.xh={m:Math.max(n,o.m),n:Math.max(n,o.n),t:Math.max(t,o.t)};S.en=Math.min(10,S.en+it.eat);S.hp=HM();take(k,1);cool=.5;ui=1;S.done.xh=1;[523,659,784,1046].forEach((f,i)=>tone(f,.5,.12,'sine',f*1.01,i*.08));burst(P.x,P.y+1,P.z,['#ffd34d','#fff0a0','#ff6f8f'],30,4);log('صار عندك '+n+' قلوب ذهبية زيادة لمدة '+(t===600?'10':'3')+' دقائق!');save();return}
  if(it.eat){if(S.en>=9.8&&!(it.heal&&S.hp<HM())){log('أنت شبعان الآن');return}S.en=Math.min(10,S.en+it.eat);if(it.heal)S.hp=Math.min(HM(),S.hp+it.heal);take(k,1);cool=.35;puff(900,.08,.2);tone(330,.15,.12,'sine',500,.1);return}
  if(it.block&&h&&ray.prev&&!ray.mob){const [x,y,z]=ray.prev;if(y>=HT-1||y<1||x<1||z<1||x>W-2||z>D-2){log('لا يمكن البناء هنا');return}if(get(x,y,z)||!fits(x,y,z))return;if(it.block===DOOR)return putDoor(x,y,z,k);if(it.block>=39)(S.bd=S.bd||{})[at(x,y,z)]=r2(Math.round(yaw/(Math.PI/3))*(Math.PI/3));if(it.block===23)(S.bd=S.bd||{})[at(x,y,z)]=Math.round(yaw/(Math.PI/3))*(Math.PI/3)+Math.PI;setCell(x,y,z,it.block);if(it.block===20&&!S.w)S.grow.push([at(x,y,z),110]);S.done['put'+it.block]=1;take(k,1);tone(pitch0(it.block)*.3+120,.09,.2,'triangle',pitch0(it.block)*.2+80);puff(pitch0(it.block)*.6,.06,.14)}
}
function cook(k,h){const o=COOK[k];if(k==='berry'&&has(k)<2){log('تحتاج حبتين من التوت');return}take(k,k==='berry'?2:1);give(o,1);S.done[o]=1;cool=.35;puff(3000,.5,.12);puff(700,.3,.1);burst(cx(h[0],h[2]),(h[1]+1.2)*H,cz(h[2]),['#ffd24a','#ffffff','#ff8a2e'],9,2);ui=1}
const paceOf=it=>it&&it.fast?.16:it&&it.el===4?.22:.38,blowOf=it=>(it&&it.dmg?it.dmg:it&&it.tool?it.tool==='spear'?[0,2,3,5,6.5,8,14][it.lv]:1.4:1)*(fullSet(5)?1.25:1);
function strike(){if(jaw)return;
  if(ride)return rideFire();if(modeStrike())return;
  if(held()?.gun)return;if(ray.mate){if(cool>0)return;const it=I[S.bar[S.sel]];swing=1;cool=paceOf(it);S.en=Math.max(0,S.en-.02);return hitMate(ray.mate,blowOf(it))}if(cool<=0&&!ray.mob&&rayPal()){cool=.35;swing=1;return palPoke()}if(cool>0||!ray.mob)return;swing=1;
  const m=ray.mob;if(m.kind==='puff'){pet(m);cool=.35;return}if(KIND[m.kind].tame){scare(m);if(!KIND[m.kind].food){cool=.6;return}}
  const it=I[S.bar[S.sel]];cool=paceOf(it);S.en=Math.max(0,S.en-.02);wound(m,blowOf(it),P.x,P.z);if(it&&it.pw)charm(m,it.dmg||4,it.pw,it.pl);{const q=it&&it.dmg&&it.el&&elHit(it.el);if(q)charm(m,it.dmg,q,2)}
  if(it&&it.ar){puff(160,.25,.3);const a=m.g.position;for(const o of[...mobs])if(o!==m&&KIND[o.kind].foe&&o.g.position.distanceTo(a)<3.4)wound(o,it.dmg*.6,P.x,P.z)}
  if(it&&it.sw){puff(1500,.1,.18);const a=m.g.position;for(const o of[...mobs])if(o!==m&&KIND[o.kind].foe){const q=o.g.position,x=q.x-P.x,z=q.z-P.z,l=Math.hypot(x,z)||1;if(l<3.4&&Math.abs(q.y-P.y)<2&&(x*-Math.sin(yaw)+z*-Math.cos(yaw))/l>.45)wound(o,it.dmg*.5,P.x,P.z)}}
}
let burns=[];
function charm(m,dmg,p,l){if(!KIND[m.kind].foe)return;const q=m.g.position;burst(q.x,q.y+m.size*.5,q.z,[POWER[p]?.c||'#fff','#ffffff'],7,3);
  if(p==='j'){burns=burns.filter(b=>b.m!==m);burns.push({m,n:6,t:.5,l})}
  if(p==='s'&&Math.random()<.2+.12*l){if(guest())ev('i',m.id,.8+.5*l);freeze(m,.8+.5*l)}
  if(p==='n'&&S.hp>0&&S.hp<HM()){S.hp=Math.min(HM(),S.hp+.18*l);ui=1}
  if(p==='w')for(const o of[...mobs])if(o!==m&&KIND[o.kind].foe&&o.g.position.distanceTo(q)<3.6)wound(o,dmg*.22*l,q.x,q.z)}
function stepBurns(dt){for(const b of[...burns]){b.t-=dt;if(b.t>0)continue;b.t=.5;if(--b.n<0||!mobs.includes(b.m)){burns.splice(burns.indexOf(b),1);continue}const p=b.m.g.position;burst(p.x,p.y+b.m.size*.6,p.z,['#ff8a2e','#ffd24a'],5,3);wound(b.m,.5+.5*b.l,p.x,p.z)}}
function wound(m,n,x,z){
  if(guest()){if(m.id)ev('d',m.id,r2(n),r2(x),r2(z));m.flash=.18;foeShow=4;foeM=m;const q=m.g.position;tone(500,.12,.18,'triangle',200);burst(q.x,q.y+m.size*.5,q.z,KIND[m.kind].bits,6);return}
  const p=m.g.position,dx=p.x-x,dz=p.z-z,l=Math.hypot(dx,dz)||1,k=KIND[m.kind];if(m.st==='in')n=0;if(k.hurt)n=k.hurt(m,n);m.hp-=n;m.kx=dx/l*(k.push??7);m.kz=dz/l*(k.push??7);m.flash=.18;m.mad=8;foeShow=4;foeM=m;
  tone(500,.12,.18,'triangle',200);burst(p.x,p.y+m.size*.5,p.z,k.bits,6);if(m.hp<=0&&!k.again?.(m))vanish(m,true);
}
function sleep(h){if(S.w){log('السرير يعمل في '+WN[0]+' فقط');return}S.home=[cx(h[0],h[2]),(h[1]+1)*H,cz(h[2])];if(night<.35){log('صار هذا بيتك. نم هنا في الليل.');tone(520,.3,.1);return}if(hoss)saddleOff(true);mode='sleep';$('fade').style.opacity=1;[330,392,494].forEach((f,i)=>tone(f,.9,.08,'sine',f,i*.3));setTimeout(()=>{if(S.time>.3)S.day++;S.time=.02;S.en=Math.max(1,S.en-1);S.hp=Math.min(HM(),S.hp+4);S.done.slept=1;if(guest())ev('z');else{clearShades();if(party())ev('l','صباح الخير!')}$('fade').style.opacity=0;mode=document.pointerLockElement||drag?'play':'menu';if(mode==='menu')pause();ui=1;log('صباح الخير!');save()},1500)}
// ---------- Creatures ----------
let mobs=[],spawnT=3,mobId=0;
const C=c=>new THREE.Color(c),lam=(c,o={})=>new THREE.MeshLambertMaterial({color:c,...o}),basic=c=>new THREE.MeshBasicMaterial({color:c});
const M={eye:basic(0x2b1640),white:basic(0xffffff),blush:basic(0xff8fa0),leaf:lam(0x38b89a),shade:lam(0x3b2266),spike:lam(0x5a35a0),glow:basic(0xffe27a),
 skin:lam(0x8fcfae),pj:lam(0x5f6fd0),pj2:lam(0xc9d2ff),cap:lam(0xff6f61),bone:lam(0xfbf0dc),hood:lam(0x17786f),wood:lam(0x8e4f50),roll:lam(0xd9562f),horn:lam(0xffd9a0)};
const fur=['#ffd3da','#ffe9b8','#c9f3ef'].map(c=>lam(c));
const {sph,cone,rod}=MESHES,hexg=MESHES.drum,hexs=new THREE.CylinderGeometry(1,.75,1,6),met=(c,r=.28,o={})=>new THREE.MeshStandardMaterial({color:c,metalness:.82,roughness:r,envMapIntensity:1.5,...o}),frosty=(c,o={})=>new THREE.MeshStandardMaterial({color:c,metalness:.12,roughness:.12,envMapIntensity:.95,...o}),bowGeo=new THREE.TorusGeometry(.75,.05,5,14,Math.PI*.9);bowGeo.rotateZ(-Math.PI*.45);
const add=(g,geo,mat,x,y,z,a,b=a,c=a)=>{const m=new THREE.Mesh(geo,mat);m.position.set(x,y,z);m.scale.set(a,b,c);m.castShadow=mat!==M.eye&&mat!==M.white;g.add(m);return m};
// a limb hangs from its joint so it can swing
const joints=[],limb=(g,mat,x,y,z,len,w,tip)=>{const j=new THREE.Group(),k=new THREE.Group(),h=len/2;j.position.set(x,y,z);k.position.y=-h;j.add(k);add(j,sph,mat,0,0,0,w*1.02);add(j,rod,mat,0,-h/2,0,w,h,w);add(j,sph,mat,0,-h,0,w*1.01);add(k,rod,mat,0,-h/2,0,w*.94,h,w*.94);if(tip)add(k,sph,tip,0,-h,0,w*1.35);g.add(j);j.userData.k=k;joints.push({j,k,h,own:j.children.length,x:0,b:0,leg:y-len<.25*Math.max(1,len*1.4),big:len>1});return j};
// knees and elbows follow the swing of the limb by themselves; wrists of wings trail behind the shoulder
let sweepT=0;function bendJoints(dt){sweepT-=dt;if(sweepT<0){sweepT=2;for(let i=joints.length;i--;){let o=joints[i].j,r=0;while(o.parent&&r<20){o=o.parent;r++}if(o!==scene)joints.splice(i,1)}}
  const f=Math.min(1,dt*12);for(const q of joints){const{j,k}=q;if(q.wing){const d=j.rotation.z-q.x;q.x=j.rotation.z;if(q.fold!==undefined){k.rotation.y+=(q.fold-k.rotation.y)*f;}q.b+=((dt>0?clamp(-d/dt*.075,-.62,.62):0)-q.b)*Math.min(1,dt*9);k.rotation.z=q.b;continue}
    if(q.own){for(const c of j.children.slice(q.own))if(c.position.y<-q.h-.02){c.position.y+=q.h;k.add(c)}q.own=0}if(q.ik!==undefined){k.rotation.x+=(q.ik-k.rotation.x)*f;continue}
    const x=j.rotation.x,v=dt>0?clamp((x-q.x)/dt,-9,9):0;q.x=x;const to=q.leg?x>.8?-1.15:-clamp(v*.13+.05,.03,1.05):q.big?0:.12+clamp(Math.abs(v)*.05,0,.35);q.b+=(to-q.b)*f;k.rotation.x=q.b}}
const eyes=(g,y,z,d,k,mat=M.eye)=>{for(const s of[-1,1])add(g,sph,mat,s*d,y,z,k,k*1.2,k*.5)};
function arrowMesh(){const g=new THREE.Group();add(g,rod,M.wood,0,0,0,.018,.7,.018).rotation.x=Math.PI/2;add(g,cone,TM[2],0,0,-.4,.05,.14,.05).rotation.x=-Math.PI/2;add(g,cone,M.cap,0,0,.32,.06,.14,.06).rotation.x=-Math.PI/2;return g}
const BUILD={
 puff(g,m,i){add(g,sph,fur[i%3],0,.4,0,.44,.4,.44);for(const s of[-1,1]){add(g,sph,M.eye,s*.16,.46,-.38,.065,.085,.04);add(g,sph,M.white,s*.16+.02,.49,-.415,.025,.03,.015);add(g,sph,M.blush,s*.27,.36,-.33,.06,.035,.03);const e=add(g,sph,M.leaf,s*.2,.88,0,.09,.2,.05);e.rotation.z=-s*.45;add(g,sph,fur[i%3],s*.2,.06,-.08,.13,.08,.17)}},
 shade(g){add(g,hexg,M.shade,0,.45,0,.42,.62,.42);for(let i=0;i<6;i++)add(g,cone,M.spike,Math.cos(i*1.047)*.3,.9,Math.sin(i*1.047)*.3,.12,.36,.12);for(const s of[-1,1]){add(g,sph,M.glow,s*.17,.52,-.36,.1,.07,.05).rotation.z=s*.4;add(g,hexg,M.spike,s*.2,.07,0,.13,.14,.13)}},
 zombie(g,m){ // a sleepwalker in pajamas and a nightcap
  add(g,sph,M.pj,0,.82,0,.33,.44,.27);for(const y of[.65,.85,1.02])add(g,rod,M.pj2,0,y,0,.335-Math.abs(y-.82)*.18,.05,.275-Math.abs(y-.82)*.15);
  const h=new THREE.Group();h.position.y=1.42;g.add(h);h.rotation.z=.16;add(h,sph,M.skin,0,0,0,.31,.29,.29);add(h,sph,M.white,-.12,.05,-.25,.095,.095,.06);add(h,sph,M.white,.13,.05,-.25,.07,.07,.06);add(h,sph,M.eye,-.12,.04,-.305,.035);add(h,sph,M.eye,.13,.04,-.305,.028);add(h,sph,M.eye,.01,-.13,-.26,.09,.035,.04);
  add(h,rod,M.pj2,0,.18,0,.3,.09,.29);add(h,cone,M.cap,.07,.42,.04,.27,.48,.26).rotation.z=-.35;add(h,sph,M.white,.22,.63,.05,.09);
  m.limbs=[limb(g,M.skin,-.33,1.08,0,.52,.085,M.skin),limb(g,M.skin,.33,1.08,0,.52,.085,M.skin),limb(g,M.pj,-.15,.5,0,.42,.1,M.skin),limb(g,M.pj,.15,.5,0,.42,.1,M.skin)];m.armUp=1.35},
 archer(g,m){ // little bone archer under a leaf hood
  add(g,rod,M.bone,0,.8,0,.05,.6,.05);[.72,.86,1].forEach((y,i)=>add(g,hexg,M.bone,0,y,0,.17+i*.035,.06,.12+i*.02));add(g,hexg,M.bone,0,.52,0,.17,.1,.12);
  const h=new THREE.Group();h.position.y=1.36;g.add(h);add(h,sph,M.bone,0,.02,0,.27,.25,.25);add(h,hexg,M.bone,0,-.2,-.05,.16,.12,.14);eyes(h,.0,-.215,.1,.07);add(h,cone,M.eye,0,-.09,-.24,.03,.05,.02);const c=add(h,cone,M.hood,0,.2,.06,.36,.5,.36);c.rotation.x=.22;add(g,cone,M.hood,0,.9,.1,.34,.7,.26);
  m.limbs=[limb(g,M.bone,-.27,1.06,0,.45,.045,M.bone),limb(g,M.bone,.27,1.06,0,.45,.045,M.bone),limb(g,M.bone,-.11,.48,0,.44,.05,M.bone),limb(g,M.bone,.11,.48,0,.44,.05,M.bone)];m.armUp=1.5;
  const b=new THREE.Mesh(bowGeo,M.wood);b.scale.setScalar(.6);b.position.set(-.2,1.06,-.42);b.rotation.y=Math.PI/2;g.add(b)},
 roller(g,m){const b=new THREE.Group();b.position.y=.42;g.add(b);add(b,sph,M.roll,0,0,0,.36);for(let i=0;i<14;i++){const y=1-i/6.5,r=Math.sqrt(Math.max(0,1-y*y)),a=i*2.4,v=new V3(Math.cos(a)*r,y,Math.sin(a)*r),c=add(b,cone,M.horn,v.x*.42,v.y*.42,v.z*.42,.08,.24,.08);c.quaternion.setFromUnitVectors(new V3(0,1,0),v)}eyes(b,.1,-.33,.13,.09,M.glow);m.ball=b}
};
// foe, height, hit radius, health, speed, damage, reach, move style, score of dust
const KIND={puff:{n:'فوفو',size:.85,r:.55,hp:4,sp:1.7,move:'hop',bits:['#ff9db4']},
 shade:{n:'العتمة',foe:1,size:1.05,r:.62,hp:4,sp:3,dmg:1,move:'hop',bits:['#ffd76a','#8a5bd0'],drop:()=>give('dust',1)},
 zombie:{n:'زومبي',foe:1,size:1.7,r:.5,hp:7,sp:1.9,dmg:1.5,move:'walk',bits:['#8fcfae','#5f6fd0'],drop:()=>{give('dust',1);if(Math.random()<.35)give('berry',2)}},
 archer:{n:'رامي العظام',foe:1,size:1.6,r:.48,hp:5,sp:2,dmg:1,move:'walk',shot:'arrow',bits:['#fbf0dc','#17786f'],drop:()=>{give('arrow',2+(Math.random()*3|0));if(Math.random()<.5)give('dust',1)}},
 roller:{n:'المتدحرج',foe:1,size:.85,r:.55,hp:5,sp:4.3,dmg:1,move:'walk',push:12,bits:['#d9562f','#ffd9a0'],drop:()=>give('amber',1)}};
function floorAt(px,pz,y){const [a,b]=toCell(px,pz);if(a<2||b<2||a>W-3||b>D-3)return-1;const s=Math.floor(y/H+.02);if(solid(a,s+1,b)||(solid(a,s,b)&&solid(a,s+2,b)))return-1;let q=s;while(q>=0&&!solid(a,q,b))q--;return(q+1)*H}
function lit(x,z,r,y){for(const l of lights.values())if(Math.abs(l[1]-y)<6&&(l[0]-x)**2+(l[2]-z)**2<r*r)return true;return false}
function landTop(a,b){let y=tops[a+b*W];for(;y>1;y--){const c=get(a,y-1,b);if(c&&c!==5&&!(c>=7&&c<=9)&&c!==19&&c!==20)break}return y}
function spawnMob(kind,x,z,k=1){if(ghosting||S.w===DEEP&&KIND[kind].move!=='fly')return;const [a,b]=toCell(x,z);if(a<3||b<3||a>W-4||b>D-4)return;const ty=landTop(a,b),y=ty*H;if(KIND[kind].move==='fly')return makeMob(kind,x,P.y+5,z,k);if(y<=SEAY+.2)return;const c=get(a,ty-1,b);if((kind==='puff'||KIND[kind].tame&&!KIND[kind].dino)&&c!==1&&S.w!==SPACE)return;
  return makeMob(kind,x,y,z,k)}
function makeMob(kind,x,y,z,k=1){const K=KIND[kind],g=new THREE.Group(),body=new THREE.Group();g.add(body);const m={id:++mobId,kind,g,body,size:K.size*k,r:K.r*k,scale:k,hp:K.hp*(K.boss?1:k*k*(K.foe?LV([.75,1,1.3]):1)),max:K.hp*(K.boss?1:k*k*(K.foe?LV([.75,1,1.3]):1)),a:Math.random()*6.3,t:Math.random()*2,hop:0,hopD:.5,y0:y,y1:y,kx:0,kz:0,flash:0,cd:.8,gift:0,go:false,gait:0,aimT:0};
  BUILD[kind](body,m,mobs.length);g.scale.setScalar(k);g.position.set(x,y,z);scene.add(g);mobs.push(m);return m}
function vanish(m,drop){const p=m.g.position;burst(p.x,p.y+m.size*.5,p.z,['#ffe27a','#b793f2','#ffffff'],20,4);scene.remove(m.g);mobs=mobs.filter(q=>q!==m);if(drop){if(KIND[m.kind].boss)bossDown(m);else if(lootTo){ev('k',lootTo,m.kind);return}KIND[m.kind].drop?.(m);S.kills=(S.kills||0)+1;[660,880,1170].forEach((f,i)=>tone(f,.25,.1,'sine',f,i*.06))}}
const clearShades=()=>mobs.filter(m=>KIND[m.kind].foe).forEach(m=>vanish(m));
function pet(m){const p=m.g.position;m.t=0;m.happy=1.2;[880,1100,1320].forEach((f,i)=>tone(f,.12,.09,'sine',f*1.15,i*.09));burst(p.x,p.y+1,p.z,['#ff6f91','#ff9db4'],8,3);if((m.gift||0)<=0){m.gift=150;give('honey',1);log('الفوفو أهداك عسلًا!')}}
// ---------- Arrows and other shots ----------
let shots=[];const SHOT={arrow:{mk:arrowMesh,g:7,r:.2}};
function shoot(kind,from,v,dmg,mine){if(ghosting)return;if(bossing)dmg*=TOUGH;ev('s',kind,r2(from.x),r2(from.y),r2(from.z),r2(v.x),r2(v.y),r2(v.z),r2(dmg),mine?1:0);const g=REAL.on&&REAL.shot(kind,SHOT[kind])||SHOT[kind].mk();g.position.copy(from);scene.add(g);shots.push({kind,g,v,dmg,mine,t:SHOT[kind].life||5})}
function shootBow(){if(has('arrow')<1){log('ليس معك سهام');return}take('arrow',1);cool=.55;shoot('arrow',O.clone().addScaledVector(dir,.6),dir.clone().multiplyScalar(24),3.5,true);{const b=held(),q=shots[shots.length-1];if(b&&b.pw&&q){q.pw=b.pw;q.pl=b.pl}}tone(320,.12,.16,'triangle',120);puff(1800,.08,.1)}
const onBoss=(q,K)=>q.bk&&K.boss?q.bk:1; // guns are stronger on bosses
function stepShots(dt){stepHurt();for(const q of[...shots]){if(!shots.includes(q))continue;const s=SHOT[q.kind],p=q.g.position;q.t-=dt;if(q.hide)q.g.visible=q.t<q.hide;if(q.kind==='flame')q.g.scale.setScalar(1+(s.life-q.t)*3);let end=q.t<0;const n=Math.min(20,Math.ceil(q.v.length()*dt/.25));
  for(let i=0;i<n&&!end;i++){q.v.y-=s.g*dt/n;if(s.home&&!q.mine&&q.t>3.4)q.v.lerp(tv.set(P.x-p.x,P.y+.9-p.y,P.z-p.z).normalize().multiplyScalar(q.v.length()),dt*.9/n);p.addScaledVector(q.v,dt/n);const [a,b]=toCell(p.x,p.z);if(solid(a,Math.floor(p.y/H),b)||S.w!==DEEP&&wet(p.x,p.y,p.z)||p.y<0){end=true;puff(900,.05,.08)}
   else if(q.mine){if(!q.ghost)for(const m of mobs)if(!(q.hits&&q.hits.includes(m))&&(KIND[m.kind].foe||KIND[m.kind].food&&(q.kind==='arrow'||q.kind==='bullet'||q.gun))&&Math.hypot(p.x-m.g.position.x,p.z-m.g.position.z)<m.r+s.r&&p.y>m.g.position.y+(m.fly||0)-.2&&p.y<m.g.position.y+(m.fly||0)+m.size+.2){wound(m,q.dmg*onBoss(q,KIND[m.kind]),p.x-q.v.x,p.z-q.v.z);if(q.pw)charm(m,q.dmg,q.pw,q.pl);if(KIND[m.kind].food)scare(m);if(s.thru)(q.hits=q.hits||[]).push(m);else end=true;break}
    if(!end&&!q.ghost&&!OWNAIM.includes(q.kind))for(const m of rivals())if(!(q.hits&&q.hits.includes(m))&&!((q.kind==='cball'||q.kind==='torp')&&m.p.distanceTo(P)<5)&&Math.hypot(p.x-m.p.x,p.z-m.p.z)<.45+s.r&&p.y>m.p.y-.1-s.r*.5&&p.y<m.p.y+TALL+.1+s.r*.5){hurtMate(m,q.dmg);if(s.thru)(q.hits=q.hits||[]).push(m);else end=true;break}}
   else if(Math.hypot(p.x-P.x,p.z-P.z)<.32+s.r&&p.y>P.y-.1&&p.y<P.y+TALL+.1){if(guarding()){guardHit();q.mine=true;q.dmg*=2.5;q.t=3;const l=q.v.length();q.v.copy(dir).multiplyScalar(Math.max(15,l*1.3));p.addScaledVector(dir,.7);break}harm(q.dmg,{x:p.x-q.v.x,z:p.z-q.v.z},null,s.c==='#ff8a2e');if(!fullSet(3)&&!fullSet(6))s.hit?.();end=true}}
  if(end&&BOOM[q.kind])boom(q,p);
  if(end&&q.kind==='heart'){if(!q.ghost)wave(p.x,p.y-.3,p.z,4.5,4,0xff8a2e,true);burst(p.x,p.y,p.z,['#ff8a2e','#ffd24a','#fff0a8'],36,6)}
  if(end&&q.kind==='boulder'){burst(p.x,p.y,p.z,['#c96a4a','#ffb98a','#5fd3c8'],40,6);puff(140,.5,.5);if(q.mine?!q.ghost:!guest())wave(p.x,Math.max(p.y-1,0),p.z,q.mine?6:7,q.mine?6:2,0xffb98a,q.mine)}
  if(REAL.on)REAL.trail(q,dt);if(end){if(s.c&&!(REAL.on&&q.kind==='bullet'&&REAL.hit(p,q.v)))burst(p.x,p.y,p.z,[s.c,'#ffffff'],7,2);scene.remove(q.g);shots.splice(shots.indexOf(q),1)}else q.g.lookAt(tv.copy(p).sub(q.v))}}
function sees(m){const p=m.g.position,y=p.y+(m.fly||0)+m.size*.7,dx=P.x-p.x,dy=P.y+1.2-y,dz=P.z-p.z,n=Math.ceil(Math.hypot(dx,dy,dz)/.4);for(let i=1;i<n;i++){const [a,b]=toCell(p.x+dx*i/n,p.z+dz*i/n);if(solid(a,Math.floor((y+dy*i/n)/H),b))return false}return true}
let foeM=null,foeShow=0,foeK='';
function foeBar(dt){foeShow-=dt;const m=foeShow>0&&foeM&&foeM.hp>0?foeM:null,k=m?m.kind+Math.ceil(m.hp*4)+'/'+(m.v||0):'';if(k===foeK)return;foeK=k;$('foe').hidden=!m;if(m){$('foe').firstChild.textContent=KIND[m.kind].n+(KIND[m.kind].part?' · '+KIND[m.kind].part(m):'');$('foe').querySelector('i').style.width=clamp(m.hp/m.max)*100+'%'}}
function spawnFoes(a,n){if(hunt||race)return;
  if(night<.7||S.free&&!S.w||n>=(boss?2:modeW(S.w)?4:S.w?7:Math.min(11,3+S.day))*LV([.6,1,1.35]))return;if(boss&&S.w!==1&&Math.random()<.7)return;const r=15+Math.random()*9,x=P.x+Math.cos(a)*r,z=P.z+Math.sin(a)*r,[q,w]=toCell(x,z);if(q<3||w<3||q>W-4||w>D-4)return;
  if(S.w){const F=FOES[S.w];if(!F.length)return;const k=F[Math.random()*F.length|0];if(arena&&!boss&&!beaten()&&Math.hypot(x-arena.x,z-arena.z)<arena.r+2)return;if(KIND[k].move==='fly'||Math.abs(landTop(q,w)*H-P.y)<9)spawnMob(k,x,z);return}
  const y=landTop(q,w)*H;if(lit(x,z,9,y)||Math.abs(y-P.y)>9)return;const u=Math.random();
  spawnMob(u<.45?'zombie':u<.68?'archer':u<.87||S.day<2?'shade':'roller',x,z,S.day>1&&Math.random()<.14?1.4:1);
}
function stepMobs(dt){
  if(guest())return stepGhosts(dt);inMob=true;spawnT-=dt;
  if(spawnT<0){const l=matesHere(),i=Math.random()*(l.length+1)|0;asPlayer(l[i]||null,()=>{spawnT=2.6;const a=Math.random()*6.283,ns=mobs.filter(m=>KIND[m.kind].foe).length,np=mobs.filter(m=>!KIND[m.kind].foe&&!m.own).length;
    if(np<11){const r=np<5?9+Math.random()*12:22+Math.random()*16;spawnMob(S.w===SPACE?'moony':S.w?'puff':herdKind(),P.x+Math.cos(a)*r,P.z+Math.sin(a)*r)}
    spawnFoes(a,ns)})}
  for(const m of[...mobs])if(mobs.includes(m))asPlayer(nearestTo(m.g.position),()=>stepMob(m,dt));
  inMob=false;
}
function stepMob(m,dt){
    const p=m.g.position,k=KIND[m.kind],foe=k.foe,sh=m.kind==='shade';let dx=P.x-p.x,dz=P.z-p.z,d=Math.hypot(dx,dz),calm9=false;
    if(m.bot)return stepBot(m,dt);if(!k.boss&&!m.own&&(d>(k.far||55)||(foe&&night<.2&&!k.dino))){vanish(m);return}
    m.cd-=dt;m.gift-=dt;m.flash-=dt;if(m.ice>0){thaw(m,dt);if(!k.boss)return}if(k.boss){stepBoss(m,m.ice>0?dt*.3:dt,d,dx,dz);return}if(k.step){k.step(m,dt,d,dx,dz);return}if(k.anim)k.anim(m);m.happy=(m.happy||0)-dt;m.mad=(m.mad||0)-dt;if(foe&&k.dino){if(m.chew>0){m.chew-=dt;m.hitT=.2;m.g.rotation.y+=Math.sin(clock*11)*dt*1.6;if(m.fur)pose(m,dt);return}const q=dinoMood(m,dt);if(q===0){calm9=true;dx=dz=70;d=99}else if(q!==1){calm9=true;dx=q.x-p.x;dz=q.z-p.z;d=Math.hypot(dx,dz)}else if(d<24&&!m.seen9&&k.move!=='hop'){m.seen9=1;if(!target&&!S.free&&(k.eat||Math.random()<.4)){log(k.n+' شمّ رائحتك! اركض!');roar(k.eat?.7:.3)}}}
    if(foe)for(const o of mobs)if(o!==m){const ex=p.x-o.g.position.x,ez=p.z-o.g.position.z,e=ex*ex+ez*ez;if(e<.6&&e>1e-4){m.kx+=ex*dt*14;m.kz+=ez*dt*14}}
    if((m.kx||m.kz)&&k.move==='fly'){p.x+=m.kx*dt;p.z+=m.kz*dt;m.kx*=Math.exp(-dt*7);m.kz*=Math.exp(-dt*7)}
    else if(m.kx||m.kz){const nx=p.x+m.kx*dt,nz=p.z+m.kz*dt,f=floorAt(nx,nz,m.y1);if(f>SEAY-.1){p.x=nx;p.z=nz;m.y1=f}m.kx*=Math.exp(-dt*7);m.kz*=Math.exp(-dt*7);if(Math.abs(m.kx)+Math.abs(m.kz)<.05)m.kx=m.kz=0}
    if(k.move==='fly')stepFly(m,k,dt,d,dx,dz);else if(k.move==='walk')stepWalk(m,k,dt,d,dx,dz);else if(k.move==='graze')stepGraze(m,k,dt,d,dx,dz);
    else if(m.hop>=1||!m.go){m.t-=dt;p.y+=(m.y1-p.y)*Math.min(1,dt*14);
      if(m.t<=0){m.hop=0;m.go=true;m.y0=m.y1;const seen=foe&&d<26;
        if(seen)m.a=Math.atan2(dz,dx)+(Math.random()-.5)*.5;else if(!foe&&d<5&&S.bar[S.sel]==='berry')m.a=Math.atan2(dz,dx);else m.a+=(Math.random()-.5)*2.4;
        m.sp=k.sp;m.hopD=foe?.42:.5;m.t=foe?(seen?.08:.8):.5+Math.random()*2.4;
        let ok=false;for(let q=0;q<5;q++){const L=m.sp*m.hopD,nx=p.x+Math.cos(m.a)*L,nz=p.z+Math.sin(m.a)*L,f=floorAt(nx,nz,m.y1);if(f>SEAY-.1&&m.y1-f<2.4&&!(sh&&lit(nx,nz,6,f))&&!(foe&&d<.9)){ok=true;break}m.a+=(q%2?-1:1)*(q+1)*.6}
        if(!ok){m.go=false;m.t=.3}}
    }else{
      m.hop+=dt/m.hopD;const nx=p.x+Math.cos(m.a)*m.sp*dt,nz=p.z+Math.sin(m.a)*m.sp*dt,f=floorAt(nx,nz,m.y1);if(f>SEAY-.1&&!(foe&&d<.75)){p.x=nx;p.z=nz;m.y1=f}
      const h=Math.min(1,m.hop);p.y=mix(m.y0,m.y1,h)+Math.sin(h*Math.PI)*(foe?.35:.5);if(m.hop>=1){m.go=false;m.y0=m.y1}}
    const q=m.go?Math.sin(Math.min(1,m.hop)*Math.PI):0,b=m.happy>0?Math.abs(Math.sin(m.happy*12))*.35:0,fl=m.flash>0?1.14:1;m.body.position.y=b;if(k.move==='hop')m.body.scale.set(fl*(1-q*.1),fl*(1+q*.18-(m.go?0:Math.sin(clock*4+m.a)*.025)),fl*(1-q*.1));else m.body.scale.setScalar(fl);
    const want=((foe&&d<26)||!m.w&&!m.eat&&(m.happy>0||d<3.5)?Math.atan2(-dx,-dz):Math.atan2(-Math.cos(m.a),-Math.sin(m.a))),df=Math.atan2(Math.sin(want-m.g.rotation.y),Math.cos(want-m.g.rotation.y));m.g.rotation.y+=df*Math.min(1,dt*8);
    if(foe&&!calm9&&d<.75+m.r*.8&&Math.abs(P.y-p.y)<Math.max(1.6,m.size*.8)&&m.cd<=0&&!(k.dino&&jawTry(m))){m.cd=1.2;m.hitT=.3;harm(k.dmg*m.scale,p)}
  }
function stepWalk(m,k,dt,d,dx,dz){
  const p=m.g.position,seen=d<30;m.t-=dt;
  if(m.t<=0){m.t=.25;const to=Math.atan2(dz,dx);
    if(!seen){if(Math.random()<.15)m.a+=(Math.random()-.5)*2;m.v=.4}
    else if(k.shot){const s=d<17&&sees(m);m.see=s;m.a=s&&d<6?to+Math.PI:s&&d<12?to+Math.PI/2*(m.r2??=Math.random()<.5?1:-1):to;m.v=s&&d<12&&d>=6?.45:1}
    else{m.a=to;m.v=1}
    let ok=false;for(const o of[0,.5,-.5,1,-1,1.6,-1.6,2.4]){const a=m.a+(m.side||1)*o,f=floorAt(p.x+Math.cos(a)*.75,p.z+Math.sin(a)*.75,m.y1);if(f>SEAY-.1&&m.y1-f<3.2){m.a=a;ok=true;if(o<0)m.side=-(m.side||1);break}}if(!ok)m.v=0}
  if(m.v&&!(d<.6+m.r*.6&&!k.shot)&&m.aimT<=0){const s=k.sp*(m.dashT>0?k.dash:1)*m.v*dt*(m.scale>1?.85:1),nx=p.x+Math.cos(m.a)*s,nz=p.z+Math.sin(m.a)*s,f=floorAt(nx,nz,m.y1);if(f>SEAY-.1&&m.y1-f<3.2){p.x=nx;p.z=nz;m.y1=f;m.gait+=s}else m.t=0}
  p.y+=(m.y1-p.y)*Math.min(1,dt*9);
  if(k.shot){if(m.aimT>0){m.aimT-=dt;if(m.aimT<=0){m.cd=2.2+Math.random();const o=p.clone();o.y+=m.size*.68;const v=new V3(P.x-o.x,P.y+1-o.y,P.z-o.z),t=v.length()/13;v.normalize().multiplyScalar(13);v.y+=SHOT[k.shot].g*t*.5;v.x+=(Math.random()-.5)*1.1;v.z+=(Math.random()-.5)*1.1;o.addScaledVector(v,.04);shoot(k.shot,o,v,k.dmg,false);tone(300,.12,.1,'triangle',140)}}else if(m.see&&d<16&&m.cd<=0)m.aimT=.55}
  m.hitT=(m.hitT||0)-dt;legs(m);
}
function legs(m){if(m.fur)return pose(m);const w=Math.sin(m.gait*4.2);
  if(m.limbs){const [a,b,c,e]=m.limbs,u=m.armUp+(m.hitT>0?.6:0);a.rotation.x=u+w*.12;b.rotation.x=u-w*.12+(m.aimT>0?-.4:0);c.rotation.x=w*.7;e.rotation.x=-w*.7;m.body.rotation.z=w*.06}
  if(m.ball)m.ball.rotation.x=-m.gait*2.6;
}
// ---------- Farm animals: one small model each, so a whole herd costs almost nothing ----------
const furM=new THREE.MeshLambertMaterial({vertexColors:true,morphTargets:true}),BG={s:new THREE.SphereGeometry(1,10,7),t:new THREE.CylinderGeometry(.82,1,1,7),k:new THREE.ConeGeometry(1,1,6),h:new THREE.CylinderGeometry(1,1,1,6),b:new THREE.BoxGeometry(1,1,1)};
// parts: [shape, colour, x,y,z, sx,sy,sz, turn x, turn z, tag, hip]. Tags: 1 and 2 are legs that swing in turn, 5 is head and neck
function beast(parts,ny,nz){if(realOn)parts=parts.map(q=>[q[0],FURR[q[1]]||q[1],...q.slice(2)]);const p=[],n=[],c=[],walk=[],eat=[],v=new V3(),ca=Math.cos(-1.05),sa=Math.sin(-1.05);
  for(const[k,col,x,y,z,sx,sy=sx,sz=sx,rx=0,rz=0,tg=0,hip=0]of parts){const g=BG[k].clone();g.scale(sx,sy,sz);g.rotateZ(rz);g.rotateX(rx);g.translate(x,y,z);const q=g.index?g.toNonIndexed():g,P0=q.attributes.position,k0=new THREE.Color(col);
    for(let i=0;i<P0.count;i++){v.fromBufferAttribute(P0,i);p.push(v.x,v.y,v.z);n.push(q.attributes.normal.getX(i),q.attributes.normal.getY(i),q.attributes.normal.getZ(i));c.push(k0.r,k0.g,k0.b);const l=Math.max(0,hip-v.y);if(tg===1||tg===2)walk.push(0,l*.06,(tg===1?1:-1)*l*.62);else if(tg===6)walk.push(0,Math.abs(v.x)*.45,0);else walk.push(0,0,0);if(tg===5){const a=v.y-ny,b=v.z-nz;eat.push(0,ny+a*ca-b*sa-v.y,nz+a*sa+b*ca-v.z)}else eat.push(0,0,0)}}
  const g=new THREE.BufferGeometry(),F=a=>new THREE.Float32BufferAttribute(a,3);g.setAttribute('position',F(p));g.setAttribute('normal',F(n));g.setAttribute('color',F(c));g.morphAttributes.position=[F(walk),F(eat)];g.morphTargetsRelative=true;g.computeBoundingSphere();g.boundingSphere.radius+=.5;return g}
const four=(col,hoof,x,z0,z1,hip,w)=>[[-x,z0,1],[x,z0,2],[-x,z1,2],[x,z1,1]].flatMap(([a,b,t])=>[['t',col,a,hip/2+.04,b,w,hip,w,0,0,t,hip],['h',hoof,a,.06,b,w*1.15,.12,w*1.2,0,0,t,hip]]),
 face=(y,z,d,k)=>[-1,1].flatMap(s=>[['s','#2b1640',s*d,y,z,k*.6,k*1.15,k,0,0,5],['s','#ffffff',s*(d+k*.42),y+k*.4,z-k*.35,k*.3,k*.35,k*.35,0,0,5]]);
const FURR={'#fff1dc':'#eeeae2','#6b3f52':'#2b2624','#ffb3b8':'#c99a92','#8a4a58':'#4a3432','#ffc22e':'#cfc4ae','#fdf6ff':'#e6dfd0','#e9ddff':'#d5cbb8','#5b4a78':'#3a332e','#7a679c':'#5a5048','#3a2b55':'#25201c','#ffdcd0':'#d9c6b2','#b8693f':'#7a4a2c','#4a2437':'#241a16','#5c3226':'#2e211b','#f3dcae':'#cdb48a','#fff8ea':'#e8dfcc','#a5785a':'#6a503c','#5d5480':'#4a4644','#ff9d6b':'#1e1b1a','#332a4d':'#1c1a1a'};let realOn=false;
const FUR={},furOf=(kind,l)=>FUR[kind+l]||(FUR[kind+l]=PELT[kind](l)),PELT={
 cow(){const w='#fff1dc',d='#6b3f52';return beast([['s',w,0,.98,.02,.43,.42,.72],['s',w,0,1.02,-.42,.36,.38,.36],['s',w,0,1.03,.44,.38,.38,.34],...[[-.33,1.08,-.18,.24,.3],[.34,1.02,.2,.26,.3],[-.3,1.02,.46,.2,.2],[.28,1.16,-.42,.2,.2]].map(([x,y,z,a,b])=>['s',d,x,y,z,.15,a,b]),['s','#ffb3b8',0,.6,.34,.17,.12,.19],['t',d,0,.86,.8,.03,.6,.03,.22],['s',d,0,.55,.88,.07,.12,.07],
  ['t',w,0,1.16,-.7,.2,.4,.2,-1,0,5],['s',w,0,1.3,-.95,.23,.24,.26,0,0,5],['s',d,.1,1.4,-.92,.15,.15,.2,0,0,5],['s','#ffb3b8',0,1.18,-1.16,.19,.14,.14,0,0,5],['s','#8a4a58',-.07,1.2,-1.28,.03,.04,.03,0,0,5],['s','#8a4a58',.07,1.2,-1.28,.03,.04,.03,0,0,5],...[-1,1].flatMap(q=>[['k','#ffc22e',q*.2,1.58,-.92,.055,.24,.055,0,-q*.5,5],['s',q<0?w:d,q*.31,1.36,-.88,.14,.06,.09,0,q*.35,5]]),...face(1.34,-1.13,.17,.055),
  ...four(w,'#6b3f52',.24,-.42,.44,.72,.1)],1.1,-.55)},
 sheep(l){const w='#fdf6ff',f='#5b4a78',b=l?[['s','#ffdcd0',0,.72,0,.29,.28,.46]]:[['s',w,0,.8,0,.4,.38,.5],...Array.from({length:13},(_,i)=>{const y=1-i/6.8,q=Math.sqrt(Math.max(0,1-y*y)),a=i*2.4;return['s',i%3?w:'#e9ddff',Math.cos(a)*q*.32,.8+y*.29,Math.sin(a)*q*.42,.19]}),['s',w,0,.88,.55,.12]];
  return beast([...b,['t',f,0,.92,-.46,.11,.3,.11,-1,0,5],['s',f,0,1.02,-.66,.16,.19,.21,0,0,5],['s','#7a679c',0,.95,-.82,.1,.09,.09,0,0,5],...(l?[]:[['s',w,0,1.17,-.6,.15,.1,.14,0,0,5],['s',w,.09,1.13,-.56,.1,.1,.1,0,0,5],['s',w,-.09,1.13,-.56,.1,.1,.1,0,0,5]]),...[-1,1].map(q=>['s',f,q*.22,1.04,-.6,.12,.045,.07,0,-q*.35,5]),...face(1.06,-.81,.105,.045),...four(f,'#3a2b55',.17,-.24,.27,.58,.062)],.88,-.38)},
 horse(l){const[w,m,h]=[['#b8693f','#4a2437','#5c3226'],['#f3dcae','#fff8ea','#a5785a'],['#5d5480','#ff9d6b','#332a4d']][l&3]||['#b8693f','#4a2437','#5c3226'],b=[['s',w,0,1.12,0,.33,.33,.66],['s',w,0,1.16,-.42,.3,.34,.32],['s',w,0,1.17,.42,.32,.34,.33],['s',m,0,1.12,.78,.09,.15,.13],['k',m,0,.82,.88,.1,.72,.1,2.95],
  ['t',w,0,1.5,-.72,.17,.72,.2,-.6,0,5],['s',w,0,1.84,-1.0,.155,.17,.24,.35,0,5],['s',w,0,1.73,-1.2,.115,.12,.2,.35,0,5],['s',h,0,1.68,-1.34,.1,.09,.08,0,0,5],...[-1,1].flatMap(q=>[['k',w,q*.09,2.06,-.9,.05,.18,.05,-.1,-q*.15,5],['s','#2b1640',q*.05,1.71,-1.405,.02,.025,.02,0,0,5]]),...[0,1,2,3,4,5].map(i=>['h',m,0,2.03-i*.115,-.8+i*.075,.05,.17,.1,-.6,0,5]),['s',m,0,2.0,-1.02,.06,.08,.13,.4,0,5],...face(1.87,-1.09,.13,.045),...four(w,h,.19,-.42,.44,.95,.075)];
  if(l&4)b.push(['s','#17a398',0,1.2,.02,.365,.3,.34],['h','#ff6f61',0,1.47,.02,.24,.09,.3],['s','#ffc93c',0,1.55,.28,.2,.09,.07],['s','#ffc93c',0,1.55,-.22,.09,.1,.07],...[-1,1].flatMap(q=>[['t','#8e4f50',q*.36,1.06,0,.025,.5,.03],['h','#ffc93c',q*.37,.8,0,.05,.05,.09]]));return beast(b,1.28,-.5)}};
const tameBuild=kind=>(g,m)=>{m.look=kind==='horse'?Math.random()*3|0:0;m.gait=0;m.fur=new THREE.Mesh(furOf(kind,m.look),furM);m.fur.castShadow=true;m.fur.morphTargetInfluences=[0,0];g.add(m.fur)};
for(const k of['cow','sheep','horse'])BUILD[k]=tameBuild(k);
Object.assign(KIND,{cow:{n:'بقرة',tame:1,food:1,drop:()=>give('meat',2+(Math.random()*2|0)),size:1.45,r:.62,hp:7,sp:1.25,move:'graze',bits:['#fff1dc','#6b3f52']},sheep:{n:'خروف',tame:1,food:1,drop:()=>{give('chop',2);give('wool',1)},size:1.15,r:.52,hp:5,sp:1.35,move:'graze',bits:['#fdf6ff','#e9ddff']},horse:{n:'حصان',tame:1,size:1.95,r:.62,hp:99,sp:1.9,move:'graze',bits:['#f3dcae','#ff9d6b']}});
// legs swing with the ground covered; the head goes down to graze
function pose(m,dt=.016){const d=m.gait-(m.g0??m.gait);m.g0=m.gait;m.sw=mix(m.sw||0,clamp(d/Math.max(dt,.004)/1.2),Math.min(1,dt*9));m.el=mix(m.el||0,m.eat&&m.sw<.2?1:0,Math.min(1,dt*3));const i=m.fur.morphTargetInfluences;i[0]=Math.sin(m.gait*(m.kind==='horse'?2.3:4))*m.sw;i[1]=m.el*(.92+Math.sin(clock*5+m.id)*.05);const g=furOf(m.kind,m.look);if(m.fur.geometry!==g)m.fur.geometry=g;m.fur.position.y=Math.abs(i[0])*.05;if(m.kind==='horse'){const c=carOf(m.look);if(c||m.whT)wheels(m,c,d,dt)}}
function stepGraze(m,k,dt,d,dx,dz){
  if(m.kind==='horse'&&carOf(m.look)){m.eat=false;const q=m.g.position;q.y+=(m.y1-q.y)*Math.min(1,dt*9);pose(m,dt);return}
  const p=m.g.position;m.t-=dt;m.run=(m.run||0)-dt;if(m.kind==='sheep')m.look=m.gift>0?1:0;if(m.own&&d>55)return;
  const bait=(target?target.item:S.bar[S.sel])==='berry'&&d<8&&!(m.run>0);
  if(m.t<=0){m.eat=false;if(m.run>0){m.t=.25;m.a=Math.atan2(-dz,-dx)+(Math.random()-.5)*.9;m.w=2.7}else if(bait){m.t=.25;m.a=Math.atan2(dz,dx);m.w=d>2?1.5:0}
    else{m.t=1.5+Math.random()*4;m.w=!m.own&&Math.random()<.45?1:0;m.eat=!m.w&&Math.random()<.65;if(m.w)m.a+=(Math.random()-.5)*2.2}
    if(m.w){let ok=false;for(const o of[0,.6,-.6,1.2,-1.2,2,-2,3]){const a=m.a+o,f=floorAt(p.x+Math.cos(a)*.9,p.z+Math.sin(a)*.9,m.y1);if(f>SEAY-.1&&m.y1-f<1.7){m.a=a;ok=true;break}}if(!ok)m.w=0}}
  if(m.w){const s=k.sp*m.w*dt,nx=p.x+Math.cos(m.a)*s,nz=p.z+Math.sin(m.a)*s,f=floorAt(nx,nz,m.y1);if(f>SEAY-.1&&m.y1-f<1.7){p.x=nx;p.z=nz;m.y1=f;m.gait+=s}else{m.t=Math.min(m.t,0);m.w=0}}
  p.y+=(m.y1-p.y)*Math.min(1,dt*9);pose(m,dt);
}
const herdKind=()=>{const n=k=>mobs.filter(m=>m.kind===k&&!m.own).length;for(const k of['horse','cow','sheep'])if(!n(k)&&Math.random()<.5)return k;const u=Math.random();return u<.35?'puff':u<.58?'cow':u<.8?'sheep':'horse'};
const voice=(k,q=1)=>k==='cow'?tone(165,.75,.13*q,'sawtooth',118):k==='sheep'?[0,.1,.2,.3].forEach(w=>tone(430,.09,.07*q,'sawtooth',390,w)):[0,.09,.18,.27,.36].forEach((w,i)=>tone(820-i*90,.1,.06*q,'triangle',700-i*90,w));
const TIP={cow:'هذه بقرة! الزر الأيمن: تعطيك حليبًا. اضربها بالزر الأيسر لتأخذ لحمًا.',sheep:'هذا خروف! الزر الأيمن: يعطيك صوفًا. اضربه بالزر الأيسر لتأخذ لحمًا.',horse:'هذا حصان! الزر الأيمن: تركبه.'};
function tip(m){if(m&&m.kind==='horse'&&carOf(m.look))return;if(m&&TIP[m.kind]&&!S.done['t'+m.kind]&&mode==='play'){S.done['t'+m.kind]=1;log(TIP[m.kind])}}
function tend(m){
  if(m.kind==='horse')return saddleUp(m);if(DINO[m.kind])return petDino(m);if(m.kind==='dlong'){m.happy=.8;roar(.3);log('الديناصور الطويل سعيد بك!');return}if(m.kind==='moony'){if((m.gift||0)>0){log('أعطاك هدية قبل قليل. ارجع إليه بعد دقيقة.');return}m.gift=90;m.happy=1;const q=['crystal','gold','amber','diamond'][Math.random()*4|0];give(q,1);burst(m.g.position.x,m.g.position.y+1,m.g.position.z,['#ffe27a','#ffffff'],10,3);return}voice(m.kind);
  if((m.gift||0)>0){log(m.kind==='cow'?'البقرة أعطتك حليبًا قبل قليل. ارجع إليها بعد دقيقة.':'صوف الخروف ما زال قصيرًا. ارجع إليه بعد دقيقة.');return}
  m.gift=80;m.happy=.8;const p=m.g.position;burst(p.x,p.y+m.size,p.z,['#ffffff','#ff9db4'],10,2.5);ev('an',m.id);
  if(m.kind==='cow'){give('milk',1);log('حصلت على حليب!')}else{m.look=1;give('wool',2);log('حصلت على صوف! تصنع به سريرًا.')}save()}
function scare(m){m.run=2.6;m.t=0;if(KIND[m.kind].dino||m.kind==='horse'&&(m.look&3)===3)roar(.35);else if(m.kind==='horse'&&carOf(m.look)){horn(m.look);return}else if(m.kind!=='moony')voice(m.kind);puff(500,.08,.12);ev('as',m.id)}
// ---- riding a horse
let hoss=null,skipId=0,skipT=0,callT=0;
const LIFT=.86,carOf=l=>l>>3&63,okRide=l=>{l=num(l,0,4194303)|0;const t=carOf(l);return t>=CARS.length?0:t?lookOf(t,paintOf(l)):l&3},rideN=l=>carOf(l)?CARS[carOf(l)].n:(l&3)===3?'الديناصور':'الحصان',liftOf=l=>carOf(l)?CARS[carOf(l)].lift:LIFT,
 // a horse that loses its rider runs free; a car without an owner is put away
 unown=w=>{for(const o of[...mobs])if(o.own===w){if(carOf(o.look)){scene.remove(o.g);mobs=mobs.filter(q=>q!==o)}else{o.own=0;o.look&=3}}},
 me9=()=>net.ex?meIn(net.ex)?.peer:null,mineH=m=>!!m.own&&(m.own==='me'||m.own===me9());
function sitOn(look){if(hoss)scene.remove(hoss.g);const g=new THREE.Group(),b=new THREE.Group();g.add(b);hoss={g,kind:'horse',id:1,gait:0,lift:0};BUILD.horse(b,hoss);hoss.look=look|4;scene.add(g)}
function letGo(){if(hoss)scene.remove(hoss.g);hoss=null}
function saddleUp(m){
  if(hoss||ride)return;if(isBoat(m.look)){boardNear(1);return}if(m.own&&!mineH(m)){log(carOf(m.look)?'هذه سيارة صديقك.':'هذا حصان صديقك. ابحث عن حصان آخر.');return}
  if(carOf(m.look)&&CARS[carOf(m.look)].door&&!m.dt){carDoor(m,1,14);ev('cd',m.id);if((S.done.door=(S.done.door||0)+1)<4)log(touch?'فُتح الباب! المس السيارة مرة ثانية لتدخل.':'فُتح الباب! الزر الأيمن مرة ثانية: تدخل.');return}
  const p=m.g.position,look=okRide(m.look),dv=m.dv||0,ry=m.g.rotation.y;if(!m.own)unown('me');
  skipId=m.id;skipT=clock+2.5;ev('hm',m.id);scene.remove(m.g);mobs=mobs.filter(o=>o!==m);sitOn(look);fly=glide=false;P.set(p.x,m.y1??p.y,p.z);P.y+=.02;vel.set(0,0,0);peak=P.y;S.nag=[0,0,0,S.w,look,1];if(carOf(look)){yaw=ry;if(CARS[carOf(look)].door){pose(hoss,.016);hoss.dt=1;hoss.dv=dv;hoss.dcT=.35}startCar(look);tKey=''}else voice('horse');ui=1;if(carOf(look)){if(!S.done.car){S.done.car=1;log(touch?'ادفع العصا لتقود. زر الحصان: تنزل.':'W للقيادة، وShift للسرعة الكاملة، وSpace للقفز، وH لتنزل.');log('الزر الأيمن: بوق السيارة!');log(touch?'زر الكاميرا: ترى سيارتك من الخارج.':'V: ترى سيارتك من الخارج.')}save();return}
  if(!S.done.horse){S.done.horse=1;{const n=look===3?'الديناصور':'الحصان';log(touch?'ركبت '+n+'! المس زر الحصان لتنزل.':'ركبت '+n+'! Shift ليجري أسرع، وSpace ليقفز.')};if(!touch)log('اضغط H لتنزل. واضغط H من بعيد، فيأتي إليك حصانك.')}save()}
function stable(x,y,z,look,own){const m=makeMob('horse',x,y,z);m.own=own;m.look=okRide(look)|4;m.w=0;m.t=1;return m}
let outT=0;const openNow=q=>{pose(q,.016);q.dt=1;q.dv=1;q.dcT=.7};
function saddleOff(force){
  if(!hoss)return;if(boatOn())return boatOff(force);if(onBoat()){if(force)endBoat();else boatLeave();return}if(raceMe){letGo();return}const look=okRide(hoss.look),f=floorAt(P.x,P.z,P.y+.3);if(!force&&(swim||f<SEAY-.1)){log('اخرج من الماء أولًا، ثم انزل.');return}
  const cr=CARS[carOf(look)],dr=cr&&cr.door;if(dr&&!force&&!hoss.out){hoss.out=1;carDoor(hoss,1,9);return}
  const y=f<0?P.y:f,yw=yaw;letGo();if(dr)outT=clock+2;S.nag=[r2(P.x),r2(y),r2(P.z),S.w,look,0];if(guest())ev('hd',S.w,r2(P.x),r2(y),r2(P.z),look);else{const q=stable(P.x,y,P.z,look,'me');q.g.rotation.y=yw;if(dr)openNow(q)}
  if(cr){for(let i=0;i<4;i++)walk(-Math.cos(yw)*(cr.w*.25+.18),Math.sin(yw)*(cr.w*.25+.18))}else if(!force){walk(Math.cos(yw)*.55,-Math.sin(yw)*.55);walk(Math.cos(yw)*.55,-Math.sin(yw)*.55)}vel.set(0,0,0);peak=P.y;puff(400,.08,.1);ui=1}
function callHorse(own,x,z,y,yw,look){let q=mobs.find(o=>o.own===own);if(q&&okRide(q.look)!==okRide(look)){unown(own);q=null}for(let i=0;i<14;i++){const a=yw+(i%2?1:-1)*(i>>1)*.6+(carOf(look)?.12:.5),cr=carOf(look),X=x-Math.sin(a)*(cr?4.6:3.2),Z=z-Math.cos(a)*(cr?4.6:3.2),[c,d]=toCell(X,Z);if(c<3||d<3||c>W-4||d>D-4)continue;let f=floorAt(X,Z,y+.4);if(f<SEAY-.1||Math.abs(f-y)>2.5)f=landTop(c,d)*H;if(f<SEAY-.1||Math.abs(f-y)>7)continue;if(!q)q=stable(X,f,Z,look,own);q.g.position.set(X,f,Z);if(cr)q.g.rotation.y=a+Math.PI/2;q.y1=f;q.w=0;q.t=3;q.happy=.8;burst(X,f+1,Z,['#ffe27a','#ffffff'],14,3);return q}return null}
function whistle(){if(modeWhistle())return;
  fixNag();  if(hoss)return saddleOff();if(ride)return;if(!S.nag||S.nag[3]!==S.w){log(S.nag?rideN(S.nag[4])+' في '+WN[S.nag[3]]+'.':'ليس لك حصان بعد. ابحث عن حصان واضغط عليه بالزر الأيمن.');return}
  if(clock<callT)return;callT=clock+1;[1500,2100].forEach((f,i)=>tone(f,.16,.1,'sine',f*1.25,i*.17));if(guest()){ev('hw',S.nag[4]);return}
  const q=callHorse('me',P.x,P.z,P.y,yaw,S.nag[4]);if(q){const p=q.g.position;S.nag=[r2(p.x),r2(p.y),r2(p.z),S.w,S.nag[4],0];if(carOf(S.nag[4])){log('جاءت سيارتك!');horn(S.nag[4])}else{log('جاء '+rideN(S.nag[4])+'!');voice('horse')}}else log('لا يوجد مكان هنا.')}
function homeHorse(){letGo();setTimeout(fixNag);const n=S.nag;if(guest()||!Array.isArray(n)||n[3]!==S.w)return;const look=okRide(n[4]),on=n[5]===1,p=on?[P.x,P.y,P.z]:[num(n[0],3,cx(W-3,0)),num(n[1],0,75),num(n[2],3,cz(D-3))];if(on){sitOn(look);return}const f=floorAt(p[0],p[2],p[1]+.3);stable(p[0],f<0?p[1]:f,p[2],look,'me')}
let foot9=0;// how far the smooth ground is from the grid's ground: the car and its driver move with the eyes
function stepHoss(dt){if(!hoss)return;if(onBoat())return stepBoat(dt);const g=hoss.g,sp=Math.hypot(vel.x,vel.z),[a,b]=toCell(P.x,P.z),low=solid(a,Math.floor((P.y+TALL+LIFT)/H),b);hoss.lift+=((low?Math.min(.12,liftOf(hoss.look)):liftOf(hoss.look))-hoss.lift)*Math.min(1,dt*10);g.position.set(P.x,P.y+eyeOff+(carOf(hoss.look)?foot9:0),P.z);g.rotation.y=yaw;if(ground)hoss.gait+=sp*dt;pose(hoss,dt);if(!ground&&!swim&&!carOf(hoss.look)){hoss.fur.morphTargetInfluences[0]=.75}g.rotation.x=clamp(vel.y*.02,-.2,.2);if(carOf(hoss.look))stepCar(dt,sp)}
// ---------- Throwing things: S.dr is the list that is saved, drops holds what is on screen ----------
const drops=new Map(),DMAX=60;let dropN=0,tossT=0;
const okDrop=(w,k,n)=>Number.isInteger(w)&&!!WN[w]&&typeof k==='string'&&Object.hasOwn(I,k)&&Number.isInteger(n)&&n>0&&n<=9999;
function showDrop(d,v){if(d.w!==S.w||drops.has(d.i))return;const g=new THREE.Group(),b=heldMesh(d.k);b.scale.multiplyScalar(.75);b.position.y=.28;g.add(b);g.position.set(...d.p);scene.add(g);drops.set(d.i,{d,g,b,v:v||new V3(),t:v?0:9,ask:0})}
function hideDrop(i){const o=drops.get(i);if(o){scene.remove(o.g);drops.delete(i)}S.dr=S.dr.filter(d=>d.i!==i)}
function buildDrops(){for(const o of drops.values())scene.remove(o.g);drops.clear();S.dr=(Array.isArray(S.dr)?S.dr:[]).filter(d=>d&&okDrop(d.w,d.k,d.n)&&Array.isArray(d.p)&&d.p.length===3).slice(0,DMAX).map(d=>({i:Number.isInteger(d.i)?d.i:++dropN,w:d.w,k:d.k,n:d.n,...(d.u?{u:1}:{}),p:[num(d.p[0],3,cx(W-3,0)),num(d.p[1],0,80),num(d.p[2],3,cz(D-3))]}));for(const d of S.dr){dropN=Math.max(dropN,d.i);showDrop(d)}}
// the host keeps the list; a guest asks
function layDrop(k,n,p,v,u){const d={i:++dropN,w:S.w,k,n,p:p.map(r2),...(u?{u:1}:{})};S.dr.push(d);showDrop(d,v);ev('di',d.i,d.w,k,n,...d.p,r2(v.x),r2(v.y),r2(v.z),u?1:0)}
function toss(k,all){
  if(k&&!S.free&&richK(k)){log('هذا معك دائمًا في وضع غني.');return}
  if(!k||!I[k]||!S.free&&!(S.bag[k]>0))return;if(!guest()&&S.dr.length>=DMAX){log('الأرض مليئة بالأغراض. خذ بعضها أولًا.');return}
  const n=all&&!S.free?Math.min(9999,S.bag[k]):1;take(k,n);const wr=I[k].wear;if(wr&&S.wear[wr]===k&&!S.free&&!(S.bag[k]>0))delete S.wear[wr];
  const a=dir.clone(),o=[P.x-Math.sin(yaw)*.45,P.y+1.15+(hoss?hoss.lift:ride?petSize():0),P.z-Math.cos(yaw)*.45],[x,z]=toCell(o[0],o[2]);if(solid(x,Math.floor(o[1]/H),z)){o[0]=P.x;o[2]=P.z}a.set(-Math.sin(yaw)*Math.cos(pitch),Math.sin(pitch),-Math.cos(yaw)*Math.cos(pitch)).multiplyScalar(7);a.y+=2.6;a.x+=vel.x*.6;a.z+=vel.z*.6;
  if(guest())ev('dn',S.w,k,n,...o.map(r2),r2(a.x),r2(a.y),r2(a.z));else layDrop(k,n,o,a,mineW());
  swing=1;tone(420,.12,.1,'triangle',240);puff(1100,.08,.1);log('رميت '+I[k].n+(n>1?' × '+n:''));ui=1;save()}
const tossHeld=all=>{if(mode==='play')toss(S.bar[S.sel],all)};
function gotDrop(d){give(d.k,d.n);tone(620,.08,.1,'sine',930);const[x,y,z]=d.p;burst(x,y+.3,z,['#ffe27a','#ffffff'],6,2);save()}
function stepDrops(dt){
  if(mode==='play'&&keys.KeyQ){const was=tossT;tossT+=dt;if(was<.6&&tossT>=.6)tossHeld(true)}else tossT=0;
  for(const o of[...drops.values()]){const p=o.g.position,v=o.v;o.t+=dt;o.ask-=dt;o.b.rotation.y+=dt*1.6;o.b.position.y=.28+Math.sin(clock*2.4+o.d.i)*.05;o.g.visible=Math.abs(p.x-cam.position.x)+Math.abs(p.z-cam.position.z)<60;
    v.y=Math.max(v.y-dt*16,-18);let[a,b]=toCell(p.x+v.x*dt,p.z+v.z*dt);if(solid(a,Math.floor((p.y+.1)/H),b)){v.x*=-.25;v.z*=-.25}else{p.x=clamp(p.x+v.x*dt,3,cx(W-3,0));p.z=clamp(p.z+v.z*dt,3,cz(D-3))}
    [a,b]=toCell(p.x,p.z);const y=p.y+v.y*dt,q=Math.floor(y/H);
    if(solid(a,q,b)){p.y=(q+1)*H;while(solid(a,Math.floor((p.y+.01)/H),b)&&p.y<60)p.y+=H;v.y=v.y<-4?-v.y*.3:0;const k=Math.exp(-dt*9);v.x*=k;v.z*=k}
    else if(y<SEAY&&wet(p.x,y,p.z)){p.y=SEAY-.05;v.set(0,0,0)}
    else if(y<0){p.set(spawn[0],spawn[1]+1,spawn[2]);v.set(0,0,0)}else p.y=y;
    o.d.p[0]=p.x;o.d.p[1]=p.y;o.d.p[2]=p.z;
    if(mode==='play'&&o.t>1.2&&o.ask<=0&&!(o.d.u&&away())&&Math.hypot(p.x-P.x,p.z-P.z)<1.35&&Math.abs(p.y-P.y)<1.9){if(guest()){o.ask=2.5;ev('dt',o.d.i)}else{hideDrop(o.d.i);ev('dg','',o.d.i);gotDrop(o.d)}}}}
// ---------- Other worlds: gates, bosses, the young dragon ----------
const WN=['جزر النهار','أرض الجمر','وادي الصقيع','عرش الرياح','ساحة القطع','ورشة النار','ميدان اللكمات','جبال الطين','غابة الحبال'],GC=['#4fbf93','#ff7a2f','#58c7ff','#b48cff','#ff5fa2','#ffd23f','#7d8bff','#e0704f','#7ddc5a'];
const GATESAY=()=>'كل البوابات في جزيرة بعيدة في البحر. اتبع الشارع إلى الشاطئ، ثم اركب القارب.';
const beaten=()=>!!S.beat[S.w];let restT=0;
const WK=[null,
 {hi:'#4a1531',lo:'#ff7a3c',h:'#ffc0a0',g:'#8a3a48',i:.78,s:'#ff9a5a',si:.45,c:'#7a2f45',a:[1,.72,.2],b:[.86,.2,.08],f:1.6,m:98},
 {hi:'#3d7fd0',lo:'#dff3ff',h:'#f2f8ff',g:'#9cb8e6',i:.74,s:'#ffffff',si:.42,c:'#ffffff',a:[.62,.88,.98],b:[.2,.46,.8],f:1,m:196},
 {hi:'#2a1a6b',lo:'#ff9ec7',h:'#ffe6f2',g:'#7a68c0',i:.74,s:'#ffd98a',si:.5,c:'#ffd3ec',a:[0,0,0],b:[0,0,0],f:0,m:165},
 {hi:'#2c5f9e',lo:'#ffd3a0',h:'#fff0dc',g:'#c48a78',i:.76,s:'#ffd9a0',si:.55,c:'#ffd9c2',a:[.33,.87,.82],b:[.04,.5,.66],f:1,m:165},
 {hi:'#3a2a55',lo:'#ffa05c',h:'#ffd9b8',g:'#8a5a58',i:.76,s:'#ffb46a',si:.5,c:'#b0788a',a:[.95,.62,.25],b:[.7,.25,.16],f:1,m:110},
 {hi:'#4a3fb0',lo:'#ffc4e6',h:'#fff0fa',g:'#8f86cc',i:.76,s:'#fff0c8',si:.52,c:'#ffe0f2',a:[.5,.8,1],b:[.22,.36,.86],f:1,m:175},
 {hi:'#7a4a3a',lo:'#ffd9a8',h:'#fff0dc',g:'#a86a58',i:.76,s:'#ffcf90',si:.56,c:'#f0c0a0',a:[.45,.82,.72],b:[.14,.46,.5],f:1,m:123},
 {hi:'#2a86a8',lo:'#e2f3dc',h:'#fffaf0',g:'#8fa08c',i:.76,s:'#fff0cc',si:.55,c:'#eaffdc',a:[.4,.88,.66],b:[.06,.5,.46],f:1,m:147}];
const HC=()=>base(S.wear.back)==='cloak';
let gates=[],boss=null,darkT=0,slowT=0,gateCool=2,rings=[],marks=[],power=0;
function buildGates(){
  gates.forEach(g=>scene.remove(g.o));if(REAL.on)setTimeout(()=>gates.forEach(g=>REAL.gate(g)));gates=portals.map(p=>{const o=new THREE.Group(),col=C(GC[p.to]),d=new THREE.Mesh(new THREE.CircleGeometry(1.15,6),new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.75,side:THREE.DoubleSide,depthWrite:false})),e=new THREE.Mesh(new THREE.RingGeometry(.35,.8,6,1),new THREE.MeshBasicMaterial({color:0xffffff,transparent:true,opacity:.6,side:THREE.DoubleSide,depthWrite:false})),b=new THREE.Mesh(new THREE.CylinderGeometry(.5,.8,60,REAL.on?20:6,1,true),REAL.ray(new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.3,depthWrite:false,fog:false,side:THREE.DoubleSide})));d.position.y=e.position.y=1.45;e.position.z=.03;b.position.y=33;o.add(d,e,b);o.position.set(p.x,p.y,p.z);scene.add(o);return{...p,o,d,e}});
  if(arena&&!beaten()){const b=new THREE.Mesh(new THREE.CylinderGeometry(.7,1.4,70,6,1,true),REAL.ray(new THREE.MeshBasicMaterial({color:0xff3f6e,transparent:true,opacity:.28,depthWrite:false,fog:false,side:THREE.DoubleSide})));b.position.set(arena.x,arena.y+35,arena.z);scene.add(b);gates.push({o:b,beam:1})}
}
const NEED=[null,{amber:5},{crystal:5},{fireheart:1,iceheart:1},{dust:3},{gold:3},{amber:8},{crystal:8},{b5:20}];
function stepGates(dt){
  gateCool-=dt;for(const g of gates){if(g.beam){g.o.visible=!boss;continue}g.e.rotation.z=clock*1.5;const open=!g.to||S.open[g.to]||S.free;g.d.material.opacity=open?.62+Math.sin(clock*3)*.15:.22;g.e.visible=!!open;
    const d=Math.hypot(P.x-g.x,P.z-g.z);if(d<1.05&&Math.abs(P.y-g.y)<2&&gateCool<=0){
      if(!open){const q=NEED[g.to];if(Object.keys(q).every(k=>has(k)>=q[k])){if(g.to!==3)for(const k in q)take(k,q[k]);S.open[g.to]=1;ev('o',g.to);log('انفتحت البوابة إلى '+WN[g.to]+'!');[392,523,659,784].forEach((f,i)=>tone(f,.5,.14,'triangle',f,i*.12));gateCool=1.2}else{gateCool=3;log('البوابة إلى '+WN[g.to]+' تحتاج: '+Object.keys(q).map(k=>I[k].n+' × '+q[k]).join(' و'));tone(160,.3,.12,'triangle',120)}}
      else{travel(g.to);return}}}
}
function travel(w,ok){if(guest()&&!ok){ev('g',w);gateCool=4;log('ننتقل معًا…');return}if(net.host)ev('t',w);save();const from=S.w;mode='travel';dismount();$('fade').style.opacity=1;[262,392,523,784].forEach((f,i)=>tone(f,.8,.1,'sine',f*1.5,i*.12));
  setTimeout(async()=>{S.w=w;S.p=null;S.done['w'+w]=1;boost=0;iceWay=null;modeTravel(w,from);if(!w&&from===SPACE&&Array.isArray(S.pad)){const[a,b]=toCell(S.pad[0],S.pad[2]);S.back=[a,b]}await enter(w?0:from);$('fade').style.opacity=0;gateCool=3;if(document.pointerLockElement||drag)mode='play';else pause();log('أهلًا بك في '+WN[w]);ui=1;save()},750)}
// ---------- New creatures ----------
Object.assign(M,{coal:lam(0x4a2233),fire:basic(0xff8a2e),hotc:basic(0xffd24a),jel:lam(0xff5a5f,{emissive:0x6a1020}),ice:frosty(0x8fd8ff,{emissive:0x0d3a5c}),snow:lam(0xffffff),blue:lam(0x2f6fe0),deep:lam(0x1c3f9e),gold:met(0xffc94a,.3,{emissive:0x3a2300}),violet:lam(0x7d5bd6),ink:lam(0x140d1f),ink2:lam(0x261638),mag:basic(0xff3f9e),teal:lam(0x1f9e9a),cream:lam(0xffe9c0),storm:lam(0x4a3f9a)});
function wing(g,mat,x,y,z,s,k){const j=new THREE.Group(),e=new THREE.Group();j.position.set(x,y,z);const put=(o,p,q)=>{const w=new THREE.Mesh(q,mat);w.scale.set(s*k,k,k);w.castShadow=true;p.add(w);const b=add(p,rod,mat,s*k*.55,.1*k,(o?-.3:-.45)*k,.045*k,1.16*k,.045*k);b.rotation.set(0,(o?-.5:.18)*s,Math.PI/2+(o?-.06:.1)*s);return w};e.position.set(s*k*1.1,.05*k,0);put(0,j,WINGIN);put(1,e,WINGOUT);j.add(e);add(e,sph,mat,0,.06*k,-.55*k,.075*k);g.add(j);joints.push({j,k:e,wing:s,x:0,b:0});return j}
function dragonBody(g,m,c1,c2,c3){
  const wm=lam(0xffb347,{side:THREE.DoubleSide,emissive:0x2a1200});
  add(g,sph,c1,0,1,0,.5,.46,.85);add(g,sph,c2,0,.86,-.05,.4,.4,.74);
  [[1.2,-.72,.32],[1.48,-.98,.27],[1.78,-1.16,.24]].forEach(q=>{add(g,sph,c1,0,q[0],q[1],q[2]);add(g,cone,c3,0,q[0]+q[2]+.05,q[1]+.05,.07,.2,.07)});
  const h=m.head=new THREE.Group();h.position.set(0,2.05,-1.3);g.add(h);add(h,sph,c1,0,0,0,.3,.27,.34);add(h,hexg,c1,0,-.05,-.36,.19,.2,.3);m.jaw=add(h,hexg,c2,0,-.2,-.3,.16,.08,.28);for(const s of[-1,1]){const c=add(h,cone,c2,s*.17,.3,.16,.07,.42,.07);c.rotation.x=.6;c.rotation.z=-s*.25;add(h,sph,M.glow,s*.22,.07,-.16,.08,.09,.08);add(h,sph,M.eye,s*.25,.07,-.2,.04,.07,.05);add(h,sph,M.eye,s*.07,.02,-.64,.025)}
  for(let i=0;i<4;i++)add(g,cone,c3,0,1.48-i*.03,-.35+i*.28,.09,.26,.09);
  m.tail=[];let j=g;for(let i=0;i<7;i++){const t=new THREE.Group();t.position.set(0,i?0:.98,i?.3:.72);j.add(t);add(t,sph,c1,0,0,.1,.3-i*.035,.28-i*.033,.26);if(i===6){add(t,cone,c3,0,0,.4,.2,.4,.06).rotation.x=Math.PI/2}else add(t,cone,c3,0,.3-i*.033,.1,.06,.16,.06);m.tail.push(t);j=t}
  m.legs=[limb(g,c1,-.32,.75,-.4,.6,.12,c2),limb(g,c1,.32,.75,-.4,.6,.12,c2),limb(g,c1,-.34,.75,.42,.6,.14,c2),limb(g,c1,.34,.75,.42,.6,.14,c2)];
  m.wings=[wing(g,wm,-.35,1.3,-.1,-1,1.25),wing(g,wm,.35,1.3,-.1,1,1.25)];
}
function flap(m,amp,sp,tk=1){const w=Math.sin(clock*sp)*amp,r=m.g?m.g.rotation.y:0,now=clock,d=clamp(now-(m.fT??now),0,.1);m.fT=now;if(d>0){const t=Math.atan2(Math.sin(r-(m.ry0??r)),Math.cos(r-(m.ry0??r)))/d;m.turn=(m.turn||0)+(clamp(t,-3,3)-(m.turn||0))*Math.min(1,d*4);m.ry0=r}
  const u=m.turn||0;m.fold=(m.fold||0)+((m.rest?1:0)-(m.fold||0))*Math.min(1,d*4);const o=m.fold;m.wings[0].rotation.z=-w*(1-o)-.1-o*.75;m.wings[1].rotation.z=w*(1-o)+.1+o*.75;for(const[i,q]of m.wings.entries()){const e=q.userData.q??=joints.find(z=>z.j===q);if(e)e.fold=(i?-1:1)*o*1.9;q.rotation.y=(i?-1:1)*o*.5}
  m.tail.forEach((t,i)=>{const e=Math.min(1,d*(7-i*.6));t.rotation.y+=(-u*.13+Math.sin(clock*2.2-i*.6)*.13*tk-t.rotation.y)*e;t.rotation.x+=(Math.sin(clock*1.6-i*.5)*.06+(o?.02:0)-t.rotation.x)*e});m.head.rotation.y=clamp(u*.18,-.5,.5);
  const b=m.wings[0].parent;leanQ.setFromEuler(leanE.set(-Math.abs(u)*.04,0,clamp(u*.24,-.6,.6)*(1-o)));b.quaternion.slerp(leanQ,Math.min(1,d*6))}
const leanQ=new THREE.Quaternion(),leanE=new THREE.Euler();
// two-bone legs: bend the knee just enough for the foot to touch the ground under it
function plant(m,s){for(const l of m.legs){const q=l.userData.q??=joints.find(z=>z.j===l);if(!q)continue;l.getWorldPosition(tv);const[a,b]=toCell(tv.x,tv.z);let y=Math.floor(tv.y/H);while(y>0&&!solid(a,y,b))y--;const L=q.h*2*s,d=clamp(tv.y-(y+1)*H-.06*s,L*.4,L*.998),t=2*Math.acos(d/L);l.rotation.x+=(t/2-l.rotation.x)*.3;q.ik=-t}}
const unplant=m=>{for(const l of m.legs){const q=l.userData.q;if(q)delete q.ik}};
Object.assign(BUILD,{
 ember(g){add(g,hexg,M.coal,0,.38,0,.42,.55,.42);add(g,hexg,M.fire,0,.4,0,.44,.12,.44);for(let i=0;i<5;i++)add(g,cone,i%2?M.fire:M.hotc,Math.cos(i*1.26)*.2,.85,Math.sin(i*1.26)*.2,.13,.5,.13);eyes(g,.52,-.36,.17,.09,M.hotc)},
 jelly(g,m){add(g,sph,M.jel,0,1,0,.55,.45,.55);add(g,hexg,M.hotc,0,.78,0,.36,.2,.36);eyes(g,1.02,-.5,.19,.09);m.arms=[];for(let i=0;i<6;i++)m.arms.push(limb(g,M.jel,Math.cos(i*1.047)*.33,.72,Math.sin(i*1.047)*.33,.75,.05,M.fire))},
 flake(g,m){const b=new THREE.Group();b.position.y=.6;g.add(b);for(let i=0;i<6;i++){const a=add(b,cone,M.ice,Math.cos(i*1.047)*.4,Math.sin(i*1.047)*.4,0,.12,.55,.12);a.rotation.z=i*1.047-Math.PI/2}m.spin=b;add(g,sph,M.snow,0,.6,0,.26,.26,.2);eyes(g,.64,-.2,.1,.055)},
 golem(g,m){add(g,hexg,M.ice,0,1.05,0,.52,.85,.42);add(g,hexg,M.snow,0,1.5,0,.6,.16,.48);add(g,hexg,M.ice,0,1.75,0,.3,.36,.28);eyes(g,1.78,-.27,.12,.07,M.glow);m.limbs=[limb(g,M.blue,-.62,1.42,0,.85,.15,M.ice),limb(g,M.blue,.62,1.42,0,.85,.15,M.ice),limb(g,M.blue,-.24,.62,0,.48,.17,M.ice),limb(g,M.blue,.24,.62,0,.48,.17,M.ice)];m.armUp=.5},
 frost(g,m,i){BUILD.archer(g,m,i);g.traverse(o=>{if(o.material===M.hood)o.material=M.blue;if(o.material===M.bone)o.material=M.ice})},
 bat(g,m){add(g,sph,M.storm,0,.5,0,.3,.28,.36);add(g,sph,M.cream,0,.44,-.12,.2,.19,.25);for(const s of[-1,1])add(g,cone,M.storm,s*.16,.8,-.1,.1,.32,.06);eyes(g,.56,-.32,.12,.08,M.glow);const w=M.violet.clone();w.side=THREE.DoubleSide;m.flaps=[wing(g,w,-.2,.55,0,-1,.55),wing(g,w,.2,.55,0,1,.55)]},
 guard(g,m){add(g,hexg,M.violet,0,.95,0,.4,.8,.3);add(g,hexg,M.gold,0,1.3,0,.46,.16,.34);add(g,sph,M.gold,0,1.62,0,.27,.3,.27);add(g,cone,M.mag,0,2.05,.02,.08,.4,.2);add(g,hexg,M.eye,0,1.62,-.24,.17,.07,.06);eyes(g,1.62,-.28,.08,.035,M.hotc);m.limbs=[limb(g,M.gold,-.48,1.25,0,.6,.1,M.violet),limb(g,M.gold,.48,1.25,0,.6,.1,M.violet),limb(g,M.violet,-.18,.55,0,.45,.12,M.gold),limb(g,M.violet,.18,.55,0,.45,.12,M.gold)];m.armUp=1.1;const s=add(m.limbs[1],rod,M.wood,0,-.6,-.1,.03,1.9,.03);s.rotation.x=1.2;const t=add(m.limbs[1],cone,M.gold,0,-.25,-1.05,.09,.35,.05);t.rotation.x=1.2-Math.PI},
 // The Black Monster: a towering body of living smoke, three burning eyes and a jagged grin
 black(g,m){m.smoke=[];for(let i=0;i<34;i++){const u=i/34,a=i*2.4,y=.5+u*3.6,r=(.5+Math.sin(u*3.1)*.95)*.75;m.smoke.push([add(g,sph,i%3?M.ink:M.ink2,Math.cos(a)*r,y,Math.sin(a)*r*.4,.62+Math.sin(u*3.1)*.4),Math.random()*6,.62+Math.sin(u*3.1)*.4])}
  for(const [x,y,k,t] of[[-.5,3.5,.24,.5],[.5,3.5,.24,-.5],[0,4,.17,0]]){const e=add(g,sph,M.mag,x,y,-1.38,k*1.5,k*.7,.14);e.rotation.z=-t;add(g,sph,M.white,x,y,-1.51,k*.3,k*.55,.05)}
  for(let i=0;i<9;i++){const x=(i-4)*.2,c=add(g,cone,M.mag,x,2.78+Math.abs(i-4)*.07+(i%2?.1:0),-1.66,.12,.4,.07);c.rotation.z=i%2?Math.PI:0}
  for(let i=0;i<5;i++){const c=add(g,cone,M.ink2,(i-2)*.42,4.7-Math.abs(i-2)*.18,.1,.2,1.3,.2);c.rotation.z=-(i-2)*.25}
  m.claws=[-1,1].map(s=>{const j=limb(g,M.ink2,s*1.35,3,-.2,2,.26,M.ink);add(j,sph,M.ink,0,-1,0,.42);for(let i=0;i<4;i++){const c=add(j,cone,M.mag,(i-1.5)*.17,-2.4,0,.08,.62,.08);c.rotation.x=Math.PI}return j})},
 // Thaljoun: a white and blue mountain of fur
 yeti(g,m){add(g,sph,M.snow,0,2.1,0,1.45,1.6,1.15);add(g,sph,M.blue,0,1.85,-.42,1.05,1.15,.86);for(let i=0;i<3;i++)add(g,hexg,M.deep,0,1.3+i*.5,-1.17+Math.abs(i-1)*.07,.5-i*.07,.12,.12);
  const h=m.head=new THREE.Group();h.position.set(0,3.75,-.25);g.add(h);add(h,sph,M.snow,0,0,0,.85,.75,.75);add(h,sph,M.blue,0,-.1,-.38,.6,.5,.45);eyes(h,.08,-.8,.24,.15,M.white);eyes(h,.07,-.87,.23,.075);add(h,sph,M.eye,0,-.32,-.76,.3,.15,.1);for(const s of[-1,1]){add(h,cone,M.snow,s*.16,-.25,-.84,.06,.2,.05).rotation.x=Math.PI;const c=add(h,cone,M.ice,s*.72,.55,0,.2,1,.2);c.rotation.z=-s*.7;add(h,sph,M.snow,s*.27,.33,-.66,.24,.08,.1).rotation.z=s*.35}
  for(let i=0;i<7;i++)add(g,cone,M.ice,Math.cos(i*.9)*.6,3.1-Math.abs(i-3)*.12,.85+Math.sin(i)*.1,.2,.8,.2).rotation.x=.9;
  m.limbs=[limb(g,M.snow,-1.35,2.9,0,1.9,.4,M.blue),limb(g,M.snow,1.35,2.9,0,1.9,.4,M.blue),limb(g,M.snow,-.6,.9,0,.65,.45,M.blue),limb(g,M.snow,.6,.9,0,.65,.45,M.blue)];m.armUp=.15},
 dragon(g,m){dragonBody(g,m,M.teal,M.cream,M.gold)}
});
Object.assign(KIND,{
 ember:{n:'جمرة',foe:1,size:1,r:.55,hp:7,sp:3.4,dmg:1.5,move:'hop',bits:['#ff8a2e','#4a2233'],drop:()=>give('amber',1+(Math.random()*2|0))},
 jelly:{n:'نافث النار',foe:1,size:1.4,r:.65,hp:8,sp:2.6,dmg:1.5,move:'fly',shot:'fire',bits:['#ff5a5f','#ffd24a'],drop:()=>give('amber',2)},
 flake:{n:'ندفة',foe:1,size:1.2,r:.55,hp:6,sp:3.6,dmg:1,move:'fly',bits:['#8fd8ff','#ffffff'],drop:()=>give('b27',2)},
 golem:{n:'حارس الجليد',foe:1,size:2,r:.7,hp:16,sp:1.5,dmg:2.5,move:'walk',push:3,bits:['#8fd8ff','#2f6fe0'],drop:()=>give('crystal',1+(Math.random()*2|0))},
 frost:{n:'رامي الصقيع',foe:1,size:1.6,r:.48,hp:7,sp:2.1,dmg:1,move:'walk',shot:'ice',bits:['#8fd8ff','#2f6fe0'],drop:()=>{give('arrow',4);give('berry',1)}},
 bat:{n:'خفاش العاصفة',foe:1,size:1,r:.6,hp:6,sp:4.6,dmg:1.5,move:'fly',bits:['#4a3f9a','#ffc94a'],drop:()=>give('dust',1)},
 guard:{n:'حارس الذهب',foe:1,size:2,r:.6,hp:18,sp:2.5,dmg:2.5,move:'walk',push:4,bits:['#ffc94a','#7d5bd6'],drop:()=>{give('honey',1);give('arrow',3)}},
 black:{n:'الوحش الأسود',foe:1,boss:1,size:4.8,r:1.7,hp:300,dmg:2,push:0,bits:['#ff3f9e','#261638'],drop:()=>{give('blade',1);give('cloak',1);give('fireheart',1);log('افتح الحقيبة بزر E لتعرف قوة كل غرض')}},
 yeti:{n:'ثلجون',foe:1,boss:1,size:4.4,r:1.7,hp:340,dmg:2.5,push:0,bits:['#ffffff','#2f6fe0'],drop:()=>{give('hammer',1);give('armor',1);give('iceheart',1);log('افتح الحقيبة بزر E لتعرف قوة كل غرض')}},
 dragon:{n:'التنين سرمد',foe:1,boss:1,size:1.9,r:.95,hp:430,dmg:2.5,push:0,bits:['#1f9e9a','#ffc94a'],drop:()=>{give('egg',1);give('honey',4,1);log('التنين ترك لك بيضة صغيرة! ضعها على الأرض.')}}
});
const FOES=[null,['ember','ember','jelly','zombie','roller'],['flake','flake','golem','frost'],['bat','bat','guard'],['zombie','roller','bat','archer'],['ember','zombie','roller','jelly'],['roller','bat','archer'],['golem','roller','zombie'],['shade','archer','zombie','bat']];
const glowBall=(a,b,k)=>()=>{const g=new THREE.Group();add(g,sph,a,0,0,0,k);const o=add(g,sph,new THREE.MeshBasicMaterial({color:b,transparent:true,opacity:.35,depthWrite:false}),0,0,0,k*1.7);o.castShadow=false;return g};
Object.assign(SHOT,{fire:{mk:glowBall(M.hotc,0xff6a1f,.2),g:0,r:.25,c:'#ff8a2e'},breath:{mk:glowBall(M.hotc,0xff6a1f,.34),g:0,r:.35,c:'#ff8a2e'},smoke:{mk:glowBall(M.mag,0x261638,.3),g:0,r:.3,c:'#ff3f9e',home:1},bfire:{mk:glowBall(M.hotc,0xff6a1f,.34),g:0,r:.32,c:'#ff8a2e',home:1},bice:{mk:glowBall(M.ice,0x58c7ff,.34),g:0,r:.32,c:'#8fd8ff',home:1,hit:()=>{slowT=2.2;log('الجليد أبطأك!')}},
 ice:{mk:()=>{const g=arrowMesh();g.traverse(o=>{if(o.material)o.material=M.ice});return g},g:7,r:.2,hit:()=>{slowT=2.2;log('السهم البارد أبطأك!')}},snow:{mk:()=>{const g=new THREE.Group();add(g,sph,M.snow,0,0,0,.6);return g},g:11,r:.6,c:'#ffffff'}});
function flutter(m){if(m.fur){m.sw=1;m.gait+=.05;m.g0=m.gait-.05;const i=m.fur.morphTargetInfluences;i[0]=Math.sin(clock*8+m.id);i[1]=0;return}if(m.spin)m.spin.rotation.z=clock*3;if(m.flaps){const w=Math.sin(clock*14+(m.w||0))*.7;m.flaps[0].rotation.z=-w;m.flaps[1].rotation.z=w}if(m.arms)m.arms.forEach((l,i)=>l.rotation.x=Math.sin(clock*3+i)*.3)}
function stepFly(m,k,dt,d,dx,dz){
  const p=m.g.position;m.t-=dt;if(m.t<=0||m.up===undefined){m.t=.8+Math.random();m.w=(Math.random()-.5)*2;m.up=k.shot?2.2+Math.random()*2:Math.random()<.65||d>9?.2:3}
  const to=Math.atan2(dz,dx)+(k.shot&&d<8?Math.PI/2*Math.sign(m.w||1)+(d<5?.8:0)*Math.sign(m.w||1):m.w*.5*(d>3?1:0)),s=(d<.7?0:k.sp)*dt;
  let nx=p.x+Math.cos(to)*s,nz=p.z+Math.sin(to)*s;const [a,b]=toCell(nx,nz);if(solid(a,Math.floor((p.y+.3)/H),b)){nx=p.x;nz=p.z;p.y+=dt*3}
  p.x=nx;p.z=nz;const want=P.y+m.up+Math.sin(clock*2.4+m.a)*.25,vy=clamp(want-p.y,-1,1)*dt*3.2,[e,f]=toCell(p.x,p.z);if(!get(e,Math.floor((p.y+vy)/H),f))p.y+=vy;m.y1=p.y;
  m.a=Math.atan2(dz,dx);flutter(m);
  if(k.shot&&d<18&&m.cd<=0&&sees(m)){m.cd=2.6+Math.random();const o=p.clone();o.y+=.9;shoot(k.shot,o,aimAt(o,8.5),k.dmg,false);tone(260,.25,.1,'sawtooth',90)}
}
const aimAt=(o,sp,y=.9,off=0)=>{const v=new V3(P.x-o.x,P.y+y-o.y,P.z-o.z).normalize().multiplyScalar(sp);if(off){const c=Math.cos(off),s=Math.sin(off);v.set(v.x*c-v.z*s,v.y,v.x*s+v.z*c)}return v};
// ---------- Waves on the ground and warning marks ----------
const ringGeo=new THREE.RingGeometry(.86,1,36);ringGeo.rotateX(-Math.PI/2);const markGeo=new THREE.CircleGeometry(1,REAL.on?40:6);markGeo.rotateX(-Math.PI/2);
function wave(x,y,z,max,dmg,col,mine){if(ghosting)return;if(bossing&&!mine)dmg*=TOUGH;ev('w',r2(x),r2(y),r2(z),max,dmg,col,mine?1:0);const g=REAL.on?REAL.ring(x,y,z,max,col):new THREE.Mesh(ringGeo,new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.85,side:THREE.DoubleSide,depthWrite:false}));g.position.set(x,y+.12,z);scene.add(g);rings.push({g,r:.5,max,dmg,mine,hit:new Set()});puff(120,.5,.6);tone(80,.5,.35,'sine',35)}
function warn(x,y,z,r,t,col=0xff3f6e){if(ghosting)return;ev('r',r2(x),r2(y),r2(z),r,t,col);const g=REAL.on?REAL.mark(col):new THREE.Mesh(markGeo,new THREE.MeshBasicMaterial({color:col,transparent:true,opacity:.35,depthWrite:false,side:THREE.DoubleSide}));g.position.set(x,y+.1,z);g.scale.setScalar(r);scene.add(g);marks.push({g,t})}
function stepWaves(dt){
  for(const q of[...rings]){q.r+=dt*8.5;q.g.scale.set(q.r,1,q.r);q.g.material.opacity=.85*(1-q.r/q.max);const p=q.g.position;
    if(q.mine){if(!q.ghost)for(const m of[...mobs])if(KIND[m.kind].foe&&!q.hit.has(m)&&Math.hypot(m.g.position.x-p.x,m.g.position.z-p.z)<q.r+m.r){q.hit.add(m);wound(m,q.dmg,p.x,p.z)}if(!q.ghost)for(const m of rivals())if(!q.hit.has(m)&&Math.abs(m.p.y-p.y)<2.5&&Math.hypot(m.p.x-p.x,m.p.z-p.z)<q.r+.45){q.hit.add(m);hurtMate(m,q.dmg)}}
    else if(ground&&!q.hit.has(1)&&Math.abs(P.y-p.y)<1.2&&Math.abs(Math.hypot(P.x-p.x,P.z-p.z)-q.r)<.7){q.hit.add(1);harm(q.dmg,p)}
    if(q.r>q.max){scene.remove(q.g);rings.splice(rings.indexOf(q),1)}}
  for(const q of[...marks]){q.t-=dt;q.g.material.opacity=.25+Math.abs(Math.sin(q.t*9))*.35;if(q.t<0){scene.remove(q.g);marks.splice(marks.indexOf(q),1)}}
  stepBurns(dt);backT-=dt;darkT-=dt;slowT-=dt;invT-=dt;power-=dt;restT-=dt;
}
const clearFx=()=>{for(const q of[...rings,...marks])scene.remove(q.g);rings=[];marks=[];falls=[];shots.forEach(q=>scene.remove(q.g));shots=[];darkT=slowT=invT=0};
// ---------- Bosses ----------
function checkBoss(){
  if(!arena||beaten()||guest()||restT>0)return;const by=nearestTo(tv2.set(arena.x,arena.y,arena.z));inMob=true;asPlayer(by,()=>meetBoss());inMob=false;
}
const tv2=new V3();
function meetBoss(){const d=Math.hypot(P.x-arena.x,P.z-arena.z);
  if(!boss&&bossReady()&&d<arena.r-1.5&&Math.abs(P.y-arena.y)<(S.w===DEEP?20:7)){const k=arena.kind;mobs.filter(m=>KIND[m.kind].foe).forEach(m=>vanish(m));const a=Math.atan2(arena.z-P.z,arena.x-P.x);boss=makeMob(k,arena.x+Math.cos(a)*4,arena.y+(k==='dragon'?14:0),arena.z+Math.sin(a)*4,k==='dragon'?2.3:1);boss.st='in';boss.t=2;boss.n=0;boss.hp=boss.max=KIND[k].hp*(1+.55*matesHere().length)*LV([.62,1,1.3]);log(KIND[k].n+' استيقظ!');if(k==='black'&&has('charm')){log('أطفأ حجر «لن تموت»! سيعود بعد القتال.');ui=1}[110,98,82].forEach((f,i)=>tone(f,1.3,.35,'sawtooth',f*.6,i*.35));puff(200,1,.6)}
  else if(boss&&d>arena.r+24){vanish(boss);boss=null;ui=1}
}
const near2=(m,r)=>Math.hypot(P.x-m.g.position.x,P.z-m.g.position.z)<r&&Math.abs(P.y-m.g.position.y)<4;
function toArena(p,r=arena.r-2){const dx=p.x-arena.x,dz=p.z-arena.z,l=Math.hypot(dx,dz);if(l>r){p.x=arena.x+dx/l*r;p.z=arena.z+dz/l*r}}
const BOSS={
 black(m,dt,d,dx,dz,rage){
  const p=m.g.position,go=(rage?3.6:2.7);p.y=arena.y+.15+Math.sin(clock*2)*.15;let sc=1;
  m.smoke.forEach(([s,a,k])=>s.scale.setScalar(k*(1+Math.sin(clock*3+a)*.13)));const cl=Math.sin(clock*2)*.25;m.claws[0].rotation.x=.5+cl+(m.hitT>0?1.5:0);m.claws[1].rotation.x=.5-cl+(m.hitT>0?1.5:0);
  if(m.st==='walk'){if(d>2.2){p.x+=dx/d*go*dt;p.z+=dz/d*go*dt}if(d<3.2&&m.cd<=0){m.cd=1.5;m.hitT=.4;harm(2,p)}
   if(m.t<=0){m.n++;const step=m.hp<m.max*.66&&!m.d1?(m.d1=1,'dark'):m.hp<m.max*.33&&!m.d2?(m.d2=1,'dark'):m.n%2?'fan':'gone';m.st=step;m.t=step==='fan'?.8:step==='dark'?1.4:.6;if(step==='dark'){log('الوحش الأسود ابتلع الضوء!');tone(70,1.6,.4,'sawtooth',30)}if(step==='gone')puff(300,.6,.4)}}
  else if(m.st==='fan'){m.hitT=.2;if(m.t<=0){const o=p.clone();o.y+=2.6;for(let i=-2;i<3;i++)shoot((i+m.n+(m.again||0)&1)?'bfire':'bice',o.clone(),aimAt(o,rage?9:7.5,.9,i*.24),1.5,false);tone(180,.5,.2,'sawtooth',60);if(rage&&!m.again){m.again=1;m.t=.7}else{m.again=0;m.st='walk';m.t=2.6}}}
  else if(m.st==='gone'){sc=Math.max(.02,m.t/.6);if(m.t<=0){const a=Math.random()<.7?yaw:yaw+2;p.x=P.x+Math.sin(a)*3.4;p.z=P.z+Math.cos(a)*3.4;toArena(p);m.st='back';m.t=.75;warn(p.x,arena.y,p.z,4,.75,0xff3f9e);burst(p.x,arena.y+2,p.z,['#261638','#ff3f9e'],26,5);tone(95,.6,.3,'sawtooth',160)}}
  else if(m.st==='back'){sc=clamp(1-m.t/.6,.02);if(m.t<=0){wave(p.x,arena.y,p.z,8,2,0xff3f9e);m.st='walk';m.t=2.2}}
  else if(m.st==='dark'){if(m.t<=0){darkT=9;for(let i=0;i<3;i++){const a=i*2.1+clock;spawnMob('shade',P.x+Math.cos(a)*6,P.z+Math.sin(a)*6)}m.st='gone';m.t=.6}}
  m.body.scale.multiplyScalar(sc);
 },
 yeti(m,dt,d,dx,dz,rage){
  const p=m.g.position;
  if(m.st==='walk'){p.y=arena.y;if(d>2.4){const s=(rage?3.1:2.3)*dt;p.x+=dx/d*s;p.z+=dz/d*s;m.gait+=s*.6}if(d<3.4&&m.cd<=0){m.cd=1.6;m.hitT=.45;harm(2.5,p)}
   if(m.t<=0){m.n++;if(rage&&!m.call){m.call=1;log('ثلجون نادى حراسه!');for(let i=0;i<2;i++)spawnMob('golem',arena.x+(i?7:-7),arena.z)}if(m.n%2){m.st='crouch';m.t=.75;m.tx=P.x;m.tz=P.z;const q={x:m.tx,z:m.tz};toArena(q);m.tx=q.x;m.tz=q.z;warn(m.tx,arena.y,m.tz,3.2,1.7)}else{m.st='throw';m.t=.6;m.k=rage?5:3}}}
  else if(m.st==='crouch'){if(m.t<=0){m.st='air';m.t=.95;m.x0=p.x;m.z0=p.z;tone(120,.6,.3,'triangle',300)}}
  else if(m.st==='air'){const u=clamp(1-m.t/.95);p.x=mix(m.x0,m.tx,u);p.z=mix(m.z0,m.tz,u);p.y=arena.y+Math.sin(u*Math.PI)*6;if(m.t<=0){p.y=arena.y;if(near2(m,3)){harm(3,p)}wave(p.x,arena.y,p.z,rage?12:9,2,0x8fd8ff);burst(p.x,arena.y+.5,p.z,['#ffffff','#8fd8ff'],30,6);if(rage&&!m.again){m.again=1;m.st='walk';m.t=.2;m.n++}else{m.again=0;m.st='walk';m.t=3}}}
  else if(m.st==='throw'){m.hitT=.2;if(m.t<=0){const o=p.clone();o.y+=3.6;const v=aimAt(o,14,.6,(Math.random()-.5)*.2),t=clamp(Math.hypot(P.x-o.x,P.z-o.z)/Math.max(1,Math.hypot(v.x,v.z)),.25,2);v.y=(P.y+.6-o.y)/t+SHOT.snow.g*t/2;shoot('snow',o,v,2,false);puff(260,.2,.3);m.t=.55;if(--m.k<=0){m.st='walk';m.t=2.6}}}
  const w=Math.sin(m.gait*3),l=m.limbs,u=m.st==='air'||m.hitT>0?2.4:m.st==='crouch'?-.6:.15;l[0].rotation.x=u+w*.4;l[1].rotation.x=u-w*.4;l[2].rotation.x=w*.5;l[3].rotation.x=-w*.5;if(m.st==='crouch')m.body.scale.set(1.08,.84,1.08);
 },
 dragon(m,dt,d,dx,dz,rage){
  const p=m.g.position,x0=p.x,z0=p.z;m.ca=m.ca??0;
  if(m.st==='walk'){m.st='fly';m.t=8}
  if(m.st==='fly'){m.ca+=dt*(rage?.75:.55);const r=arena.r*.85,tx=arena.x+Math.cos(m.ca)*r,tz=arena.z+Math.sin(m.ca)*r,k=1-Math.exp(-dt*1.6);p.x+=(tx-p.x)*k;p.z+=(tz-p.z)*k;p.y+=(arena.y+6.5+Math.sin(clock)*1.2-p.y)*k;flap(m,.55,6);
   if(m.cd<=0){m.cd=rage?1:1.5;const o=headOf(m);for(let i=rage?-1:0;i<(rage?2:1);i++)shoot('fire',o.clone(),aimAt(o,12,.9,i*.16),2,false);tone(220,.4,.2,'sawtooth',70)}
   if(m.t<=0){m.st='dive';m.t=1.5;warn(arena.x,arena.y,arena.z,5,1.5);m.x0=p.x;m.y0=p.y;m.z0=p.z}}
  else if(m.st==='dive'){const u=sm(clamp(1-m.t/1.5));p.set(mix(m.x0,arena.x,u),mix(m.y0,arena.y,u),mix(m.z0,arena.z,u));flap(m,.8,10);if(m.t<=0){wave(p.x,arena.y,p.z,11,2,0xffc94a);m.st='breath';m.t=3;m.bt=0;log('التنين على الأرض! اضربه الآن!')}}
  else if(m.st==='breath'){flap(m,.12,3);m.jaw.rotation.x=.4;m.bt-=dt;if(m.bt<=0){m.bt=.17;const o=headOf(m);shoot('breath',o,aimAt(o,10,.7,Math.sin(m.t*3.2)*.42),1.5,false);puff(500,.15,.12)}if(m.t<=0){m.st='rest';m.t=rage?3.5:5;m.jaw.rotation.x=0}}
  else if(m.st==='rest'){flap(m,.08,2,1.8);if(d<3.4&&m.cd<=0){m.cd=2;harm(2,p)}if(m.t<=0){m.st='fly';m.t=rage?7:9;wave(p.x,arena.y,p.z,7,1.5,0xffc94a)}}
  if(m.st==='fly'&&Math.hypot(p.x-x0,p.z-z0)>.001)m.face=Math.atan2(-(p.x-x0),-(p.z-z0));else m.face=null;
  m.legs.forEach(l=>l.rotation.x=m.st==='fly'||m.st==='dive'?1.1:0);
 }};
const headOf=m=>{m.g.updateMatrixWorld(true);const o=new V3(0,0,-.8);return m.head.localToWorld(o)};
// strikes that fall from above: a mark first, then the blow. Step out of the mark.
let falls=[];function rain(m,n,col){for(let i=0;i<n;i++){const a=Math.random()*6.3,r=i?2+Math.random()*4.5:0,q={x:P.x+Math.cos(a)*r,z:P.z+Math.sin(a)*r,t:1.15+i*.22,col};toArena(q);falls.push(q);warn(q.x,arena.y,q.z,2.4,q.t,col)}}
function stepFalls(dt){for(const q of[...falls]){q.t-=dt;if(q.t<=0){falls.splice(falls.indexOf(q),1);if(!arena)continue;wave(q.x,arena.y,q.z,3.2,1.5,q.col);burst(q.x,arena.y+1,q.z,['#ffffff','#ffe27a'],14,6)}}}
function stepBoss(m,dt,d,dx,dz){
  if(!arena)return vanish(m);const rage=m.hp<m.max*.5&&m.st!=='in';bossing=true;try{stepBoss2(m,dt*(rage?1.24:1.1)*LV([.86,1,1.1]),d,dx,dz);if(!ghosting){stepFalls(dt);if(m.st!=='in'&&m.st!=='apart'&&m.st!=='join'){const col=new THREE.Color(KIND[m.kind].bits[0]).getHex();if(rage&&!m.fury){m.fury=1;m.rainT=2.5;say('غضب '+KIND[m.kind].n+'! صار أقوى!');tone(90,1.2,.35,'sawtooth',45);wave(m.g.position.x,arena.y,m.g.position.z,9,1.2,col)}
    m.rainT=(m.rainT??9)-dt;if(m.rainT<=0&&!['stuck','dizzy','tired','rest'].includes(m.st)){m.rainT=rage?6:10;rain(m,(rage?4:2)+S.diff-1,col)}}}}finally{bossing=false}}
function stepBoss2(m,dt,d,dx,dz){
  m.t-=dt;m.hitT=(m.hitT||0)-dt;foeM=m;foeShow=1;m.body.scale.setScalar(m.flash>0?1.05:1);
  if(m.st==='in'){const u=clamp(1-m.t/2);if(m.kind!=='dragon')m.body.scale.setScalar(.05+u*.95);else{flap(m,.6,6);m.g.position.y=arena.y+14-u*6}if(m.t<=0){m.st='walk';m.t=1.5}}
  else BOSS[m.kind](m,dt,d,dx,dz,m.hp<m.max*.5);
  toArena(m.g.position,arena.r-1);
  const want=m.face??Math.atan2(-dx,-dz),df=Math.atan2(Math.sin(want-m.g.rotation.y),Math.cos(want-m.g.rotation.y));m.g.rotation.y+=df*Math.min(1,dt*4);
}
function bossDown(m){ev('x',m.kind);if(guest())return;bossWon(m.kind,m.g.position,m)}
function bossWon(kind,p,m){setTimeout(()=>S&&bossLine(kind,'lose'),350);vB=null;S.beat[S.w]=1;boss=null;ui=1;clearFx();if(!guest())mobs.filter(q=>q!==m&&KIND[q.kind].foe).forEach(q=>vanish(q));for(let i=0;i<4;i++)burst(p.x+Math.random()*3-1.5,p.y+1+i,p.z+Math.random()*3-1.5,['#ffe27a','#ffffff',...KIND[kind].bits],30,7);[392,523,659,784,1046].forEach((f,i)=>tone(f,.9,.16,'triangle',f,i*.13));log((party()?'هزمتم ':'هزمت ')+KIND[kind].n+'!');S.hp=HM();if(!S.w){ownersChest();buildGates();log('ترك لك صندوق كنز في وسط الساحة! افتحه بالزر الأيمن.');return}portals.push({x:arena.x,y:arena.y,z:arena.z,to:0});buildGates();gateCool=9;log('بعد قليل ستعمل بوابة الرجوع هنا.')}
// ---------- Spoken lines (voice.js) ----------
let vB=null,vMax=0,vMad=0,vT=0,vSeen=-99;
function speakUp(who,line,loud){const t=VOICE.text(who,line);if(!t)return;VOICE.speak(ac,out,who,line,loud);say((KIND[who]?.n||PN())+': '+t)}
const bossLoud=m=>clamp(1.25-m.g.position.distanceTo(P)/40,.25);
function stepVoice(dt){const m=mobs.find(q=>KIND[q.kind].boss&&VOICE.T.say[q.kind]&&q.g.position.distanceTo(P)<48);if(!m){if(vB&&clock-vSeen>4)vB=null;if(arena?.kind&&!vB)VOICE.load(arena.kind);return}
  if(vB!==m.kind){vB=m.kind;vMax=m.hp;vMad=0;vT=13;vSeen=clock;speakUp(m.kind,'start',1);return}vSeen=clock;vMax=Math.max(vMax,m.hp);if(m.hp<=0)return;
  if(!vMad&&m.hp<vMax*.5){vMad=1;vT=15;speakUp(m.kind,'rage',bossLoud(m));return}if((vT-=dt)<=0){vT=17+Math.random()*9;if(!VOICE.talking&&S.hp>0)speakUp(m.kind,'taunt',bossLoud(m))}}
function bossLine(kind,line){if(kind&&VOICE.T.say[kind])speakUp(kind,line,1);vT=14}
// ---------- The four champions of the ring ----------
const say=t=>{const o=inMob;inMob=true;log(t);inMob=o};let hintT=0;const hint=t=>{if(clock-hintT>4){hintT=clock;say(t)}};
const shard=[new THREE.TetrahedronGeometry(1),new THREE.OctahedronGeometry(1),new THREE.CylinderGeometry(.8,1,1,5),new THREE.DodecahedronGeometry(1)];
Object.assign(M,{pc:[lam(0x2b3a8f),lam(0xf2efe6),lam(0xffb52e),lam(0x19a7a0)],coreG:basic(0x7dfff0),brass:met(0xd99a4a,.34,{emissive:0x2a1400}),iron:met(0x6a7288,.4,{emissive:0x10131c}),apron:lam(0x7a2f3a),ember:basic(0xff8a2e),gold2:met(0xf0c05a,.3,{emissive:0x332000}),stripe:lam(0x2d2f6b),skin2:lam(0xb98be0),glove:lam(0xffd23f),clay:lam(0xc4553a),clay2:lam(0x8f3a34),gem:frosty(0x5fd3c8,{emissive:0x0f5a52}),rockM:lam(0x9a6a5a)});
Object.assign(BUILD,{
 // Fakkak: loose slabs and splinters hanging round a glowing core
 pieces(g,m){m.core=add(g,shard[1],M.coreG,0,2.1,0,.38);m.parts=[];m.sc=0;const put=(x,y,z,s,k,c,t=0)=>{const o=add(g,shard[k],M.pc[c],x,y,z,...s);o.rotation.set(t,t*1.7,t*.6);m.parts.push({o,h:o.position.clone(),r:o.rotation.clone(),i:m.parts.length})};
  put(0,3.9,0,[.62,.55,.55],3,1,.3);put(-.3,4.55,0,[.2,.45,.2],0,2,.5);put(.35,4.5,0,[.18,.4,.18],0,3,1.1);
  for(let i=0;i<8;i++){const a=i*.785;put(Math.cos(a)*.78,2.2+(i%2?.55:-.35),Math.sin(a)*.6,[.42,.62,.34],i%4,i%4,i)}
  for(const s of[-1,1]){put(s*1.25,3.05,0,[.45,.4,.45],3,0,s);put(s*1.55,2.35,-.1,[.24,.6,.24],2,1,0);put(s*1.6,1.55,-.2,[.42,.42,.42],1,2,s);put(s*.5,1.05,0,[.3,.55,.3],2,3,0);put(s*.52,.35,-.1,[.42,.3,.5],3,0,s)}
  const f=new THREE.Group();f.position.set(0,3.9,0);g.add(f);eyes(f,.06,-.6,.22,.13,M.glow);eyes(f,.05,-.67,.21,.06);m.face0=f},
 // Sandan: a forge on legs, with a chimney, a bellows belly and one enormous block maul
 smith(g,m){add(g,sph,M.iron,0,2.05,0,1.15,1.25,.95);add(g,hexg,M.brass,0,2.05,-.62,.62,.7,.5);add(g,hexg,M.ember,0,2.05,-.8,.42,.45,.4);for(let i=-1;i<2;i++)add(g,box,M.iron,i*.22,2.05,-1.02,.07,.6,.06);add(g,hexg,M.apron,0,1.05,0,.95,.6,.8);
  add(g,sph,M.brass,0,3.45,-.15,.62,.55,.58);add(g,box,M.iron,0,3.35,-.62,.85,.2,.2);eyes(g,3.62,-.7,.24,.11,M.ember);for(const s of[-1,1]){add(g,rod,M.iron,s*.55,3.7,.45,.17,1.1,.17);add(g,hexg,M.ember,s*.55,4.27,.45,.15,.08,.15);add(g,sph,M.brass,s*1.25,2.85,0,.5,.45,.5)}
  m.limbs=[limb(g,M.iron,-1.35,2.8,0,1.5,.26,M.brass),limb(g,M.iron,1.35,2.8,0,1.5,.26,M.brass),limb(g,M.iron,-.5,.85,0,.65,.32,M.brass),limb(g,M.iron,.5,.85,0,.65,.32,M.brass)];
  const h=m.maul=new THREE.Group();h.position.set(0,-1.5,0);m.limbs[1].add(h);const q=add(h,rod,M.wood,0,-.9,0,.1,2.6,.1);add(h,box,M.brass,0,-2.2,0,1.15,.8,.8);for(const s of[-1,1])add(h,box,M.iron,s*.62,-2.2,0,.2,.95,.95);add(h,hexg,M.ember,0,-2.2,0,.3,.9,.3)},
 // Lakkam: a quick violet boxer with a crest, a striped belt and golden gloves
 boxer(g,m){const b=m.lean=new THREE.Group();g.add(b);add(b,sph,M.skin2,0,1.85,0,.62,.75,.45);add(b,rod,M.stripe,0,1.25,0,.56,.35,.44);add(b,rod,M.gold2,0,1.45,0,.58,.12,.46);add(b,hexg,M.gold2,0,1.45,-.44,.2,.22,.1);const h=m.head=new THREE.Group();h.position.set(0,2.85,-.05);b.add(h);add(h,sph,M.skin2,0,0,0,.42,.46,.42);add(h,rod,M.gold2,0,.14,0,.435,.13,.435);for(let i=0;i<4;i++)add(h,cone,M.stripe,0,.5-i*.05,-.2+i*.18,.1,.42,.12);eyes(h,-.02,-.38,.16,.1,M.white);eyes(h,-.03,-.44,.15,.05);add(h,sph,M.eye,0,-.25,-.36,.14,.05,.06);
  m.stars=new THREE.Group();m.stars.position.y=.8;h.add(m.stars);for(let i=0;i<5;i++)add(m.stars,shard[1],M.glow,Math.cos(i*1.257)*.6,0,Math.sin(i*1.257)*.6,.11);
  m.limbs=[limb(b,M.skin2,-.68,2.25,0,.7,.15),limb(b,M.skin2,.68,2.25,0,.7,.15),limb(g,M.skin2,-.27,1.15,0,.9,.17,M.stripe),limb(g,M.skin2,.27,1.15,0,.9,.17,M.stripe)];for(const i of[0,1]){add(m.limbs[i],sph,M.glove,0,-.95,0,.36,.4,.36);add(m.limbs[i],rod,M.stripe,0,-.62,0,.22,.16,.22)}},
 // Sakhran: a mountain of baked red clay with turquoise stones on its back
 titan(g,m){add(g,sph,M.clay,0,2.75,.1,1.65,1.45,1.15);add(g,sph,M.clay,0,1.7,0,1.15,1,.9);for(let i=0;i<6;i++)add(g,box,M.clay2,(i-2.5)*.42,1.35,-.75+Math.abs(i-2.5)*.1,.3,.5,.22);for(let i=0;i<7;i++)add(g,shard[1],M.gem,Math.cos(i*.9)*1.05,3.3+Math.sin(i*2)*.5,.85+Math.sin(i)*.2,.3,.6,.3);
  const h=m.head=new THREE.Group();h.position.set(0,4,-.65);g.add(h);add(h,shard[3],M.clay,0,0,0,.62,.6,.6);add(h,box,M.clay2,0,.24,-.42,.95,.18,.3);eyes(h,.05,-.55,.22,.1,M.gem);add(h,box,M.clay2,0,-.32,-.45,.6,.16,.2);
  m.limbs=[limb(g,M.clay,-1.75,3.4,0,2.2,.48,M.clay2),limb(g,M.clay,1.75,3.4,0,2.2,.48,M.clay2),limb(g,M.clay,-.65,1.2,0,.85,.5,M.clay2),limb(g,M.clay,.65,1.2,0,.85,.5,M.clay2)];for(const i of[0,1])add(m.limbs[i],sph,M.clay2,0,-2.2,0,.7);
  m.rock=new THREE.Group();g.add(m.rock);add(m.rock,shard[3],M.rockM,0,0,0,1.25);for(let i=0;i<5;i++)add(m.rock,shard[1],M.gem,Math.cos(i*1.3)*.9,Math.sin(i*2.1)*.8,Math.sin(i*1.3)*.9,.25);m.rock.visible=false}
});
SHOT.piece={mk:()=>{const g=new THREE.Group();add(g,shard[Math.random()*4|0],M.pc[Math.random()*4|0],0,0,0,.28);return g},g:3,r:.3,c:'#ffb52e'};
SHOT.boulder={mk:()=>{const g=new THREE.Group();add(g,shard[3],M.rockM,0,0,0,1.15);add(g,shard[1],M.gem,.7,.4,.3,.3);add(g,shard[1],M.gem,-.6,-.5,.4,.3);return g},g:12,r:.9,c:'#c96a4a'};
// Haij, the owner of the far island: a great bull with a golden crown. He charges in a straight line, and is dizzy when he runs into the edge
BUILD.owner=(g,m)=>{const fur=lam(0x8a4b32),dk=lam(0x4a2419),sn=lam(0xd9a07a),hn=lam(0xfff1d6);
  add(g,sph,fur,0,2.45,.05,1.15,1.1,.82);add(g,sph,dk,0,2.95,.3,1.05,.75,.7);add(g,hexg,M.stripe,0,1.45,0,.82,.6,.62);add(g,hexg,M.gold2,0,1.72,0,.86,.2,.66);add(g,hexg,M.gold2,0,1.6,-.6,.26,.34,.1);
  const h=m.head=new THREE.Group();h.position.set(0,3.55,-.5);g.add(h);add(h,sph,fur,0,0,0,.56,.55,.56);add(h,sph,sn,0,-.2,-.48,.36,.28,.3);for(const s of[-1,1]){add(h,sph,dk,s*.13,-.17,-.77,.05,.07,.04);add(h,sph,fur,s*.62,.06,.05,.24,.1,.12);const a=add(h,cone,hn,s*.66,.42,-.05,.16,.62,.16);a.rotation.z=-s*1.15;const b=add(h,cone,hn,s*.98,.78,-.05,.12,.55,.12);b.rotation.z=s*.2}
  add(h,rod,M.gold2,0,.5,.02,.36,.16,.36);for(let i=0;i<6;i++)add(h,cone,M.gold2,Math.cos(i*1.047)*.32,.68,Math.sin(i*1.047)*.32+.02,.09,.24,.09);eyes(h,.08,-.5,.22,.1,M.hotc);
  m.limbs=[limb(g,fur,-1.2,3,0,1.5,.3,dk),limb(g,fur,1.2,3,0,1.5,.3,dk),limb(g,fur,-.48,1.25,0,.95,.3,dk),limb(g,fur,.48,1.25,0,.95,.3,dk)];
  const c=add(m.limbs[1],cone,M.wood,0,-1.6,-.9,.34,2.3,.34);c.rotation.x=Math.PI/2;for(let i=0;i<5;i++)add(m.limbs[1],shard[1],M.iron,Math.cos(i*1.26)*.3,-1.6+Math.sin(i*1.26)*.3,-1.75,.1)};
KIND.owner={n:'هائج، صاحب الجزيرة',foe:1,boss:1,size:4.3,r:1.35,hp:240,dmg:2,push:0,bits:['#8a4b32','#f0c05a'],drop:()=>{give('honey',2)}};
BOSS.owner=(m,dt,d,dx,dz,rage)=>{const p=m.g.position;p.y=arena.y;m.face=null;
  if(m.st==='walk'){if(d>2.8)step2(m,dx,dz,d,rage?3.5:2.6,dt);if(d<3.5&&m.cd<=0){m.cd=1.6;m.hitT=.45;harm(2,p)}
   if(m.t<=0){m.n++;if(m.n%3===0){m.st='stomp';m.t=.8;m.k=rage?3:2}else{m.st='aim';m.t=rage?.85:1.15;m.k=rage?2:1;m.a=Math.atan2(dz,dx);say('هائج سيركض نحوك! ابتعد إلى الجانب!');for(let i=1;i<6;i++){const q={x:p.x+Math.cos(m.a)*i*3.2,z:p.z+Math.sin(m.a)*i*3.2};if(Math.hypot(q.x-arena.x,q.z-arena.z)<arena.r)warn(q.x,arena.y,q.z,1.7,m.t+.2,0xffb52e)}tone(110,.9,.35,'sawtooth',75)}}}
  else if(m.st==='aim'){m.face=Math.atan2(-Math.cos(m.a),-Math.sin(m.a));if(Math.random()<dt*14)burst(p.x,arena.y+.2,p.z,['#d9c39a','#8a4b32'],3,2);if(m.t<=0){m.st='rush';m.t=2.2;m.hit=0;puff(160,.5,.5)}}
  else if(m.st==='rush'){m.face=Math.atan2(-Math.cos(m.a),-Math.sin(m.a));const s=rage?15.5:13;p.x+=Math.cos(m.a)*s*dt;p.z+=Math.sin(m.a)*s*dt;m.gait+=s*dt*.5;if(d<2.3&&!m.hit&&P.y-p.y<2.4){m.hit=1;harm(2.5,p)}
   if(Math.hypot(p.x-arena.x,p.z-arena.z)>arena.r-1.6||m.t<=0){toArena(p,arena.r-1.8);wave(p.x,arena.y,p.z,7,1.5,0xffb52e);if(--m.k>0){m.st='aim';m.t=.75;m.a=Math.atan2(P.z-p.z,P.x-p.x)}else{m.st='dizzy';m.t=rage?2.4:3.2;say('اصطدم هائج! اضربه الآن!');tone(520,.5,.2,'triangle',180)}}}
  else if(m.st==='dizzy'){m.face=m.g.rotation.y;if(m.t<=0){m.st='walk';m.t=1.8}}
  else if(m.st==='stomp'){if(m.t<=0){wave(p.x,arena.y,p.z,rage?12:9,2,0xf0c05a);burst(p.x,arena.y+.4,p.z,['#f0c05a','#8a4b32'],22,5);m.t=.85;if(--m.k<=0){m.st='walk';m.t=2.4}}}
  const l=m.limbs,w=Math.sin(m.gait*2.6),u=m.st==='stomp'?2.4:m.st==='rush'?-.9:m.hitT>0?2:.1,k=Math.min(1,dt*9);m.ar=mix(m.ar||0,u,k);l[0].rotation.x=m.ar+w*.4;l[1].rotation.x=m.ar-w*.4;l[2].rotation.x=w*.7;l[3].rotation.x=-w*.7;
  m.body.rotation.x=mix(m.body.rotation.x,m.st==='rush'||m.st==='aim'?-.35:m.st==='dizzy'?-.2:0,k);m.head.rotation.z=m.st==='dizzy'?Math.sin(clock*6)*.3:0};
// what he leaves behind: one chest in the middle of his ring, once in every world
const TREASURE={star:30,diamond:24,gold:30,crystal:30,amber:30,gapple:3,steak:12,arrow:64,sword5:1,glider:1};
function ownersChest(){if(guest())return;const[x,z]=toCell(arena.x,arena.z),y=Math.round(arena.y/H),i=at(x,y,z);for(let e=1;e<3;e++)if(cells[i+e*N])setCell(x,y+e,z,0);setCell(x,y,z,CHEST);S.ch['0:'+i]=cleanChest({...(S.ch['0:'+i]||{}),...TREASURE});tellChest(0,i);save()}
const prize=(k,f)=>()=>{const d='c_'+k;if(!S.done[d]){S.done[d]=1;f();log('افتح الحقيبة بزر E لتعرف قوة الغرض الجديد')}else{give('gold',4);give('diamond',2)}};
Object.assign(KIND,{
 pieces:{n:'فكّاك',foe:1,boss:1,size:4.6,r:1.4,hp:140,dmg:2,push:0,bits:['#2b3a8f','#ffb52e','#19a7a0'],part:m=>'الحياة '+((m.v||0)+1)+' من 3',hurt:(m,n)=>m.st==='apart'||m.st==='join'?0:n,again(m){if((m.v||0)>=2)return false;m.v=(m.v||0)+1;m.hp=.5;m.st='apart';m.t=3;m.n=0;const p=m.g.position;burst(p.x,p.y+2,p.z,this.bits,50,7);puff(900,.5,.4);tone(300,.7,.25,'triangle',70);say(m.v===1?'تفكك! لكن قطعه تتحرك…':'تفكك مرة ثانية! سيعود للمرة الأخيرة!');return true},drop:prize('pieces',()=>give('core',1))},
 smith:{n:'سندان',foe:1,boss:1,size:4.4,r:1.6,hp:320,dmg:3,push:0,bits:['#c98a3a','#ff8a2e'],part:m=>'الجولة '+((m.v||0)+1)+' من 4',hurt(m,n){if(m.st!=='stuck'){tone(1500,.15,.12,'square',900);hint('جسمه من حديد! انتظر حتى تعلق مطرقته في الأرض.');return 0}const low=m.max*(1-((m.v||0)+1)/4),q=Math.min(n,m.hp-low);if(m.hp-q<=low+.01&&low>0)m.t=Math.min(m.t,.05);return q},drop:prize('smith',()=>give('maul',1))},
 boxer:{n:'لكّام',foe:1,boss:1,size:3.4,r:1.1,hp:320,dmg:1.5,push:0,bits:['#ffd23f','#b98be0'],hurt(m,n){if(m.st==='dizzy')return n*1.5;hint('لكّام يصد الضربات! ابتعد عن لكماته حتى يدوخ.');return n*.25},drop:prize('boxer',()=>give('gloves',1))},
 titan:{n:'صخران',foe:1,boss:1,size:4.9,r:1.9,hp:480,dmg:3,push:0,bits:['#c4553a','#5fd3c8'],hurt:(m,n)=>m.st==='tired'?n*1.6:n,drop:prize('titan',()=>give('boulder',1))}
});
const step2=(m,dx,dz,d,sp,dt)=>{const p=m.g.position;p.x+=dx/d*sp*dt;p.z+=dz/d*sp*dt;m.gait+=sp*dt*.6};
Object.assign(BOSS,{
 pieces(m,dt,d,dx,dz){
  const p=m.g.position,v=m.v||0,fast=1+v*.22;p.y=arena.y;
  if(m.st==='walk'){if(d>2.6)step2(m,dx,dz,d,2.6*fast,dt);if(d<3&&m.cd<=0){m.cd=1.4;m.hitT=.4;harm(2,p)}
   if(m.t<=0){m.n++;if(m.n%2){m.st='spray';m.t=.8;m.k=2+v}else{m.st='spin';m.t=2.4+v*.5;say('ابتعد! فكّاك يدور!')}}}
  else if(m.st==='spray'){m.hitT=.2;if(m.t<=0){const o=p.clone();o.y+=2.6;for(let i=-1-v;i<=1+v;i++)shoot('piece',o.clone(),aimAt(o,12+v,1,i*.2),1.5,false);tone(600,.2,.15,'triangle',200);m.t=.55;if(--m.k<=0){m.st='walk';m.t=2.4/fast}}}
  else if(m.st==='spin'){if(d>.5)step2(m,dx,dz,d,4.4*fast,dt);if(d<3&&m.cd<=0){m.cd=.8;harm(2,p)}if(m.t<=0){m.st='walk';m.t=2.6/fast}}
  else if(m.st==='apart'){if(m.t<=0){m.st='join';m.t=1.5;m.hp=m.max;tone(120,1.4,.25,'triangle',500);say('عاد فكّاك من جديد!')}}
  else if(m.st==='join'){if(m.t<=0){wave(p.x,arena.y,p.z,9,2,0x7dfff0);m.st='walk';m.t=1.2}}
  const want=m.st==='apart'?1:0;m.sc+=(want-m.sc)*Math.min(1,dt*(want?9:2.6));const sp=m.st==='spin'?1:0;m.wh=mix(m.wh||0,sp,Math.min(1,dt*5));m.ang=(m.ang||0)+dt*9*m.wh;
  const u=m.sc,hit=m.hitT>0?.5:0;m.core.position.y=mix(2.1,.45,u);m.core.scale.setScalar(.38*(1+Math.sin(clock*8)*.15));m.face0.position.y=mix(3.9,.55,u);m.face0.visible=u<.6;
  for(const q of m.parts){const a=q.i*2.4,R0=1.5+q.i*.13,b=Math.sin(clock*2.2+q.i)*.07,fx=Math.cos(a)*R0,fz=Math.sin(a)*R0;let x=q.h.x*(1+m.wh*.75),z=q.h.z*(1+m.wh*.75)-(q.h.y<3.2&&Math.abs(q.h.x)>1.2?hit*1.6:0);const c=Math.cos(m.ang),s=Math.sin(m.ang),X=x*c-z*s,Z=x*s+z*c;q.o.position.set(mix(X,fx,u),mix(q.h.y+b,.25+(m.st==='apart'&&m.t<1?Math.abs(Math.sin(clock*22+q.i))*.18:0),u),mix(Z,fz,u));q.o.rotation.set(q.r.x+u*q.i,q.r.y+m.ang,q.r.z+u*q.i*.7)}
 },
 smith(m,dt,d,dx,dz){
  const p=m.g.position,v=m.v||0;p.y=arena.y;m.v=v;m.face=null;const tired=m.st==='stuck';
  if(m.st==='walk'){if(d>4)step2(m,dx,dz,d,3+v*.3,dt);if(m.t<=0||(d<4.4&&m.t<1)){m.st='lift';m.t=.75-v*.07;m.n=0}}
  else if(m.st==='lift'){if(d>3.4)step2(m,dx,dz,d,2.2,dt);if(m.t<=0){m.st='smash';m.t=.16;m.n++}}
  else if(m.st==='smash'){if(m.t<=0){const big=m.n>=4+(v>1?1:0),a=Math.atan2(dx,dz),hx=p.x+Math.sin(a)*3,hz=p.z+Math.cos(a)*3;if(Math.hypot(P.x-hx,P.z-hz)<2.3&&P.y-p.y<2.5)harm(2.5,p);wave(hx,arena.y,hz,big?11:5,big?2:1.5,big?0xff8a2e:0xffc94a);burst(hx,arena.y+.4,hz,['#ff8a2e','#c98a3a','#ffffff'],big?40:14,big?7:4);tone(big?70:120,.5,.35,'square',35);
    if(big){m.st='stuck';m.t=6;say('علقت المطرقة في الأرض! اضربه الآن!')}else{m.st='lift';m.t=.62-v*.06}}}
  else if(tired){m.face=m.g.rotation.y;if(m.t<=0){const low=m.max*(1-(v+1)/4);if(m.hp<=low+.5&&low>0){m.v=v+1;say('سحب سندان مطرقته! الجولة '+(m.v+1))}else say('سحب مطرقته! انتظر الفرصة التالية.');m.st='pull';m.t=.9}}
  else if(m.st==='pull'){if(m.t<=0){wave(p.x,arena.y,p.z,8,1.5,0xff8a2e);m.st='walk';m.t=2}}
  const l=m.limbs,w=Math.sin(m.gait*3),t=m.st==='lift'?2.9:m.st==='smash'||tired?1.15:m.st==='pull'?1.15+(1-clamp(m.t/.9))*1.2:.55;m.ar=mix(m.ar??.5,t,Math.min(1,dt*(m.st==='smash'||tired?26:7)));l[1].rotation.x=m.ar;l[0].rotation.x=m.ar*(tired?1:.8)+(tired?Math.sin(clock*12)*.12:0);l[0].rotation.z=.45;l[1].rotation.z=-.1;m.maul.rotation.x=mix(.1,.35,clamp(m.ar-.5));l[2].rotation.x=w*.5;l[3].rotation.x=-w*.5;m.body.rotation.x=mix(m.body.rotation.x,tired?-.22:0,Math.min(1,dt*8));if(tired)m.body.position.x=Math.sin(clock*14)*.05;
 },
 boxer(m,dt,d,dx,dz,rage){
  const p=m.g.position;p.y=arena.y;m.face=null;const open=target?target.shield>.55:guarding();
  if(m.st==='walk'){const s=Math.sin(clock*1.3)*2.6;if(d>4.2)step2(m,dx,dz,d,rage?5.4:4.6,dt);p.x+=-dz/d*s*dt;p.z+=dx/d*s*dt;m.gait+=dt*4;if(m.t<=0&&d<7.5){m.st='wind';m.t=rage?.5:.65;m.a=Math.atan2(dx,dz);m.got=0;tone(700,.2,.12,'square',1100);warn(p.x+Math.sin(m.a)*3.2,arena.y,p.z+Math.cos(m.a)*3.2,2.4,.7,0xffd23f)}}
  else if(m.st==='wind'){m.face=Math.atan2(-Math.sin(m.a),-Math.cos(m.a));if(m.t<=0){m.st='flurry';m.t=rage?1.5:1.2;m.pt=0}}
  else if(m.st==='flurry'){m.face=Math.atan2(-Math.sin(m.a),-Math.cos(m.a));p.x+=Math.sin(m.a)*5*dt;p.z+=Math.cos(m.a)*5*dt;m.pt-=dt;if(m.pt<=0){m.pt=.11;puff(1300,.05,.12);const fx=p.x+Math.sin(m.a)*1.5,fz=p.z+Math.cos(m.a)*1.5;if(Math.hypot(P.x-fx,P.z-fz)<1.7&&P.y-p.y<3){if(!open)m.got=1;harm(1.5,p)}}
   if(m.t<=0){m.n++;if(!m.got||m.n%4===0){m.st='dizzy';m.t=rage?3.6:4.4;say(open?'صددت لكماته! داخ لكّام، اضربه!':'داخ لكّام! اضربه الآن!');tone(900,.8,.14,'sine',300)}else{m.st='walk';m.t=1.1}}}
  else if(m.st==='dizzy'){m.face=m.g.rotation.y;if(m.t<=0){m.st='walk';m.t=1;wave(p.x,arena.y,p.z,6,1.5,0xffd23f)}}
  const l=m.limbs,f=m.st==='flurry',z=m.st==='dizzy',q=Math.sin(clock*34);m.stars.visible=z;m.stars.rotation.y=clock*4;l[0].rotation.x=f?1.5+q*.75:z?.1:1.25+(m.st==='wind'?-.9:0);l[1].rotation.x=f?1.5-q*.75:z?.1:1.35+(m.st==='wind'?-1.1:0);l[0].position.z=f?-Math.max(0,q)*.5:0;l[1].position.z=f?-Math.max(0,-q)*.5:0;const w=Math.sin(m.gait*3.4);l[2].rotation.x=z?0:w*.6;l[3].rotation.x=z?0:-w*.6;m.lean.rotation.z=z?Math.sin(clock*3)*.16:0;m.lean.rotation.x=f?-.18:0;m.lean.position.y=z?-.12:Math.abs(Math.sin(clock*6))*.08;
 },
 titan(m,dt,d,dx,dz,rage){
  const p=m.g.position;p.y=arena.y;m.face=null;
  if(m.st==='walk'){if(d>3)step2(m,dx,dz,d,rage?3:2.3,dt);if(d<3.8&&m.cd<=0){m.cd=1.7;m.hitT=.45;harm(2.5,p)}
   if(m.t<=0){m.n++;if(m.n%3===0){m.st='stomp';m.t=.8;m.k=rage?3:2}else{m.st='dig';m.t=rage?1.2:1.6;say('صخران يسحب صخرة من الأرض!');tone(60,1.4,.35,'sawtooth',110)}}}
  else if(m.st==='dig'){if(Math.random()<dt*20)burst(p.x+dx/d*1.8,arena.y+.3,p.z+dz/d*1.8,['#c4553a','#8a5570'],4,4);if(m.t<=0){m.st='hold';m.t=.7;warn(P.x,arena.y,P.z,3.2,1.6,0xff8a5a)}}
  else if(m.st==='hold'){if(m.t<=0){const o=p.clone();o.y+=5.4;const t=clamp(Math.hypot(P.x-o.x,P.z-o.z)/15,.45,1.6),v=new V3((P.x-o.x)/t,(P.y+.5-o.y)/t+SHOT.boulder.g*t/2,(P.z-o.z)/t);if(v.length()>38)v.setLength(38);shoot('boulder',o,v,3,false);puff(200,.4,.4);m.hitT=.4;if(rage&&!m.twice){m.twice=1;m.st='dig';m.t=.8}else{m.twice=0;m.st='tired';m.t=2.8;say('تعب صخران! اضربه الآن!')}}}
  else if(m.st==='tired'){if(m.t<=0){m.st='walk';m.t=2.4}}
  else if(m.st==='stomp'){if(m.t<=0){wave(p.x,arena.y,p.z,rage?13:10,2,0xffb98a);burst(p.x,arena.y+.4,p.z,['#c4553a','#ffb98a'],24,5);m.t=.8;if(--m.k<=0){m.st='walk';m.t=2.6}}}
  const l=m.limbs,w=Math.sin(m.gait*2.4),s=m.st,u=s==='dig'?.75:s==='hold'?3:s==='tired'?.35:m.hitT>0?1.9:.1,k=Math.min(1,dt*9);m.ar=mix(m.ar||0,u,k);l[0].rotation.x=m.ar+w*.35;l[1].rotation.x=m.ar-w*.35;l[0].rotation.z=mix(l[0].rotation.z,s==='dig'||s==='hold'?.35:-.12,k);l[1].rotation.z=-l[0].rotation.z;l[2].rotation.x=w*.5;l[3].rotation.x=-w*.5;
  m.body.rotation.x=mix(m.body.rotation.x,s==='dig'?-.42:s==='tired'?-.3:0,k);m.body.position.y=s==='stomp'?Math.max(0,Math.sin(clamp(1-m.t/.8)*Math.PI))*.7:s==='tired'?-.25:0;m.rock.visible=s==='dig'||s==='hold';if(s==='dig'){const q=clamp(1-m.t/1.4);m.rock.position.set(0,.2+q*1.1,-2.3);m.rock.scale.setScalar(.5+q*.6)}else if(s==='hold'){m.rock.position.lerp(tv2.set(0,6.1,-.2),k);m.rock.scale.setScalar(1.1)}
 }
});
// ---------- Laffaf: a giant wooden spool with a thimble hat, button eyes and a very long rope ----------
Object.assign(M,{ash:lam(0xe0aa66),ashd:lam(0xb87842),cord:lam(0xff7f6b),cord2:lam(0xffb09c),button:frosty(0x18b5a4,{emissive:0x063f3a}),thim:met(0xd8dcef,.25,{emissive:0x20222e})});
const coilGeo=new THREE.TorusGeometry(1,.15,8,28);coilGeo.rotateX(Math.PI/2);const smileGeo=new THREE.TorusGeometry(.26,.035,6,16,Math.PI);smileGeo.rotateZ(Math.PI);
BUILD.spool=(g,m)=>{const tilt=m.tilt=new THREE.Group(),b=m.reel=new THREE.Group();tilt.position.y=1.9;g.add(tilt);tilt.add(b);add(b,rod,M.ashd,0,0,0,.78,2,.78);for(const y of[-1.02,1.02]){add(b,rod,M.ash,0,y,0,1.32,.3,1.32);for(let i=0;i<8;i++)add(b,sph,M.ashd,Math.cos(i*.785)*1.32,y,Math.sin(i*.785)*1.32,.1)}for(let i=0;i<6;i++){const c=add(b,coilGeo,i%2?M.cord:M.cord2,0,-.72+i*.29,0,1+Math.sin(i)*.03);c.rotation.z=(i%2?1:-1)*.05}
 const h=m.head=new THREE.Group();h.position.set(0,1.75,0);tilt.add(h);add(h,rod,M.ashd,0,-.48,0,.3,.3,.3);add(h,sph,M.ash,0,0,0,.66,.58,.62);add(h,coilGeo,M.cord,0,-.3,0,.5);const t=add(h,hexg,M.thim,0,.62,0,.5,.72,.5);t.rotation.x=Math.PI;add(h,coilGeo,M.thim,0,.32,0,.5);
 for(const s of[-1,1]){const e=add(h,rod,M.button,s*.25,.05,-.56,.17,.09,.17);e.rotation.x=Math.PI/2;for(const q of[-1,1])add(h,sph,M.eye,s*.25+q*.05,.05,-.615,.028);const w=add(h,box,M.ashd,s*.26,.29,-.56,.3,.08,.1);w.rotation.z=s*.32}add(h,smileGeo,M.eye,0,-.16,-.56,1);
 m.limbs=[limb(g,M.ashd,-1.25,2.75,0,1.3,.15,M.cord),limb(g,M.ashd,1.25,2.75,0,1.3,.15,M.cord),limb(g,M.ashd,-.5,.78,0,.6,.19,M.ash),limb(g,M.ashd,.5,.78,0,.6,.19,M.ash)];
 m.ropes=[0,1].map(()=>{const r=new THREE.Group();r.visible=false;r.userData.b=Array.from({length:22},(_,i)=>add(r,sph,i%2?M.cord:M.cord2,0,0,0,i===21?.3:.17));g.add(r);return r})};
SHOT.peg={mk:()=>{const g=new THREE.Group();const a=add(g,rod,M.ash,0,0,0,.12,.6,.12);a.rotation.x=Math.PI/2;const c=add(g,cone,M.ashd,0,0,-.42,.15,.32,.15);c.rotation.x=-Math.PI/2;add(g,rod,M.cord,0,0,.16,.14,.1,.14).rotation.x=Math.PI/2;return g},g:3,r:.26,c:'#e0aa66'};
KIND.spool={n:'لفّاف',foe:1,boss:1,size:4.3,r:1.5,hp:380,dmg:2.5,push:0,bits:['#ffb04a','#ff7f6b','#e0aa66'],hurt(m,n){if(m.st==='dizzy')return n*1.6;if(m.st==='roll')return n*.3;return n*.8},drop:prize('spool',()=>give('rope',1))};
const REACH=8.2;
BOSS.spool=(m,dt,d,dx,dz,rage)=>{const p=m.g.position;m.face=null;p.y=arena.y;m.v=m.v||0;
 if(m.st==='walk'){if(d>4)step2(m,dx,dz,d,rage?4:3.1,dt);if(d<3&&m.cd<=0){m.cd=1.5;m.hitT=.4;harm(2,p)}
  if(m.t<=0){m.n++;const k=m.n%4;if(k===1||k===3){m.st='wind';m.t=1.15;say('لفّاف يرفع حبله! اقفز فوقه أو ابتعد!');warn(p.x,arena.y,p.z,REACH,1.15,0xff7f6b);tone(260,1,.2,'triangle',620)}else if(k===2){m.st='pegs';m.t=.7;m.k=rage?5:3}else{m.st='aim';m.t=.85;m.a=Math.atan2(dz,dx);for(let i=1;i<4;i++)warn(p.x+Math.cos(m.a)*i*3.6,arena.y,p.z+Math.sin(m.a)*i*3.6,1.8,.85,0xffb04a)}}}
 else if(m.st==='pegs'){m.hitT=.2;if(m.t<=0){const o=p.clone();o.y+=2.7;const w=rage?2:1;for(let i=-w;i<=w;i++)shoot('peg',o.clone(),aimAt(o,16,.9,i*.17),1.5,false);tone(420,.1,.2,'square',180);puff(900,.08,.2);m.t=.5;if(--m.k<=0){m.st='walk';m.t=2}}}
 else if(m.st==='wind'){m.v=Math.atan2(dz,dx)-2.2;if(m.t<=0){m.st='spin';m.t=rage?4.8:3.6}}
 else if(m.st==='spin'){const w=rage?5:4.3;if(d>2.5)step2(m,dx,dz,d,rage?2.3:1.5,dt);const a0=m.v;m.v+=w*dt;if(Math.floor(a0/3.14)!==Math.floor(m.v/3.14))puff(500,.18,.22);
  if(!ghosting)for(const t of[null,...matesHere()]){const f=()=>{const ex=P.x-p.x,ez=P.z-p.z,l=Math.hypot(ex,ez);if(l>REACH||l<.9||P.y-p.y>.62||P.y-p.y<-1.5)return;for(let i=0;i<(rage?2:1);i++){const q=m.v+i*Math.PI,g=Math.atan2(Math.sin(Math.atan2(ez,ex)-q),Math.cos(Math.atan2(ez,ex)-q));if(g<=.1&&g>-w*dt-.12)harm(2,p)}};each(t,f)}
  if(m.t<=0){m.st='dizzy';m.t=rage?2.6:3.4;say('داخ لفّاف من الدوران! اضربه الآن!')}}
 else if(m.st==='aim'){m.face=Math.atan2(-Math.cos(m.a),-Math.sin(m.a));if(m.t<=0){m.st='roll';m.t=1.15;tone(80,1.1,.35,'sawtooth',50)}}
 else if(m.st==='roll'){m.face=Math.atan2(-Math.cos(m.a),-Math.sin(m.a));const s=rage?15:12.5;p.x+=Math.cos(m.a)*s*dt;p.z+=Math.sin(m.a)*s*dt;m.gait+=s*dt;if(d<2.4&&m.cd<=0&&P.y-p.y<2.6){m.cd=.9;harm(2.5,p)}const e=Math.hypot(p.x-arena.x,p.z-arena.z)>arena.r-1.6;if(m.t<=0||e){if(e){wave(p.x,arena.y,p.z,7,1.5,0xffb04a);m.st='dizzy';m.t=3.2;say('اصطدم لفّاف! اضربه الآن!')}else if(rage&&!m.again){m.again=1;m.st='aim';m.t=.6;m.a=Math.atan2(dz,dx)}else{m.again=0;m.st='walk';m.t=1.6}}}
 else if(m.st==='dizzy'){m.face=m.g.rotation.y;if(m.t<=0){m.st='walk';m.t=1.2}}
 const k=Math.min(1,dt*9),R1=m.st==='roll',z=m.st==='dizzy',sp=m.st==='spin',up=m.st==='wind',l=m.limbs,w=Math.sin(m.gait*3);m.lay=mix(m.lay||0,R1?1:0,k);m.tilt.rotation.z=m.lay*Math.PI/2+(z?Math.sin(clock*4)*.14:0);m.tilt.position.y=mix(1.9,1.35,m.lay);if(R1)m.reel.rotation.y+=dt*11;else if(sp)m.reel.rotation.y-=dt*4;m.head.position.y=mix(1.75,1.2,m.lay);m.head.rotation.z=z?Math.sin(clock*5)*.3:0;
 const u=up?2.7:sp?1.5:m.hitT>0?1.7:z?.05:.35;m.ar=mix(m.ar||0,u,k);l[0].rotation.x=m.ar+w*.25;l[1].rotation.x=m.ar-w*.25;l[2].rotation.x=w*.6;l[3].rotation.x=-w*.6;for(const q of l)q.visible=m.lay<.4;
 m.ropes.forEach((r,i)=>{r.visible=(up||sp)&&(!i||rage);if(!r.visible)return;const n=up?clamp(1-m.t/1.15):1,a=m.v+i*Math.PI,g=m.g.rotation.y;r.userData.b.forEach((o,j)=>{const t=(j+1)/22,L=REACH*t*n,b=a-t*.32-(up?Math.sin(clock*9+t*4)*.2:0),X=Math.cos(b)*L,Z=Math.sin(b)*L;o.position.set(X*Math.cos(g)-Z*Math.sin(g),mix(2.6,up?3.4+Math.sin(clock*8+t*5)*.4:.42+Math.sin(t*9+clock*12)*.08,Math.min(1,t*3)),X*Math.sin(g)+Z*Math.cos(g))})})};
// run something for one certain player, whoever the creature was looking at
function each(t,f){const k=target,a=P.clone(),y=yaw;if(k)P.copy(keepP);target=null;if(t){P.copy(t.p);yaw=t.yaw;target=t}else if(k)yaw=myYaw;try{f()}finally{P.copy(a);yaw=y;target=k}}
let ropeT=0;function whip(){if(power>0){log('الحبل يستعد…');return}power=1.5;ropeT=.55;const c=P.clone();for(const m of[...mobs])if(KIND[m.kind].foe&&m.g.position.distanceTo(c)<6.5+m.r)wound(m,8,c.x,c.z);blast(c.x,c.y+TALL/2,c.z,6.5,8);tone(300,.4,.2,'triangle',900);puff(700,.35,.35)}
const myRope=(()=>{const r=new THREE.Group();for(let i=0;i<18;i++)add(r,sph,i%2?M.cord:M.cord2,0,0,0,i===17?.17:.1).castShadow=false;r.visible=false;scene.add(r);return r})();
function stepRope(dt){ropeT-=dt;myRope.visible=ropeT>0;if(ropeT<=0)return;const a=ropeT/.55*-12.6;myRope.position.set(P.x,P.y+.9,P.z);myRope.children.forEach((o,i)=>{const t=(i+1)/18,b=a-t*.5;o.position.set(Math.cos(b)*6*t,Math.sin(t*8)*.1,Math.sin(b)*6*t)})}
// ---------- Shifra: a hooded hacker on a hover chair, with a laptop ----------
WN[10]='مدينة الشاشات';GC[10]='#3dffa0';NEED[10]={gold:5,crystal:5};FOES[10]=['bug','bug','archer','bat'];
WK[10]={hi:'#04140f',lo:'#0c6b4c',h:'#d6ffe9',g:'#2f5a52',i:.78,s:'#8dffc8',si:.5,c:'#0b3b30',a:[.1,.5,.38],b:[.01,.12,.12],f:1,m:123};
Object.assign(M,{hood:lam(0x1c2433),hood2:lam(0x2f3d55),neon:basic(0x3dffa0),neonb:basic(0x35c8ff),err:basic(0xff4d5e),lap:met(0xaab4c8,.3,{emissive:0x14181f}),scr:basic(0x0b3b2c)});
const popGeo=new THREE.BoxGeometry(1,1,1),popUp=()=>{const g=new THREE.Group(),q=new THREE.Group();g.add(q);add(q,box,M.cream,0,0,0,.95,.7,.07);add(q,box,M.neonb,0,.27,-.01,.95,.17,.08);add(q,box,M.err,.37,.27,-.03,.14,.12,.07);add(q,box,M.err,0,-.02,-.03,.09,.2,.07);add(q,box,M.err,0,-.2,-.03,.09,.07,.07);q.rotation.y=Math.PI;return g};
const laptop=(g,x,y,z,k)=>{const o=new THREE.Group();o.position.set(x,y,z);o.scale.setScalar(k);g.add(o);add(o,box,M.lap,0,0,0,1.3,.07,.85);for(let i=0;i<3;i++)add(o,box,M.hood,0,.045,-.22+i*.2,1.05,.02,.13);const s=new THREE.Group();s.position.set(0,.03,-.42);s.rotation.x=-.32;o.add(s);add(s,box,M.lap,0,.45,0,1.3,.88,.06);const sc=add(s,box,M.scr,0,.45,.035,1.16,.74,.02);for(let i=0;i<4;i++)add(s,box,M.neon,-.15+(i%2)*.12,.68-i*.14,.05,.6-(i*37%4)*.08,.045,.01);add(s,hexg,M.neon,0,.46,-.04,.13,.03,.13).rotation.x=Math.PI/2;o.userData.sc=sc;return o};
BUILD.hacker=(g,m)=>{const b=m.lean=new THREE.Group();g.add(b);add(b,hexg,M.hood2,0,.62,0,1.15,.2,1.15);add(b,hexg,M.neon,0,.49,0,.95,.06,.95);add(b,box,M.hood2,0,1.75,.85,1.35,2.1,.2);for(const s of[-1,1]){add(b,box,M.hood2,s*.85,1.35,.05,.16,.14,1.1);add(b,box,M.neon,s*.66,1.75,.74,.05,1.7,.04)}
 add(b,sph,M.hood,0,1.5,.2,.72,.85,.55);add(b,sph,M.hood2,0,1.05,-.2,.62,.35,.75);for(const s of[-1,1]){add(b,sph,M.hood2,s*.35,.95,-.8,.24,.24,.42);add(b,sph,M.cream,s*.35,.75,-1.1,.2,.14,.26)}
 const h=m.head=new THREE.Group();h.position.set(0,2.75,.05);b.add(h);add(h,sph,M.hood,0,.08,.08,.7,.72,.66);add(h,sph,M.ink,0,0,-.22,.54,.52,.45);for(const s of[-1,1]){const e=add(h,box,M.neon,s*.25,.04,-.66,.36,.22,.05);e.rotation.z=s*.12;add(h,rod,M.err,s*.7,.06,.02,.19,.14,.19).rotation.z=Math.PI/2}add(h,coilGeo,M.hood2,0,.1,-.2,.56,.56,.56).rotation.x=Math.PI/2;add(h,smileGeo,M.neon,0,-.22,-.62,.8);
 m.limbs=[limb(b,M.hood,-.72,1.95,0,1,.18,M.cream),limb(b,M.hood,.72,1.95,0,1,.18,M.cream)];m.lap=laptop(b,0,1.35,-1.05,.95);m.lap.rotation.y=Math.PI;
 m.tails=[0,1,2,3].map(i=>Array.from({length:7},(_,j)=>add(g,sph,j===6?M.neonb:M.hood2,0,0,0,j===6?.16:.09)));m.wall=Array.from({length:6},(_,i)=>{const w=popUp();w.visible=false;g.add(w);return w})};
SHOT.pop={mk:popUp,g:0,r:.42,c:'#35c8ff'};SHOT.virus={mk:()=>{const g=new THREE.Group();add(g,shard[3],M.err,0,0,0,.34);for(let i=0;i<6;i++)add(g,cone,M.neon,Math.cos(i*1.05)*.4,Math.sin(i*1.05)*.4,0,.09,.25,.09).rotation.z=i*1.05-Math.PI/2;return g},g:0,r:.36,c:'#ff4d5e',home:1,hit:()=>{invT=5;log('فيروس! صارت حركتك معكوسة!');tone(900,.5,.15,'square',200)}};
BUILD.bug=(g,m)=>{add(g,sph,M.hood2,0,.42,.1,.48,.34,.56);add(g,sph,M.neon,0,.5,.12,.3,.3,.42);add(g,sph,M.hood,0,.4,-.45,.28,.25,.25);for(const s of[-1,1]){add(g,box,M.err,s*.12,.47,-.68,.11,.11,.05);add(g,rod,M.hood,s*.13,.68,-.55,.02,.3,.02).rotation.z=-s*.5;for(let i=0;i<3;i++)add(g,rod,M.hood,s*.48,.2,-.2+i*.28,.035,.42,.035).rotation.z=s*.9}};
Object.assign(KIND,{bug:{n:'حشرة البرامج',foe:1,size:.85,r:.5,hp:6,sp:3.3,dmg:1,move:'hop',push:10,bits:['#3dffa0','#2f3d55'],drop:()=>give('crystal',1)},
 hacker:{n:'المخترق شِفرة',foe:1,boss:1,size:3.5,r:1.25,hp:420,dmg:2.5,push:0,bits:['#3dffa0','#35c8ff','#ff4d5e'],hurt:(m,n)=>m.st==='crash'?n*1.8:m.st==='hide'?0:n*.6,drop:prize('hacker',()=>give('laptop',1))}});
let invT=0;
BOSS.hacker=(m,dt,d,dx,dz,rage)=>{const p=m.g.position;m.face=null;const bob=.25+Math.sin(clock*2.2)*.14;let sc=1;p.y=arena.y+(m.st==='crash'?-.25:bob);
 if(m.st==='walk'){const s=Math.sin(clock*.7)>0?1:-1;if(d>9)step2(m,dx,dz,d,rage?4.6:3.8,dt);else if(d<5)step2(m,-dx,-dz,d,rage?3.4:2.7,dt);p.x+=-dz/d*s*2.4*dt;p.z+=dx/d*s*2.4*dt;if(d<3&&m.cd<=0){m.cd=1.4;m.hitT=.4;harm(2,p)}
  if(m.t<=0){m.n++;const k=m.n%5;if(rage&&!m.call){m.call=1;say('شِفرة أطلق حشرات البرامج!');for(let i=0;i<3+S.diff-1;i++)spawnMob('bug',arena.x+Math.cos(i*2.1)*8,arena.z+Math.sin(i*2.1)*8);m.t=1.4}
   else if(k===1){m.st='type';m.t=.7;m.k=rage?5:4}else if(k===2){m.st='hide';m.t=.55;m.k=rage?3:2;puff(700,.4,.3)}else if(k===3){m.st='wall';m.t=.5;m.k=rage?3:2;say('جدار نار! اخرج من الخطوط الحمراء!')}else if(k===4){m.st='virus';m.t=.8;m.k=rage?3:2;say('شِفرة يرسل فيروسًا! اهرب منه أو صدّه!')}else{m.st='crash';m.t=rage?4.4:5.4;say('تعطّل حاسوبه! اضربه الآن!');[700,500,340,210].forEach((f,i)=>tone(f,.25,.16,'square',f*.7,i*.16))}}}
 else if(m.st==='type'){m.hitT=.2;if(m.t<=0){const o=p.clone();o.y+=2;const w=rage?2:1;for(let i=-w;i<=w;i++)shoot('pop',o.clone(),aimAt(o,rage?14:12,.9,i*.24),1.5,false);tone(1200,.05,.12,'square',900);tone(900,.05,.1,'square',1300,.07);m.t=.55;if(--m.k<=0){m.st='walk';m.t=1.8}}}
 else if(m.st==='hide'){sc=Math.max(.02,m.t/.55);if(m.t<=0){const a=Math.random()*6.3;p.x=P.x+Math.cos(a)*4.2;p.z=P.z+Math.sin(a)*4.2;toArena(p);m.st='show';m.t=.7;warn(p.x,arena.y,p.z,4.2,.7,0x3dffa0);tone(300,.5,.16,'square',1400)}}
 else if(m.st==='show'){sc=clamp(1-m.t/.5,.02);if(m.t<=0){wave(p.x,arena.y,p.z,rage?9:7,2,0x3dffa0);if(--m.k>0){m.st='hide';m.t=.8}else{m.st='walk';m.t=1.8}}}
 else if(m.st==='wall'){if(m.t<=0){const a=(m.a=(m.a||0)+.9),q={x:P.x,z:P.z};for(let i=-3;i<4;i++){const f={x:q.x+Math.cos(a)*i*3.1,z:q.z+Math.sin(a)*i*3.1,t:1.15+Math.abs(i)*.05,col:0xff4d5e};if(Math.hypot(f.x-arena.x,f.z-arena.z)>arena.r-1||ghosting)continue;falls.push(f);warn(f.x,arena.y,f.z,1.9,f.t,f.col)}tone(180,.5,.2,'sawtooth',420);m.t=1.25;if(--m.k<=0){m.st='walk';m.t=2}}}
 else if(m.st==='virus'){m.hitT=.2;if(m.t<=0){const o=p.clone();o.y+=2.2;shoot('virus',o,aimAt(o,8.5,.9,(m.k%2?1:-1)*.35),1,false);tone(240,.5,.18,'sawtooth',640);m.t=.9;if(--m.k<=0){m.st='walk';m.t=2}}}
 else if(m.st==='crash'){if(Math.random()<dt*12&&!ghosting)burst(p.x,p.y+1.8,p.z,['#ffe27a','#ffffff','#35c8ff'],3,3);if(m.t<=0){m.st='walk';m.t=1.2;wave(p.x,arena.y,p.z,7,1.5,0x35c8ff);say('عاد حاسوبه للعمل!')}}
 const z=m.st==='crash',ty=Math.sin(clock*(m.st==='type'?30:9))*.12;m.limbs[0].rotation.x=z?.2:1.15+ty;m.limbs[1].rotation.x=z?.2:1.15-ty;m.limbs[0].rotation.z=.25;m.limbs[1].rotation.z=-.25;m.lean.rotation.x=mix(m.lean.rotation.x,z?.28:m.st==='walk'?-.06:0,Math.min(1,dt*6));m.lean.rotation.z=z?Math.sin(clock*9)*.05:0;m.head.rotation.x=z?.4:0;m.lap.userData.sc.material=z?(Math.sin(clock*18)>0?M.neonb:M.scr):M.scr;
 m.tails.forEach((t,i)=>{const a=i*1.57+.78;t.forEach((o,j)=>{const r=.9+j*.3;o.position.set(Math.cos(a+Math.sin(clock*1.6+j*.4+i)*.25)*r,.55-j*.05+Math.sin(clock*3+j+i)*.1,Math.sin(a+Math.sin(clock*1.6+j*.4+i)*.25)*r)})});
 m.wall.forEach((w,i)=>{w.visible=!z&&sc>.9;const a=clock*1.3+i*1.047;w.position.set(Math.cos(a)*2.3,1.9+Math.sin(clock*2+i)*.3,Math.sin(a)*2.3);w.rotation.y=-a+Math.PI/2});m.body.scale.multiplyScalar(sc)};
// ---------- His laptop: five commands for your own side ----------
let lapT=0;const lapDo=[['جمّد كل الوحوش','توقف الوحوش القريبة 8 ثوانٍ.',()=>{let n=0;for(const m of[...mobs])if(KIND[m.kind].foe&&m.g.position.distanceTo(P)<32){if(guest())ev('i',m.id);freeze(m,KIND[m.kind].boss?4:8);n++}return n?'تم! تجمّد '+n+'.':'لا توجد وحوش قريبة.'}],
 ['أطلق النوافذ','نوافذ تطير حولك وتضرب الوحوش.',()=>{for(let i=0;i<14;i++){const a=i/14*6.283;shoot('pop',new V3(P.x+Math.cos(a)*.9,P.y+1,P.z+Math.sin(a)*.9),new V3(Math.cos(a)*17,0,Math.sin(a)*17),8,true)}return'انطلقت!'}],
 ['اجعله صباحًا','ينتهي الليل فورًا.',()=>{if(S.w)return'هذا يعمل في '+WN[0]+' فقط.';if(night<.3)return'نحن في النهار.';if(guest())ev('z');else{if(S.time>.3)S.day++;S.time=.02;clearShades()}return'صباح الخير!'}],
 ['ابحث عن المعادن','يقول لك أين أقرب ذهب وألماس.',()=>oreWay()],
 ['خذني إلى بيتي','تنتقل إلى سريرك أو إلى البداية.',()=>{if(S.w||boss)return'هذا يعمل في '+WN[0]+' فقط.';dismount();if(hoss)saddleOff(true);P.set(...(S.home||spawn));P.y+=.1;vel.set(0,0,0);peak=P.y;softT=clock+2;queueLand(P.x,P.z);layLand(1e9);burst(P.x,P.y+1,P.z,['#3dffa0','#35c8ff'],30,4);return'وصلت!'}]];
function openLap(){shut();openPanel('lapp');$('lapm').textContent=clock<lapT?'الحاسوب يشحن: '+Math.ceil(lapT-clock)+' ثانية.':'اختر أمرًا واحدًا.';$('lapl').replaceChildren(...lapDo.map(([n,d,f])=>{const b=document.createElement('button'),t=document.createElement('b'),s=document.createElement('small');t.textContent=n;s.textContent=d;b.append(t,s);b.onclick=()=>{if(clock<lapT){$('lapm').textContent='الحاسوب يشحن: '+Math.ceil(lapT-clock)+' ثانية.';tone(200,.15,.1,'square',160);return}const r=f();lapT=clock+(n==='ابحث عن المعادن'?5:25);tone(880,.1,.12,'square',1320);$('lapm').textContent=r;if(n!=='ابحث عن المعادن'){log(r);play()}};return b}))}
$('lapx').onclick=()=>play();
function fanPieces(){if(power>0){log('النواة تستعد…');return}power=1.4;const o=O.clone().addScaledVector(dir,.8);for(let i=-2;i<3;i++){const v=dir.clone().multiplyScalar(20),c=Math.cos(i*.11),s=Math.sin(i*.11);v.set(v.x*c-v.z*s,v.y+1,v.x*s+v.z*c);shoot('piece',o.clone(),v,5,true)}tone(650,.25,.18,'triangle',240)}
function hurl(){if(power>0){log('الصخرة تستعد…');return}power=2.6;const v=dir.clone().multiplyScalar(21);v.y+=3;shoot('boulder',O.clone().addScaledVector(dir,1.6),v,12,true);tone(110,.5,.3,'sawtooth',50)}
// ---------- Boss treasures ----------
function smokeDash(){if(power>0){log('السيف يستعد…');return}power=2.2;const dx=-Math.sin(yaw),dz=-Math.cos(yaw);burst(P.x,P.y+.8,P.z,['#261638','#ff3f9e'],18,3);for(let i=0;i<26;i++)walk(dx*.28,dz*.28);hurtT=Math.max(hurtT,.6);peak=P.y;burst(P.x,P.y+.8,P.z,['#261638','#ff3f9e'],18,3);puff(700,.3,.4);tone(500,.3,.15,'sine',150)}
function quake(big){if(power>0){log('المطرقة تستعد…');return}power=3;wave(P.x,P.y,P.z,big?12:8,big?11:6,big?0xffb04a:0x8fd8ff,true);burst(P.x,P.y+.4,P.z,['#ffffff','#8fd8ff'],26,5)}
function fireHeart(){if(power>0){log('قلب النار يستعد…');return}power=1.1;const o=O.clone().addScaledVector(dir,.9);shoot('heart',o,dir.clone().multiplyScalar(20),9,true);tone(260,.45,.22,'sawtooth',70);burst(o.x,o.y,o.z,['#ff8a2e','#ffd24a'],10,2)}
SHOT.heart={mk:glowBall(M.hotc,0xff6a1f,.42),g:0,r:.55,c:'#ff8a2e'};
const iceMat=new THREE.MeshStandardMaterial({roughness:.06,metalness:.1,envMapIntensity:1.2,color:0xbfeaff,transparent:true,opacity:.55,depthWrite:false});
function freeze(m,t){m.ice=t||(KIND[m.kind].boss?3:4.5);if(!m.box&&!KIND[m.kind].boss)boxIt(m)}
function boxIt(m){m.box=new THREE.Mesh(hexg,iceMat);m.box.scale.set(m.r*1.5/m.scale,m.size*1.1/m.scale,m.r*1.5/m.scale);m.box.position.y=m.size*.55/m.scale;m.g.add(m.box)}
function thaw(m,dt){m.ice-=dt;if(m.ice<=0&&m.box){m.g.remove(m.box);m.box=null;const p=m.g.position;burst(p.x,p.y+m.size*.5,p.z,['#bfeaff','#ffffff'],12,3)}}
// ---------- Smoke cloak: a real cloth that wraps round you as a shield ----------
let shield=0,shOk=false,rT=0,tapAct=null,blocked=0,view3=false;
const clothTex=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const g=c.getContext('2d'),d=g.createImageData(256,256),a=d.data;
  const s0=seed;seed=77;for(let y=0;y<256;y++)for(let x=0;x<256;x++){const i=(y*256+x)*4,w=((x^y)&1?6:-5)+(Math.random()-.5)*16+Math.sin(x*.21)*4,v=y/255,sm0=fbm(x/19,y/34,5),hem=clamp((v-.66)/.34),al=clamp((sm0*1.5+.35-hem*1.25)*4),ember=hem>.05&&al>.05&&al<.85?1:0;
    a[i]=58+w+ember*150+hem*22;a[i+1]=42+w*.8+ember*28;a[i+2]=82+w+ember*110+hem*30;a[i+3]=al*255}seed=s0;g.putImageData(d,0,0);const t=new THREE.CanvasTexture(c);t.anisotropy=4;return t})();
const clothMat=new THREE.MeshPhongMaterial({map:clothTex,side:THREE.DoubleSide,transparent:true,alphaTest:.04,specular:0x5c4a80,shininess:22,emissive:0x0e0818});
const FU=20,FV=18,flaps=[-1,1].map(s=>{const m=new THREE.Mesh(new THREE.PlaneGeometry(1,1,FU,FV),clothMat);m.frustumCulled=false;m.visible=false;m.renderOrder=5;m.userData.s=s;cam.add(m);return m});
function drawFlaps(){
  const c=sm(clamp(shield)),sp=Math.hypot(vel.x,vel.z),on=!!(!view3&&mode==='play'&&HC()&&!ride&&(c>.01||glide||sp>5.4)),W0=Math.max(1,cam.aspect/1.6),t=clock;
  for(const m of flaps){m.visible=on;if(!on)continue;const s=m.userData.s,p=m.geometry.attributes.position.array;
    for(let j=0,i=0;j<=FV;j++)for(let k=0;k<=FU;k++,i+=3){const u=k/FU,v=j/FV,gap=.05+.42*Math.pow(1-v,1.7),inner=mix(1.02+.06*Math.sin(t*5+v*5),gap,c),out=1.75,x=mix(out,inner,u),fold=Math.sin(u*19+Math.sin(t*1.3+v*2)*.9+s)*(.35+v*.65);
      p[i]=s*(x*W0+fold*.022);p[i+1]=.8-v*1.62+Math.sin(u*8+t*2.2)*.02*(1-c);p[i+2]=-.78-.2*Math.sin(u*2.6)*c+fold*.055+Math.sin(t*3.1+v*6+u*4)*.02}
    m.geometry.attributes.position.needsUpdate=true;m.geometry.computeVertexNormals()}
}
function stepShield(dt){
  if(btn===2)rT+=dt;const want=mode==='play'&&HC()&&!ride&&S.en>.3&&(keys.KeyC||(btn===2&&shOk&&(rT>.18||!tapAct)));
  if(want&&shield<.02){puff(420,.35,.35);puff(900,.2,.12)}
  shield=clamp(shield+(want?dt*6:-dt*5));if(want)S.en=Math.max(0,S.en-dt*.1);
  if(!want&&blocked>0&&shield<.5){blocked=0;wave(P.x,P.y,P.z,5,2,0xb48cff,true);burst(P.x,P.y+1,P.z,['#261638','#b48cff'],22,4)}
}
const guarding=()=>shield>.55;
function guardHit(){blocked++;tone(170,.2,.25,'triangle',90);puff(500,.2,.35);burst(P.x-Math.sin(yaw)*.8,P.y+1.2,P.z-Math.cos(yaw)*.8,['#261638','#b48cff'],9,2)}
function shieldable(k){if(!HC())return false;k=base(k);const i=I[k];return!i||(!i.block&&!i.eat&&!i.gun&&!i.mod&&k!=='bow'&&k!=='egg'&&!k.endsWith('heart'))}
// ---------- You, seen from behind (V) ----------
const makeHero=tint=>{const g=new THREE.Group(),sk=lam(0xd99a72),hair=lam(0x3a2230),tun=lam(tint),pan=lam(0x4a3a5e),belt=lam(0x8e4f50),m={g};
  add(g,sph,tun,0,1.02,0,.25,.36,.18);add(g,rod,belt,0,.78,0,.225,.07,.17);add(g,sph,pan,0,.7,0,.21,.15,.16);
  const h=m.head=new THREE.Group();h.position.set(0,1.42,0);g.add(h);add(h,rod,sk,0,-.04,0,.07,.14,.07);add(h,sph,sk,0,.15,0,.17,.2,.18);add(h,sph,hair,0,.2,.04,.185,.19,.185);for(const s of[-1,1])add(h,sph,M.eye,s*.065,.16,-.165,.022,.03,.015);
  m.limbs=[limb(g,tun,-.29,1.24,0,.52,.07,sk),limb(g,tun,.29,1.24,0,.52,.07,sk),limb(g,pan,-.11,.66,0,.56,.085,hair),limb(g,pan,.11,.66,0,.56,.085,hair)];
  const am=m.am={head:met(0xffffff,.3,{metalness:.55}),chest:met(0xffffff,.3,{metalness:.55}),feet:met(0xffffff,.3,{metalness:.55})};m.wear={head:new THREE.Group(),chest:new THREE.Group(),feet:new THREE.Group()};
  h.add(m.wear.head);add(m.wear.head,sph,am.head,0,.24,.02,.21,.17,.215);add(m.wear.head,cone,am.head,0,.5,.03,.05,.24,.1);for(const s of[-1,1])add(m.wear.head,hexg,am.head,s*.18,.1,0,.05,.18,.1);
  g.add(m.wear.chest);add(m.wear.chest,sph,am.chest,0,1.05,0,.29,.33,.215);add(m.wear.chest,hexg,M.white,0,1.1,-.2,.07,.09,.04);for(const s of[-1,1])add(m.wear.chest,sph,am.chest,s*.3,1.27,0,.13,.1,.13);
  m.boots=[2,3].map(i=>{const b=add(m.limbs[i],hexg,am.feet,0,-.5,-.02,.13,.26,.17);return b});
  m.hold=new THREE.Group();m.hold.position.set(0,-.52,-.12);m.limbs[1].add(m.hold);
  m.cape=new THREE.Mesh(new THREE.PlaneGeometry(1,1,22,16),clothMat);m.cape.frustumCulled=false;m.cape.castShadow=true;g.add(m.cape);g.visible=false;scene.add(g);return m};const hero=makeHero(0x1f8f86);
const WCOL={1:'#c98a4e',2:'#f0951c',3:'#27c3d0',4:'#ffc22e',5:'#8cc4ff',6:'#6ff5c2',7:'#6a3fc0'};let heroHeld='?',lag=0,capeV=0;
function drawHero(dt){
  hero.g.visible=view3&&mode!=='menu'&&mode!=='load'&&onBoat()!==2&&!hero.hz;if(!hero.g.visible&&(!gq||mode==='menu'||mode==='load'))return;
  const g=hero.g,sp=Math.hypot(vel.x,vel.z),w=Math.sin(bob)*Math.min(1,sp/3),c=sm(clamp(shield)),[a,b,l,r]=hero.limbs;const cr=hoss&&CARS[carOf(hoss.look)],cx0=cr?cr.dx:0,cs=cr&&!cr.old?.78:1;g.scale.setScalar(cs);g.position.set(P.x-Math.cos(yaw)*cx0,P.y+eyeOff+(cr?foot9:0)+(ride?petSize()*1.12-.55:cs<1?cr.e-(REAL.on?1.27:1.13):hoss?hoss.lift-.05:0),P.z+Math.sin(yaw)*cx0);g.rotation.y=yaw;const rd=ride||!!hoss&&onBoat()!==1;hero.head.rotation.x=clamp(pitch,-.7,.7);
  a.rotation.x=rd?1:mix(-w*.8,1.5,c);b.rotation.x=rd?1:mix(w*.8+(swing>0?Math.sin(swing*Math.PI)*1.9:.12),1.5,c);a.rotation.z=c*.7;b.rotation.z=-c*.7;l.rotation.x=rd?1.35:!ground?.5:w*.85;r.rotation.x=rd?1.35:!ground?-.4:-w*.85;l.rotation.z=rd?-.6:0;r.rotation.z=rd?.6:0;
  for(const p of PART){const k=S.wear[p],on=!!k;if(p==='feet')hero.boots.forEach(q=>q.visible=on);else hero.wear[p].visible=on;if(on)hero.am[p].color.set(base(k)==='armor'?'#5fa8f5':WCOL[I[k].set])}
  const k=S.bar[S.sel]||'';if(k!==heroHeld){heroHeld=k;hero.hold.clear();if(k){const h=heldMesh(k);h.scale.setScalar(.8);hero.hold.add(h)}}hero.hold.visible=c<.5;
  hero.cape.visible=HC();if(!HC())return;
  const back=clamp(sp/7+(glide?.7:0)+clamp(vel.y*-.03,0,.4)+(ride?.8:0),0,1.15);capeV+=(back-capeV)*Math.min(1,dt*5);capeShape(hero,capeV,c);
}
function capeShape(hero,capeV,c){
  const p=hero.cape.geometry.attributes.position.array,t=clock;for(let j=0,i=0;j<=16;j++)for(let q=0;q<=22;q++,i+=3){const u=q/22*2-1,v=j/16,th=u*mix(1.15+v*.25,3.05,c),fold=Math.sin(u*11+Math.sin(t*1.6+v*2)*.8)*(.02+v*.05),rad=mix(.21+v*(.2+Math.sin(t*2.3+u*2)*.03),.36+v*.2,c)+fold,lift=capeV*(1-c);
    p[i]=Math.sin(th)*rad*(1+v*.35);p[i+1]=1.4-v*1.3*(1-lift*.42)+Math.sin(t*7+v*7+u*2)*.05*v*lift;p[i+2]=Math.cos(th)*rad*mix(.8,1,c)+v*v*lift*1.05+Math.sin(t*8-v*6+u)*.07*v*lift}
  hero.cape.geometry.attributes.position.needsUpdate=true;hero.cape.geometry.computeVertexNormals();
}
function camBack(){ // pull the camera back until something is in the way
  cam.updateMatrixWorld();cam.getWorldDirection(tmp);const max=crew?11:ride?4.5+petSize()*2.4:hoss?carOf(hoss.look)?REAL.on?(CARS[carOf(hoss.look)].back||2)+3.6:5.5+CARS[carOf(hoss.look)].b*.7:5:3.5;let t=0;const q=cam.position,up=crew?1.6:onBoat()?onBoat()*1.5+.4:ride?.9:REAL.on&&hoss&&carOf(hoss.look)?max*.3:.35;for(;t<max;t+=.12){const x=q.x-tmp.x*(t+.3),y=q.y-tmp.y*(t+.3)+up*t/max,z=q.z-tmp.z*(t+.3),[a,b]=toCell(x,z);if(solid(a,Math.floor(y/H),b)||REAL.on&&t>(ride||hoss?3.4:1.2)&&REAL.leafy(get,a,Math.floor(y/H),b))break}
  q.addScaledVector(tmp,-t);q.y+=up*t/max;
}
// ---------- Bed ----------
const beds=new Map(),blanket=lam(0xff6f61),sheet=lam(0xfff4e6),trim=lam(0xffc93c),box=MESHES.box;
function bedModel(){const g=new THREE.Group();add(g,box,M.wood,0,.2,0,.8,.14,1.24);for(const x of[-.35,.35])for(const z of[-.56,.56])add(g,rod,M.wood,x,.1,z,.05,.2,.05);add(g,box,M.wood,0,.46,.62,.86,.62,.08);for(const x of[-.4,.4])add(g,sph,trim,x,.82,.62,.07);add(g,box,M.wood,0,.3,-.62,.86,.3,.07);
  add(g,box,sheet,0,.33,0,.74,.16,1.16);add(g,sph,sheet,0,.47,.4,.29,.09,.16);add(g,box,blanket,0,.38,-.16,.8,.13,.84);add(g,box,trim,0,.4,.23,.81,.12,.1);return g}
function setBed(i,on){const o=beds.get(i);if(o&&isDoor(on)&&(on-DOOR)%3===0&&o.userData.door){o.userData.open=on>35;return}if(o){scene.remove(o);beds.delete(i)}if(!on||(isDoor(on)&&(on-DOOR)%3))return;const y=i/N|0,q=i%N,x=q%W,z=q/W|0,g=REAL.on?REAL.thing(on)||(isDoor(on)?doorModel(on>35):new THREE.Group()):on===23?bedModel():on===CHEST?chestModel():on===FLOWER?flowerModel():doorModel(on>35);g.position.set(cx(x,z),y*H,cz(z));g.userData.i=i;g.rotation.y=(S.bd&&S.bd[i])||0;scene.add(g);beds.set(i,g)}
// ---------- Doors ----------
Object.assign(M,{leafA:lam(0x23958c),leafB:lam(0x2bb0a4),pane:basic(0xffe59a),pod:lam(0xc98a4e),lid:lam(0xff6f61),lid2:lam(0xff9a8c),bowl:lam(0x7d5bd6),stem:lam(0x56447e),petal:lam(0xb48cff),pool:basic(0xfff3b0),knob:met(0xffc22e,.25,{emissive:0x3a2200})});
// two leaves that swing apart, so an open door stays inside its own cell
function doorModel(open){if(REAL.on){return REAL.door(open,H*3,SX)}const g=new THREE.Group(),h=H*3,w=SX/2;g.userData={door:1,open,a:open?1:0};add(g,box,M.wood,0,h-.06,0,SX,.12,.24);const L=[-1,1].map(s=>{add(g,box,M.wood,s*(w-.04),h/2,0,.08,h,.24);const j=new THREE.Group();j.position.set(s*(w-.08),0,0);g.add(j);const l=w-.09;add(j,box,s<0?M.leafA:M.leafB,-s*l/2,h/2-.06,0,l,h-.14,.09);for(const y of[.35,1.02])add(j,box,s<0?M.leafB:M.leafA,-s*l/2,y,0,l*.72,.42,.12);const p=add(j,hexs,M.pane,-s*l/2,1.68,0,.15,.11,.15);p.rotation.x=Math.PI/2;for(const z of[-1,1])add(j,sph,M.knob,-s*(l-.09),1.05,z*.09,.05);return j});
  g.userData.step=dt=>{const u=g.userData;u.a+=((u.open?1:0)-u.a)*(1-Math.exp(-dt*11));L[0].rotation.y=-u.a*1.5;L[1].rotation.y=u.a*1.5};g.userData.step(0);return g}
function onLeaf(x,y,z,id,px,pz){const i=at(x,y-(id-DOOR)%3,z),r=(S.bd&&S.bd[i])||0,a=px-cx(x,z),b=pz-cz(z),lx=a*Math.cos(r)-b*Math.sin(r),lz=a*Math.sin(r)+b*Math.cos(r);return Math.abs(lx)>SX/2-.15&&lz>-.14}
function putDoor(x,y,z,k){
  if(y+2>=HT-1||get(x,y+1,z)||get(x,y+2,z)){log('الباب يحتاج فتحة ارتفاعها 3 قطع');return}if(!fits(x,y+1,z)||!fits(x,y+2,z))return;
  // line the door up with the walls beside it, else with where you look
  let best=0,bs=-9;for(let q=0;q<6;q++){const r=q*Math.PI/3,c=i=>{const o=nb(z,i);return get(x+o[0],y,z+o[1])&&get(x+o[0],y+1,z+o[1])?1:0},s=c((6-q)%6)+c((9-q)%6),v=s*2+Math.cos(r-yaw);if(v>bs){bs=v;best=r}}
  (S.bd=S.bd||{})[at(x,y,z)]=r2(best);for(let q=0;q<3;q++)setCell(x,y+q,z,DOOR+q);S.done.put33=1;take(k,1);tone(240,.12,.2,'triangle',160);puff(500,.1,.2)}
function swingDoor(h){const x=h[0],z=h[2],y=h[1]-(h[3]-DOOR)%3,open=h[3]>35;
  if(open){const inWay=p=>{const[a,b]=toCell(p.x,p.z);return a===x&&b===z&&p.y<(y+3)*H&&p.y+TALL>y*H};if([0,1,2].some(q=>!fits(x,y+q,z))||[...net.mates.values()].some(m=>m.w===S.w&&inWay(m.to))||mobs.some(m=>inWay(m.g.position))){log('أحد يقف في الباب');return}}
  for(let q=0;q<3;q++)setCell(x,y+q,z,DOOR+q+(open?0:3));tone(open?210:150,.22,.13,'triangle',open?120:260);puff(open?380:800,.14,.22)}
// ---------- Chests ----------
const CHESTN=40;let chestI=null,moveN=1e4;
function chestModel(){const g=new THREE.Group();add(g,hexs,M.pod,0,.22,0,.55,.42,.55);add(g,hexs,M.wood,0,.05,0,.5,.1,.5);add(g,hexs,M.knob,0,.41,0,.565,.05,.565);const l=new THREE.Group();l.position.set(0,.44,.42);g.add(l);const d=add(l,sph,M.lid,0,0,-.42,.55,.28,.52);d.scale.y=.27;for(let i=0;i<5;i++)add(l,sph,M.lid2,Math.cos(i*1.257)*.2,.2,-.42+Math.sin(i*1.257)*.2,.13,.09,.13);add(l,hexs,M.knob,0,.02,-.95,.12,.17,.07);let a=0;g.userData={step(dt){a+=((chestI===g.userData.i?1:0)-a)*(1-Math.exp(-dt*9));l.rotation.x=a*1.1}};return g}
const chestAt=i=>S.ch[S.w+':'+i]||{};
function cleanChest(o){const r={};if(o&&typeof o==='object')for(const k of Object.keys(o).slice(0,CHESTN))if(Object.hasOwn(I,k)&&Number.isInteger(o[k])&&o[k]>0)r[k]=Math.min(o[k],99999);return r}
function tellChest(w,i){ev('cs',w,i,S.ch[w+':'+i]||{});if(!guest())save()}
function shut(){$('bagp').hidden=$('chestp').hidden=$('magp').hidden=$('askp').hidden=$('lapp').hidden=true;chestI=null;bloom=null}
function openPanel(id){stick.on=false;stick.x=stick.y=0;for(const k in keys)keys[k]=false;btn=0;mode='bag';$(id).hidden=false;ui=1;if(document.pointerLockElement)document.exitPointerLock();$(id).querySelector('header button').focus({preventScroll:true})}
function openChest(i){if(shutOut(i)){lockSay();return}shut();chestI=i;openPanel('chestp');tone(300,.15,.14,'triangle',460);puff(600,.1,.15)}
function toChest(k){const n=Math.min(moveN,has(k)),o=chestAt(chestI);if(!n)return;if(!o[k]&&Object.keys(o).length>=CHESTN){log('الصندوق ممتلئ');return}take(k,n);const w=I[k].wear;if(w&&S.wear[w]===k&&!has(k))delete S.wear[w];if(guest())ev('c',S.w,chestI,k,n);else{o[k]=(o[k]||0)+n;S.ch[S.w+':'+chestI]=o;tellChest(S.w,chestI)}tone(420,.07,.1,'triangle',300);ui=1}
function fromChest(k){const o=chestAt(chestI),n=Math.min(moveN,o[k]||0);if(!n)return;if(guest())ev('c',S.w,chestI,k,-n);else{o[k]-=n;if(!o[k])delete o[k];give(k,n,true);tellChest(S.w,chestI);tone(300,.07,.1,'triangle',420)}ui=1}
const cell=(k,n,f)=>{const b=document.createElement('button'),t=document.createElement('span');t.textContent=I[k].n+(I[k].wear&&S.wear[I[k].wear]===k&&f===toChest?' (تلبسه)':'')+' × '+n;b.append(icon(k),t);b.onclick=()=>f(k);return b};
function drawChest(){if(cells[chestI]!==CHEST){pause();return}
  $('mvn').replaceChildren(...[['الكل',1e4],['10',10],['1',1]].map(([t,n])=>{const b=document.createElement('button');b.textContent=t;b.setAttribute('aria-pressed',moveN===n);b.onclick=()=>{moveN=n;ui=1};return b}));
  const o=chestAt(chestI),a=Object.keys(o),b=Object.keys(S.bag).filter(k=>S.free||!richK(k));$('inch').replaceChildren(...a.map(k=>cell(k,o[k],fromChest)));if(!a.length)$('inch').textContent='الصندوق فارغ. اضغط على غرض من حقيبتك لتضعه هنا.';$('mybag').replaceChildren(...b.map(k=>cell(k,S.bag[k],toChest)));if(!b.length)$('mybag').textContent='حقيبتك فارغة.'}
// ---------- The light bloom: put an item in the pool, choose a power, then catch the light ----------
let bloom=null;
function flowerModel(){const g=new THREE.Group();add(g,hexs,M.stem,0,.14,0,.4,.28,.4);add(g,hexs,M.knob,0,.3,0,.3,.05,.3);add(g,hexs,M.bowl,0,.43,0,.5,.2,.5);const pool=add(g,rod,M.pool,0,.535,0,.4,.015,.4),pet=[];for(let i=0;i<6;i++){const j=new THREE.Group();j.rotation.y=i*Math.PI/3;g.add(j);const q=new THREE.Group();q.position.set(0,.48,-.42);j.add(q);add(q,sph,i%2?M.petal:M.lid2,0,.24,0,.19,.27,.05);pet.push(q)}const orb=[0,1,2].map(i=>add(g,shard[1],[M.coreG,M.glow,M.mag][i],0,1,0,.07));let a=0;
  g.userData={step(dt){const n=g.parent===scene&&g.position.distanceTo(P)<4?1:0;a+=(n-a)*(1-Math.exp(-dt*3));pet.forEach((q,i)=>q.rotation.x=.35-a*1.25+Math.sin(clock*1.5+i)*.05);pool.scale.setScalar(.4+Math.sin(clock*2)*.01);pool.scale.y=.015;orb.forEach((o,i)=>{const t=clock*(1+a)+i*2.094;o.position.set(Math.cos(t)*.3,.78+a*.25+Math.sin(clock*2+i)*.06,Math.sin(t)*.3);o.rotation.y=t*2})}};g.userData.step(1);return g}
const price=l=>[null,{dust:2,amber:3},{dust:4,crystal:3},{dust:6,diamond:2}][l];
function openFlower(){shut();const k=S.bar[S.sel];bloom={k:k&&powersOf(k)||I[k]?.pw?k:null,p:null,on:false,say:''};openPanel('magp');[523,784,1046].forEach((f,i)=>tone(f,.6,.08,'sine',f,i*.1))}
function drawFlower(){
  const F=bloom;if(F.k&&!has(F.k)){F.k=null;F.p=null}const list=[...new Set([...Object.keys(S.bag),...richAll()])].filter(k=>I[k].pw||powersOf(k));
  $('mgi').replaceChildren(...list.map(k=>{const b=document.createElement('button'),t=document.createElement('span');t.textContent=I[k].n;b.append(icon(k),t);if(k===F.k)b.className='on';b.disabled=F.on;b.onclick=()=>{F.k=k;F.p=null;F.say='';ui=1};return b}));if(!list.length)$('mgi').textContent='ليس معك سلاح أو أداة أو درع.';
  $('mgp').replaceChildren();if(!F.k)$('mgp').textContent='اختر غرضًا أولًا.';else for(const p of powersOf(base(F.k))){const it=I[F.k],l=it.pw===p?it.pl+1:1,b=document.createElement('button'),d=document.createElement('span'),t=document.createElement('span'),m=document.createElement('small'),e=document.createElement('em'),c=price(l),ok=c&&Object.keys(c).every(q=>has(q)>=c[q]);
    t.textContent=POWER[p].n+(l<4?' '+LVN[l]:'');m.textContent=POWER[p].u+(c?' '+Object.keys(c).map(q=>I[q].n+' \u2066'+has(q)+' / '+c[q]+'\u2069').join('، '):'');d.append(t,m);e.textContent=!c?'أقصى قوة':ok?F.p===p?'مختارة':'اختر':'ناقص';b.style.borderInlineStart='8px solid '+POWER[p].c;b.append(d,e);b.setAttribute('aria-disabled',!ok);b.disabled=F.on;b.onclick=()=>{if(!ok)return;F.p=p;F.l=l;F.say='';F.on=true;F.t=0;F.goal=Math.random()*6.283;F.v=(still?1.5:2.1+l*.45)*(Math.random()<.5?1:-1);F.a=F.goal+Math.PI;ui=1;$('mgo').focus({preventScroll:true})};$('mgp').append(b)}
  const w=F.k&&I[F.k].pw&&F.k&&!F.on?'إذا اخترت قوة أخرى، تختفي القوة القديمة.':'';$('mgs').textContent=F.say||(F.on?'اضغط عندما يمر الضوء فوق البتلة الذهبية!':w||'اختر غرضًا، ثم اختر قوته، ثم أمسك الضوء.');$('mgo').disabled=!F.on}
function stopLight(){const F=bloom;if(!F||!F.on||F.t<.25)return;const off=Math.abs(Math.atan2(Math.sin(F.a-F.goal),Math.cos(F.a-F.goal)));F.on=false;ui=1;if(!has(F.k))return;const c=price(F.l);if(!Object.keys(c).every(q=>has(q)>=c[q]))return;
  if(off>.42){take('dust',1);F.say='أفلت الضوء! ضاعت حبة غبار واحدة فقط. حاول مرة أخرى.';tone(260,.4,.15,'triangle',130);return}
  const best=off<.13;for(const q in c)take(q,best?Math.ceil(c[q]/2):c[q]);const old=F.k,k=base(old)+'_'+F.p+F.l,w=I[k].wear,on=w&&S.wear[w]===old,at0=S.bar.indexOf(old);take(old,1);S.bag[k]=has(k)+1;if(on)S.wear[w]=k;if(at0>=0&&!has(old))S.bar[at0]=k;else if(!w&&!S.bar.includes(k)){const e=S.bar.indexOf(null);if(e>=0)S.bar[e]=k}
  F.k=k;F.p=null;F.flash=1;S.done.magic=1;F.say=(best?'رائع! أمسكت الضوء في الوسط تمامًا ودفعت النصف. ':'نجحت! ')+'صار معك: '+I[k].n;[523,659,784,1046,1318].forEach((f,i)=>tone(f,.7,.13,'sine',f,i*.08));save()}
function spinLight(dt){const F=bloom;if(!F||$('magp').hidden)return;if(F.on){F.t+=dt;F.a+=F.v*dt}F.flash=Math.max(0,(F.flash||0)-dt);const c=$('mgc'),g=c.getContext('2d'),R=112;g.clearRect(0,0,300,300);g.save();g.translate(150,150);
  for(let i=0;i<6;i++){g.save();g.rotate(i*Math.PI/3+clock*.05);g.fillStyle=i%2?'#8d68d8':'#a986ea';g.beginPath();g.ellipse(0,-78,30,58,0,0,7);g.fill();g.restore()}g.fillStyle='#3a2c57';g.beginPath();g.arc(0,0,72,0,7);g.fill();const q=g.createRadialGradient(0,0,6,0,0,66);q.addColorStop(0,'#fffbe0');q.addColorStop(1,F.p?POWER[F.p].c:F.k&&I[F.k].pw?POWER[I[F.k].pw].c:'#ffe27a');g.fillStyle=q;g.beginPath();g.arc(0,0,62+Math.sin(clock*3)*2+F.flash*12,0,7);g.fill();if(F.k)g.drawImage(F.ic?.k===F.k?F.ic.c:(F.ic={k:F.k,c:icon(F.k)}).c,-42,-42);
  g.lineWidth=5;g.strokeStyle='#3a1f3d44';g.beginPath();g.arc(0,0,R,0,7);g.stroke();if(F.on){for(const[w,col]of[[.42,'#ffc22e'],[.13,'#fff6c8']]){g.strokeStyle=col;g.lineWidth=26;g.beginPath();g.arc(0,0,R,F.goal-w,F.goal+w);g.stroke()}g.save();g.rotate(F.a);g.translate(R,0);g.fillStyle='#fff';g.strokeStyle='#3a1f3d';g.lineWidth=4;g.beginPath();for(let j=0;j<8;j++){const a=j*Math.PI/4,r=j%2?8:19;g.lineTo(Math.cos(a)*r,Math.sin(a)*r)}g.closePath();g.stroke();g.fill();g.restore()}g.restore()}
$('chx').onclick=$('mgx').onclick=()=>play();$('mgo').onclick=stopLight;
// ---------- The song of the rare ore ----------
let singT=0;function sing(dt){singT-=dt;if(singT>0||!starOre.length)return;singT=.5;let b=99;for(const i of starOre){if(cells[i]!==32)continue;const y=i/N|0,q=i%N,x=q%W,z=q/W|0;b=Math.min(b,Math.hypot(cx(x,z)-P.x,(y+.5)*H-P.y-.8,cz(z)-P.z))}if(b<11){singT=.35+b*.16;const f=1900-b*70;tone(f,.7,.03+.09*(1-b/11),'sine',f*1.01);tone(f*1.5,.6,.02+.04*(1-b/11),'sine',f*1.5,.08);if(!S.done.sing){S.done.sing=1;log('تسمع رنينًا غريبًا… خام نادر قريب! الرنين يعلو كلما اقتربت.')}}}
// ---------- The dragon egg ----------
let egg0=null;const HATCH=75;
function makeEgg(){if(egg0)scene.remove(egg0.g);egg0=null;const e=S.egg;if(!e||e.w!==S.w)return;const g=new THREE.Group(),b=new THREE.Group();g.add(b);add(b,hexs,M.wood,0,.06,0,.42,.14,.42);const s=new THREE.Group();s.position.y=.12;b.add(s);
  const shell=add(s,sph,lam(0xff5a5f),0,.42,0,.32,.44,.32);for(let r=0;r<4;r++)for(let i=0;i<6;i++){const a=i*1.047+r*.52,u=.18+r*.17,k=Math.sin(Math.acos(clamp((u-.42)/.44,-1,1)))*.32;add(s,hexs,r%2?M.gold:M.cream,Math.cos(a)*k,u,Math.sin(a)*k,.075,.07,.075)}
  const halo=new THREE.Mesh(sph,new THREE.MeshBasicMaterial({color:0xffd24a,transparent:true,opacity:.15,depthWrite:false}));halo.position.y=.42;halo.scale.setScalar(.6);s.add(halo);g.position.set(...e.p);scene.add(g);egg0={g,s,halo,say:0}}
function placeEgg(){if(S.pet){log('عندك تنين بالفعل. احتفظ بهذه البيضة.');return}if(!ray.hit||!ray.prev||S.w===3&&P.y<4){log('انظر إلى الأرض قربك لتضع البيضة');return}const [x,y,z]=ray.prev;let q=y;while(q>0&&!get(x,q-1,z))q--;if(q<1||q*H<SEAY&&S.w!==3){log('ضعها على أرض جافة');return}take('egg',1);S.egg={w:S.w,p:[cx(x,z),q*H,cz(z)],t:HATCH};makeEgg();ui=1;log('البيضة تحتاج الدفء. ابقَ قربها حتى تفقس.');[523,659].forEach((f,i)=>tone(f,.4,.12,'triangle',f,i*.12));save()}
const eggWarm=()=>lit(S.egg.p[0],S.egg.p[2],5,S.egg.p[1]);
function rayEgg(){if(!egg0)return false;tv.copy(egg0.g.position);tv.y+=.45;tv.sub(O);const t=tv.dot(dir);return t>0&&t<5&&tv.addScaledVector(dir,-t).length()<.55}
function eggInfo(){log('تفقس بعد '+Math.ceil(S.egg.t/(eggWarm()?3:1))+' ثانية'+(eggWarm()?'. البيضة دافئة!':'. ضع فانوسًا أو موقدًا قربها لتسرع.'))}
function stepEgg(dt){
  if(!egg0||!S.egg)return;const e=S.egg,p=egg0.g.position,[a,b]=toCell(p.x,p.z);let q=Math.floor(p.y/H+.02);while(q>1&&!get(a,q-1,b)&&q*H>p.y-1)q--;if(!get(a,Math.floor(p.y/H+.02)-1,b)&&q>1){p.y=Math.max(q*H,p.y-dt*4);e.p[1]=p.y}
  if(p.distanceTo(P)>30)return;const warm=eggWarm(),was=e.t;e.t-=dt*(warm?3:1);const u=1-e.t/HATCH,w=Math.max(0,Math.sin(clock*(2+u*3)))**4*(.05+u*.3);egg0.s.rotation.z=Math.sin(clock*22)*w;egg0.s.rotation.x=Math.cos(clock*19)*w*.6;egg0.halo.material.opacity=.1+u*.25+Math.sin(clock*4)*.05;egg0.halo.scale.setScalar(.55+u*.25);
  if(Math.floor(was/12)!==Math.floor(e.t/12)){tone(700+u*500,.09,.12,'triangle',500);burst(p.x,p.y+.8,p.z,['#ffd24a','#ff5a5f'],5,2);if(e.t<HATCH*.5&&!egg0.say){egg0.say=1;log('البيضة تتحرك!')}}
  if(e.t<=0){burst(p.x,p.y+.6,p.z,['#ff5a5f','#ffd24a','#fff4e6'],50,6);const x=p.x,y=p.y,z=p.z;scene.remove(egg0.g);egg0=null;S.egg=null;S.pet={g:0};makePet();pet0.g.position.set(x,y+.4,z);pet0.happy=3;[523,659,784,1046,1318].forEach((f,i)=>tone(f,.5,.15,'triangle',f,i*.11));log('فقست البيضة! صار معك تنين صغير.');log('امسك طعامًا واضغط عليه بالزر الأيمن حتى يكبر.');ui=1;save()}
}
// ---------- Your own dragon ----------
let pet0=null,ride=false,fireCd=0;
const petSize=()=>.32+S.pet.g*1.15,GROWN=.6,petFood=()=>{const k=S.bar[S.sel];return !!(k&&I[k].eat&&!I[k].xh&&S.pet&&S.pet.g<GROWN)};
function makePet(){if(pet0)scene.remove(pet0.g);pet0=null;if(!S.pet)return;const g=new THREE.Group(),b=new THREE.Group();g.add(b);const m=pet0={g,cd:2,size:1};dragonBody(b,m,M.jel,M.cream,M.gold);g.position.set(P.x+1,P.y+1.5,P.z+1);scene.add(g)}
function dismount(){if(mode==='travel')saddleOff(true);if(ride){ride=false;log('نزلت عن التنين');vel.y=0;peak=P.y}}
function mount(){if(hoss)return whistle();if(!S.pet){if(S.nag)whistle();return}if(ride)return dismount();if(S.pet.g<GROWN){log('تنينك ما زال صغيرًا. أطعمه حتى يكبر.');return}ride=true;S.done.ride=1;ui=1;vel.set(0,0,0);log('اركب! Space للصعود، Shift للنزول، والزر الأيسر لإطلاق النار.');log('اضغط R للنزول.');[392,523,784].forEach((f,i)=>tone(f,.4,.14,'triangle',f,i*.1))}
function rayPet(){if(!pet0||ride)return false;tv.copy(pet0.g.position);tv.y+=petSize();tv.sub(O);const t=tv.dot(dir);return t>0&&t<5&&tv.addScaledVector(dir,-t).length()<.45+petSize()*.6+(petFood()?.75:0)}
function feed(k){const was=S.pet.g;S.pet.g=Math.min(1.35,S.pet.g+.09+I[k].eat*.025);take(k,1);pet0.happy=1;tone(700,.15,.14,'sine',1100);tone(900,.2,.1,'sine',1400,.12);const p=pet0.g.position;burst(p.x,p.y+petSize()*1.5,p.z,['#ff6f91','#ffd24a'],10,3);log(was<GROWN&&S.pet.g>=GROWN?'كبر تنينك! اضغط R لتركبه.':S.pet.g>=1.35?'تنينك صار ضخمًا!':'تنينك يكبر!');ui=1}
function rideFire(){if(fireCd>0)return;fireCd=.42;const o=O.clone().addScaledVector(dir,2.4*petSize()+.6);o.y-=.3;shoot('breath',o,dir.clone().multiplyScalar(26),3+S.pet.g*3,true);tone(240,.25,.16,'sawtooth',90)}
function moveRide(dt){
  const f=stick.on?stick.y:(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),s=stick.on?stick.x:(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0),u=(keys.Space?1:0)-(keys.ShiftLeft||keys.ShiftRight?1:0),sp=9+S.pet.g*4,k=1-Math.exp(-dt*3.5),cp=Math.cos(pitch);
  tmp.set((-Math.sin(yaw)*f*cp+Math.cos(yaw)*s)*sp,(f>0?Math.sin(pitch)*f*sp:0)+u*7,(-Math.cos(yaw)*f*cp-Math.sin(yaw)*s)*sp);vel.lerp(tmp,k);
  const n=Math.max(1,Math.ceil(vel.length()*dt/.2)),q=dt/n;ground=false;swim=false;glide=false;
  for(let i=0;i<n;i++){walk(vel.x*q,vel.z*q);P.y+=vel.y*q;if(hitWall(P.x,P.y,P.z)){P.y-=vel.y*q;if(hitWall(P.x,P.y,P.z))P.y+=.1;vel.y=0}}
  P.y=clamp(P.y,S.w===3?3:SEAY+.1,70);peak=P.y;hurtT=Math.max(0,hurtT-dt);
}
function stepPet(dt){
  fireCd-=dt;if(!pet0)return;const m=pet0,s=petSize(),p=m.g.position;S.pet.g=Math.min(1.35,S.pet.g+dt*.0004);m.g.scale.setScalar(s);m.cd-=dt;m.happy=(m.happy||0)-dt;
  if(ride){p.set(P.x,P.y-.25*s,P.z);m.g.rotation.y=yaw;m.g.rotation.x=clamp(vel.y*.03,-.35,.35);flap(m,.5,5);if(m.rest){m.rest=false;unplant(m)}m.legs.forEach(l=>l.rotation.x=1.1);return}
  m.g.rotation.x=0;const hungry=petFood(),px=p.x-P.x,pz=p.z-P.z,pl=Math.hypot(px,pz)||1,R9=hungry?1.75:1.9+s*1.6,ahead=(px*-Math.sin(yaw)+pz*-Math.cos(yaw))/pl,stay=hungry?pl<2.6&&pl>1.1&&ahead>.75:pl<R9+2.4&&pl>.9;if(hungry&&!S.done.petf){S.done.petf=1;log('تنينك رأى الطعام! اضغط الزر الأيمن عليه لتطعمه.')}
  const tx=stay?p.x:hungry?P.x-Math.sin(yaw)*R9:P.x+px/pl*R9,tz=stay?p.z:hungry?P.z-Math.cos(yaw)*R9:P.z+pz/pl*R9,d=Math.hypot(tx-p.x,tz-p.z);if(d>28)p.set(tx,P.y+4,tz);
  const k=1-Math.exp(-dt*(d>1.2?2.4:.6)),ox=p.x,oz=p.z;p.x+=(tx-p.x)*k;p.z+=(tz-p.z)*k;const [q,w]=toCell(p.x,p.z);m.idle=!hungry&&d<2.2&&Math.hypot(vel.x,vel.z)<.3&&!(m.happy>0)?(m.idle||0)+dt:0;const gy=m.idle>1.4?floorAt(p.x,p.z,p.y):-1,rest=gy>SEAY-.1&&P.y-gy<3;if(rest!==!!m.rest){m.rest=rest;if(!rest)unplant(m)}let y=rest?gy-.17*s:hungry?P.y+.75:P.y+.6+Math.sin(clock*2)*.2+(m.happy>0?Math.abs(Math.sin(clock*10))*.4:0);if(!rest&&get(q,Math.floor(y/H),w))y=(Math.floor(y/H)+1)*H+.4;p.y+=(y-p.y)*(1-Math.exp(-dt*4));
  let t=null;if(m.cd<=0){let bd=13;for(const o of mobs)if(KIND[o.kind].foe){const e=o.g.position.distanceTo(p);if(e<bd){bd=e;t=o}}if(t){m.cd=2.6;const o=p.clone();o.y+=1.6*s;const v=t.g.position.clone();v.y+=t.size*.5;shoot('fire',o,v.sub(o).normalize().multiplyScalar(17),1.5+S.pet.g*2,true)}else m.cd=.4}
  const mv=Math.hypot(p.x-ox,p.z-oz)>dt*.8,want=mv?Math.atan2(-(p.x-ox),-(p.z-oz)):Math.atan2(-(P.x-p.x),-(P.z-p.z)),df=Math.atan2(Math.sin(want-m.g.rotation.y),Math.cos(want-m.g.rotation.y));m.g.rotation.y+=df*Math.min(1,dt*5);flap(m,.6,s<.6?13:7);if(m.rest&&Math.abs(p.y-y)<.4)plant(m,s);else m.legs.forEach(l=>l.rotation.x=.9);
}
// ---------- Day and night ----------
let night=0;const K={dh:C('#3fb4d8'),dl:C('#ffe3c4'),eh:C('#8a6fc4'),el:C('#ff9d7a'),nh:C('#1c1a4e'),nl:C('#4b3f86')},c1=C(0),c2=C(0);
const DAY=390,NIGHT=.66;
function daylight(dt){
  if(mode==='play'||hosting()){S.time+=dt/DAY;if(S.time>=1){S.time-=1;S.day++;log('اليوم '+S.day);save()}}
  const Q=WK[S.w],t=Q?.3:S.time,isN=t>=NIGHT,a=isN?(t-NIGHT)/(1-NIGHT)*Math.PI:t/NIGHT*Math.PI,e=Math.sin(a);
  const was=night;night=isN?clamp(e*4.5):0;const dusk=isN?1-night:1-clamp(e*2.6);
  if(was<.5&&night>=.5&&mode==='play')log('جاء الليل. احذر من الزومبي!');
  c1.copy(K.dh).lerp(K.eh,dusk).lerp(K.nh,night);c2.copy(K.dl).lerp(K.el,dusk).lerp(K.nl,night);skyU.hi.value.copy(c1);skyU.lo.value.copy(c2);skyU.nt.value=night;skyU.du.value=Q?0:dusk*.95;skyU.tm.value=clock;skyU.rl.value=realOn&&!Q?1:0;skyU.rn.value=rainK;clouds.visible=!(realOn&&!Q);if(rainK>0&&!Q){const g=1-night*.75;skyU.hi.value.lerp(tc.setRGB(.42*g,.47*g,.53*g),rainK*.75);skyU.lo.value.lerp(tc.setRGB(.6*g,.64*g,.68*g),rainK*.75);c2.copy(skyU.lo.value)}
  if(Q){night=.85;c1.set(Q.hi);c2.set(Q.lo);skyU.hi.value.copy(c1);skyU.lo.value.copy(c2);skyU.nt.value=S.w===3?.8:S.w===SPACE?1:S.w===1?.3:0;if(S.w===SPACE)clouds.visible=false}if(flashT>0){skyU.hi.value.lerp(tc.set('#e8ecff'),flashT*3.5)}
  const sx=Math.cos(a)*.82,sy=Math.max(.14,e*.95),sd=skyU.sd.value.set(sx,Math.max(.03,e*.9),-.45).normalize();
  skyU.sc.value.set(isN?'#cfd4ff':'#ffd9a0');
  scene.fog.color.copy(c2).lerp(c1,.18);if(!Q)scene.fog.color.lerp(tc.set('#ff9a68'),dusk*.22);const und=wet(cam.position.x,cam.position.y,cam.position.z);scene.fog.near=und?1:FAR[gq]*.33;scene.fog.far=und?22:FAR[gq];if(und)scene.fog.color.set('#127f92').multiplyScalar(1-night*.5);$('water').style.opacity=und?.3:0;
  seaU.fc.value.copy(scene.fog.color);seaU.l.value=1-night*(REAL.on?.86:.55)-dusk*(REAL.on?.35:.1);
  hemi.color.set('#fff6ec').lerp(tc.set('#ffc3b0'),dusk).lerp(tc.set('#8f95e6'),night);hemi.groundColor.set(realOn?'#8d877a':'#c9a6b8').lerp(tc.set('#50427e'),night);hemi.intensity=.72-night*.1+night*worn('o')*.16;
  sun.color.set('#fff0d2').lerp(tc.set('#ffab7a'),dusk).lerp(tc.set('#a7b4ff'),night);sun.intensity=isN?.26*night:clamp(e*3,.12)*.62;
  if(Q){skyU.sc.value.set(Q.s);hemi.color.set(Q.h);hemi.groundColor.set(Q.g);hemi.intensity=Q.i;sun.color.set(Q.s);sun.intensity=Q.si;seaU.l.value=1;if(und&&S.w===1)scene.fog.color.set('#ff6a1f')}
  if(REAL.on){REAL.light(night,Q?0:dusk,sun,hemi,rainK,clock,scene.fog,und,Q);if(!Q){sun.intensity=isN?Math.max(.12,.3*night):clamp(e*3,.12)*.62;if(!und){seaU.fc.value.copy(scene.fog.color);skyU.hi.value.setRGB(.25,.45,.72).lerp(tc.setRGB(.3,.3,.5),dusk).lerp(tc.setRGB(.03,.05,.1),night);skyU.lo.value.copy(scene.fog.color)}}}
  const dk=boss&&boss.kind==='black'?darkT>0?1:.45:mood()&&darkT>0?.8:0;dkv+=(dk-dkv)*Math.min(1,dt*2);if(dkv>.01){scene.fog.near=mix(scene.fog.near,1.5,dkv);scene.fog.far=mix(scene.fog.far,17,dkv);scene.fog.color.lerp(tc.set('#12091f'),dkv);skyU.hi.value.lerp(tc,dkv);skyU.lo.value.lerp(tc,dkv);seaU.fc.value.copy(scene.fog.color);hemi.intensity*=1-dkv*.35;sun.intensity*=1-dkv*.6}
  deepLight();const g=SPAN[gq]*2/(gq>1?2048:1024)*4,tx=Math.round(cam.position.x/g)*g,ty=Math.round(cam.position.y/g)*g,tz=Math.round(cam.position.z/g)*g;sun.target.position.set(tx,ty,tz);sun.position.set(tx+sx*70,ty+Math.max(.32,sy)*70,tz-32);
  sky.position.copy(cam.position);clouds.scale.set(1.5,1,1.5);sea.position.x=cam.position.x;sea.position.z=cam.position.z;clouds.position.x=((clock*.7)%120)-60+cam.position.x+(cx(W/2,0)-cam.position.x)*.15;clouds.position.z=cam.position.z+(cz(D/2)-cam.position.z)*.15;if(Q)clouds.material.color.set(Q.c);else clouds.material.color.set('#ffffff').lerp(tc.set('#ffc6b8'),dusk*.8).lerp(tc.set('#5f58a6'),night);
  seaU.t.value=clock;seaU.cp.value.copy(cam.position);windU.value=clock;eyeU.value.copy(cam.position);
}
let dkv=0,lampT=0;
function lampLights(dt){lampT-=dt;if(lampT<0){lampT=.25;const l=[...lights.values()].map(p=>[(p[0]-P.x)**2+(p[1]-P.y)**2+(p[2]-P.z)**2,p]).sort((a,b)=>a[0]-b[0]);lamps.forEach((q,i)=>{const o=l[i];if(o){q.position.set(o[1][0],o[1][1]+.55,o[1][2]);q.userData.on=1}else q.userData.on=0})}
  lamps.forEach((q,i)=>q.intensity=q.userData.on?(.25+night*1.05)*(still?1:1+Math.sin(clock*7+i*2)*.05):0)}
// ---------- Tool shapes: every material has its own shape. One flat outline makes both the picture and the solid thing in your hand ----------
// outlines stand on the handle, which runs up from (0,8); each part is [points, colour 0 main, 1 light, 2 dark, 3 wood, 4 gold]
const TSH=(()=>{const arc=(n,f)=>Array.from({length:n+1},(_,i)=>f(i/n*2-1)).flat(),
 cres=(R,t,a,y0,x0=0)=>[...arc(12,q=>[x0+Math.sin(q*a)*R,y0-Math.cos(q*a)*R]),...arc(12,q=>{const r=R-t*Math.cos(q*1.45);return[x0-Math.sin(q*a)*r,y0-Math.cos(q*a)*r]})],
 side=(R,t,a,x0,y0,d=1)=>{const c=cres(R,t,a,0),o=[];for(let i=0;i<c.length;i+=2)o.push(x0-c[i+1]*d,y0+c[i]);return o},
 star=(x,y,R,k=5)=>Array.from({length:k*2},(_,i)=>{const r=i%2?R*.45:R,a=i*Math.PI/k;return[x+Math.sin(a)*r,y-Math.cos(a)*r]}).flat(),mir=p=>p.map((v,i)=>i%2?v:-v),two=(p,c)=>[[p,c],[mir(p),c]],gem=(x,y,w,h)=>[x,y-h,x+w,y,x,y+h,x-w,y],hx=(x,y,r)=>star(x,y,r,3).map((v,i)=>v),box4=(x,y,w,h)=>[x-w,y-h,x+w,y-h,x+w,y+h,x-w,y+h],
 pole=(t,c=3,w=3)=>[[-w,8,-w,t,w,t,w,8],c],grid=n=>{const o=[[box4(0,-54,25,17),2]],g=46/n,h=30/n;for(let i=0;i<n;i++)for(let j=0;j<n;j++)o.push([box4(-23+g*(i+.5),-69+h*(j+.5),g*.4,h*.4),(i+j)%2]);return o},hilt=(w,c=4)=>[[[-3,10,-3,-12,3,-12,3,10],3],[box4(0,11,5,4),c],[[-w,-10,-w+3,-16,w-3,-16,w,-10],c]];
 const limb=(R,t,a,x=-18,y=-34)=>[side(R,t,a,x,y),0],str=(x,h,y=-34)=>[box4(x,y,1.1,h),1];
 return{bow:[,[limb(36,11,1.15),str(-3,31),...[-1,1].map(q=>[[0,-34+q*26,16,-34+q*40,-6,-34+q*36],1]),[box4(14,-34,5,8),2]],[limb(37,9,1.1),str(-1.5,31),[gem(-1,-67,6,10),1],[gem(-1,-1,6,10),1],[gem(17,-34,7,13),1]],[[[-4,-68,8,-60,4,-50,20,-44,14,-34,20,-24,4,-18,8,-8,-4,0,0,-10,-4,-20,8,-27,4,-34,8,-41,-4,-48,0,-58],0],str(-4,34),[box4(13,-34,4,7),2]],[limb(40,8,1.25,-22),[side(30,6,1.2,-10,-34),1],str(-9,37),[box4(16,-34,4,7),2]],[limb(36,10,1.15),str(-3,31),...[-22,-10,10,22].map(q=>[[15-Math.abs(q)*.25,-34+q-4,27-Math.abs(q)*.5,-34+q*1.15,15-Math.abs(q)*.25,-34+q+4],1]),[box4(14,-34,5,7),2]],[limb(37,12,1.15),str(-3,32),[star(-2,-68,10),1],[star(-2,0,10),1],[star(17,-34,10),1]]],
 hammer:[,[pole(-50),[box4(0,-58,24,12),0],[[-24,-70,-14,-84,-7,-72,0,-88,7,-72,14,-84,24,-70],1],[box4(0,-50,24,3),2]],[pole(-50),[gem(-20,-58,15,16),0],[gem(20,-58,15,16),0],[box4(0,-58,14,11),2]],[pole(-50),[[-30,-68,-6,-72,26,-64,32,-52,8,-46,-26,-50],0],[box4(0,-58,5,14),2]],[pole(-50),[star(0,-58,25,8),0],[star(0,-58,12,8),2]],[pole(-50),[box4(0,-58,19,13),0],...two([19,-70,32,-64,19,-58],1),...two([19,-58,32,-52,19,-46],1),...[-10,0,10].map(x=>[[x-5,-71,x,-82,x+5,-71],1])],[pole(-50,2),[box4(0,-58,18,12),0],[star(-23,-58,14),1],[star(23,-58,14),1],[box4(0,-58,4,12),2]]],
 pick:[,[pole(-62),[cres(30,9,1.05,-31),0]],[pole(-60),[[-31,-46,-24,-62,24,-62,31,-46,22,-50,-22,-50],0],[box4(0,-57,8,8),1]],[pole(-58),...two([-4,-58,-14,-70,-37,-44,-14,-52],0),...two([-14,-70,-37,-44,-18,-60],1),[gem(0,-60,8,11),1]],[pole(-62),[cres(33,17,1.35,-30),0],[star(0,-55,9),1],...two(star(-30,-28,6),1)],[pole(-64),[cres(34,10,1.15,-32),0],[cres(23,8,1.2,-27),1],[gem(0,-64,7,12),1]],[pole(-64,2),[cres(33,13,1.2,-32),0],...two(star(-32,-26,10),1),[star(0,-60,12),1]],[pole(-62,2),[cres(36,16,1.45,-28),0],[cres(27,5,1.25,-26),1],...two([-14,-58,-24,-76,-6,-62],0),[gem(0,-58,7,10),1]],[pole(-40),...grid(3)],[pole(-40,2),...grid(4)],[pole(-62),[cres(32,8,1.1,-32),2],...[-11,0,11].map(x=>[box4(x,-57,5,15),0]),[box4(0,-57,17,4),4],[star(8,-78,7),1]]],
 axe:[,[pole(-62),[[0,-60,18,-66,24,-40,0,-42],0]],[pole(-60),[[-9,-60,20,-64,28,-50,20,-34,-9,-40],0],[[20,-64,28,-50,20,-34,17,-50],1]],[pole(-58),[[0,-56,16,-72,32,-50,18,-28,0,-42],0],[[0,-56,16,-72,20,-50,0,-46],1]],[pole(-62),[[0,-56,16,-54,16,-44,0,-42],2],[side(24,12,1.35,4,-49),0],[star(-6,-50,8),1]],[pole(-66),...two([0,-54,22,-70,32,-50,22,-30,0,-44],0),...two([22,-70,32,-50,22,-30,25,-50],1),[gem(0,-50,7,12),1]],[pole(-64,2),[side(25,12,1.35,4,-49),0],[side(25,12,1.35,-4,-49,-1),0],[star(0,-50,13),1]],[pole(-58,2),[[0,-58,18,-58,18,-42,0,-42],2],[side(31,17,1.5,0,-48),0],[side(25,4,1.3,0,-48),1],[[-5,-58,0,-82,5,-58],1],[[-3,-54,-22,-50,-3,-44],0]]],
 spear:[,[pole(-60),[[0,-80,8,-58,-8,-58],0]],[pole(-58),[[0,-82,10,-68,6,-54,-6,-54,-10,-68],0],[[0,-82,10,-68,0,-54],1]],[pole(-52),[[0,-86,9,-64,0,-48,-9,-64],0],[[0,-86,0,-48,-9,-64],1],...two([5,-56,18,-70,9,-50],0)],[pole(-58),[[0,-84,5,-72,5,-54,-5,-54,-5,-72],0],...two([5,-54,18,-56,20,-76,12,-64,5,-62],0),[box4(0,-54,9,4),1]],[pole(-54),[[0,-86,13,-66,5,-52,-5,-52,-13,-66],0],[[0,-80,7,-66,0,-56,-7,-66],1],...two([6,-52,22,-58,8,-44],0)],[pole(-54,2),[[0,-88,8,-64,-8,-64],0],[star(0,-58,17),0],[star(0,-58,8),1]]],
 sword:[,[...hilt(12,3),[[-5,-16,-5,-64,0,-72,5,-64,5,-16],0]],[...hilt(14,2),[[-7,-16,-9,-60,0,-74,9,-60,7,-16],0],[[-1.5,-18,-1.5,-60,1.5,-60,1.5,-18],1]],[...hilt(14),[[-6,-16,-10,-30,-6,-36,-11,-50,-5,-56,0,-78,7,-58,5,-46,11,-38,6,-30,8,-16],0],[[0,-78,-5,-56,-6,-36,0,-18],1]],[...hilt(13),[[-5,-16,-7,-40,-2,-60,14,-76,10,-56,7,-38,6,-16],0],[[-5,-16,-7,-40,-2,-60,14,-76,2,-56,-2,-38,-2,-16],1]],[...hilt(16),[[-7,-16,-7,-54,-13,-60,0,-80,13,-60,7,-54,7,-16],0],[gem(0,-60,5,12),1],[[-2,-18,-2,-46,2,-46,2,-18],1],[gem(0,-13,5,6),1]],[...hilt(17,0),[[-6,-16,-9,-44,-6,-62,0,-82,6,-62,9,-44,6,-16],0],[star(0,-46,11),1],[star(0,-68,6),1],[star(0,-13,8),1]],[...hilt(17,1),[[-7,-16,-12,-28,-6,-38,-13,-50,-5,-60,-8,-72,3,-84,6,-66,12,-56,5,-46,13,-34,7,-26,8,-16],0],[[-1,-18,-4,-34,1,-48,-1,-66,4,-48,0,-34,3,-18],1]]],
 shovel:[,[pole(-50),[[-10,-50,-11,-70,0,-78,11,-70,10,-50],0]],[pole(-50),[[-13,-50,-13,-74,13,-74,13,-50],0],[[-13,-74,13,-74,13,-70,-13,-70],1]],[pole(-50),[[-8,-48,-14,-62,0,-84,14,-62,8,-48],0],[[0,-48,0,-84,-14,-62,-8,-48],1]],[pole(-50),[[0,-46,-14,-54,-16,-66,-9,-76,0,-70,9,-76,16,-66,14,-54],0],[star(0,-62,7),1]],[pole(-50),[[-16,-48,-16,-66,-8,-76,0,-84,8,-76,16,-66,16,-48],0],[gem(0,-64,7,11),1]],[pole(-50,2),[[-12,-48,-15,-66,0,-86,15,-66,12,-48],0],[star(0,-63,10),1]],[pole(-48,2),[[-18,-46,-15,-58,-20,-70,-8,-74,0,-86,8,-74,20,-70,15,-58,18,-46],0],[cres(12,6,1.3,-56),1]]]}})();
// every power has its own colours and its own sign on the tool
const ESH={0:[,4,3,5,7,2,6],sword:[,7,3,5,4,2,6],spear:[,4,3,5,1,2,6],bow:[,1,2,3,4,5,6],hammer:[,1,2,3,4,5,6]},ESG=[,[0,-1.4,.5,-.6,.9,.1,.6,.9,0,1.1,-.6,.9,-.9,.1,-.4,-.4],[0,-1.3,.3,-.5,1.1,-.65,.6,0,1.1,.65,.3,.5,0,1.3,-.3,.5,-1.1,.65,-.6,0,-1.1,-.65,-.3,-.5],[.3,-1.4,-.8,.2,-.05,.2,-.3,1.4,.8,-.3,.05,-.3],[-1.1,-.2,0,-.9,1,-.5,1.1,.3,.5,.9,-.2,.7,.4,.4,.5,-.1,0,-.4],[0,-1.3,.8,-.3,.5,.7,0,1.2,-.5,.7,-.8,-.3],[0,-1.3,.35,-.4,1.25,-.4,.5,.2,.8,1.1,0,.55,-.8,1.1,-.5,.2,-1.25,-.4,-.35,-.4]];
for(const t of['pick','axe','sword','spear','shovel','hammer','bow'])for(let e=1;e<7;e++){const y={pick:-60,axe:-50,sword:-34,spear:-50,shovel:-60,hammer:-58,bow:-34}[t],x={bow:14}[t]||0,r={sword:7,spear:6,bow:8}[t]||9;TSH[t][10+e]=[...TSH[t][(ESH[t]||ESH[0])[e]],[ESG[e].map((v,i)=>i%2?y+v*(r+3):x+v*(r+3)),2],[ESG[e].map((v,i)=>i%2?y+v*r:x+v*r),1]]}
const TP=[,['#e2a566','#ffd9a0','#a5605b'],['#9aa3d2','#d5dbf5','#59607a'],['#27c3d0','#a8f7f4','#137f8c'],['#ffc22e','#fff0a0','#c98512'],['#6fa9f0','#d9efff','#3f7fd8'],['#6ff5c2','#ff7ae0','#241738'],['#5b2fa8','#7dfff0','#1d1030'],['#ffb52e','#fff4e6','#59607a'],['#b48cff','#7dfff0','#3a2b55'],['#ff5a4f','#ffe27a','#3d4352'],['#ff5a1f','#ffe27a','#8f1f12'],['#6fc4ff','#ffffff','#2b5fb8'],['#ffcf24','#ffffff','#4a3aa8'],['#7fe8cf','#ffffff','#23786c'],['#4fae45','#ff9ccb','#234a24'],['#ff6fd0','#9dffdc','#5a3fd0']];
const TOOLS={vpick:['pick',7],vaxe:['axe',7],vshovel:['shovel',7],vsword:['sword',7],pick3x:['pick',8],pick4x:['pick',9],tntpick:['pick',10]},shapeOf=k=>I[k]?.el?[I[k].ty,10+I[k].el]:Object.hasOwn(TOOLS,k)?TOOLS[k]:null;
const tGeo={},tMat={};
function toolMesh(g,[t,l]){const key=t+l,c=[...TP[l],'#8e4f50','#ffc22e'],o=tGeo[key]||(tGeo[key]=TSH[t][l].map(([p,q],i)=>{const sh=new THREE.Shape();for(let j=0;j<p.length;j+=2)sh[j?'lineTo':'moveTo'](p[j],-p[j+1]);const z=q===3||p.length===8&&p[1]===8?5:6+i*1.3,e=new THREE.ExtrudeGeometry(sh,{depth:z,bevelEnabled:false});e.translate(0,0,-z/2);e.scale(.0118,.0118,.0118);return[e,q]}));
  const w=new THREE.Group();for(const[e,q]of o){const k=q?c[q]:'t'+l,m=q?tMat[k]||(tMat[k]=lam(c[q])):TM[l]||(TM[l]=met(c[0],.35,{metalness:.4,emissive:new THREE.Color(c[0]).multiplyScalar(.22)}));w.add(new THREE.Mesh(e,m))}
  if(t==='sword'){w.position.y=-.16;w.scale.setScalar(1.05)}else{w.position.y=t==='spear'?-.2:t==='bow'?-.4:-.28;w.rotation.y=.35;if(t==='spear')w.scale.setScalar(1.25);g.rotation.set(-.35,.15,-.12)}g.add(w)}
function toolPic(g,[t,l]){const c=[...TP[l],'#a5605b','#ffc93c'];g.save();g.translate(17,69);g.rotate(.76);g.scale(.93,.93);if(t==='sword')g.translate(0,-3);if(t==='bow')g.translate(-3,-1);for(const[p,q]of TSH[t][l]){g.fillStyle=c[q];g.strokeStyle='#3a1f3d55';g.lineWidth=1.5;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.closePath();g.fill();g.stroke()}g.restore()}
const VGLOW=basic(0xb48cff),ringG=new THREE.TorusGeometry(1,.1,6,20);
// ---------- Held object ----------
const hand=new THREE.Group();cam.add(hand);let handKey='?';
const cellGeo={};function blockGeo(c){if(cellGeo[c])return cellGeo[c];const o=blank();pushCell(o,c,0,-H/2,0,1,()=>1,()=>1);return cellGeo[c]=toGeo(o)}
const TM=[,lam(0xe2a566),met(0x9aa3d2,.55,{metalness:.35}),frosty(0x6ff0ea,{emissive:0x0a5560}),met(0xffc22e,.22,{emissive:0x3a2200}),frosty(0x9fd0ff,{emissive:0x12305c,metalness:.45,roughness:.05}),met(0x7dffcb,.15,{emissive:0x2a8f6c,metalness:.5})],WOOD=lam(0x8e4f50);
function heldMesh(k){if(REAL.on){const g=REAL.held(base(k),I[base(k)]);if(g.userData.tool)g.rotation.set(-.35,.15,-.12);return g}if(I[k]?.pw){const g=heldMesh(I[k].base),c=C(POWER[I[k].pw].c);for(let i=0;i<I[k].pl;i++){const o=add(g,shard[1],new THREE.MeshBasicMaterial({color:c}),Math.cos(i*2.1)*.13,.12+i*.16,Math.sin(i*2.1)*.13,.032);o.castShadow=false}return g}const g=new THREE.Group(),it=I[k];if(!it){const m=add(g,new THREE.SphereGeometry(1,12,10),lam(0xffcfae),0,-.02,.1,.085,.085,.26);m.castShadow=false;return g}
  if(it.block===23){const b=bedModel();b.scale.setScalar(.42);b.rotation.y=.9;b.position.y=-.1;g.add(b)}
  else if(it.block>=33){const b=it.block===DOOR?doorModel(false):it.block===CHEST?chestModel():flowerModel();b.scale.setScalar(it.block===DOOR?.15:.42);b.rotation.y=.6;b.position.y=-.2;g.add(b)}
  else if(it.block){const m=new THREE.Mesh(blockGeo(it.block),mats[it.block===GLASS?1:0]);m.scale.setScalar(.36);m.rotation.set(.1,.4,0);g.add(m)}
  else if(shapeOf(k))toolMesh(g,shapeOf(k));
  else if(it.tool){const m=TM[it.lv]||TM[3];if(it.sw)swordMesh(g,m);else if(it.mod)modMesh(k,g);else add(g,new THREE.CylinderGeometry(1,1,1,6),WOOD,0,.05,0,.028,it.tool==='spear'?1.1:.7,.028);
    if(k==='blade'){g.clear();const b=add(g,cone,M.ink2,0,.45,0,.1,1.1,.04);add(g,cone,M.mag,0,.45,-.01,.05,.95,.05);add(g,hexs,M.gold,0,-.12,0,.16,.07,.08);add(g,rod,M.ink,0,-.3,0,.035,.3,.035)}
    else if(k==='hammer'){g.clear();add(g,rod,WOOD,0,.05,0,.035,.9,.035);const b=add(g,hexs,M.ice,0,.5,0,.2,.5,.2);b.rotation.x=Math.PI/2;for(const z of[-.24,.24])add(g,hexs,M.blue,0,.5,z,.23,.08,.23).rotation.x=Math.PI/2}
    else if(k==='maul'){g.clear();add(g,rod,WOOD,0,.05,0,.04,1,.04);add(g,box,M.brass,0,.55,0,.3,.28,.5);for(const z of[-.28,.28])add(g,box,M.iron,0,.55,z,.36,.34,.08);add(g,hexs,M.ember,0,.55,0,.1,.34,.1)}
    else if(k==='gloves'){g.clear();add(g,sph,M.glove,0,.1,-.05,.17,.17,.2);add(g,rod,M.stripe,0,.05,.14,.12,.12,.12)}
    else if(it.tool==='bow'){g.clear();const b=new THREE.Mesh(bowGeo,WOOD);b.scale.setScalar(.42);b.rotation.y=Math.PI/2;g.add(b);add(g,cone,TM[2],0,0,-.3,.03,.07,.03).rotation.x=-Math.PI/2}
    if(it.tool==='axe'&&!it.mod){const b=add(g,hexs,m,0,.33,-.1,.17,.05,.17);b.rotation.z=Math.PI/2}
    if(it.tool==='pick'&&!it.mod&&k!=='hammer'&&k!=='maul')for(const s of[-1,1]){const b=add(g,cone,m,0,.36,s*.15,.055,.34,.055);b.rotation.x=s*1.85}
    if(it.tool==='spear'&&!it.sw&&k!=='blade'&&k!=='gloves')add(g,cone,m,0,.74,0,.08,.36,.05);if(it.tool!=='bow'&&!it.mod)g.rotation.set(-.35,.15,-.12)}
  else if(k==='laptop'){const o=laptop(g,0,-.05,0,.3);o.rotation.set(.25,.15,0)}
  else if(it.mod&&!it.set)modMesh(k,g);
  else if(k==='arrow')g.add(arrowMesh());
  else if(k==='boat'){const q=boatMesh().g;q.scale.setScalar(.075);q.rotation.y=.9;q.position.y=-.05;g.add(q)}
  else if(k==='glider'){add(g,cone,lam(0xff86a4),0,.25,0,.3,.2,.3);add(g,new THREE.CylinderGeometry(1,1,1,6),WOOD,0,0,0,.02,.5,.02)}
  else if(k.endsWith('apple')){const c={gapple:0xffc22e,oapple:0xff7ae0}[k],m=met(c,.25,{metalness:.4,emissive:new THREE.Color(c).multiplyScalar(.25)});add(g,sph,m,-.045,0,0,.12,.14,.13);add(g,sph,m,.045,0,0,.12,.14,.13);add(g,rod,WOOD,0,.17,0,.014,.1,.014);add(g,sph,M.leaf,.06,.19,0,.07,.025,.04).rotation.z=.4;if(k==='oapple'){const r=add(g,new THREE.TorusGeometry(1,.1,6,20),M.gold,0,0,0,.2);r.rotation.x=1.25}}
  else{const col={gold:0xffc22e,diamond:0x9fd0ff,star:0x7dffcb,amber:0xffab2e,crystal:0x6ff0ea,dust:0x8a5bd0,berry:0xc81e5a,meat:0xd9707a,chop:0xe08a86,steak:0x8a4a2c,grill:0xa05c34,roast:0x8c1a3c,honey:0xffc02e,milk:0xffffff,wool:0xf3eaff,cheese:0xffd23f,pie:0xe2a566,tea:0x7bdcae,cloak:0x261638,armor:0x8fd8ff,charm:0xdfe6ff,egg:0xff5a5f,fireheart:0xff7a2f,iceheart:0x58c7ff,core:0x7dfff0,boulder:0x9a6a5a,rope:0xff7f6b}[k];add(g,['crystal','amber','gold','diamond','star'].includes(k)||k.endsWith('heart')?new THREE.OctahedronGeometry(1):k==='pie'||k==='tea'||k==='honey'||k==='milk'?hexs:sph,lam(col),0,0,0,.14,k==='pie'?.1:.15,.14)}
  g.traverse(o=>{o.castShadow=false});return g}
const canopy=new THREE.Mesh(new THREE.ConeGeometry(1.5,.6,6,1,true),lam(0xff86a4,{side:THREE.DoubleSide}));canopy.position.set(0,1.25,-.5);canopy.visible=false;cam.add(canopy);
function stepHand(dt){const k=S.bar[S.sel]||'';if(k!==handKey){handKey=k;hand.clear();hand.add(heldMesh(k));if(REAL.on)REAL.arm(hand,k,I[k]);eq=1}eq=Math.max(0,eq-dt*5);swing=Math.max(0,swing-dt*5);const s=Math.sin(swing*Math.PI),a=cam.aspect<1?.24:.46;hand.position.set(a-s*.13,-.36-eq*.3+Math.abs(Math.sin(bob*.5))*.018-s*.03,-.78-s*.12);hand.rotation.set(-s*.8,0,s*.2);kick=Math.max(0,kick-dt*7);hand.position.z+=kick*.12;hand.rotation.x+=kick*.3;const zi=I[k],z0=zi&&(zi.zoom||zi.gun&&zi.gun.zoom);if(!z0||mode!=='play')zoomed=false;fx.zoom=zoomed?z0:0;hand.visible=!view3&&!ride&&!boatOn()&&!(hoss&&carOf(hoss.look)&&(!I[S.bar[S.sel]]||I[S.bar[S.sel]].mod==='cars'))&&shield<.5&&mode!=='menu'&&mode!=='load'&&!zoomed;drawPull()}
let eq=0;
// ---------- Icons ----------
const icons={};
function icon(k){
  if(I[k].pw){if(!icons[k]){const c=icons[k]=document.createElement('canvas'),n=c.width=c.height=PIC.N,g=c.getContext('2d');g.scale(n/84,n/84);const q=POWER[I[k].pw].c,r=g.createRadialGradient(42,42,10,42,42,42);r.addColorStop(0,q+'ee');r.addColorStop(.6,q+'77');r.addColorStop(1,q+'00');g.fillStyle=r;g.fillRect(0,0,84,84);g.drawImage(icon(I[k].base),5,5,74,74);for(let i=0;i<I[k].pl;i++)for(const[f,R]of[['#2b1438',13],['#ffffff',9.5],[q,7.5]]){const x=14+i*19;g.fillStyle=f;g.beginPath();for(let j=0;j<8;j++){const a=j*Math.PI/4,s=j%2?R*.5:R;g.lineTo(x+Math.cos(a)*s,70+Math.sin(a)*s)}g.fill()}}return PIC.copy(icons[k])}
  // the realistic look shows photos of the ground and the furniture; tools, food and gems keep the clear drawings
  if(!icons[k]&&REAL.on&&I[k].block){const p=REAL.icon(base(k),I[base(k)]);if(p){PIC.sheet();icons[k]=PIC.finish(p,2)||p}}
  if(!icons[k]){const g=PIC.sheet(),it=I[k];
    if(it.block===23){const f=(c,p)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.fill()};f('#8e4f50',[4,24,12,18,12,70,4,70]);f('#8e4f50',[72,44,80,44,80,74,72,74]);f('#a5605b',[8,50,76,54,76,66,8,62]);f('#fff4e6',[12,40,74,44,74,56,12,52]);f('#ffffff',[13,30,30,30,32,42,13,42]);f('#ff6f61',[32,37,76,42,76,60,32,54]);f('#ffc93c',[32,37,40,38,40,55,32,54])}
    else if(it.block>=33){const f=(c,p)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.fill()},hx=(c,x,y,R)=>{g.fillStyle=c;g.beginPath();for(let i=0;i<6;i++)g.lineTo(x+Math.cos(i*1.0472)*R,y+Math.sin(i*1.0472)*R);g.fill()};
      if(it.block===DOOR){f('#8e4f50',[12,82,12,22,26,4,58,4,72,22,72,82]);f('#23958c',[18,82,18,25,29,10,41,10,41,82]);f('#2bb0a4',[43,82,43,10,55,10,66,25,66,82]);hx('#ffe59a',30,34,8);hx('#ffe59a',54,34,8);hx('#ffc22e',37,56,4);hx('#ffc22e',47,56,4)}
      else if(it.block===CHEST){f('#c98a4e',[8,42,76,42,70,76,14,76]);f('#a5605b',[8,42,76,42,75,50,9,50]);f('#ff6f61',[6,40,16,18,42,8,68,18,78,40]);f('#ff9a8c',[16,18,42,8,68,18,42,24]);hx('#ffc22e',42,44,10);hx('#8e4f50',42,44,4)}
      else{for(const [x,y,a] of[[14,34,-1],[70,34,1],[24,20,-.5],[60,20,.5]]){g.fillStyle='#b48cff';g.beginPath();g.ellipse(x,y,9,18,a,0,7);g.fill()}f('#56447e',[30,52,54,52,60,80,24,80]);f('#7d5bd6',[14,40,70,40,58,56,26,56]);g.fillStyle='#fff3b0';g.beginPath();g.ellipse(42,40,26,8,0,0,7);g.fill();hx('#7dfff0',42,18,7)}}
    else if(it.block){const b=it.block,rad=38,s=.42,X=42,Y=24,h=36,pt=i=>[X+Math.cos(i*Math.PI/3)*rad,Y+Math.sin(i*Math.PI/3)*rad*s*1.2],tl=q=>{const n=b*2+q-2;return[n%AT*T,(n/AT|0)*T]};
      for(let i=0;i<3;i++){const A=pt(i),E=pt(i+1),[u,v]=tl(1);g.save();g.beginPath();g.moveTo(...A);g.lineTo(...E);g.lineTo(E[0],E[1]+h);g.lineTo(A[0],A[1]+h);g.clip();g.transform((A[0]-E[0])/200,(A[1]-E[1])/200,0,h/200,E[0],E[1]);g.drawImage(atlas,u+28,v+28,200,200,0,0,200,200);g.fillStyle=`rgba(42,12,56,${[.5,.28,.08][i]})`;g.fillRect(0,0,200,200);g.restore()}
      const [u,v]=tl(0);g.save();g.beginPath();for(let i=0;i<6;i++)g.lineTo(...pt(i));g.clip();g.translate(X,Y);g.scale(1,s*1.2);g.rotate(Math.PI/6);g.drawImage(atlas,u+26,v+26,204,204,-39,-39,78,78);g.fillStyle='#ffffff2e';g.fillRect(-60,-60,120,120);g.restore()}
    else{g.lineCap='round';g.lineJoin='round';const m=['','#e2a566','#9aa3d2','#6ff0ea','#ffc22e','#8cc4ff','#6ff5c2'][it.lv||0],poly=(f,p)=>{g.fillStyle=f;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(p[i],p[i+1]);g.fill()},circ=(f,x,y,r)=>{g.fillStyle=f;g.beginPath();g.arc(x,y,r,0,7);g.fill()};
      if(PIC.draw(k,it,g));
      else if(shapeOf(k))toolPic(g,shapeOf(k));
      else if(it.mod&&!it.set)modIcon(k,g,poly,circ);
      else if(it.sw){poly('#8e4f50',[8,70,22,56,28,62,14,76]);poly('#ffc93c',[16,46,40,70,34,74,12,52]);poly(m,[22,50,66,8,78,6,76,18,34,62]);poly('#ffffff88',[26,52,68,11,76,7,30,56])}
      else if(k in COOK&&k!=='berry'||k==='steak'||k==='grill'){const c=k in COOK;g.fillStyle=c?'#b8404e':'#5f2f1a';g.beginPath();g.ellipse(44,44,32,24,-.35,0,7);g.fill();g.fillStyle=c?'#e88a90':'#9a5a34';g.beginPath();g.ellipse(42,41,26,18,-.35,0,7);g.fill();if(!c){g.strokeStyle='#5f2f1a';g.lineWidth=4;for(let i=-1;i<2;i++){g.beginPath();g.moveTo(30+i*12,52);g.lineTo(42+i*12,30);g.stroke()}}circ('#fff4e6',k==='chop'||k==='grill'?18:52,k==='chop'||k==='grill'?58:36,k==='chop'||k==='grill'?10:6)}
      else if(k==='boat'){poly('#8e5a30',[6,44,80,38,70,64,58,72,26,72,14,62]);poly('#b87742',[6,42,82,36,76,54,10,56]);poly('#fff4e6',[4,38,84,31,84,38,5,45]);poly('#e2a566',[30,12,35,10,54,72,49,74]);poly('#fff4e6',[48,66,57,63,64,82,54,84])}
      else if(k==='blade'){poly('#261638',[74,6,40,58,28,48]);poly('#ff3f9e',[70,12,40,50,34,45]);g.strokeStyle='#ffc94a';g.lineWidth=7;g.beginPath();g.moveTo(20,44);g.lineTo(44,66);g.moveTo(28,60);g.lineTo(14,74);g.stroke()}
      else if(k==='hammer'){g.strokeStyle='#a5605b';g.lineWidth=8;g.beginPath();g.moveTo(18,72);g.lineTo(52,34);g.stroke();poly('#2f6fe0',[26,18,42,4,78,40,62,56]);poly('#a9e0fb',[32,18,42,10,72,40,62,50])}
      else if(k==='maul'){g.strokeStyle='#a5605b';g.lineWidth=9;g.beginPath();g.moveTo(16,74);g.lineTo(52,36);g.stroke();poly('#3d4352',[20,22,44,2,80,40,58,60]);poly('#e0a24a',[30,24,46,10,72,38,58,50]);circ('#ff8a2e',51,30,7)}
      else if(k==='gloves'){for(const [x,y] of[[30,34],[56,46]]){circ('#d99a12',x,y,21);circ('#ffd23f',x-2,y-3,18);circ('#ffd23f',x-15,y+4,8);poly('#2d2f6b',[x-11,y+15,x+13,y+15,x+11,y+27,x-9,y+27])}}
      else if(k==='core'){poly('#2b3a8f',[42,2,62,18,46,26]);poly('#ffb52e',[78,34,70,60,58,44]);poly('#19a7a0',[12,24,28,30,10,54]);poly('#2b3a8f',[24,64,44,70,30,82]);poly('#19a7a0',[42,20,62,42,42,66,22,42]);poly('#c8fffa',[42,28,54,42,42,56,30,42])}
      else if(k==='laptop'){poly('#aab4c8',[16,14,68,14,68,54,16,54]);poly('#0b3b2c',[21,19,63,19,63,49,21,49]);g.fillStyle='#3dffa0';for(let i=0;i<4;i++)g.fillRect(26,23+i*6,[26,18,30,14][i],3);poly('#8d98ae',[16,56,68,56,78,72,6,72]);poly('#5c667c',[24,59,60,59,64,66,20,66])}
      else if(k==='rope'){for(let i=0;i<4;i++){g.strokeStyle=i%2?'#ffb09c':'#ff7f6b';g.lineWidth=8;g.beginPath();g.ellipse(42,30+i*8,27-i,12,0,0,7);g.stroke()}g.strokeStyle='#e0604c';g.lineWidth=7;g.beginPath();g.moveTo(62,56);g.quadraticCurveTo(80,66,66,77);g.stroke()}
      else if(k==='boulder'){poly('#6f483e',[24,8,58,6,78,30,72,64,44,80,14,68,6,36]);poly('#b9806c',[24,8,58,6,62,34,36,44,10,36]);poly('#5fd3c8',[48,46,60,42,62,58,52,64]);poly('#5fd3c8',[24,50,34,52,30,64])}
      else if(k==='cloak'){poly('#261638',[42,8,64,22,76,76,58,68,42,78,26,68,8,76,20,22]);poly('#ff3f9e',[42,8,56,18,42,28,28,18])}
      else if(k==='armor'){poly('#2f6fe0',[14,12,32,20,52,20,70,12,72,46,42,78,12,46]);poly('#c4ecff',[26,28,58,28,58,46,42,62,26,46])}
      else if(k==='gold'){poly('#c98512',[10,58,22,34,62,34,74,58,66,68,18,68]);poly('#ffd34d',[22,34,62,34,70,54,14,54]);poly('#fff0a0',[28,38,48,38,46,44,25,44])}
      else if(k==='diamond'){poly('#3f7fd8',[8,32,24,12,60,12,76,32,42,76]);poly('#a9d8ff',[8,32,24,12,42,32,42,76]);poly('#ffffff',[24,12,60,12,42,32]);poly('#6fa9f0',[60,12,76,32,42,32])}
      else if(k==='star'){for(const [c,R] of[['#ff7ae0',40],['#7dffcb',29],['#ffffff',15]]){g.fillStyle=c;g.beginPath();for(let j=0;j<12;j++){const a=j*Math.PI/6-Math.PI/2,q=j%2?R*.36:R;g.lineTo(42+Math.cos(a)*q,42+Math.sin(a)*q)}g.fill()}}
      else if(k==='egg'){g.fillStyle='#ff5a5f';g.beginPath();g.ellipse(42,44,26,35,0,0,7);g.fill();for(const [x,y] of[[42,20],[28,34],[56,34],[42,46],[25,58],[59,58],[42,70]]){g.fillStyle=y%4?'#ffd24a':'#fff4e6';g.beginPath();for(let i=0;i<6;i++)g.lineTo(x+Math.cos(i*1.047)*8,y+Math.sin(i*1.047)*8);g.fill()}}
      else if(it.wear&&it.set){const [a,b]=[,['#c98a4e','#ff9db4'],['#e88a14','#ffe59a'],['#19b5c4','#c8fbf9'],['#e6a012','#fff0a0'],['#5a9be8','#eaf6ff'],['#241738','#7dffcb'],['#5b2fa8','#7dfff0']][it.set];
        if(it.wear==='head'){poly(a,[14,66,14,36,28,16,56,16,70,36,70,66,56,66,56,48,28,48,28,66]);poly(b,[36,2,48,2,52,40,42,46,32,40]);if(it.set===7)poly(b,[14,40,0,8,26,20]),poly(b,[70,40,84,8,58,20])}
        if(it.wear==='chest'){poly(a,[8,16,28,10,36,20,48,20,56,10,76,16,72,36,64,36,64,74,20,74,20,36,12,36]);poly(b,[42,28,56,36,56,54,42,62,28,54,28,36])}
        if(it.wear==='feet'){for(const x of[6,46]){poly(a,[x+4,14,x+24,14,x+24,48,x+32,58,x+32,70,x+4,70]);poly(b,[x+4,14,x+24,14,x+24,24,x+4,24])}}}
      else if(k.endsWith('apple')){const[a,b,d]={gapple:['#f0a81c','#fff0a0','#b87208'],oapple:['#e23fb4','#ffd3f3','#8d1f8f']}[k];if(k==='oapple'){g.fillStyle='#ffe27a';g.beginPath();for(let i=0;i<20;i++){const q=i*Math.PI/10,r=i%2?30:41;g.lineTo(42+Math.cos(q)*r,44+Math.sin(q)*r)}g.fill()}circ(d,31,50,21);circ(d,53,50,21);circ(a,31,47,20);circ(a,53,47,20);circ(a,42,54,20);g.fillStyle=b;g.beginPath();g.ellipse(25,40,6,9,.5,0,7);g.fill();poly('#8e4f50',[39,32,40,12,46,10,45,32]);poly('#38b89a',[46,20,60,8,72,12,62,24]);if(k==='oapple'){g.fillStyle='#fff';g.beginPath();for(let i=0;i<10;i++){const q=i*Math.PI/5-Math.PI/2,r=i%2?5:12;g.lineTo(44+Math.cos(q)*r,52+Math.sin(q)*r)}g.fill()}}
      else if(k==='charm'){circ('#5b6fd6',42,42,34);circ('#dfe6ff',42,42,27);circ('#5b6fd6',53,36,21);circ('#ffffff',28,30,4);circ('#ffffff',56,40,5)}
      else if(k==='fireheart'||k==='iceheart'){const q=k==='fireheart'?['#d63a12','#ffb03c']:['#1f6fd0','#c4ecff'];poly(q[0],[42,78,8,38,14,14,32,10,42,22,52,10,70,14,76,38]);poly(q[1],[42,60,24,38,30,24,42,36,54,24,60,38])}
      else if(k==='bow'){g.strokeStyle='#a5605b';g.lineWidth=8;g.beginPath();g.arc(28,42,34,-1.25,1.25);g.stroke();g.strokeStyle='#fff4e6';g.lineWidth=3;g.beginPath();g.moveTo(39,10);g.lineTo(39,74);g.stroke()}
      else if(k==='arrow'){g.strokeStyle='#a5605b';g.lineWidth=6;g.beginPath();g.moveTo(18,66);g.lineTo(58,26);g.stroke();poly('#9aa3d2',[52,20,74,10,64,32]);poly('#ff86a4',[8,62,22,76,30,62,22,54])}
      else if(it.tool){g.strokeStyle='#a5605b';g.lineWidth=8;g.beginPath();g.moveTo(18,70);g.lineTo(60,24);g.stroke();g.strokeStyle='#fff8';
        if(it.lv===6){g.strokeStyle='#241738';g.beginPath();g.moveTo(18,70);g.lineTo(60,24);g.stroke();circ('#ff7ae0',20,68,7)}if(it.tool==='axe')poly(m,[42,20,58,6,78,20,76,44,60,46]);if(it.tool==='spear')poly(m,[48,26,76,6,62,38]);
        if(it.tool==='pick'){g.strokeStyle=m;g.lineWidth=11;g.beginPath();g.moveTo(26,14);g.quadraticCurveTo(66,10,72,58);g.stroke()}}
      else if(k==='amber'||k==='crystal'){const [a,b]=k==='amber'?['#ffab2e','#ffe59a']:['#19b5c4','#a8f7f4'];poly(a,[42,6,68,34,54,76,30,76,16,34]);poly(b,[42,6,42,76,30,76,16,34])}
      else if(k==='dust'){[[30,50,15],[54,54,13],[42,32,12],[62,30,6]].forEach(q=>circ('#8a5bd0',...q));[[28,46,4],[56,50,4],[42,28,4]].forEach(q=>circ('#ffe27a',...q))}
      else if(k==='berry'||k==='roast'){const a=k==='berry'?'#e0286a':'#a03a2e';circ(a,28,50,17);circ(a,56,52,17);circ(a,42,30,16);[[24,45],[52,47],[38,25]].forEach(q=>circ('#ffb3c9',...q,5));poly('#38b89a',[42,16,58,4,62,16])}
      else if(k==='honey'||k==='tea'){const a=k==='honey'?'#ffb52e':'#5fd6a8';poly('#fff4e6',[20,26,64,26,72,48,64,76,20,76,12,48]);poly(a,[22,38,62,38,66,50,60,70,24,70,18,50]);poly('#b0503c',[18,12,66,12,66,24,18,24])}
      else if(k==='milk'){poly('#b9d9ff',[30,8,54,8,54,24,66,38,66,78,18,78,18,38,30,24]);poly('#ffffff',[24,42,60,42,60,72,24,72]);poly('#ff6f61',[28,4,56,4,56,14,28,14]);circ('#6b3f52',36,58,7);circ('#6b3f52',50,52,5)}
      else if(k==='wool'){for(const[x,y,q]of[[26,48,17],[56,50,18],[40,34,18],[42,60,16],[58,32,11]])circ('#d9c9f5',x,y+3,q);for(const[x,y,q]of[[26,46,16],[56,48,17],[40,32,17],[42,56,15],[58,30,10]])circ('#fdf6ff',x,y,q)}
      else if(k==='cheese'){poly('#e0a012',[6,46,78,46,78,70,6,70]);poly('#ffd23f',[6,46,60,16,78,46]);circ('#c9860c',24,58,5);circ('#c9860c',52,60,6);circ('#e0a012',56,36,5)}
      else if(k==='pie'){poly('#c98a4e',[8,42,76,42,64,68,20,68]);g.fillStyle='#ffd18a';g.beginPath();g.ellipse(42,40,34,17,0,0,7);g.fill();circ('#e0286a',30,38,6);circ('#e0286a',52,38,6);circ('#e0286a',42,30,5)}
      else{g.strokeStyle='#a5605b';g.lineWidth=5;g.beginPath();g.moveTo(42,30);g.lineTo(42,78);g.stroke();poly('#ff86a4',[42,6,80,42,4,42]);poly('#ffc93c',[42,6,56,42,28,42])}}
    icons[k]=PIC.finish(PIC.raw,it.block&&it.block<33&&it.block!==23?1:0)}
  return PIC.copy(icons[k])}
let warmQ=null;function warm(){if(!warmQ)warmQ=Object.keys(I).filter(k=>!I[k].pw&&(I[k].block===undefined||B[I[k].block]));for(let k;k=warmQ.pop();)if(!icons[k]&&okItem(k)&&!(REAL.on&&I[k].block)){icon(k);break}if(warmQ.length)setTimeout(warm,90)}setTimeout(warm,6000);
// ---------- Interface ----------
let xhK='',tab='الكل',ui=1,shown='',lastK='',infoK='';
function info(k){infoK=k;const el=$('info');el.replaceChildren();if(!k||!I[k]){const i=document.createElement('i');i.textContent=say4('مرّر الفأرة على أي غرض لتعرف ما هو وكيف تستخدمه.');el.append(i);return}const b=document.createElement('b'),p=document.createElement('span');b.textContent=I[k].n;p.textContent=about(k);el.append(icon(k),b,p);if(chestI===null&&!bloom&&(S.free||S.bag[k]>0&&!richK(k))){if(touch){const t=document.createElement('button');t.className='toss';t.textContent='ارمِه';t.onclick=()=>toss(k);el.append(t)}else p.textContent+=' (Q: ترميه)'}}
// health is a heart and energy is a spark. The row fills from its own start side, so a half keeps that side
const SIGN=(d,c,hi)=>f=>`<svg viewBox="0 0 24 24"><path d="${d}" fill="#3a1f3d" stroke="#2b1438" stroke-width="3.200" stroke-linejoin="round"/><path d="${d}" fill="#6d4f74"/>${f>0?`<g${f<1?' style="clip-path:inset(0 0 0 50%)"':''}><path d="${d}" fill="${c[1]}"/><path d="${hi}" fill="${c[0]}"/></g>`:''}</svg>`,
 HEARTD='M12 21C5 16 2 12 2 8C2 4.500 4.500 2.500 7.200 2.500C9.500 2.500 11.200 3.800 12 5.600C12.800 3.800 14.500 2.500 16.800 2.500C19.500 2.500 22 4.500 22 8C22 12 19 16 12 21Z',HEARTH='M12 18.500C6.500 14.500 4 11.500 4 8C4 5.800 5.500 4.500 7.300 4.500C9.500 4.500 11 6 12 8.500C13 6 14.500 4.500 16.700 4.500C18 4.500 19 5.200 19.500 6.200C17 7.500 13 13 12 18.500Z',
 LEAF=SIGN(HEARTD,['#ff6f8f','#d92f5c'],HEARTH),XHEART=SIGN(HEARTD,['#ffe27a','#eba018'],HEARTH),DROP=SIGN('M14.500 1.500L4 13.500H10.500L8.500 22.500L20 9.500H13.200Z',['#ffe57a','#f0a012'],'M13 4.500L6.500 12H12L11 17L16.500 11H11.500Z');
function slots(el,click){el.replaceChildren(...S.bar.map((k,i)=>{const b=document.createElement(click?'button':'div');b.className='slot'+(i===S.sel?' on':'');if(k){const ic=icon(k);if(k==='charm'&&sealed())ic.style.opacity=.25;b.append(ic);const n=has(k);if(!S.free&&!richK(k)&&(n>1||I[k].block)){const t=document.createElement('b');t.textContent=n;b.append(t)}}if(click){b.setAttribute('aria-label','خانة '+(i+1)+(k?' '+I[k].n:' فارغة'));b.onclick=()=>{S.sel=i;ui=1}}return b}))}
function draw(){
  $('hp').hidden=$('en').hidden=!!S.free;
  touchDraw();
  {const x=S.free?null:S.xh,q=x?Math.ceil(x.n*2)+'|'+x.m+'|'+Math.ceil(x.t):'';if(q!==xhK){xhK=q;$('xh').hidden=!x;if(x)$('xh').innerHTML=Array.from({length:Math.ceil(x.m)},(_,i)=>XHEART(clamp(Math.ceil(x.n*2)/2-i))).join('')+'<b>'+(x.t/60|0)+':'+String(x.t%60|0).padStart(2,'0')+'</b>'}}
  const key=Math.ceil(S.hp*2)+'|'+Math.ceil(S.en*2)+'|'+HM();
  if(key!==shown){shown=key;$('hp').innerHTML=Array.from({length:HM()},(_,i)=>LEAF(clamp(Math.ceil(S.hp*2)/2-i))).join('');$('en').innerHTML=Array.from({length:10},(_,i)=>DROP(clamp(Math.ceil(S.en*2)/2-i))).join('')}
  if(!ui)return;ui=0;
  while(!guest()&&!S.free&&S.task<TASKS.length-1&&TASKS[S.task][1]()){S.task++;if(mode==='play'||mode==='bag')[523,659,784].forEach((f,i)=>tone(f,.3,.1,'triangle',f,i*.1))}
  $('taskt').textContent=guest()?mineW()?'أنت في عالمك مع أصدقائك':'أنت في عالم '+(S.org?S.org.o:net.mates.get(net.hid)?.n||'صديقك')+'. ابنوا وقاتلوا معًا!':S.free?(touch?'ابنِ ما تريد! اضغط زر القفز مرتين لتطير.':'ابنِ ما تريد! اضغط Space مرتين لتطير.'):say4(TASKS[S.task][0]);$('day').textContent='اليوم '+S.day;$('seedn').textContent='\u2066'+S.got.length+' / '+S.seedN+'\u2069';
  slots($('bar'));const k=S.bar[S.sel];$('name').textContent=k?I[k].n:'';if(k!==lastK){lastK=k;const u=document.createElement('p');u.id='use';u.textContent=k&&(I[k].act||USE[k])?about(k):'';$('use').replaceWith(u);if(quick)setTimeout(()=>{if(u.isConnected)u.textContent=''},7000)}const gd=Math.round(guard()*100);$('guard').textContent=gd?'الحماية '+gd+'%':'';if(mode==='bag')(chestI!==null?drawChest:bloom?drawFlower:drawBag)();
}
function near(id){const [a,b]=toCell(P.x,P.z),y=Math.floor(P.y/H);let f=false;disc(clamp(a,8,W-9),clamp(b,8,D-9),5,(x,z)=>{for(let q=y-3;q<y+5;q++)if(get(x,q,z)===id)f=true});return f}
const NN=k=>k==='star'?'المعدن الأسطوري':k==='petal'?'بتلات':I[k].n;
function drawBag(){
  slots($('bagbar'),true);const st=[1,near(21),near(22)];$('near').textContent=(st[1]?'الطاولة قريبة. ':'')+(st[2]?'الموقد قريب.':'')||'بعض الأشياء تحتاج طاولة الصنع أو الموقد قربك.';
  const hint=(b,k)=>{b.onmouseenter=b.onfocus=()=>info(k)};
  $('wear').replaceChildren(...Object.keys(SLOTN).map(p=>{const k=S.wear[p],b=document.createElement('button'),t=document.createElement('span');t.textContent=k?I[k].n:SLOTN[p]+': فارغ';if(k){b.append(icon(k));b.onclick=()=>dress(k);hint(b,k)}else{b.disabled=true;const e=icon(p==='back'?'cloak':p+'2');e.className='ghost';b.append(e)}b.append(t);return b}));$('wearn').textContent='ما تلبسه · الحماية '+Math.round(guard()*100)+'%';
  const it=S.free?[...Object.keys(I).filter(k=>!I[k].pw&&!/^b(24|3[4-8])$/.test(k)&&(I[k].block===undefined||B[I[k].block])&&okItem(k)),...Object.keys(S.bag).filter(k=>I[k].pw)]:[...Object.keys(S.bag).filter(k=>!richK(k)),...richAll()];$('bag').replaceChildren(...it.map(k=>{const b=document.createElement('button'),t=document.createElement('span'),on=I[k].wear&&S.wear[I[k].wear]===k;t.textContent=I[k].n+(I[k].wear?on?' (تلبسه)':'':S.free||richK(k)?'':' × '+S.bag[k]);if(on)b.className='on';b.append(icon(k),t);hint(b,k);b.onclick=()=>{info(k);if(I[k].wear)return dress(k);const o=S.bar.indexOf(k);if(o>=0)S.bar[o]=S.bar[S.sel];S.bar[S.sel]=k;ui=1;tone(500,.06,.08)};return b}));info(infoK);
  if(!it.length)$('bag').textContent='الحقيبة فارغة. ابدأ بجمع الخشب.';
  const L=REC.filter(q=>okItem(q[0])&&(S.free||!richK(q[0]))).map(([o,n,q,s])=>({o,n,q,s,ok:Object.keys(q).every(k=>has(k)>=q[k])&&(!s||st[s])}));const kind=o=>I[o].wear?'دروع':I[o].tool==='spear'||I[o].tool==='bow'||I[o].gun||['arrow','ammo','vbow'].includes(o)||I[o].mod==='bombs'?'أسلحة':I[o].eat?'طعام':I[o].tool||I[o].mod||['glider','charm'].includes(o)?'أدوات':I[o].eat?'طعام':'بناء';
  $('tabs').replaceChildren(...['الكل','أسلحة','أدوات','دروع','طعام','بناء'].map(n=>{const b=document.createElement('button');b.textContent=n;const ti={'الكل':'b39','أسلحة':'sword3','أدوات':'pick3','دروع':'chest3','طعام':'berry','بناء':'b6'}[n];b.prepend(icon(ti));b.setAttribute('aria-pressed',n===tab);b.onclick=()=>{tab=n;ui=1};return b}));
  if(tab!=='الكل')for(let i=L.length;i--;)if(kind(L[i].o)!==tab)L.splice(i,1);L.sort((a,b)=>b.ok-a.ok);
  $('rec').replaceChildren(...L.map(r=>{const b=document.createElement('button'),d=document.createElement('span'),t=document.createElement('span'),m=document.createElement('small'),e=document.createElement('em');t.textContent=I[r.o].n+(r.n>1?' × '+r.n:'');m.textContent=Object.keys(r.q).map(k=>NN(k)+' '+'\u2066'+has(k)+' / '+r.q[k]+'\u2069').join('، ');d.append(t,m);e.textContent=r.s&&!st[r.s]?(r.s===1?'قرب الطاولة':'قرب الموقد'):r.ok?'اصنع':'';b.append(icon(r.o),d,e);b.setAttribute('aria-disabled',!r.ok);hint(b,r.o);b.onclick=()=>{if(!r.ok)return;for(const k in r.q)take(k,r.q[k]);give(r.o,r.n);S.done[r.o]=1;tone(440,.1,.14,'triangle',660);tone(880,.2,.08,'sine',880,.1)};return b}));
}
function log(t){if(ghosting)return;if(inMob)ev('l',t);const d=document.createElement('div');d.textContent=say4(t);$('log').append(d);while($('log').children.length>5)$('log').firstChild.remove();setTimeout(()=>d.remove(),3300)}
const dg=$('dial').getContext('2d');let dialT=0;
function dial(dt){dialT-=dt;if(dialT>0)return;dialT=.5;const g=dg,t=S.time,hexa=r=>{g.beginPath();for(let i=0;i<6;i++)g.lineTo(Math.cos(i*1.0472+.5236)*r,Math.sin(i*1.0472+.5236)*r);g.closePath()};g.clearRect(0,0,96,96);g.save();g.translate(48,48);g.save();hexa(44);const q=g.createLinearGradient(0,-44,0,30);night>.5?(q.addColorStop(0,'#171344'),q.addColorStop(1,'#4b3f9a')):(q.addColorStop(0,'#2b9bd0'),q.addColorStop(1,'#a8e9f5'));g.fillStyle=q;g.fill();g.clip();
  const n=t>=NIGHT,a=Math.PI*(1-(n?(t-NIGHT)/(1-NIGHT):t/NIGHT)),x=Math.cos(a)*28,y=18-Math.sin(a)*34,c=(f,X,Y,r)=>{g.fillStyle=f;g.beginPath();g.arc(X,Y,r,0,7);g.fill()};
  if(n){for(const[X,Y,r]of[[-24,-18,2],[4,-30,1.6],[26,-12,2],[-6,-6,1.5]])c('#fff6c8',X,Y,r);c('#e6e6ff33',x,y,17);c('#eceaff',x,y,12);c('#bdb8e6',x-4,y-3,3);c('#bdb8e6',x+4,y+4,2.5);c('#bdb8e6',x+4,y-5,1.7)}
  else{g.strokeStyle='#ffd84a';g.lineWidth=4;g.lineCap='round';g.beginPath();for(let i=0;i<8;i++){const b=i*Math.PI/4;g.moveTo(x+Math.cos(b)*15,y+Math.sin(b)*15);g.lineTo(x+Math.cos(b)*19,y+Math.sin(b)*19)}g.stroke();c('#f0a012',x,y,12);c('#ffe27a',x-1,y-1,10)}
  c(n?'#1d5a5c':'#1d8f78',-26,52,32);c(n?'#257a72':'#35c094',22,56,34);g.restore();hexa(44);g.strokeStyle='#2b1438';g.lineWidth=7;g.lineJoin='round';g.stroke();hexa(44);g.strokeStyle='#ffe3c2';g.lineWidth=2.5;g.stroke();g.restore()}
// ---------- Input ----------
let drag=false,everLocked=false,dragging=null,fullAsked=false;
// ---- touch: a stick for the left thumb, looking and buttons for the right
let touch=matchMedia('(pointer:coarse)').matches&&!matchMedia('(any-pointer:fine)').matches||navigator.maxTouchPoints>1&&/iPad|iPhone|Android|Macintosh/.test(navigator.userAgent)&&!matchMedia('(any-pointer:fine)').matches;
const showTouch=()=>document.body.classList.toggle('touch',touch);showTouch();
addEventListener('pointerdown',e=>{if(e.pointerType==='touch'&&!touch){touch=drag=true;showTouch()}},true);
{const held=new Map(),aimTouch=(e,k=1)=>{const o=held.get(e.pointerId);if(!o)return;look((e.clientX-o.x)*k,(e.clientY-o.y)*k);o.x=e.clientX;o.y=e.clientY},grab=(el,down,move,up)=>{el.addEventListener('touchstart',e=>{if(e.cancelable)e.preventDefault()},{passive:false});const end=e=>{if(!held.has(e.pointerId))return;held.delete(e.pointerId);el.classList.remove('down');up?.(e)};el.addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'||mode!=='play')return;e.preventDefault();e.stopPropagation();try{el.setPointerCapture(e.pointerId)}catch(x){}held.set(e.pointerId,{x:e.clientX,y:e.clientY});el.classList.add('down');down?.(e)});el.addEventListener('pointermove',e=>{if(held.has(e.pointerId)&&mode==='play')move?.(e)});el.addEventListener('pointerup',end);el.addEventListener('pointercancel',end);el.addEventListener('lostpointercapture',end)};
 grab(cv,null,e=>aimTouch(e,2.1));
 const S0=$('stick'),kn=$('knob'),mv=e=>{const r=S0.getBoundingClientRect(),m=r.width*.36;let x=e.clientX-r.left-r.width/2,y=e.clientY-r.top-r.height/2;const l=Math.hypot(x,y),k=l>m?m/l:1;kn.style.transform=`translate(${x*k}px,${y*k}px)`;x=x*k/m;y=y*k/m;const d=Math.hypot(x,y);stick.on=d>.18;stick.x=stick.on?x:0;stick.y=stick.on?-y:0;if(!ride&&!fly)keys.ShiftLeft=l>m*1.35&&y<-.5};
 const drop=()=>{stick.on=false;stick.x=stick.y=0;if(!ride&&!fly)keys.ShiftLeft=false;kn.style.transform=''};grab(S0,mv,mv,drop);
 grab($('tHit'),()=>{btn=1;aim();strike()},e=>aimTouch(e,2.1),()=>{if(btn===1)btn=0});
 grab($('tUse'),()=>{btn=2;rT=0;shOk=false;tapAct=null;aim();cool=0;use();if(tapAct){tapAct();tapAct=null;shOk=false}},e=>aimTouch(e,2.1),()=>{if(btn===2)btn=0});
 grab($('tJump'),()=>{keys.Space=true;tapSky()},e=>aimTouch(e,2.1),()=>{keys.Space=false});
 grab($('tDown'),()=>{keys.ShiftLeft=true},null,()=>{keys.ShiftLeft=false});
 grab($('tShield'),()=>{keys.KeyC=true},e=>aimTouch(e,2.1),()=>{keys.KeyC=false});
 grab($('tRide'),()=>mount());grab($('tHorse'),()=>whistle());grab($('tToss'),()=>{keys.KeyQ=true;tossHeld()},null,()=>{keys.KeyQ=false});grab($('tBag'),()=>openBag());grab($('tMenu'),()=>pause());grab($('tAsk'),()=>openAsk());grab($('tSay'),()=>openSay());grab($('tCam'),()=>{S.tp=!S.tp;view3=S.tp});
 $('bar').addEventListener('pointerdown',e=>{if(e.pointerType==='mouse'||mode!=='play')return;e.preventDefault();const i=[...$('bar').children].indexOf(e.target.closest('.slot'));if(i>=0){S.sel=i;ui=1}});
 for(const n of['gesturestart','dblclick'])document.addEventListener(n,e=>e.preventDefault(),{passive:false});
 $('hud').addEventListener('touchmove',e=>e.preventDefault(),{passive:false});cv.addEventListener('touchstart',e=>e.preventDefault(),{passive:false});
}
let tKey='';function touchDraw(){if(!touch||mode!=='play')return;const k=[HC()?1:0,S.pet&&(S.pet.g>=GROWN||ride)?1:0,ride||fly||S.w===DEEP?1:0,!ride&&(crew||hoss||S.nag&&S.nag[3]===S.w)?1:0].join();if(k===tKey)return;tKey=k;$('tShield').hidden=!HC()||ride;$('tRide').hidden=!(S.pet&&(S.pet.g>=GROWN||ride));$('tHorse').hidden=ride||!(crew||hoss||S.nag&&S.nag[3]===S.w);$('tDown').hidden=!(ride||fly||S.w===DEEP);if(!ride&&!fly&&S.w!==DEEP)keys.ShiftLeft=false}
function play(){audio();seek();$('teamp').hidden=true;$('menu').hidden=true;$('bagp').hidden=true;$('hud').hidden=false;mode='play';ui=1;btn=0;shut();poorSay();
  if(touch){drag=true;if(!document.fullscreenElement&&!fullAsked){fullAsked=true;try{document.documentElement.requestFullscreen?.({navigationUI:'hide'})?.catch?.(()=>{})}catch(e){}}}if(drag)return;try{const p=cv.requestPointerLock();if(p&&p.catch)p.catch(lockFail)}catch(e){lockFail()}}
let failT=0;function lockFail(){if(Date.now()-failT<300)return;failT=Date.now();if(everLocked){pause();log('انتظر لحظة ثم اضغط مرة أخرى')}else{drag=true;log('اسحب بالفأرة لتنظر حولك')}}
document.addEventListener('pointerlockerror',lockFail);
document.addEventListener('pointerlockchange',()=>{if(document.pointerLockElement){everLocked=true;if(mode==='menu')document.exitPointerLock()}else if(mode==='play'&&!drag)pause()});
function pause(){shut();stick.on=false;stick.x=stick.y=0;for(const k in keys)keys[k]=false;btn=0;mode='menu';if(document.pointerLockElement)document.exitPointerLock();save();$('menu').hidden=false;$('hud').hidden=true;$('bagp').hidden=true;$('go').textContent='أكمل اللعب';$('btns').hidden=false}
function openBag(){stick.on=false;stick.x=stick.y=0;for(const k in keys)keys[k]=false;btn=0;mode='bag';$('bagp').hidden=false;ui=1;if(document.pointerLockElement)document.exitPointerLock();$('bagx').focus({preventScroll:true})}
addEventListener('keydown',e=>{
  if(e.target&&/^(INPUT|TEXTAREA)$/.test(e.target.tagName))return;if(net.invite&&!e.repeat&&(e.code==='KeyY'||e.code==='KeyN')){answer(e.code==='KeyY');return}
  if(e.code==='KeyM'&&!e.repeat){mute=!mute;if(out)out.gain.value=mute?0:.5;if(S)log(mute?'الصوت مغلق':'الصوت يعمل')}
  if(mode==='bag'){if(e.code==='KeyQ'&&!e.repeat&&chestI===null&&!bloom){toss(infoK);return}if(e.code==='Space'&&bloom&&bloom.on){e.preventDefault();if(!e.repeat)stopLight();return}if((e.code==='KeyE'||e.code==='Escape')&&!e.repeat){e.preventDefault();e.code==='KeyE'?play():pause()}return}
  if(mode!=='play')return;
  if(e.ctrlKey||e.metaKey){if(e.code!=='ControlLeft')e.preventDefault();return}
  if(e.code==='Escape'){pause();return}
  if(/^(Space|Arrow|Tab|Key[WASDE])/.test(e.code))e.preventDefault();
  keys[e.code]=true;if(e.repeat)return;
  if(e.code==='Space')tapSky();if(e.code==='KeyE'||e.code==='Tab')openBag();
  if(e.code==='KeyR')mount();if(e.code==='KeyH')whistle();if(e.code==='KeyQ')tossHeld();if(e.code==='KeyP'){openTeam();return}
  if(e.code==='KeyT'&&helpOn()){openAsk();return}if(e.code==='Enter'){e.preventDefault();openSay();return}if(e.code==='KeyG'){openMap();return}
  if(e.code==='KeyV'){S.tp=!S.tp;view3=S.tp}
  if(/^Digit[1-9]$/.test(e.code)){S.sel=+e.code[5]-1;ui=1}
});
addEventListener('keyup',e=>{keys[e.code]=false});
addEventListener('blur',()=>{for(const k in keys)keys[k]=false;btn=0;if(mode==='play')pause()});
addEventListener('beforeunload',save);addEventListener('wheel',e=>{if(mode==='play'){S.sel=(S.sel+(e.deltaY>0?1:8))%9;ui=1}},{passive:true});
function look(x,y){const k=.0023*(zoomed?.3:1);yaw-=x*k;pitch=clamp(pitch-y*k,-1.55,1.55)}
addEventListener('mousemove',e=>{if(mode!=='play')return;if(document.pointerLockElement){if(Math.abs(e.movementX)<400)look(e.movementX,e.movementY)}else if(drag&&dragging){const dx=e.clientX-dragging[0],dy=e.clientY-dragging[1];dragging=[e.clientX,e.clientY,dragging[2]+Math.abs(dx)+Math.abs(dy)];if(dragging[2]>6)btn=0;look(dx*1.6,dy*1.6)}});
cv.addEventListener('mousedown',e=>{if(mode!=='play')return;if(drag)dragging=[e.clientX,e.clientY,0];else if(!document.pointerLockElement)return;if(e.button===0){btn=1;aim();strike()}if(e.button===2){btn=2;rT=0;shOk=false;tapAct=null;aim();if(shieldable(S.bar[S.sel]))cool=0;use()}});
addEventListener('mouseup',()=>{if(btn===2&&tapAct&&rT<.22&&mode==='play')tapAct();tapAct=null;shOk=false;btn=0;dragging=null});
addEventListener('contextmenu',e=>e.preventDefault());
addEventListener('pagehide',save);document.addEventListener('visibilitychange',()=>{if(document.hidden){save();if(mode==='play')pause()}});
$('go').onclick=()=>!window.NOINTRO&&!worlds.length&&!net.room?openWorlds():play();$('bagx').onclick=play;
// ---------- Mods at work ----------
const okMods=l=>[...new Set((Array.isArray(l)?l:[]).filter(m=>typeof m==='string'&&Object.hasOwn(MODS,m)))];
let myMods=okMods(readJ('sudasia-mods')),newMods=[],gunT=0,kick=0,zoomed=false,pull=null,softT=0,dryT=0,rainOn=false,rainT=60,rainK=0;
const keepMods=()=>{try{localStorage.setItem('sudasia-mods',JSON.stringify(myMods))}catch(e){}};
// rich: the first thing of each mod goes to an empty place in the bar, once, and four places stay free for what you find.
// poor: what you do not own leaves the bar and the body
function modBar(){if(S.free)return;S.bar=S.bar.map(k=>k&&I[k].mod&&!has(k)?null:k);for(const p in S.wear){const k=S.wear[p];if(k&&I[k]&&I[k].mod&&!has(k))delete S.wear[p]}
  for(const m in MODS){const f='rb_'+m;if(!S.mr||!modOn(m)){delete S.done[f];continue}const k=Object.keys(MODS[m].kit||{})[0];if(!k||S.done[f])continue;S.done[f]=1;if(!S.bar.includes(k)&&S.bar.filter(b=>!b).length>4)S.bar[S.bar.lastIndexOf(null)]=k}handKey='?';ui=1}
const poorSay=()=>{if(S&&!S.free&&!S.mr&&!guest()&&S.mods.some(m=>MODS[m].kit)&&!S.done.poorSay){S.done.poorSay=1;log('وضع فقير: ابحث عن المواد واصنع أدوات المود من الحقيبة.');log('تريدها جاهزة؟ اختر «غني» من صفحة المودات.')}};
function setMods(l,r=S&&S.mr){if(!S||guest())return;const was=S.mods;S.mods=okMods(l);S.mr=r?1:0;if(!S.free)modBar();
  else for(const m of S.mods)if(!was.includes(m)&&MODS[m].kit){const k=Object.keys(MODS[m].kit)[0];if(!S.bar.includes(k))S.bar[{guns:6,bombs:5,tools:4,cars:7,util:8}[m]??3]=k}
  if(realOn!==modOn('real')){realLook(modOn('real'));dressWorld()}makePal();ui=1;tKey='';if(net.host)ev('md',S.mods.join(),S.mr)}
function dressWorld(){const Q=WK[S.w];if(!Q){seaU.ca.value.set(...(realOn?[.2,.46,.46]:[.33,.87,.82]));seaU.cb.value.set(...(realOn?[.02,.15,.25]:[.04,.5,.66]))}fx.fresh=true}
const LOOK0={dh:'#3fb4d8',dl:'#ffe3c4'},COL0={};
function realLook(on){if(on===realOn)return;realOn=on;realSheet(on);tex.needsUpdate=true;for(const k in icons)delete icons[k];for(const k in FUR)delete FUR[k];handKey=heroHeld='?';K.dh.set(on?'#3d78bd':LOOK0.dh);K.dl.set(on?'#cfe0ec':LOOK0.dl);
  lawnMat.color.setRGB(...(on?[1.15,.72,.36]:[1,1,1]));vmat.color.setRGB(...(on?[1.02,.86,.62]:[1,1,1]));
  const C1={1:['#5c7a38','#6b4e37'],2:['#6b4e37','#4d3826'],3:['#8a8a88','#6a6a68'],5:['#5a4230','#8a6a48'],7:['#4d7029','#6a913b'],8:['#7a8a30','#98a040'],9:['#355a20','#4d7029']};for(const k in C1){COL0[k]??=COL[k];COL[k]=on?C1[k]:COL0[k]}rainOn=false;rainK=0;rainT=50+Math.random()*60}
// ---- guns
const GLOWB=basic(0xffe9a0),STEEL=met(0x59607a,.35),DARK=lam(0x2f2b3d),TEALM=lam(0x17a398);
Object.assign(SHOT,{bullet:{mk:()=>{const g=new THREE.Group();const m=add(g,rod,GLOWB,0,0,0,.028,.5,.028);m.rotation.x=Math.PI/2;m.castShadow=false;return g},g:.5,r:.2,c:'#ffe27a',life:2},
 rocket:{mk:()=>{const g=new THREE.Group();add(g,rod,M.cap,0,0,0,.09,.5,.09).rotation.x=Math.PI/2;add(g,cone,M.gold,0,0,.36,.1,.24,.1).rotation.x=Math.PI/2;add(g,sph,M.hotc,0,0,-.32,.13);return g},g:1.2,r:.3,c:'#ff8a2e',life:4},
 bomb:{mk:()=>bombMesh('bomb',.24),g:13,r:.25,life:6},bigbomb:{mk:()=>bombMesh('bigbomb',.38),g:13,r:.35,life:6},icebomb:{mk:()=>bombMesh('icebomb',.24),g:13,r:.25,life:6},bounce:{mk:()=>bombMesh('bounce',.24),g:13,r:.2,life:6},firework:{mk:()=>bombMesh('firework',.2),g:-9,r:.05,life:1.25}});
Object.assign(SHOT,{laser:{mk:()=>{const g=new THREE.Group(),m=add(g,rod,basic(0xff4d6a),0,0,0,.035,1.3,.035);m.rotation.x=Math.PI/2;m.castShadow=false;return g},g:0,r:.25,c:'#ff4d6a',life:1.6,thru:1},icy:{mk:glowBall(M.white,0x58c7ff,.09),g:.5,r:.25,c:'#8fd8ff',life:2},flame:{mk:glowBall(M.glow,0xff6a1e,.09),g:-1.5,r:.5,c:'#ff8a2e',life:.55},
 plasma:{mk:glowBall(M.white,0x7dffcb,.2),g:0,r:.35,c:'#7dffcb',life:3},crush:{mk:glowBall(M.glow,0xff3f9e,.2),g:0,r:.4,c:'#ff3f9e',life:2.5}});
SHOT.spark={mk:glowBall(M.glow,0x7dffcb,.13),g:0,r:.35,c:'#ffe27a',life:1.5};
const BOOM={tnt:{r:3,d:10,dig:2,c:['#ff8a2e','#ffd24a','#5a5068']},plasma:{r:3.6,d:17,c:['#7dffcb','#ffffff','#58c7ff']},rocket:{r:3.2,d:20,dig:2,c:['#ff8a2e','#ffd24a','#ffffff']},bomb:{r:3.4,d:12,dig:2,c:['#ff8a2e','#ffd24a','#5a5068']},bigbomb:{r:6,d:26,dig:3,c:['#ff5a2a','#ffd24a','#ffffff']},icebomb:{r:5,d:2,ice:4,c:['#8fd8ff','#ffffff','#58c7ff']},bounce:{r:3.5,d:3,up:15,c:['#7dffcb','#ffe27a','#ffffff']},firework:{r:0,d:0,c:['#ff5fa2','#ffe27a','#7dffcb','#58c7ff','#ffffff']}};
function bombMesh(k,s){if(REAL.on){const r=REAL.bomb(k,s);if(r)return r}const g=new THREE.Group();if(k==='firework'){add(g,rod,M.mag,0,0,0,s*.5,s*2.4,s*.5);add(g,cone,M.gold,0,s*1.7,0,s*.7,s*1.2,s*.7);add(g,rod,M.wood,0,-s*2,0,.02,s*3,.02);return g}const m={bomb:DARK,bigbomb:M.cap,icebomb:M.ice,bounce:TEALM}[k];add(g,sph,m,0,0,0,s);add(g,rod,M.gold,0,0,0,s*1.03,s*.3,s*1.03);add(g,rod,STEEL,0,s,0,s*.3,s*.35,s*.3);add(g,rod,M.cream,s*.1,s*1.35,0,.02,s*.6,.02);add(g,sph,M.hotc,s*.1,s*1.7,0,s*.17);return g}
function fireGun(g){if(gunT>0||cool>.05&&!g.zoom)return;const n=g.use||1;if(has('ammo')<n){if(clock>dryT){dryT=clock+2;log('تحتاج طلقات. اصنعها من حجر وعنبر.');tone(900,.06,.1,'square',700)}return}take('ammo',n);gunT=g.cd;kick=1;
  const at0=O.clone().addScaledVector(dir,.7);at0.y-=.12;for(let i=0;i<g.n;i++){const v=dir.clone();v.x+=(Math.random()-.5)*g.s*2;v.y+=(Math.random()-.5)*g.s*2;v.z+=(Math.random()-.5)*g.s*2;shoot(g.k||'bullet',at0,v.normalize().multiplyScalar(g.v||38),g.d,true);const q=shots[shots.length-1];if(q){q.gun=1;q.bk=g.b;if(g.k)q.hide=q.t-1.6/(g.v||38);if(g.pw){q.pw=g.pw;q.pl=g.pl}}}
  pitch=clamp(pitch+(g.cd>.5?.02:.004),-1.55,1.55);if(g.k==='flame'){if(Math.random()<.5)puff(420+Math.random()*300,.16,.22);return}if(REAL.on&&(!g.k||g.k==='rocket'))REAL.muzzle(at0,dir,g.cd>.5);else if(g.cd>.2||Math.random()<.3)burst(at0.x+dir.x*.4,at0.y+dir.y*.4,at0.z+dir.z*.4,['#ffe27a','#ffffff'],3,.6);if(g.k==='laser'){tone(1500,.14,.1,'sawtooth',300);return}if(g.k==='icy'){tone(1250,.12,.12,'sine',2100);return}if(g.k==='plasma'||g.k==='crush'){tone(g.k==='crush'?90:420,.45,.28,'sawtooth',g.k==='crush'?38:90);puff(500,.3,.3);return}tone(g.cd>.5?150:230,.12,.2,'square',50);puff(g.cd>.5?700:1300,.14,.3)}
function lob(k){if(ride)return;const v=dir.clone().multiplyScalar(k==='firework'?7:14);v.y+=k==='firework'?5:3;const o=O.clone().addScaledVector(dir,.6);take(k,1);cool=.35;S.done.lob=1;shoot(k,o,v,2,true);tone(300,.14,.1,'triangle',520)}
// an explosion hurts monsters and breaks blocks, but never doors, chests, beds, lamps or the boss's floor
function boom(q,p){const b=BOOM[q.kind],R0=b.r;if(REAL.on)REAL.boom(q.kind==='plasma'?'bounce':q.kind,p,R0||4);else burst(p.x,p.y+.3,p.z,b.c,R0>4?60:36,R0>4?9:6);if(q.kind==='firework'){if(!REAL.on)for(let i=0;i<4;i++)burst(p.x+Math.random()*5-2.5,p.y+Math.random()*4,p.z+Math.random()*5-2.5,b.c,16,5);[660,880,1320].forEach((f,i)=>tone(f,.4,.1,'sine',f*1.5,i*.08));puff(1800,.4,.3);return}
  puff(b.ice?2600:160,.55,.6);tone(b.ice?900:75,.5,.35,b.ice?'sine':'sawtooth',b.ice?1500:32);const l=P.distanceTo(p);if(b.up&&l<R0+1&&mode==='play'&&!ride){vel.y=b.up;ground=false;softT=clock+4;P.y+=.05;peak=P.y}
  if(q.ghost)return;if(b.d)blast(p.x,p.y,p.z,R0,e=>b.d*(1-e/R0*.5));for(const m of[...mobs]){const K0=KIND[m.kind];if(!K0.foe)continue;const e=Math.max(0,m.g.position.distanceTo(p)-m.r);if(e<R0){if(b.ice){if(guest())ev('i',m.id,b.ice);freeze(m,b.ice)}wound(m,b.d*(1-e/R0*.5)*onBoss(q,K0),p.x,p.z)}}
  if(!b.dig||arena&&Math.hypot(p.x-arena.x,p.z-arena.z)<arena.r+3)return;const[a,c]=toCell(p.x,p.z),y0=Math.floor(p.y/H),lot={};if(a<4||c<4||a>W-5||c>D-5)return;disc(a,c,b.dig,(x,z,d)=>{for(let e=-b.dig;e<=b.dig;e++){const y=y0+e,t=y>0&&y<HT?get(x,y,z):0;if(!t||d*d+e*e>b.dig*b.dig+.6||t===24||t===32||t===21||t===22||LAMP[t]||MODEL(t)||shutOut(at(x,y,z)))continue;if(B[t].d)lot[B[t].d]=(lot[B[t].d]||0)+1;if(!S.w)S.grow=S.grow.filter(g=>g[0]!==at(x,y,z));setCell(x,y,z,0)}});for(const k in lot)give(k,lot[k])}
// ---- the six powers
const elT=[],elHit=e=>e===6?'jsnw'[Math.random()*4|0]:['','j','s','w','','n'][e],chill=(r,t)=>{let n=0;for(const m of[...mobs])if(KIND[m.kind].foe&&m.g.position.distanceTo(P)<r){n++;if(guest())ev('i',m.id,t);freeze(m,t);burst(m.g.position.x,m.g.position.y+m.size*.5,m.g.position.z,EL[2].c,6,2)}return n};
function aimFar(max){for(const m of rivals()){const t=rayMob({g:{position:m.p},size:TALL,r:.45},O,dir);if(t>0&&t<max)return[m.p.x,m.p.y,m.p.z]}for(const m of mobs){const t=rayMob(m,O,dir);if(t>0&&t<max)return[m.g.position.x,m.g.position.y,m.g.position.z]}for(let t=1;t<max;t+=.25){const x=O.x+dir.x*t,y=O.y+dir.y*t,z=O.z+dir.z*t,[a,b]=toCell(x,z);if(a<2||b<2||a>W-3||b>D-3)break;if(solid(a,Math.floor(y/H),b))return[x,y,z]}return null}
function strikeBolt(x,y,z){bolt(x,z,y);ev('eb',r2(x),r2(y),r2(z));for(const m of rivals())if(Math.hypot(m.p.x-x,m.p.z-z)<3.2&&Math.abs(m.p.y-y)<5)hurtMate(m,12);for(const m of[...mobs])if(KIND[m.kind].foe){const p=m.g.position;if(Math.hypot(p.x-x,p.z-z)<2.8+m.r&&Math.abs(p.y-y)<5)wound(m,12,x,z)}}
function elPower(e){if(ride)return;const w=(elT[e]||0)-clock;if(w>0){log('القوة تشحن: '+Math.ceil(w));return}const wait=[0,1.5,7,4,2.5,12,5][e];
  if(e===1){const o=O.clone().addScaledVector(dir,.9);shoot('heart',o,dir.clone().multiplyScalar(20),6,true);tone(260,.45,.22,'sawtooth',70)}
  if(e===2){const n=chill(8,3.5);for(let i=0;i<20;i++){const a=i*.314;burst(P.x+Math.cos(a)*4,P.y+.5,P.z+Math.sin(a)*4,EL[2].c,1,1.5)}tone(900,.5,.16,'sine',1500);puff(2600,.3,.2);if(!n)log('لا وحوش قريبة.')}
  if(e===3){const p=aimFar(32);if(!p){log('انظر إلى وحش أو إلى الأرض.');return}strikeBolt(...p)}
  if(e===4){if(hoss){log('انزل أولًا.');return}vel.set(dir.x*17,Math.max(7.5,dir.y*14+6),dir.z*17);ground=false;softT=clock+4;P.y+=.05;peak=P.y;burst(P.x,P.y+.2,P.z,EL[4].c,20,3);puff(700,.5,.3);tone(300,.35,.12,'sine',900)}
  if(e===5){S.hp=Math.min(HM(),S.hp+3);S.en=Math.min(10,S.en+1.5);ui=1;wave(P.x,P.y,P.z,5.5,4,0x5fd06a,true);burst(P.x,P.y+1,P.z,EL[5].c,24,3);[523,659].forEach((f,i)=>tone(f,.4,.12,'sine',f*1.2,i*.1))}
  if(e===6){const q=treasure();if(!q){log('لا يوجد ألماس أو ذهب قريب. ابحث في الجبال.')}else{const[a,y,b,c,l]=q,t=new V3(cx(a,b),(y+.5)*H,cz(b)),v=t.clone().sub(O),n=v.length();v.multiplyScalar(1/n);for(let i=1;i<14&&i*.8<n;i++)burst(O.x+v.x*i*.8,O.y-.3+v.y*i*.8,O.z+v.z*i*.8,[EL[6].c[i%4]],2,.3);log('أقرب '+{30:'ذهب',31:'ألماس',32:'معدن أسطوري'}[c]+': على بعد '+Math.round(l)+(v.y<-.35?'، إلى الأسفل.':v.y>.35?'، إلى الأعلى.':'.')+' اتبع الألوان!');EL[6].c.forEach((_,i)=>tone([523,659,784,1046][i],.3,.1,'sine',0||[523,659,784,1046][i],i*.08))}}
  elT[e]=clock+wait;cool=.35}
function treasure(){const[a,b]=toCell(P.x,P.z),y0=P.y/H;let best=null,bd=1e9;for(let z=Math.max(2,b-22);z<Math.min(D-2,b+23);z++)for(let x=Math.max(2,a-22);x<Math.min(W-2,a+23);x++)for(let y=1;y<HT;y++){const c=cells[at(x,y,z)];if(c<30||c>32)continue;const l=Math.hypot(cx(x,z)-P.x,(y-y0)*H,cz(z)-P.z),w=l*(c===30?1.5:1);if(w<bd){bd=w;best=[x,y,z,c,l]}}return best}
function elBow(e){if(has('arrow')<1){log('ليس معك سهام');return}take('arrow',1);cool=.55;const n=e===4?3:e===6?5:1;for(let i=0;i<n;i++){const v=dir.clone(),a=(i-(n-1)/2)*.07,x=v.x;v.x=x*Math.cos(a)-v.z*Math.sin(a);v.z=x*Math.sin(a)+v.z*Math.cos(a);shoot('arrow',O.clone().addScaledVector(dir,.6),v.multiplyScalar(28),n>1?4:6,true);const q=shots[shots.length-1],p=elHit(e);if(q&&p){q.pw=p;q.pl=2}}
  if(e===3&&clock>(elT[7]||0)){const p=aimFar(32);if(p){elT[7]=clock+2.5;strikeBolt(...p)}}burst(O.x+dir.x,O.y+dir.y-.2,O.z+dir.z,EL[e].c,6,1);tone(320,.12,.16,'triangle',120);puff(1800,.08,.1)}
// ---- void weapons
SHOT.vorb={mk:()=>{const g=new THREE.Group();add(g,sph,M.ink,0,0,0,.22);const r=add(g,ringG,VGLOW,0,0,0,.34);r.rotation.x=1;return g},g:0,r:.5,c:'#b48cff',life:3};
function voidShot(){if(power>0)return;power=.7;cool=.3;shoot('vorb',O.clone().addScaledVector(dir,.8),dir.clone().multiplyScalar(28),6,true);const q=shots[shots.length-1];if(q)q.dmg=11;tone(180,.35,.2,'sine',60);puff(500,.15,.2)}
// pulling is a blow from the far side, so a guest's pull reaches the host like any other blow
function voidPull(){if(power>0){log('السيف يستعد…');return}power=3.5;let n=0;blast(P.x,P.y+TALL/2,P.z,11,7);for(const m of[...mobs]){if(!KIND[m.kind].foe)continue;const p=m.g.position,l=p.distanceTo(P);if(l>11||l<.1)continue;n++;wound(m,7,p.x*2-P.x,p.z*2-P.z);burst(p.x,p.y+m.size*.5,p.z,['#b48cff','#7dfff0'],8,3)}for(let i=0;i<24;i++){const a=i*.262;burst(P.x+Math.cos(a)*3,P.y+.6,P.z+Math.sin(a)*3,['#b48cff','#241738'],1,2)}tone(90,.8,.3,'sine',260);puff(220,.6,.35);if(!n)log('لا وحوش قريبة.')}
// ---- hook, wand
const pullG=new THREE.BufferGeometry();pullG.setAttribute('position',new THREE.BufferAttribute(new Float32Array(6),3));const pullL=new THREE.Line(pullG,new THREE.LineBasicMaterial({color:0xffc93c}));pullL.frustumCulled=false;pullL.visible=false;scene.add(pullL);
function hookShot(){if(pull){pull=null;return}if(ride||hoss){log('انزل أولًا، ثم استخدم الخطّاف.');return}for(let t=1;t<34;t+=.12){const x=O.x+dir.x*t,y=O.y+dir.y*t,z=O.z+dir.z*t,[a,b]=toCell(x,z);if(a<3||b<3||a>W-4||b>D-4||y>74)break;if(solid(a,Math.floor(y/H),b)){pull={p:new V3(x-dir.x*.5,y+.5,z-dir.z*.5),e:new V3(x,y,z),t:0};tone(500,.2,.14,'triangle',1100);puff(1600,.15,.2);return}}log('لا يوجد شيء تمسكه. انظر إلى جبل أو شجرة أقرب.');cool=.5}
function pulled(dt){pull.t+=dt;const x=pull.p.x-P.x,y=pull.p.y-P.y-.6,z=pull.p.z-P.z,l=Math.hypot(x,y,z),a=P.x,b=P.y,c=P.z;ground=swim=glide=false;airT=1;if(l>1.1&&pull.t<2.6&&!(keys.Space&&pull.t>.2)){vel.set(x,y,z).multiplyScalar(17/l);const n=Math.max(1,Math.ceil(17*dt/.2)),q=dt/n;for(let i=0;i<n;i++){walk(vel.x*q,vel.z*q);P.y+=vel.y*q;if(hitWall(P.x,P.y,P.z)){P.y-=vel.y*q;if(hitWall(P.x,P.y,P.z))P.y+=.1}}peak=P.y;softT=clock+2;if(Math.hypot(P.x-a,P.y-b,P.z-c)>dt*3)return true}pull=null;vel.multiplyScalar(.3);vel.y=7;softT=clock+2;peak=P.y;return false}
function drawPull(){pullL.visible=!!pull&&mode==='play';if(!pullL.visible)return;const a=pullG.attributes.position;hand.getWorldPosition(tv);a.setXYZ(0,tv.x,tv.y,tv.z);a.setXYZ(1,pull.e.x,pull.e.y,pull.e.z);a.needsUpdate=true}
function wandBuild(){const h=ray.hit,q=ray.prev;if(!h||!q){log('انظر إلى جانب قطعة قريبة.');return}const c=h[3],k='b'+c;if(!I[k]||MODEL(c)||c===24||c>=30){log('هذه القطعة لا تُبنى بالعصا.');return}let[x,y,z]=q;const dx=x-h[0],dy=y-h[1],dz=z-h[2];let i=-1;if(!dy)for(let j=0;j<6;j++){const o=nb(h[2],j);if(o[0]===dx&&o[1]===dz)i=j}else if(dx||dz){log('انظر إلى جانب القطعة مباشرة.');return}if(!dy&&i<0)return;let n=0;
  for(;n<5;n++){if(has(k)<1||y>=HT-1||y<1||x<2||z<2||x>W-3||z>D-3||get(x,y,z)||!fits(x,y,z))break;setCell(x,y,z,c);take(k,1);if(dy)y+=dy;else{const o=nb(z,i);x+=o[0];z+=o[1]}}cool=.3;if(n){tone(600,.15,.14,'triangle',1000);puff(700,.1,.15)}else log(has(k)<1?'تحتاج '+I[k].n+' في حقيبتك.':'لا يوجد مكان هنا.')}
// ---- the real life mod: a cut tree comes down, and sometimes it rains
function timber(x,y,z){const logs=new Map(),q=[],go=(a,b,c)=>{if(b<1||b>=HT||a<2||c<2||a>W-3||c>D-3)return;const i=at(a,b,c);if(cells[i]===5&&!logs.has(i)&&!shutOut(i)){logs.set(i,[a,b,c]);q.push([a,b,c])}},near6=(a,b,c,f)=>{f(a,b+1,c);f(a,b-1,c);for(let j=0;j<6;j++){const o=nb(c,j);f(a+o[0],b,c+o[1]);f(a+o[0],b+1,c+o[1])}};
  go(x,y+1,z);while(q.length&&logs.size<60){const[a,b,c]=q.shift();near6(a,b,c,go)}if(!logs.size||logs.size>=60)return;for(const[a,b,c]of logs.values()){const u=get(a,b-1,c);if(u&&u!==5&&!(u>=7&&u<=9))return}
  const lv=new Map();let edge=[...logs.values()];for(let r=0;r<5&&lv.size<260;r++){const nx=[];for(const[a,b,c]of edge)near6(a,b,c,(e,f,g)=>{const i=at(e,f,g),t=get(e,f,g);if(t>=7&&t<=9&&!lv.has(i)){lv.set(i,[e,f,g]);nx.push([e,f,g])}});edge=nx}
  for(const[i,[a,b,c]]of lv){let other=false;near6(a,b,c,(e,f,g)=>{if(get(e,f,g)===5&&!logs.has(at(e,f,g)))other=true});if(other)lv.delete(i)}
  for(const[a,b,c]of logs.values()){setCell(a,b,c,0);burst(cx(a,c),(b+.5)*H,cz(c),COL[5],3,2)}let n=0;for(const[a,b,c]of lv.values()){setCell(a,b,c,0);if(n++%5===0)burst(cx(a,c),(b+.5)*H,cz(c),COL[7],3,1)}give('b5',logs.size);puff(260,.7,.5);tone(110,.7,.25,'sawtooth',45);for(let i=0;i<4;i++)puff(900-i*120,.2,.2)}
const RN=700,rainL=(()=>{const g=new THREE.BufferGeometry(),p=new Float32Array(RN*6),e=new Float32Array(RN*2);for(let i=0;i<RN;i++){const x=Math.random()*24,y=Math.random()*24,z=Math.random()*24;p.set([x,y,z,x,y,z],i*6);e[i*2+1]=1}g.setAttribute('position',new THREE.BufferAttribute(p,3));g.setAttribute('e',new THREE.BufferAttribute(e,1));const m=new THREE.LineSegments(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{o:{value:new V3},t:{value:0},k:{value:0}},vertexShader:'uniform vec3 o;uniform float t;attribute float e;varying float a;void main(){vec3 q=mod(position+vec3(0.,-t*19.,0.)-o,24.)-12.+o;q.y+=e*.55;q.x+=e*.03;a=smoothstep(12.,7.,length(q-o))'+(REAL.on?'*(1.-e)*smoothstep(1.,4.,length(q-o))':'')+';gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}',fragmentShader:'uniform float k;varying float a;void main(){gl_FragColor=vec4(.78,.84,.9,a*k*.5);\n#include <tonemapping_fragment>\n}'}));m.frustumCulled=false;m.visible=false;scene.add(m);return m})();
let dripT=0;function stepRain(dt){const sto=stormy();if(!realOn&&!sto&&rainK<.02||!S||S.w){rainK=0;rainL.visible=false;return}if(mode==='play'&&realOn){rainT-=dt;if(rainT<0){rainOn=!rainOn;rainT=rainOn?45+Math.random()*50:120+Math.random()*160;if(rainOn)log('بدأ المطر!')}}rainK+=((sto||rainOn&&realOn?1:0)-rainK)*Math.min(1,dt*.5);const[a,b]=toCell(cam.position.x,cam.position.z),roof=a>0&&b>0&&a<W&&b<D&&tops[a+b*W]*H>cam.position.y+.3,u=rainL.material.uniforms;u.o.value.copy(cam.position);u.t.value=clock%1000;u.k.value=rainK*(roof?.0:1);rainL.visible=rainK>.03&&!roof&&cam.position.y>SEAY;if(rainK>.3&&mode==='play'&&(dripT-=dt)<0){dripT=.11;puff(2600+Math.random()*2600,.16,(roof?.02:.045)*rainK)}}
// ---- shapes and pictures of the new things
function swordMesh(g,m){add(g,rod,WOOD,0,-.16,0,.032,.24,.032);add(g,sph,M.gold,0,-.3,0,.05);add(g,box,M.gold,0,-.03,0,.3,.06,.08);add(g,box,m,0,.36,0,.1,.74,.03);add(g,box,m,0,.36,0,.035,.76,.05);add(g,cone,m,0,.8,0,.071,.16,.021)}
function modMesh(k,g){if(modShape(k,g))return g;const b=(m,x,y,z,a,c,d)=>add(g,box,m,x,y,z,a,c,d),tube=(m,x,y,z,r,l)=>{const q=add(g,rod,m,x,y,z,r,l,r);q.rotation.x=Math.PI/2;return q},L={pistol:.3,smg:.46,rifle:.66,laser:.62,icegun:.6,shotgun:.72,sniper:.95,launcher:.8}[k];
  if(k==='heavy'){b(STEEL,0,.07,-.08,.06,.07,.26);tube(DARK,0,.085,-.3,.03,.26);tube(STEEL,0,.06,.02,.062,.12);b(M.wood,0,-.07,.12,.055,.2,.075).rotation.x=.35;return g}
  if(k==='minigun'){for(let i=0;i<6;i++)tube(DARK,Math.cos(i*1.047)*.06,.05+Math.sin(i*1.047)*.06,-.35,.02,.6);tube(STEEL,0,.05,-.6,.085,.05);tube(M.gold,0,.05,-.25,.085,.04);tube(STEEL,0,.05,.02,.075,.2);b(M.wood,0,-.1,.14,.055,.2,.07).rotation.x=.3;b(TEALM,.1,-.02,.04,.08,.1,.12);return g}
  if(k==='flamer'){tube(DARK,0,.06,-.3,.035,.5);tube(M.gold,0,.06,-.56,.05,.06);b(STEEL,0,.06,.05,.08,.1,.26);tube(M.cap,0,-.09,-.05,.07,.3);b(M.wood,0,-.06,.16,.055,.18,.07).rotation.x=.3;add(g,sph,M.hotc,0,.06,-.6,.03);return g}
  if(k==='plasma'||k==='bossgun'){const p=k==='plasma',c=p?TEALM:M.cap;b(STEEL,0,.06,.02,.14,.16,.4);b(c,0,.15,.02,.1,.04,.36);tube(DARK,0,.07,-.3,p?.07:.09,.28);tube(c,0,.07,-.44,p?.085:.11,.05);add(g,sph,M.glow,0,.07,-.46,p?.05:.07);if(!p)for(const s of[-1,1])add(g,cone,M.gold,s*.1,.17,-.1,.03,.12,.03);b(M.wood,0,-.1,.12,.055,.2,.07).rotation.x=.3;return g}
  if(L){const big=k==='launcher';if(big){tube(TEALM,0,.08,-.1,.11,L);tube(M.gold,0,.08,-.5,.125,.06);tube(M.gold,0,.08,.3,.125,.06);tube(DARK,0,.08,-.51,.09,.06)}else{b(STEEL,0,.07,-.02,.07,.1,L*.62);tube(DARK,0,.09,-L*.5,.024,L*.55);b(k==='laser'?M.cap:k==='icegun'?M.ice:TEALM,0,.125,-.02,.05,.025,L*.5);if(k==='laser'||k==='icegun')add(g,sph,k==='laser'?M.cap:M.ice,0,.09,-L*.78,.035)}b(M.wood,0,-.07,.1,.055,.2,.07).rotation.x=.3;if(k!=='pistol'&&!big){b(M.wood,0,.03,.3,.055,.12,.24);b(k==='smg'?DARK:M.wood,0,-.05,-.12,.05,k==='smg'?.22:.06,k==='smg'?.06:.2)}if(k==='sniper'){tube(DARK,0,.19,-.02,.035,.26);tube(M.pane||M.glow,0,.19,-.155,.03,.01)}return g}
  if(k==='ammo'){for(let i=0;i<3;i++){add(g,rod,M.gold,(i-1)*.08,0,0,.032,.16,.032);add(g,cone,M.cap,(i-1)*.08,.12,0,.032,.08,.032)}return g}
  if(BOOM[k]){g.add(bombMesh(k,k==='bigbomb'?.2:.15));return g}
  if(k==='drill'){b(M.gold,0,0,.12,.16,.17,.3);b(DARK,0,-.14,.16,.06,.18,.08);const c=add(g,cone,STEEL,0,0,-.28,.1,.5,.1);c.rotation.x=-Math.PI/2;for(let i=0;i<3;i++)tube(M.gold,0,0,-.12-i*.12,.085-i*.024,.025)}
  else if(k==='saw'){b(M.cap,0,0,.16,.15,.17,.26);b(DARK,0,.12,.16,.04,.06,.22);b(STEEL,0,0,-.25,.03,.13,.6);for(let i=0;i<6;i++)add(g,cone,M.white,0,-.08,-.5+i*.09,.02,.05,.03).rotation.x=Math.PI}
  else if(k==='hook'){tube(M.wood,0,0,.05,.05,.4);tube(M.gold,0,0,-.17,.06,.05);for(let i=0;i<3;i++){const a=i*2.1,c=add(g,cone,STEEL,Math.cos(a)*.08,Math.sin(a)*.08,-.28,.028,.18,.028);c.rotation.x=-Math.PI/2}}
  else if(k==='spyglass'){tube(M.wood,0,0,.1,.05,.22);tube(M.gold,0,0,-.06,.062,.16);tube(STEEL,0,0,-.2,.074,.14)}
  else if(k==='wand'){add(g,rod,M.wood,0,0,0,.025,.7,.025);add(g,hexs,TEALM,0,.42,0,.1,.12,.1);add(g,sph,M.hotc,0,.52,0,.05);g.rotation.set(-.4,0,-.1)}
  else if(k==='lheart'){add(g,sph,M.cap,-.04,.03,0,.06,.06,.05);add(g,sph,M.cap,.04,.03,0,.06,.06,.05);add(g,cone,M.cap,0,-.05,0,.09,.13,.05).rotation.x=Math.PI}
  else if(k==='springs'){b(M.cap,0,.06,-.03,.14,.12,.28);for(let i=0;i<3;i++)add(g,rod,STEEL,0,-.03-i*.05,0,.07,.02,.07)}
  else if(k==='kit'){b(M.white,0,0,0,.3,.2,.14);b(M.cap,0,0,-.08,.12,.04,.01);b(M.cap,0,0,-.08,.04,.12,.01)}
  return g}
function modIcon(k,g,poly,circ){k=base(k);if(modPic(k,poly,circ))return;const st='#59607a',te='#17a398',wd='#a5605b',dk='#2f2b3d';
  if(k==='pistol'){poly(st,[12,24,70,24,70,40,40,40,12,40]);poly(te,[12,24,70,24,70,29,12,29]);poly(wd,[14,40,34,40,28,68,12,68]);poly(dk,[70,28,78,28,78,36,70,36])}
  else if(k==='smg'){poly(st,[20,24,66,24,66,42,20,42]);poly(te,[20,24,66,24,66,29,20,29]);poly(dk,[66,29,82,29,82,36,66,36,66,36]);poly(wd,[2,28,20,28,20,40,8,52,2,52]);poly(dk,[46,42,58,42,54,70,42,70]);poly(wd,[26,42,38,42,34,62,24,62])}
  else if(k==='shotgun'){poly(dk,[34,28,82,28,82,34,34,34]);poly(st,[24,26,48,26,48,42,24,42]);poly(wd,[2,34,24,30,24,42,8,56,2,56]);poly(wd,[50,36,72,36,72,43,50,43])}
  else if(k==='sniper'){poly(dk,[30,36,84,36,84,41,30,41]);poly(st,[20,34,52,34,52,46,20,46]);poly(dk,[24,20,54,20,54,29,24,29]);circ('#7dfff0',55,24,5);poly(wd,[0,38,20,36,20,46,8,60,0,60]);poly(wd,[28,46,36,46,32,62,24,62])}
  else if(k==='launcher'){poly(te,[6,26,68,26,68,48,6,48]);poly('#ffc94a',[2,22,10,22,10,52,2,52]);poly('#ffc94a',[60,22,68,22,68,52,60,52]);poly('#ff6f61',[68,28,82,37,68,46]);poly(wd,[30,48,42,48,36,70,26,70])}
  else if(k==='heavy'){poly(st,[22,26,50,26,50,42,22,42]);poly(dk,[48,27,82,27,82,35,48,35]);circ('#8d98ae',38,36,10);poly(dk,[30,42,40,42,38,50,30,50]);poly(wd,[14,26,24,30,28,42,20,72,4,68,12,44])}
  else if(k==='rifle'){poly(st,[20,28,58,28,58,42,20,42]);poly('#ff8a2e',[0,28,20,30,20,42,10,42,2,52]);poly(dk,[58,31,84,31,84,36,58,36]);poly(te,[28,18,48,18,48,26,28,26]);poly(dk,[42,42,54,42,58,64,46,66]);poly(wd,[24,42,34,42,30,62,20,62])}
  else if(k==='minigun'){for(const y of[26,34,42])poly(dk,[36,y,80,y,80,y+5,36,y+5]);poly('#8d98ae',[72,22,78,22,78,51,72,51]);poly('#ffc94a',[46,22,51,22,51,51,46,51]);poly(st,[10,20,38,20,38,54,10,54]);poly(te,[12,54,34,54,34,74,12,74]);poly(wd,[2,16,10,16,10,44,2,44])}
  else if(k==='laser'){poly('#fff4e6',[14,26,56,26,62,34,56,42,14,42]);poly('#ff4d6a',[18,31,54,31,54,36,18,36]);poly(dk,[60,31,76,31,76,37,60,37]);circ('#ff4d6a',79,34,5);poly('#aab4c8',[0,30,14,28,14,40,4,54,0,54]);poly(wd,[24,42,35,42,30,64,20,64])}
  else if(k==='icegun'){poly('#a9e0fb',[14,26,60,26,60,42,14,42]);poly('#2f6fe0',[14,26,60,26,60,31,14,31]);poly('#58c7ff',[60,24,82,34,60,44]);poly('#ffffff',[62,30,76,34,62,37]);poly('#2f6fe0',[0,30,14,28,14,40,2,54]);poly(wd,[24,42,35,42,30,64,20,64]);poly('#58c7ff',[40,42,54,42,47,60])}
  else if(k==='flamer'){poly(dk,[30,30,62,30,62,37,30,37]);poly(st,[12,26,34,26,34,42,12,42]);poly('#d8414f',[20,46,52,46,52,64,20,64]);poly('#ff9a8c',[20,49,52,49,52,53,20,53]);poly(wd,[4,40,14,40,12,66,2,66]);poly('#ff8a2e',[60,33,68,20,72,28,82,18,78,34,82,46,70,42]);poly('#ffe27a',[64,33,74,28,76,34,72,39])}
  else if(k==='plasma'){poly(st,[8,24,54,24,54,48,8,48]);poly(te,[8,24,54,24,54,31,8,31]);poly(dk,[54,28,68,28,68,46,54,46]);circ('#17a398',72,37,11);circ('#7dffcb',72,37,8);circ('#ffffff',70,35,3);for(const x of[18,30,42])circ('#7dffcb',x,40,4);poly(wd,[20,48,32,48,27,72,16,72])}
  else if(k==='bossgun'){poly('#3d4352',[6,22,54,22,54,50,6,50]);poly('#d8414f',[6,22,54,22,54,30,6,30]);poly('#ffc94a',[14,22,20,6,26,22]);poly('#ffc94a',[32,22,38,6,44,22]);poly(dk,[54,24,72,18,72,54,54,48]);poly('#ffc94a',[70,15,77,15,77,57,70,57]);circ('#ff3f9e',30,40,7);circ('#ffffff',28,38,2.5);poly(wd,[16,50,30,50,26,76,12,76])}
  else if(k==='ammo'){for(const x of[14,36,58]){poly('#c98512',[x,34,x+14,34,x+14,72,x,72]);poly('#ffd34d',[x+2,34,x+8,34,x+8,72,x+2,72]);poly('#ff6f61',[x,34,x+7,14,x+14,34])}}
  else if(k==='firework'){poly('#ff3f9e',[34,28,50,28,50,58,34,58]);poly('#ffc94a',[28,28,42,6,56,28]);poly('#fff4e6',[34,38,50,34,50,42,34,46]);poly(wd,[40,58,44,58,44,82,40,82])}
  else if(BOOM[k]){const c={bomb:dk,bigbomb:'#d8414f',icebomb:'#58c7ff',bounce:te}[k],R=k==='bigbomb'?33:26;circ(c,40,48,R);circ('#ffffff55',30,38,7);poly('#59607a',[46,14,60,20,56,30,42,24]);g.strokeStyle='#fff4e6';g.lineWidth=4;g.beginPath();g.moveTo(54,18);g.quadraticCurveTo(62,6,70,12);g.stroke();circ('#ffc93c',71,13,6);if(k==='bounce')poly('#ffffff',[40,34,54,50,45,50,45,62,35,62,35,50,26,50])}
  else if(k==='drill'){poly('#ffc22e',[4,28,40,28,40,58,4,58]);poly(dk,[10,58,24,58,20,78,8,78]);poly('#9aa3d2',[40,30,80,43,40,56]);g.strokeStyle=st;g.lineWidth=4;for(const x of[48,57,66]){g.beginPath();g.moveTo(x,34+(x-48)*.3);g.lineTo(x+4,52-(x-48)*.3);g.stroke()}}
  else if(k==='saw'){poly('#ff6f61',[4,30,34,30,34,58,4,58]);poly(dk,[8,20,30,20,30,26,14,26,14,30,8,30]);poly('#c9d0e6',[34,36,76,36,82,43,76,51,34,51]);for(let i=0;i<6;i++)poly(st,[36+i*7,51,42+i*7,51,39+i*7,58])}
  else if(k==='hook'){g.strokeStyle='#ffc93c';g.lineWidth=5;g.beginPath();g.moveTo(10,76);g.quadraticCurveTo(12,44,42,42);g.stroke();g.strokeStyle=st;g.lineWidth=8;for(const a of[-1.7,-.5,.7]){g.beginPath();g.moveTo(42,42);g.quadraticCurveTo(42+Math.cos(a)*30,42+Math.sin(a)*30,42+Math.cos(a+.7)*34,42+Math.sin(a+.7)*34);g.stroke()}}
  else if(k==='spyglass'){poly(wd,[6,62,16,72,36,54,26,42]);poly('#ffc22e',[26,42,38,54,58,38,44,24]);poly(st,[44,22,60,40,80,24,62,4]);circ('#7dfff0',70,15,8)}
  else if(k==='wand'){g.strokeStyle=wd;g.lineWidth=8;g.beginPath();g.moveTo(14,74);g.lineTo(50,34);g.stroke();poly(te,[56,8,74,18,74,36,56,46,40,36,40,18]);circ('#ffc93c',57,27,8)}
  else if(k==='springs'){for(const x of[4,46]){poly('#ff6f61',[x+4,12,x+20,12,x+20,34,x+34,42,x+34,50,x+4,50]);g.strokeStyle=st;g.lineWidth=5;g.beginPath();for(let i=0;i<5;i++)g.lineTo(x+(i%2?28:8),54+i*6);g.stroke()}}
  else{poly('#ffffff',[8,26,76,26,76,72,8,72]);poly('#d9c9f5',[28,16,56,16,56,26,50,26,50,21,34,21,34,26,28,26]);poly('#d8414f',[36,34,48,34,48,43,58,43,58,55,48,55,48,64,36,64,36,55,26,55,26,43,36,43])}}
// ================= More mods: dinosaurs, disasters, space =================
// ---------- Dinosaurs ----------
Object.assign(PELT,{
 dlong(){const g='#6fae7a',d='#4d8a63',c='#e8dca8';return beast([['s',g,0,2.5,.1,.95,.9,1.5],['s',c,0,2.1,.05,.8,.7,1.3],...[0,1,2,3,4,5].map(i=>['s',d,0,3.32-Math.abs(i-2.5)*.09,-.9+i*.42,.24,.13,.2]),...[0,1,2,3,4].map(i=>['s',g,0,2.4-i*.22,1.5+i*.55,.55-i*.1,.5-i*.09,.5]),
  ...[0,1,2,3,4,5,6].map(i=>['s',i%2?d:g,0,2.8+i*.46,-1.25-i*.2,.5-i*.045,.42,.46-i*.03,0,0,5]),['s',g,0,5.95,-2.95,.34,.3,.52,0,0,5],['s',c,0,5.83,-3.2,.26,.16,.34,0,0,5],...face(6.08,-3.18,.26,.075),...four(g,d,.52,-.75,.95,1.95,.32)],2.8,-1.2)},
 dtri(l){return tri(l)},
 draptor(){const g='#d8823f',d='#7a3f2a',c='#ffe2b0';return beast([['s',g,0,1.0,0,.27,.28,.5],['s',c,0,.92,-.06,.2,.2,.4],...[0,1,2,3].map(i=>['s',i%2?d:g,0,1.05+i*.03,.5+i*.26,.17-i*.035,.16-i*.03,.22]),['t',g,0,1.34,-.48,.12,.5,.13,-.55,0,5],['s',g,0,1.62,-.68,.16,.15,.22,0,0,5],['s',g,0,1.55,-.9,.11,.09,.2,0,0,5],['s',c,0,1.48,-.86,.09,.05,.18,0,0,5],
  ...[0,1,2,3].map(i=>['k',d,0,1.84-i*.13,-.6+i*.12,.045,.2,.05,.6,0,5]),...face(1.68,-.8,.12,.045),...[-1,1].flatMap(s=>[['t',g,s*.2,.98,-.38,.045,.3,.045,.9],['k',c,s*.2,.86,-.52,.04,.12,.04,2.2],['s',g,s*.17,.72,.06,.12,.26,.17,0,0,s<0?1:2,.95],['t',d,s*.17,.36,.08,.055,.56,.055,0,0,s<0?1:2,.95],['s',d,s*.17,.06,-.04,.08,.06,.17,0,0,s<0?1:2,.95]])],1.15,-.4)},
 drex(){const g='#5f7d4a',d='#3d5638',c='#d9c98f';return beast([['s',g,0,2.35,.1,.78,.8,1.25],['s',c,0,2.1,-.1,.62,.62,1.05],...[0,1,2,3,4].map(i=>['s',i%2?d:g,0,2.35-i*.12,1.2+i*.52,.52-i*.095,.48-i*.09,.45]),['s',g,0,3.05,-.9,.5,.62,.55,0,0,5],['s',g,0,3.55,-1.35,.52,.46,.6,0,0,5],['s',g,0,3.5,-1.95,.4,.28,.55,0,0,5],['s',d,0,3.12,-1.8,.36,.16,.62,.12,0,5],
  ...[-1,1].flatMap(s=>[0,1,2,3].map(i=>['k','#ffffff',s*.26,3.27,-1.6-i*.2,.045,.13,.045,Math.PI,0,5])),...[0,1,2,3,4,5].map(i=>['k',d,0,3.2-Math.abs(i-1)*.1,-.4+i*.36,.09,.3,.13]),...[-1,1].map(s=>['s',d,s*.34,3.86,-1.5,.13,.09,.2,0,0,5]),...face(3.72,-1.74,.4,.085),...[-1,1].flatMap(s=>[['t',g,s*.5,2.35,-.95,.08,.42,.08,.9],['k',c,s*.5,2.18,-1.15,.06,.14,.06,2.2],['s',g,s*.45,1.75,.2,.34,.7,.5,0,0,s<0?1:2,2.1],['t',g,s*.45,.85,.3,.17,1.2,.19,0,0,s<0?1:2,2.1],['s',d,s*.45,.14,.05,.24,.14,.45,0,0,s<0?1:2,2.1]])],2.7,-.5)}});
function tri(l){const g='#4f8fa8',d='#34667d',c='#ffe2b0',b=[['s',g,0,1.05,.1,.46,.46,.78],['s',c,0,.86,.08,.38,.34,.68],['s',g,0,.98,.86,.24,.24,.36],['s',d,0,.9,1.2,.13,.13,.3],['s','#ff9d6b',0,1.5,-.62,.62,.56,.12,-.35,0,5],['s',d,0,1.48,-.68,.48,.42,.1,-.35,0,5],...[-2,-1,0,1,2].map(i=>['k',c,Math.sin(i*.62)*.6,1.52+Math.cos(i*.62)*.52,-.6,.07,.2,.07,-.35,-i*.62,5]),['s',g,0,1.2,-1.0,.27,.27,.4,0,0,5],['s',c,0,1.08,-1.36,.14,.13,.16,0,0,5],
  ...[-1,1].map(s=>['k',c,s*.2,1.62,-1.12,.07,.62,.07,-.95,0,5]),['k',c,0,1.45,-1.34,.06,.3,.06,-.7,0,5],...face(1.3,-1.22,.22,.055),...four(g,d,.28,-.4,.5,.78,.15)];
  if(l&4)b.push(['s','#17a398',0,1.22,.08,.48,.34,.38],['h','#ff6f61',0,1.52,.08,.28,.09,.34],['s','#ffc93c',0,1.6,.36,.24,.09,.07]);return beast(b,1.2,-.5)}
{const h=PELT.horse;PELT.horse=l=>(l&3)===3?tri(l):h(l)}
for(const k of['dlong','draptor','drex'])BUILD[k]=tameBuild(k);
Object.assign(KIND,{dlong:{n:'الديناصور الطويل',tame:1,food:1,dino:1,drop:()=>give('meat',6),size:4.4,r:1.25,hp:45,sp:1.3,move:'graze',bits:['#6fae7a','#e8dca8']},
 draptor:{n:'ديناصور سريع',foe:1,dino:1,size:1.7,r:.5,hp:9,sp:4.5,dmg:1.2,move:'walk',push:6,bits:['#d8823f','#ffe2b0'],drop:()=>{give('meat',2);if(Math.random()<.12)give('dinoegg',1)}},
 drex:{n:'ملك الديناصورات',foe:1,dino:1,size:3.7,r:1.15,hp:70,sp:3.3,dmg:3,move:'walk',push:1.5,bits:['#5f7d4a','#d9c98f'],drop:()=>{give('meat',8);give('dinoegg',1);give('gold',3);log('هزمت ملك الديناصورات! وجدت بيضة ديناصور.')}}});
// ---- many more dinosaurs, all built from the same few shapes
const grow=(k,ps)=>ps.map(([s,c,x,y,z,sx,sy=sx,sz=sx,rx=0,rz=0,t=0,h=0])=>[s,c,x*k,y*k,z*k,sx*k,sy*k,sz*k,rx,rz,t,h*k]),pair=f=>[-1,1].flatMap(f),
 // a hunter on two legs; w width, hl length of the snout, arm length of the arms
 hunter=({g,d,c,w=1,hl=1,arm=1,eye='#ffe27a',teeth=1},more=[])=>[['s',g,0,2.3,.1,.62*w,.68*w,1.2],['s',c,0,2.08,-.1,.5*w,.54*w,1],...[0,1,2,3,4,5].map(i=>['s',i%2?d:g,0,2.32-i*.07,1.1+i*.5,(.46-i*.07)*w,.42-i*.06,.44]),...[0,1,2,3].map(i=>['s',d,0,2.9-Math.abs(i-1)*.1,-.5+i*.5,.3*w,.14,.2]),
  ['s',g,0,2.92,-.85,.38*w,.58,.45,-.3,0,5],['s',g,0,3.42,-1.25,.4,.38,.48,0,0,5],['s',g,0,3.36,-1.5-hl*.3,.28,.21,.3+hl*.34,0,0,5],['s',d,0,3.1,-1.4-hl*.28,.25,.11,.28+hl*.34,.14,0,5],['s','#d9566a',0,3.17,-1.4-hl*.28,.19,.06,.24+hl*.3,.1,0,5],
  ...(teeth?pair(s=>Array.from({length:3+Math.round(hl*2)},(_,i,n=3+Math.round(hl*2))=>['k','#ffffff',s*(.23-i*.012),3.23,-1.5-i*hl*.9/n,.035,.1,.035,Math.PI,0,5])):[]),...pair(s=>[['s',eye,s*.3,3.56,-1.45,.085,.1,.085,0,0,5],['s','#1d1426',s*.345,3.56,-1.5,.045,.085,.045,0,0,5],['s',d,s*.28,3.7,-1.42,.13,.06,.2,.1,0,5],['s',d,s*.1,3.5,-1.68-hl*.55,.035,0.035,.05,0,0,5]]),
  ...pair(s=>[['t',g,s*.42*w,2.3,-.85,.075,.3*arm,.075,.9],['t',g,s*.42*w,2.12-.1*arm,-.95-.16*arm,.06,.26*arm,.06,2.1],...[0,1].map(i=>['k',c,s*(.38+i*.08)*w,2.0-.05*arm,-1.08-.22*arm,.03,.14,.03,2.5]),['s',g,s*.36*w,1.75,.2,.28,.62,.44,0,0,s<0?1:2,2],['t',g,s*.36*w,.85,.32,.13,1.1,.15,0,0,s<0?1:2,2],['s',d,s*.36*w,.12,.02,.19,.12,.4,0,0,s<0?1:2,2],...[-1,0,1].map(i=>['k',c,s*.36*w+i*.1,.09,-.38,.04,.14,.04,-1.5,0,s<0?1:2,2])]),...more],
 // a plant eater on four legs; h hip height, b body length, n neck [up, forward], t tail length
 grazer=({g,d,c,h=1,w=.5,b=.8,n=[.35,.35],t=1,hd=.24,leg=.13,beak},more=[])=>{const y=h+.32*w*2,hy=y+n[0],hz=-b-n[1];return[['s',g,0,y,0,w,w*.95,b],['s',c,0,y-w*.35,0,w*.84,w*.68,b*.9],...[0,1,2,3,4].map(i=>['s',i%2?d:g,0,y-i*.09*h,b*.8+i*.26*t,w*(.58-i*.1),w*(.54-i*.1),.26*t]),...[0,1,2].map(i=>['s',g,0,y+(hy-y)*(i+1)/4,-b*.75-(n[1]+b*.25)*(i+1)/4,w*.44,w*.44,.24+n[1]*.12,0,0,5]),['s',g,0,hy,hz,hd,hd*.92,hd*1.4,0,0,5],['s',beak||c,0,hy-hd*.32,hz-hd*1.05,hd*.66,hd*.5,hd*.75,0,0,5],...face(hy+hd*.25,hz-hd*.75,hd*.8,hd*.22),...four(g,d,w*.62,-b*.55,b*.55,h*1.05,leg),...more]},
 many=(n,f)=>Array.from({length:n},(_,i)=>f(i,i/(n-1)));
const DINO={
 dspino:{n:'سبينو',eat:1,k:1.02,sp:4.3,dmg:2.6,hp:64,size:3.9,r:1.1,b:()=>hunter({g:'#3f7f9c',d:'#235268',c:'#e9cfa0',hl:1.9,arm:1.5},[...many(9,(i,u)=>['s',i%2?'#ff8a4a':'#e0563f',0,2.95+Math.sin(u*3.1)*.5,-.65+u*2,.05,.25+Math.sin(u*3.1)*.68,.2]),['k','#ff8a4a',0,3.85,-1.45,.05,.2,.16,0,0,5]])},
 dcarno:{n:'كارنو ذو القرنين',eat:1,dash:2.1,k:.82,sp:4.6,dmg:2.2,hp:40,size:3.1,r:.9,b:()=>hunter({g:'#b8452f',d:'#6e2419',c:'#f0c89a',hl:.55,arm:.45},pair(s=>[['k','#fff0d0',s*.28,3.92,-1.3,.1,.5,.1,-.2,-s*.6,5]]))},
 dallo:{n:'ألو الصيّاد',eat:1,k:.8,sp:4.9,dmg:2,hp:34,size:3,r:.85,b:()=>hunter({g:'#8a9a3f',d:'#4d5a22',c:'#f0e2a8',w:.9},[...pair(s=>[['k','#ff8a4a',s*.2,3.86,-1.5,.08,.24,.14,0,-s*.2,5]]),...many(5,i=>['b','#4d5a22',0,2.55-i*.03,-.4+i*.45,1.02-i*.1,.5,.09])])},
 ddilo:{n:'ديلو ذو العُرفين',eat:1,k:.62,sp:5.2,dmg:1.5,hp:22,size:2.3,r:.65,b:()=>hunter({g:'#5f9a6a',d:'#2f5f48',c:'#ffe2b0',w:.72,hl:1.1,arm:1.1},pair(s=>many(4,(i,u)=>['s',i%2?'#ffc93c':'#e0563f',s*.15,3.85+Math.sin(u*3)*.16,-1.1-u*.75,.035,.2,.16,0,0,5])))},
 dbary:{n:'باريو صائد السمك',eat:1,k:.78,sp:4.2,dmg:2,hp:36,size:2.9,r:.85,b:()=>hunter({g:'#4a8f8a',d:'#2a5552',c:'#d8ecd0',w:.85,hl:2.1,arm:1.6},[['k','#ffc93c',0,3.72,-1.6,.05,.16,.2,0,0,5],...pair(s=>[['k','#fff6df',s*.42,1.95,-1.5,.07,.42,.07,2.6]])])},
 dgiga:{n:'جيجا العملاق',eat:1,boss9:1,k:1.45,sp:4,dmg:3.2,hp:120,size:5.4,r:1.6,b:()=>hunter({g:'#4a4560',d:'#26223a',c:'#c9a08a',w:1.08,hl:1.3,eye:'#ff5a3f'},[...many(9,(i,u)=>['k','#ff8a4a',0,3.15-Math.abs(u-.2)*.5,-.9+u*2.6,.08,.36,.13]),...pair(s=>many(3,i=>['k','#26223a',s*.22,3.85-i*.03,-1.15-i*.3,.07,.2,.1,0,0,5]))])},
 dtiny:{n:'كومبي الصغير',k:.24,pack:4,sp:5.2,dmg:.5,hp:3,size:.95,r:.3,b:()=>hunter({g:'#7fc24f',d:'#3f7f2f',c:'#f6f0b8',w:.7,hl:.8,arm:.9,teeth:0})},
 dtroo:{n:'ترودو الليلي',k:.42,pack:2,sp:5.6,dmg:1,hp:10,size:1.7,r:.45,b:()=>hunter({g:'#3a4a7a',d:'#1f2748',c:'#a8b8e8',w:.66,hl:.8,arm:1.3,eye:'#7dffcb'},[...many(5,i=>['k','#8f7df0',0,3.9-i*.17,-1.15+i*.16,.06,.34,.07,.7,0,5]),...pair(s=>many(4,i=>['b','#8f7df0',s*.52,2.0-i*.02,-.6-i*.14,.03,.36,.12,.5])),...many(4,i=>['b','#8f7df0',0,2.08,2.9+i*.28,.5+i*.16,.03,.2])])},
 dutah:{n:'المخلبي الكبير',eat:1,pack:2,dash:1.7,k:.58,sp:5.3,dmg:1.6,hp:20,size:2.2,r:.6,b:()=>hunter({g:'#e09a3a',d:'#8a3f2a',c:'#fff0c8',w:.72,hl:.9,arm:1.5},[...many(6,i=>['k','#3a2a4a',0,3.95-i*.2,-1.2+i*.2,.07,.36,.08,.7,0,5]),...pair(s=>[['k','#3a2a4a',s*.27,.42,-.32,.07,.42,.07,-.5,0,s<0?1:2,2],...many(3,i=>['b','#3a2a4a',s*.52,2.0,-.55-i*.16,.03,.4,.14,.5])])])},
 dlava:{n:'ديناصور النار',shot:'fire',k:.85,sp:3.6,dmg:1.8,hp:44,size:3.2,r:.95,b:()=>hunter({g:'#3a2530',d:'#ff7a2e',c:'#ffb23f',hl:1,eye:'#ffffff'},[...many(8,(i,u)=>['k',i%2?'#ffd24a':'#ff5a2e',0,3.1-Math.abs(u-.3)*.5,-.8+u*2.6,.1,.5,.14]),...pair(s=>many(4,i=>['b','#ff7a2e',s*.6,2.3-i*.05,-.5+i*.4,.04,.5,.06,.5]))])},
 dfrost:{n:'ديناصور الجليد',shot:'bice',k:.85,sp:3.4,dmg:1.4,hp:44,size:3.2,r:.95,b:()=>hunter({g:'#a8dcf5',d:'#5fa8e0',c:'#ffffff',hl:1,eye:'#2b5fb8'},[...many(8,(i,u)=>['k','#ffffff',0,3.15-Math.abs(u-.3)*.5,-.8+u*2.6,.11,.6,.11,i%2?.3:-.3]),...pair(s=>[['k','#ffffff',s*.24,3.95,-1.2,.08,.5,.08,-.3,-s*.4,5]])])},
 dptera:{n:'الطائر بتيرا',fly:1,sp:5.6,dmg:1.2,hp:12,size:1.3,r:.8,k:1,b:()=>[['s','#c9784a',0,.6,0,.2,.2,.5],['s','#ffe2b0',0,.52,-.05,.15,.14,.4],['t','#c9784a',0,.78,-.5,.08,.3,.08,-.9],['s','#c9784a',0,.92,-.75,.15,.14,.2],['k','#ffc93c',0,.88,-1.2,.09,.75,.07,-Math.PI/2],['k','#e0563f',0,1.12,-.42,.05,.7,.1,1.1],...pair(s=>[['s','#ffe27a',s*.12,.98,-.85,.05],['s','#1d1426',s*.15,.98,-.88,.03],['b','#a85a38',s*.7,.66,-.18,1.1,.05,.1,0,0,6],['b','#e8a070',s*.7,.64,.14,1.1,.025,.6,0,0,6],['b','#a85a38',s*1.65,.66,-.05,.95,.05,.08,0,0,6],['b','#e8a070',s*1.55,.64,.14,.8,.025,.36,0,0,6],['t','#8a4a30',s*.1,.35,.4,.035,.36,.035,-.9]]),['k','#8a4a30',0,.58,.7,.06,.5,.04,Math.PI/2]]},
 dstego:{n:'ستيجو',calm:1,sp:1.1,hp:30,size:2.3,r:.9,b:()=>grazer({g:'#7f9a4f',d:'#4f6430',c:'#ecdca8',h:1,w:.62,b:1.05,n:[-.25,.45],t:1.2,hd:.2},[...many(8,(i,u)=>['k',i%2?'#ff8a4a':'#e0563f',(i%2?.1:-.1),1.95+Math.sin(u*3)*.3,-.85+u*2,.07,.45+Math.sin(u*3)*.45,.26]),...pair(s=>many(2,i=>['k','#fff0d0',s*.2,1.15,1.75+i*.25,.05,.5,.05,.5,-s*1.1]))])},
 dankylo:{n:'أنكيلو المدرّع',calm:1,sp:1,hp:40,size:1.6,r:.95,b:()=>grazer({g:'#a8865a',d:'#6b4f32',c:'#e8d0a0',h:.62,w:.72,b:.95,n:[0,.3],t:1.3,hd:.3,leg:.16},[...many(5,i=>i).flatMap(i=>[-.45,-.15,.15,.45].map(x=>['k','#fff0d0',x,1.62-Math.abs(x)*.5,-.65+i*.33,.1,.2,.1,0,-x])),...pair(s=>[['k','#fff0d0',s*.72,1.05,0,.1,.34,.1,0,-s*1.4],['k','#fff0d0',s*.3,1.2,-1.1,.07,.24,.07,.4,-s*.8,5]]),['s','#6b4f32',0,.72,2.35,.34,.22,.28]])},
 dpara:{n:'بارا ذو القرن الطويل',calm:1,sp:1.6,hp:26,size:2.9,r:.85,b:()=>grazer({g:'#e08a5a',d:'#8a4a5a',c:'#ffe8c0',h:1.25,w:.55,b:.9,n:[.85,.5],t:1.4,hd:.25,beak:'#c9a06a'},[['t','#8a4a5a',0,2.95,-1.0,.1,.95,.13,1.0,0,5],['s','#ff8a4a',0,3.25,-.58,.1,.12,.16,0,0,5],...many(4,i=>['b','#8a4a5a',0,1.82-i*.03,-.5+i*.36,1.0-i*.08,.3,.08])])},
 dpachy:{n:'باكي الرأس القوي',calm:1,sp:1.8,hp:18,size:1.9,r:.6,b:()=>grow(.5,hunter({g:'#6f8fd0',d:'#3a4f8a',c:'#e8ecff',w:.85,hl:.45,arm:.8,teeth:0},[['s','#ffb23f',0,3.82,-1.28,.34,.34,.38,0,0,5],...many(7,(i,u)=>['k','#fff0d0',Math.sin((u-.5)*3)*.38,3.66,-1.2+Math.cos((u-.5)*3)*.3,.05,.15,.05,0,0,5])]))},
 diguan:{n:'إجوانو',calm:1,sp:1.4,hp:30,size:2.6,r:.9,b:()=>grazer({g:'#5fa88a',d:'#2f6f5f',c:'#f0e8b8',h:1.15,w:.6,b:.95,n:[.5,.42],t:1.4,hd:.26,beak:'#8a7a4a'},[...many(7,(i,u)=>['k','#2f6f5f',0,2.15-Math.abs(u-.4)*.4,-.8+u*1.9,.05,.2,.12]),...pair(s=>[['k','#fff0d0',s*.44,.75,-.72,.06,.3,.06,-.9]])])},
 dstyra:{n:'ستيراكو ذو التاج',calm:1,sp:1.2,hp:34,size:2,r:.9,b:()=>grazer({g:'#b06a9a',d:'#6a3560',c:'#ffe0d0',h:.85,w:.6,b:.85,n:[.1,.35],t:.9,hd:.3},[['s','#ff8a6a',0,1.9,-.95,.6,.55,.1,-.35,0,5],...many(7,(i,u)=>['k','#fff0d0',Math.sin((u-.5)*3)*.66,1.95+Math.cos((u-.5)*3)*.56,-.9,.07,.55,.07,.2,-(u-.5)*3,5]),['k','#fff0d0',0,1.75,-1.62,.1,.75,.1,-.35,0,5]])},
 dgalli:{n:'جالي السريع',calm:1,sp:3,hp:12,size:2.3,r:.5,b:()=>grow(.62,hunter({g:'#e8c07a',d:'#a0683f',c:'#fff8e0',w:.62,hl:.5,arm:1,teeth:0},[['t','#e8c07a',0,3.25,-.95,.13,1,.13,-.35,0,5],...many(4,i=>['b','#a0683f',0,2.35,2.6+i*.28,.3+i*.15,.03,.24])]))},
 dthero:{n:'ثيري ذو المخالب الطويلة',calm:1,sp:1.1,hp:44,size:3.4,r:1,b:()=>grow(.95,hunter({g:'#6f5a9a',d:'#40305f',c:'#e8d8f5',w:1.15,hl:.5,arm:1.9,teeth:0},[...pair(s=>many(3,i=>['k','#fff6df',s*(.42+i*.1),1.75,-1.75,.05,1,.05,2.2])),...many(6,(i,u)=>['k','#ff9ccb',0,3.1-u*.5,-.6+u*1.7,.08,.3,.12,.5])]))},
 dbaby:{n:'صغير الديناصور',calm:1,sp:1.8,hp:8,size:.95,r:.35,b:()=>[['s','#8fdc9a',0,.42,.05,.24,.24,.3],['s','#fff4c8',0,.38,-.04,.19,.19,.25],...many(4,i=>['s','#8fdc9a',0,.38-i*.03,.32+i*.13,.13-i*.025,.12-i*.022,.11]),['s','#8fdc9a',0,.78,-.18,.24,.22,.25,0,0,5],['s','#fff4c8',0,.7,-.38,.15,.1,.12,0,0,5],...face(.84,-.33,.14,.07),...many(4,i=>['k','#ff9d6b',0,1.0-i*.1,-.15+i*.14,.05,.15,.06,0,0,i<2?5:0]),...pair(s=>[['t','#8fdc9a',s*.15,.14,.06,.07,.28,.08,0,0,s<0?1:2,.4],['s','#5fb86f',s*.15,.04,-.01,.08,.05,.12,0,0,s<0?1:2,.4],['s','#8fdc9a',s*.2,.45,-.2,.05,.05,.1]])]},
 dplaty:{n:'بلاتي المنقار',calm:1,sp:1.3,hp:20,size:2,r:.75,b:()=>grazer({g:'#d0b04a',d:'#7f6a2a',c:'#fff4c8',h:.9,w:.52,b:.85,n:[.4,.45],t:1.2,hd:.26,beak:'#ff8a4a'},many(5,i=>['b','#7f6a2a',0,1.5-i*.02,-.6+i*.32,.96-i*.05,.3,.07]))},
 ddiplo:{n:'ديبلو الطويل جدًا',calm:1,sp:1.2,hp:60,size:4,r:1.3,b:()=>grazer({g:'#8a9ac0',d:'#56648f',c:'#e8ecf5',h:1.9,w:.8,b:1.5,n:[1.5,2.6],t:3.4,hd:.3,leg:.26},[...many(9,(i,u)=>['k','#56648f',0,3.3-Math.abs(u-.4)*.5,-1.2+u*3,.06,.25,.14]),...many(5,(i,u)=>['s','#8a9ac0',0,2.9+u*1.0,-1.9-u*1.9,.34-u*.1,.32-u*.08,.42,0,0,5])])}};
for(const k in DINO){const q=DINO[k];PELT[k]=()=>beast(grow(q.k||1,q.b()),q.calm?q.size*.55:2.7*(q.k||1),-.5*(q.k||1));BUILD[k]=tameBuild(k);const c=q.b();
 KIND[k]={n:q.n,dino:1,size:q.size,r:q.r,hp:q.hp,sp:q.sp,bits:[c[0][1],c[1][1]],...(q.calm?{tame:1,food:1,move:'graze',drop:()=>give('meat',Math.ceil(q.hp/10))}:{foe:1,eat:q.eat,dash:q.dash,shot:q.shot,pack:q.pack,dmg:q.dmg,push:q.r>.8?2:6,move:q.fly?'fly':'walk',drop:()=>{give('meat',Math.ceil(q.hp/12));if(Math.random()<(q.hp>30?.35:.06))give('dinoegg',1);if(q.boss9){give('gold',4);give('diamond',1);log('هزمت جيجا العملاق! وجدت ألماسة.')}}})}}
KIND.drex.eat=1;const CALM=Object.keys(DINO).filter(k=>DINO[k].calm),HUNT=Object.keys(DINO).filter(k=>!DINO[k].calm&&k!=='dgiga');
// petting a calm one
function petDino(m){m.happy=1;roar(.18);const q=m.g.position;burst(q.x,q.y+m.size,q.z,['#ff6f91','#ffe27a'],8,3);if((m.gift||0)>0){log(KIND[m.kind].n+' يحبك!');return}m.gift=90;if(Math.random()<.12){give('dinoegg',1);log(KIND[m.kind].n+' أهداك بيضة ديناصور!')}else{give('berry',2);log(KIND[m.kind].n+' أهداك توتًا!')}}
// a hunter smells meat on the ground and goes for it first
function dinoMood(m,dt){const p=m.g.position,k=KIND[m.kind];if(k.dash){m.dz9=(m.dz9||3)-dt;if(m.dz9<0){m.dz9=6;m.dashT=1.3;if(Math.hypot(P.x-p.x,P.z-p.z)<22&&!target)roar(.25)}m.dashT=(m.dashT||0)-dt}if(m.full>0){m.full-=dt;return 0}
  m.nose=(m.nose||0)-dt;if(m.nose<=0){m.nose=.6;m.bait=0;let b=14;for(const[i,o]of drops)if(/meat|chop|steak/.test(o.d.k)){const d=o.g.position.distanceTo(p);if(d<b){b=d;m.bait=i}}}
  const o=m.bait&&drops.get(m.bait);if(!o)return 1;const q=o.g.position;if(Math.hypot(q.x-p.x,q.z-p.z)<1+m.r){const i=m.bait;m.bait=0;hideDrop(i);ev('dg','',i);m.full=22;m.happy=.8;roar(.15);burst(q.x,q.y+.4,q.z,['#ffb3b8','#fff4e6'],10,3);if(!target)log(k.n+' أكل اللحم وشبع قليلًا. اهرب الآن!');return 0}return q}
// the big ones can take you in their mouth; click fast to get out
let jaw=null;const jawNeed=()=>LV([5,8,11]),inCar=()=>target?target.hs>0||target.pet&&target.pet[5]===1:hoss||ride;
function jawTry(m){const k=KIND[m.kind];if(!k.eat||S.free||inCar()||(m.jawT||0)>clock||(target?target.shield>.5:guarding())||Math.random()<.35)return false;m.jawT=clock+15;m.chew=4;if(target)ev('jw',target.peer,m.id);else jawIn(m.id);return true}
function jawIn(id){const m=mobs.find(o=>o.id===id);if(!m||jaw||mode!=='play'||S.free||hoss||ride)return;jaw={id,t:3.8,n:0};btn=0;fly=glide=false;roar(.9);tone(180,.4,.2,'square',60);$('jaw').hidden=false;$('jawn').textContent=KIND[m.kind].n+' يريد أكلك!';$('jawb').style.width='0'}
function jawHit(){if(!jaw||mode!=='play')return;jaw.n++;tone(300+jaw.n*45,.08,.15,'triangle');shakeK=Math.max(shakeK,.15);$('jawb').style.width=clamp(jaw.n/jawNeed())*100+'%'}
function jawOut(win){const m=mobs.find(o=>o.id===jaw.id),a=m?m.g.rotation.y:yaw;ev('jx',jaw.id,win?1:0);if(m){m.chew=0;m.full=win?7:9}jaw=null;$('jaw').hidden=true;hurtT=0;if(!win)harm(2.5,null,'بصقك! طعمك لم يعجبه.');else log('خرجت من فمه! اركض!');vel.set(-Math.sin(a)*11,7,-Math.cos(a)*11);ground=false;softT=clock+4;hurtT=1.5;peak=P.y;puff(700,.4,.35);tone(240,.3,.2,'sine',620);burst(P.x,P.y+.6,P.z,['#a8e6ff','#ffffff'],18,4)}
function stepJaw(dt){const m=mobs.find(o=>o.id===jaw.id);jaw.t-=dt;if(!m||mode!=='play'||m.hp<=0){jaw=null;$('jaw').hidden=true;softT=clock+4;return}const a=m.g.rotation.y,l=m.size*.5,q=m.g.position;P.set(q.x-Math.sin(a)*l,q.y+m.size*.86-eye+Math.sin(clock*13)*.12,q.z-Math.cos(a)*l);vel.set(0,0,0);peak=P.y;ground=false;if(jaw.n>=jawNeed()){P.y=Math.max(P.y,q.y+.2);jawOut(1)}else if(jaw.t<=0)jawOut(0)}
addEventListener('pointerdown',e=>{if(jaw&&!(e.target.closest&&e.target.closest('#tMenu')))jawHit()},true);addEventListener('keydown',e=>{if(jaw&&e.code==='Space'&&!e.repeat)jawHit()},true);
TIP.dlong='هذا ديناصور طويل وطيب. يأكل العشب ولا يؤذيك.';
let dinoT=8;function stepDinos(dt){if(!modOn('dinos')||S.w||guest())return;dinoT-=dt;if(dinoT>0)return;dinoT=3.5+Math.random()*4;const l=matesHere(),i=Math.random()*(l.length+1)|0;asPlayer(l[i]||null,()=>{const n=k=>mobs.filter(m=>m.kind===k).length,[x,z]=(()=>{let x,z;for(let i=0;i<6;i++){const a=Math.random()*6.3,r=20+Math.random()*16;x=P.x+Math.cos(a)*r;z=P.z+Math.sin(a)*r;const[q,w]=toCell(x,z);if(q>3&&w>3&&q<W-4&&w<D-4&&landTop(q,w)*H>SEAY+.3)break}return[x,z]})(),home=Math.hypot(P.x-spawn[0],P.z-spawn[2])<26||S.home&&Math.hypot(P.x-S.home[0],P.z-S.home[2])<22;
  if(mobs.length>34)return;if(mobs.filter(m=>KIND[m.kind].dino).length<5)dinoT=1.2;const tri=mobs.filter(m=>m.kind==='horse'&&!m.own&&(m.look&3)===3).length,calm=mobs.filter(m=>KIND[m.kind].dino&&KIND[m.kind].tame).length;
  if(tri<1){const m=spawnMob('horse',x,z);if(m)m.look=3;return}if(calm<5&&(calm<2||Math.random()<.5)){const k=Math.random()<.15?'dlong':CALM[Math.random()*CALM.length|0];if(n(k)<(k==='dgalli'||k==='dbaby'?3:1))spawnMob(k,x,z);return}
  if(S.free||home||lit(x,z,9,P.y))return;const foes=mobs.filter(m=>KIND[m.kind].dino&&KIND[m.kind].foe),big=foes.filter(m=>KIND[m.kind].eat).length;if(foes.length>=3+S.diff*2)return;
  const u=Math.random();let k=u<.03&&S.day>1?'dgiga':u<.12?'drex':u<.24?'draptor':HUNT[Math.random()*HUNT.length|0];if(k==='dtroo'&&night<.3)k='dallo';if(KIND[k].eat&&big>=1+S.diff)k='dtiny';const m=spawnMob(k,x,z);if(!m)return;for(let i=1;i<(KIND[k].pack||1);i++)spawnMob(k,x+Math.random()*3-1.5,z+Math.random()*3-1.5);
  if((k==='drex'||k==='dgiga')&&!target){log('انتبه! '+KIND[k].n+' قريب.');roar(1)}})}
const roar=q=>{tone(95,1.1,.3*q,'sawtooth',42);puff(300,.9,.25*q)};
function hatchDino(){if(S.w===1||hoss||ride){log('انزل أولًا، ثم ضع البيضة على الأرض.');return}if(guest()){ev('hw',3);S.nag=[r2(P.x),r2(P.y),r2(P.z),S.w,3,0]}else{unown('me');const q=callHorse('me',P.x,P.z,P.y,yaw,3);if(!q){log('لا يوجد مكان هنا.');return}q.look=7;const p=q.g.position;S.nag=[r2(p.x),r2(p.y),r2(p.z),S.w,3,0]}take('dinoegg',1);cool=.5;log('فقست البيضة! اضغط على الديناصور بالزر الأيمن لتركبه.');roar(.4);save()}
// ---------- Cars: a key calls your own car; everything else works like a horse ----------
// look: bits 3-8 are the car, bits 9-21 its colour (0 = the colour it was made with, else 1 + rgb in 12 bits)
const PAINT=['#e8383f','#ff7a2e','#ffc93c','#3fae5a','#17a398','#2f8fe0','#2b4fb8','#7d5bd6','#e05bb0','#ffb3cf','#f6f4f0','#b9bfc9','#5b606e','#23222b','#8a5a3c','#d9c39a','#8fe0c8','#a8d8ff','#c8202c','#0f4d3a','#5a1f3d','#e9ff5a','#c9a227'],
 // badges of our own makers, each on a six-sided plate like the game's blocks
 MAKE={owailes:['OWAILES','#2a1b4a',[['#ffc93c',[-.1,-.62,.3,-.5,.02,-.25,-.06,.1,.14,.38,.52,.42,.2,.66,-.24,.6,-.52,.26,-.54,-.2,-.36,-.5]],['#ffffff',[.34,-.34,.44,-.1,.66,0,.44,.1,.34,.34,.24,.1,.02,0,.24,-.1]]]],
  owais:['OWAIS','#0d5c56',[['#ffe27a',[.3,-.56,.5,-.48,.56,-.28,.46,-.1,.26,-.06,.1,-.18,.06,-.38,.14,-.52]],['#ffffff',[-.66,.2,-.4,-.16,-.1,.16,.2,-.02,.66,.24,.66,.44,.2,.22,-.1,.42,-.4,.12,-.66,.46]]]],
  elias:['ELIAS','#1d1b22',[['#e0b23a',[-.34,-.56,.56,-.56,.42,-.32,-.42,-.32]],['#e0b23a',[-.44,-.13,.3,-.13,.16,.11,-.52,.11]],['#e0b23a',[-.54,.3,.42,.3,.28,.54,-.44,.54]]]],
  kawkab:['KAWKAB','#3b2b7a',[['#ff9d6b',[-.3,-.3,0,-.42,.3,-.3,.42,0,.3,.3,0,.42,-.3,.3,-.42,0]],['#ffffff',[-.74,.3,.7,-.42,.74,-.3,-.7,.44]]]],
  nakhla:['NAKHLA','#f0a94a',[['#6b4327',[-.06,-.1,.08,-.1,.14,.62,-.1,.62]],['#1f7a48',[0,-.2,-.6,.06,-.36,-.34,-.1,-.5,0,-.4,.1,-.5,.36,-.34,.6,.06]]]],
  jabal:['JABAL','#2f6f9f',[['#1d3b57',[-.7,.44,-.2,-.44,.08,.02,.24,-.2,.7,.44]],['#ffffff',[-.2,-.44,-.02,-.14,-.16,-.06,-.28,-.14,-.38,-.12]]]],
  mawja:['MAWJA','#f4f1ea',[['#2f8fe0',[-.66,.36,-.5,-.1,-.1,-.46,.36,-.36,.5,0,.26,.16,.14,-.1,-.08,-.06,-.1,.18,.16,.38,.66,.36,.66,.54,-.66,.54]]]],
  burj:['BURJ','#b8323c',[['#ffffff',[-.12,-.34,.12,-.34,.26,.6,-.26,.6]],['#ffe27a',[-.2,-.62,.2,-.62,.16,-.38,-.16,-.38]]]]};
const CARS=[null];
// n name, m maker, c colours [paint, second], f/b front and back end, w width, cl floor height, r wheel, zf/zr wheels, o outline [z,y]..., g cabin [glass foot, roof start, roof end, back glass foot, roof height], hz/bz door
const newCar=(n,m,c,f,b,w,cl,r,zf,zr,o,g,x={})=>CARS.push({n,m,c,f,b,w,cl,r,zf,zr,o,g,hz:-.78,bz:.34,sp:14,up:6.4,tune:[440,554],grp:'c',...x,bits:[c[0],'#ffffff']});
const sedan=(f,b,h,k=0)=>[[f,h-.24],[f+.12,h-.14],[-1.1,h],[b-.75,h+.04],[b-.06,h],[b,h-.14]],
 sport=(f,b,h)=>[[f,h-.3],[f+.1,h-.24],[-1.45,h-.08],[-1.05,h],[b-.5,h+.07],[b-.04,h+.04],[b,h-.1]],
 suv=(f,b,h)=>[[f,h-.16],[f+.08,h-.06],[-1.12,h],[b-.06,h+.02],[b,h-.06]],
 van=(f,b,h)=>[[f,h-.34],[f+.1,h-.2],[-1.05,h],[b-.05,h],[b,h-.06]];
newCar('سيارة السباق','',['#e8383f','#ffffff'],-1.9,1.6,1.3,.2,.36,-1.02,.95,0,0,{old:1,e:1.5,sp:17,wl:[.36,.26,.68],tune:[440,554],grp:'s'});
newCar('الجيب','jabal',['#17a398','#ffc93c'],-1.85,1.7,1.7,.42,.46,-1.25,1.05,suv(-1.85,1.7,1.1),[-.88,-.68,0,0,1.86],{open:1,bar:1,spare:1,bull:1,round:1,sp:13.5,up:7.6,climb:1,tune:[330,392],grp:'j',ar:1});
newCar('شاحنة العجلات الكبيرة','jabal',['#7d5bd6','#ffc93c'],-2.15,2,1.7,1.05,.82,-1.4,1.3,suv(-2.15,2,1.9),[-1.02,-.5,.42,.62,2.62],{bed:.75,flame:1,bar2:1,lw:.5,sp:12.5,up:9.2,climb:1,hit:1.8,tune:[147,110],grp:'j'});
newCar('سيارة المثلجات','mawja',['#ffb3cf','#fff4e6'],-1.75,2.5,1.85,.28,.38,-1.15,1.6,van(-1.75,2.5,1.08),[-1.2,-.85,2.42,2.48,2.25],{solid:1,cone:1,awn:1,round:1,top2:1,sp:11.5,up:6.2,tune:[784,659,784,1047],grp:'w'});
newCar('سيارة Owailes','owailes',['#4a1f8f','#ffc93c'],-2.35,1.85,1.94,.15,.42,-1.5,1.22,[[-2.35,.42],[-2.2,.56],[-1.3,.84],[-.95,.9],[.9,1.05],[1.7,1.08],[1.85,.92]],[-1.05,-.2,.5,1.5,1.42],{scis:1,wing:2,stripe:1,slim:1,skirt:1,vent:1,glow:'#b48cff',sp:30,up:6.6,tune:[523,659,784],grp:'o'});
newCar('سيارة أويس','owais',['#0e6e66','#e9d9a8'],-2.6,1.75,1.9,.17,.42,-1.72,1.1,[[-2.6,.58],[-2.48,.72],[-1.2,.94],[1,1.02],[1.66,.96],[1.75,.82]],[-.95,-.3,.45,1.45,1.44],{wing:1,slim:1,chrome:1,skirt:1,vent:1,glow:'#ffe27a',lux:1,sp:30,tune:[392,523,659],grp:'o'});
newCar('سيارة إلياس','elias',['#1f1e27','#c9a227'],-2.25,2.2,2.02,.38,.52,-1.5,1.42,[[-2.25,.86],[-2.16,1.02],[-1.08,1.16],[2.1,1.24],[2.2,1.08]],[-1.02,-.5,1.3,2.05,1.9],{d4:1,slim:1,chrome:1,vent:1,stripe:1,scoop:1,step:1,lux:1,ar:1,roofw:1,glow:'#ffe27a',sp:30,up:8,climb:1,hit:1.3,tune:[262,330,392],grp:'o'});
newCar('سيدان العائلة','kawkab',['#2f8fe0','#2f8fe0'],-2.25,2.1,1.78,.22,.37,-1.48,1.3,sedan(-2.25,2.1,1.0),[-1.05,-.4,.75,1.45,1.6],{d4:1});
newCar('السيدان الفخمة','nakhla',['#23222b','#b9bfc9'],-2.5,2.5,1.88,.22,.4,-1.65,1.6,sedan(-2.5,2.5,1.02),[-1.05,-.4,1,1.8,1.62],{d4:1,chrome:1,lux:1,sp:15.5,tune:[330,415]});
newCar('الليموزين','nakhla',['#f6f4f0','#b9bfc9'],-2.5,4.4,1.88,.22,.4,-1.65,3.4,sedan(-2.5,4.4,1.02),[-1.05,-.4,2.9,3.7,1.62],{d4:1,chrome:1,lux:1,sp:12.5,tune:[330,415]});
newCar('السيارة الرياضية','burj',['#c8202c','#23222b'],-2.3,1.75,1.84,.17,.39,-1.48,1.14,sport(-2.3,1.75,.94),[-1,-.25,.45,1.35,1.4],{wing:1,slim:1,skirt:1,sp:17.5,grp:'s'});
newCar('السوبر الصفراء','burj',['#ffc93c','#23222b'],-2.1,1.85,1.94,.14,.41,-1.35,1.25,[[-2.1,.4],[-2,.5],[-1.1,.86],[.7,1],[1.75,1.02],[1.85,.84]],[-1.05,-.25,.45,1.4,1.36],{scis:1,slim:1,vent:1,skirt:1,wing:1,sp:19,grp:'s'});
newCar('سيارة العضلات','jabal',['#ff7a2e','#23222b'],-2.55,1.9,1.9,.22,.42,-1.7,1.18,[[-2.55,.78],[-2.5,.96],[-1.05,1.02],[1.1,1.06],[1.84,1.04],[1.9,.86]],[-1,-.42,.4,1.15,1.52],{stripe:1,scoop:1,round:1,sp:17,tune:[196,247],grp:'s'});
newCar('سيارة الرالي','mawja',['#2b4fb8','#e9ff5a'],-2,1.75,1.8,.28,.4,-1.35,1.18,sedan(-2,1.75,1.02),[-1,-.4,.85,1.45,1.62],{wing:2,stripe:1,scoop:1,lamps:1,flap:1,sp:16.5,up:7.2,climb:1,grp:'s'});
newCar('المكشوفة','nakhla',['#a8d8ff','#f6f4f0'],-2.3,1.9,1.82,.2,.38,-1.5,1.2,sport(-2.3,1.9,.98),[-1,-.55,0,0,1.44],{open:1,chrome:1,lux:1,sp:16,grp:'s'});
newCar('الكلاسيكية','nakhla',['#8fe0c8','#f6f4f0'],-2.5,2.4,1.86,.24,.4,-1.65,1.5,[[-2.5,.82],[-2.42,1],[-1.05,1.08],[1,1.08],[2.3,1.16],[2.4,.9]],[-1.02,-.5,.6,1.2,1.64],{fins:1,round:1,chrome:1,top2:1,white:1,band:1,tune:[294,370],grp:'k'});
newCar('القديمة الصغيرة','kawkab',['#ffc93c','#f6f4f0'],-1.8,1.6,1.62,.24,.37,-1.12,1,[[-1.8,.62],[-1.7,.82],[-1.45,.98],[-.9,1.06],[.9,1.08],[1.35,.96],[1.55,.76],[1.6,.58]],[-.85,-.4,.4,1.15,1.68],{round:1,chrome:1,white:1,sp:12,tune:[494,392],grp:'k'});
newCar('سيارة الجد','burj',['#5a1f3d','#23222b'],-2.2,1.6,1.66,.34,.44,-1.5,.95,[[-2.2,.86],[-2.16,1.1],[-.95,1.14],[1.1,1.14],[1.5,1.06],[1.6,.8]],[-.86,-.62,.95,1.05,1.86],{solid2:1,round:1,chrome:1,white:1,fend:1,spare:1,top2:1,sp:11,tune:[311,233],grp:'k'});
newCar('هاتشباك','mawja',['#3fae5a','#3fae5a'],-1.95,1.55,1.74,.22,.37,-1.28,1.06,suv(-1.95,1.55,1.0),[-1,-.42,.95,1.45,1.66],{d4:1,sp:14.5});
newCar('سيارة المدينة الصغيرة','mawja',['#ffb3cf','#f6f4f0'],-1.4,1.15,1.58,.22,.34,-.98,.72,van(-1.4,1.15,1.04),[-.92,-.5,.7,1.05,1.74],{round:1,top2:1,sp:12.5,tune:[659,784]});
newCar('الكهربائية','kawkab',['#f6f4f0','#23222b'],-2.15,2,1.84,.2,.4,-1.45,1.3,[[-2.15,.66],[-2,.82],[-1.1,1],[1.3,1.06],[1.92,1.04],[2,.86]],[-1.15,-.25,.7,1.75,1.58],{d4:1,bar3:1,top2:1,quiet:1,nog:1,sp:17,tune:[880,1175]});
newCar('سيارة المستقبل','owailes',['#a8d8ff','#7dfff0'],-2.3,2.05,1.9,.14,.44,-1.5,1.35,[[-2.3,.44],[-2.1,.62],[-1.2,.88],[1.2,1],[2,.9],[2.05,.7]],[-1.5,-.3,.5,1.9,1.5],{scis:1,bar3:1,quiet:1,nog:1,glow:'#7dfff0',sp:18,tune:[988,1319],grp:'s'});
newCar('التاكسي','burj',['#ffc93c','#23222b'],-2.25,2.1,1.78,.22,.37,-1.48,1.3,sedan(-2.25,2.1,1.02),[-1.05,-.45,.8,1.4,1.66],{d4:1,taxi:1,check:1,grp:'w',tune:[440,440]});
newCar('سيارة الشرطة','burj',['#f6f4f0','#23345f'],-2.3,2.1,1.82,.22,.39,-1.5,1.3,sedan(-2.3,2.1,1.02),[-1.05,-.42,.78,1.42,1.64],{d4:1,siren:1,side:1,bull:1,sp:17,tune:[660,880,660,880],grp:'w'});
newCar('سيارة الإسعاف','nakhla',['#f6f4f0','#3fae5a'],-1.95,2.6,1.9,.28,.4,-1.3,1.65,van(-1.95,2.6,1.12),[-1.25,-.85,2.5,2.55,2.35],{solid:1,siren:1,band:1,leaf:1,sp:14,tune:[784,523,784,523],grp:'w'});
newCar('سيارة الإطفاء','jabal',['#c8202c','#f6f4f0'],-1.9,3.5,2,.36,.48,-1.1,2.3,van(-1.9,3.5,1.26),[-1.5,-1.25,.75,.8,2.3],{d4:1,siren:1,ladder:1,box:['#c8202c',1,3.4,2.1],chrome:1,band:1,sp:12.5,hit:1.4,tune:[392,523,392,523],grp:'w'});
newCar('الباص','kawkab',['#ff7a2e','#f6f4f0'],-2,5,2.05,.32,.46,-1.05,3.5,[[-2,.7],[-1.96,1.06],[-1.6,1.14],[4.95,1.14],[5,1.04]],[-1.8,-1.6,4.8,4.9,2.5],{bus:1,top2:1,sp:11.5,hit:1.4,tune:[262,330],grp:'w'});
newCar('باص المدرسة','kawkab',['#ffc93c','#23222b'],-2.6,4.2,2,.34,.46,-1.75,2.8,[[-2.6,.84],[-2.5,1.08],[-1.15,1.2],[4.15,1.2],[4.2,1.08]],[-1.1,-.9,4,4.1,2.46],{bus:1,band:1,round:1,sp:11.5,hit:1.4,tune:[294,370],grp:'w'});
newCar('شاحنة النقل','jabal',['#2f8fe0','#f6f4f0'],-1.9,4.4,2,.42,.5,-1.05,3.1,[[-1.9,.86],[-1.86,1.24],[-1.5,1.32],[.8,1.32],[.86,.8],[4.35,.8],[4.4,.7]],[-1.62,-1.4,.6,.7,2.45],{box:['#f6f4f0',.95,4.35,2.75],chrome:1,step:1,sp:11.5,hit:1.6,up:6.4,tune:[175,220],grp:'w'});
newCar('شاحنة القمامة','nakhla',['#3fae5a','#ffc93c'],-1.9,3.8,2,.42,.5,-1.05,2.6,[[-1.9,.86],[-1.86,1.24],[-1.5,1.32],[.8,1.32],[.86,.8],[3.75,.8],[3.8,.7]],[-1.62,-1.4,.6,.7,2.45],{box:['#2f8f5a',.95,3.5,2.5],band:1,hop:1,sp:11,hit:1.6,tune:[165,208],grp:'w'});
newCar('سيارة العائلة الكبيرة','mawja',['#5b606e','#5b606e'],-1.95,2.45,1.88,.24,.39,-1.3,1.6,van(-1.95,2.45,1.06),[-1.3,-.5,1.95,2.4,1.84],{d4:1,rack:1,sp:13.5});
newCar('بيك أب','jabal',['#c8202c','#23222b'],-2.3,2.7,1.9,.4,.46,-1.55,1.75,suv(-2.3,2.7,1.14),[-1,-.5,.55,.72,1.86],{bed:.85,step:1,sp:14,up:7.4,climb:1,tune:[294,349],grp:'j'});
newCar('بيك أب الصحراء','nakhla',['#d9c39a','#23222b'],-2.2,2.7,1.9,.52,.54,-1.5,1.75,suv(-2.2,2.7,1.26),[-.98,-.55,1.25,1.4,2.02],{d4:1,bed:1.5,bar2:1,bull:1,lamps:1,step:1,ar:1,sp:14,up:8.2,climb:1,tune:[262,311],grp:'j'});
newCar('الدفع الرباعي الأبيض','nakhla',['#f6f4f0','#8a5a3c'],-2.2,2.4,1.92,.4,.48,-1.48,1.52,suv(-2.2,2.4,1.16),[-1,-.55,1.9,2.25,1.96],{d4:1,rack:1,step:1,chrome:1,band:1,sp:14.5,up:7.8,climb:1,tune:[294,370],grp:'j'});
newCar('كروس أوفر','mawja',['#e05bb0','#23222b'],-2.05,1.9,1.82,.32,.43,-1.38,1.25,suv(-2.05,1.9,1.08),[-1.05,-.42,1.15,1.8,1.74],{d4:1,top2:1,ar:1,sp:14.5,up:7,climb:1,grp:'j'});
newCar('عربة الرمال','kawkab',['#e9ff5a','#23222b'],-1.7,1.45,1.5,.42,.5,-1.25,1.1,[[-1.7,.62],[-1.55,.74],[-.85,.92],[1,.96],[1.4,.9],[1.45,.7]],[-.7,-.5,0,0,1.84],{open:1,cage:1,lamps:1,nog:1,xr:1,sp:15.5,up:8.6,climb:1,tune:[349,440],grp:'j'});
newCar('سيارة التخييم','jabal',['#8fe0c8','#fff4e6'],-1.9,2.5,1.9,.3,.41,-1.25,1.6,van(-1.9,2.5,1.1),[-1.45,-.95,2.4,2.46,2.2],{d4:1,top2:1,rack:1,round:1,band:1,awn:1,white:1,sp:12,tune:[523,440],grp:'w'});
newCar('سيارة التوصيل','burj',['#e8383f','#f6f4f0'],-1.9,2.3,1.84,.26,.38,-1.25,1.5,van(-1.9,2.3,1.08),[-1.2,-.7,2.2,2.25,2.05],{solid:1,leaf:2,sp:13,tune:[587,740],grp:'w'});
newCar('الجرّار','nakhla',['#3fae5a','#ffc93c'],-2.1,.95,1.3,.56,.5,-1.5,.4,[[-2.1,.95],[-2.05,1.3],[-.72,1.36],[-.6,1.12],[.9,1.16],[.95,.9]],[-.66,-.56,.62,.7,2.35],{tr:1,round:1,pipe:1,frame:1,nog:1,sp:10.5,up:7.6,climb:1,hit:1.5,tune:[147,185],grp:'w'});
newCar('سيارة الأحلام الذهبية','owailes',['#c9a227','#23222b'],-2.5,1.9,1.94,.16,.43,-1.62,1.2,[[-2.5,.5],[-2.38,.64],[-1.25,.92],[-.95,.96],[1,1.04],[1.8,1.02],[1.9,.84]],[-1,-.28,.5,1.55,1.44],{wing:2,slim:1,chrome:1,skirt:1,vent:1,lux:1,glow:'#ffe27a',sp:19.5,tune:[523,659,880],grp:'s'});
newCar('سيارة الجليد','mawja',['#a8d8ff','#ffffff'],-2.2,2.1,1.9,.4,.5,-1.45,1.35,suv(-2.2,2.1,1.16),[-1,-.5,1.35,1.8,1.9],{d4:1,rack:1,bar2:1,ar:1,step:1,glow:'#a8e6ff',sp:14.5,up:8,climb:1,tune:[784,988],grp:'j'});
newCar('سيارة الحلوى','kawkab',['#ff8fc0','#8fe0c8'],-1.75,1.6,1.7,.26,.4,-1.12,1,[[-1.75,.64],[-1.62,.86],[-1.3,1.02],[-.9,1.08],[.95,1.1],[1.4,.96],[1.6,.64]],[-.88,-.45,.55,1.1,1.76],{round:1,white:1,top2:1,sweet:1,sp:13,tune:[659,784,988],grp:'k'});
newCar('المستكشفة','jabal',['#23222b','#23222b'],-2.5,2.42,1.94,.3,.42,-1.55,1.28,suv(-2.5,2.42,1.14),[-1.05,-.45,1.75,2.3,1.82],{d4:1,rack:1,step:1,ar:1,sp:16,up:7.2,climb:1,tune:[330,392],grp:'j'});
// 44: the player's own car file (mycar.js). Without the file it is drawn as car 43
newCar('سيارتي الخاصة','jabal',['#23222b','#23222b'],-2.5,2.42,1.94,.3,.42,-1.55,1.28,suv(-2.5,2.42,1.14),[-1.05,-.45,1.75,2.3,1.82],{d4:1,rack:1,step:1,ar:1,sp:20,up:7.2,climb:1,tune:[330,415],grp:'me'});
// three cars for everyone, by real makers (CC BY): the same model in both looks. The plain shape is only seen until the file is here
newCar('الأنيقة','burj',['#e6e8ea','#e6e8ea'],-2.45,2.43,1.86,.34,.36,-1.45,1.43,[[-2.45,.62],[-2.2,.86],[-1.3,.98],[1.7,1.02],[2.43,.9]],[-1.2,-.5,1,1.9,1.47],{sp:26,up:5.5,tune:[392,494],grp:'n',car9:'eclass'});
newCar('الملكية','burj',['#101114','#101114'],-2.7,2.7,1.95,.36,.4,-1.65,1.65,[[-2.7,.8],[-2.4,1.02],[-1.3,1.08],[1.9,1.08],[2.7,.94]],[-1.2,-.4,1.2,2,1.57],{sp:28,up:5.5,tune:[262,330],grp:'n',car9:'ghost',rhd:1});
newCar('رحّال الجبال','jabal',['#3a3f22','#3a3f22'],-2.5,2.42,1.94,.3,.42,-1.55,1.28,suv(-2.5,2.42,1.14),[-1.05,-.45,1.75,2.3,1.95],{d4:1,rack:1,step:1,ar:1,sp:18,up:8,climb:1,tune:[294,370],grp:'n',car9:'defender',rhd:1});
// 48: the rowing boat. Not a car of the garage: the item "boat" puts it on the water, and it goes back to the bag when you get off
newCar('القارب','',['#b87742','#fff4e6'],-1.95,1.95,1.5,.2,.3,-1,1,[[-1.95,.6],[1.95,.6]],[-1,-.5,.5,1,1.4],{boat:1,old:1,quiet:1,e:1.3,wl:[.3,.26,.68],sp:9,tune:[659,523],grp:'boat'});
const BOAT=CARS.length-1,boatOn=()=>!!hoss&&carOf(hoss.look)===BOAT,wetCell=(a,b)=>a>2&&b>2&&a<W-3&&b<D-3&&!landCol[a+b*W]&&tops[a+b*W]<=SEA;
function fixNag(){if(S&&S.nag&&carOf(S.nag[4])===BOAT&&!boatOn()){S.nag=S.nag0||null;delete S.nag0}}
function useBoat(){
  if(boatOn())return boatOff();if(hoss||ride){log('انزل أولًا، ثم اركب القارب.');return}if(S.w){log('القارب يعمل في '+WN[0]+' فقط.');return}
  const[a,b]=toCell(P.x,P.z);let best=null,bv=1e9;disc(a,b,7,(x,z,d)=>{if(!wetCell(x,z))return;for(let i=0;i<6;i++){const o=nb(z,i);if(!wetCell(x+o[0],z+o[1]))return}const dx=cx(x,z)-P.x,dz=cz(z)-P.z,l=Math.hypot(dx,dz)||1,v=l-(-Math.sin(yaw)*dx-Math.cos(yaw)*dz)/l*2;if(v<bv){bv=v;best=[x,z]}});
  if(!best||P.y>SEAY+7){log('قف قرب البحر أو بحيرة، ثم استعمل القارب.');return}
  const l=lookOf(BOAT,0);fixNag();S.nag0=S.nag||null;S.nag=[0,0,0,0,l,1];fly=glide=false;sitOn(l);P.set(cx(...best),SEAY-.04,cz(best[1]));vel.set(0,0,0);ground=true;swim=false;peak=P.y;S.done.boat=1;puff(500,.3,.25);burst(P.x,SEAY,P.z,['#ffffff','#7ff0e4'],16,3);ui=1;
  if(!S.done.boat2){S.done.boat2=1;log(touch?'ادفع العصا لتجدّف. زر الحصان: تنزل عند الشاطئ.':'W للتجديف، وShift أسرع. اضغط H لتنزل عند الشاطئ.')}save();
}
function boatOff(force){
  let best=null,bv=1e9;if(!force){const[a,b]=toCell(P.x,P.z);disc(a,b,5,(x,z)=>{if(x<3||z<3||x>W-4||z>D-4||!landCol[x+z*W])return;const y=landTop(x,z)*H,v=Math.hypot(cx(x,z)-P.x,cz(z)-P.z);if(Math.abs(y-SEAY)<2.6&&v<bv&&!hitWall(cx(x,z),y+.02,cz(z))){bv=v;best=[cx(x,z),y+.02,cz(z)]}});
    if(!best&&deepSea(P.x,P.z)){log('الماء عميق هنا. اقترب من الشاطئ، ثم انزل.');return}}
  letGo();fixNag();if(best)P.set(...best);vel.set(0,0,0);peak=P.y;if(!force){puff(500,.15,.15);if(!S.done.boat3){S.done.boat3=1;log('رجع القارب إلى حقيبتك.')}save()}ui=1}
// The deep sea round the far island: only a boat gets over it. Swimmers, riders, cars, dragons, wings, ice roads and bridges turn back.
let seaP=null,boatPre=0;function seaGuard(){
  if(S&&!S.w&&!openLand&&!guest()&&!S.done.mpTip){S.done.mpTip=1;log('جديد: أرض واحدة كبيرة، وجزيرة بعيدة تصلها بالقارب! اصنع عالمًا جديدًا من «عوالمي» لتراها.')}
  if(!boatPre&&S&&S.bag.boat&&REAL.on&&REAL.boat){boatPre=1;REAL.boat()}
  if(!S||S.w||openLand!==2){seaP=null;return}if(!deepSea(P.x,P.z)){seaP=[P.x,P.z];if(P.z<ISLEZ&&!S.done.isle){S.done.isle=1;log('وصلت إلى الجزيرة البعيدة! هنا كل البوابات.')}return}
  if(boatOn()||onBoat()||crew||boost>0)return;if(seaP&&Math.hypot(P.x-seaP[0],P.z-seaP[1])<14){P.x=seaP[0];P.z=seaP[1]}else{P.set(...seaBeach);vel.y=0;peak=P.y}
  vel.x*=-.5;vel.z*=-.5;pull=null;hint(ride||fly||glide?'الريح قوية فوق البحر! تصل إلى الجزيرة بالقارب فقط.':'البحر عميق وتياره قوي! تصل إلى الجزيرة بالقارب فقط.')}
// the boat of the blocks look: a wooden hull from five ribs, two benches and two oars that row
let boatG=null;function boatMesh(){
  if(!boatG){const o=pile(),R1=[[-1.95,.06,.86],[-1.35,.5,.7],[0,.74,.6],[1.3,.66,.62],[1.9,.5,.68]];for(let i=1;i<R1.length;i++){const[a,w0,h0]=R1[i-1],[c,w1,h1]=R1[i];for(const s of[-1,1]){const A=[s*w0*.6,.06,a],E=[s*w1*.6,.06,c],F=[s*w1,h1,c],G=[s*w0,h0,a],M1=[s*w0*.86,h0*.5,a],M2=[s*w1*.86,h1*.5,c];o.quad('#8e5a30',A,E,M2,M1);o.quad('#b87742',M1,M2,F,G);o.beam('#fff4e6',[s*w0,h0+.02,a],[s*w1,h1+.02,c],.09,.07)}o.quad('#a5683a',[-w0*.6,.07,a],[w0*.6,.07,a],[w1*.6,.07,c],[-w1*.6,.07,c])}
    o.quad('#b87742',[-.5,.68,1.9],[.5,.68,1.9],[.3,.06,1.9],[-.3,.06,1.9]);o.beam('#fff4e6',[-.5,.7,1.9],[.5,.7,1.9],.09,.07);o.part('b','#e2a566',0,.42,.35,1.3,.07,.34);o.part('b','#e2a566',0,.42,1.35,1.1,.07,.34);o.part('b','#8e5a30',0,.5,-1.95,.2,.98,.16);o.part('b','#17a398',0,1.04,-1.95,.22,.16,.18);
    const r=pile();r.beam('#e2a566',[-.5,0,0],[1.5,0,0],.06);r.part('b','#fff4e6',1.72,0,0,.5,.05,.2);boatG=[o.geo(),r.geo()]}
  const g=new THREE.Group(),h=new THREE.Mesh(boatG[0],carM),oars=[];h.castShadow=true;g.add(h);for(const s of[-1,1]){const q=new THREE.Mesh(boatG[1],carM);q.position.set(s*.72,.72,-.1);q.castShadow=true;g.add(q);oars.push(q)}return{g,oars}}
function boatRig(m,d){const real=REAL.on&&REAL.boat,key=real?'boatR':'boat';if(m.whT!==key){const F=real?REAL.boat():null;if(real&&!F){if(m.wh)m.wh.visible=false;m.fur.morphTargetInfluences[0]=m.fur.morphTargetInfluences[1]=0;return}boatSet(m,F,key)}boatRow(m,d)}
function boatSet(m,F,key){
  if(m.wh)m.fur.remove(m.wh);m.whT=key;m.whs=m.drG=null;const g=m.wh=new THREE.Group();if(F){g.add(F);m.oars=[1,-1].map(s=>F.getObjectByName(s>0?'Oar_L':'Oar_R')).filter(Boolean);F.rotation.y=Math.PI}else{const q=boatMesh();g.add(q.g);m.oars=q.oars}
  // an unseen lid just above the floor: the sea is drawn after it, so no water shows inside the boat
  const lid=new THREE.Mesh(new THREE.CircleGeometry(1,20),new THREE.MeshBasicMaterial({colorWrite:false}));lid.rotation.x=-Math.PI/2;lid.scale.set(F?.64:.66,F?1.55:1.7,1);lid.position.y=F?.46:.5;lid.renderOrder=9;g.add(lid);m.fur.add(g)}
function boatRow(m,d){
  m.row=(m.row||0)+(d>0&&d<3?d*1.25:0);const i=m.fur.morphTargetInfluences;i[0]=i[1]=0;m.fur.position.y=(m.whT==='boatR'?.24:.03)+Math.sin(clock*1.7)*.025;m.fur.rotation.z=Math.sin(clock*1.3)*.02;
  m.oars.forEach((o,k)=>{const s=k?1:-1,real=m.whT==='boatR';o.quaternion.setFromEuler(new THREE.Euler(0,real?s*-Math.sin(m.row)*.45:(k?0:Math.PI)+s*Math.sin(m.row)*.45,(real?k?1:-1:-1)*(.2-Math.cos(m.row)*.16)))})}
const OWN=44,idOf=t=>t===OWN?MYCAR.cur:CARS[t]?.car9||'';MYCAR.use({srgb:()=>REAL.on,adapt:REAL.adapt});for(const q of CARS)if(q?.car9)MYCAR.ship[q.car9]=q.car9;
const GRP={n:'سيارات حقيقية',o:'سيارات خاصة',s:'رياضية',c:'كل يوم',j:'جبال ورمال',k:'كلاسيكية',w:'سيارات العمل'};
for(const q of CARS)if(q){q.r=q.wl?q.wl[0]:q.r;q.e=q.e||Math.min(q.g[4]-.36+(q.open?.06:0),(q.o.find((v,i)=>v[0]>=0)[1])+.56);q.dx=q.old||q.tr?0:q.w*.22;q.lift=q.e-1.45;q.door=!q.old&&!q.cage&&!q.tr&&q.grp!=='me'&&!q.car9}
const carShape=(t,pc)=>{const dk='#2f2b3d',gl='#a8e6ff',li='#fff3b0',rl='#ff4f4f',st='#9aa3d2',two=f=>[-1,1].flatMap(f);
 if(t===1)return[['b',pc,0,.44,.05,1.12,.34,2.7],['s',pc,0,.46,-1.35,.52,.2,.62],['s',pc,0,.56,.85,.5,.3,.8],['b','#ffffff',0,.625,-.95,.26,.03,1.1],['b','#ffffff',0,.86,.95,.2,.03,.6],['b',dk,0,.34,-1.92,1.3,.06,.34],['b',dk,0,1.12,1.42,1.5,.07,.38],...two(q=>[['b',dk,q*.5,.9,1.42,.06,.42,.2],['s',li,q*.36,.52,-1.72,.12,.07,.1],['s',rl,q*.38,.55,1.42,.13,.07,.06],['b','#b8242c',q*.58,.4,.1,.22,.26,1.3],['b',gl,q*.3,.74,-.5,.5,.16,.04,-.5]]),['h',dk,0,.78,-.38,.2,.03,.2,1.1]];};
const paintOf=l=>Math.min(4096,l>>9&8191),carHue=c=>'#'+(c-1).toString(16).padStart(3,'0'),toPaint=h=>1+parseInt([1,3,5].map(i=>Math.round(parseInt(h.slice(i,i+2),16)/17).toString(16)).join(''),16),lookOf=(t,c)=>t<<3|c<<9;
const carM=new THREE.MeshStandardMaterial({vertexColors:true,metalness:.35,roughness:.3,envMapIntensity:1.15,side:THREE.DoubleSide}),carG=new THREE.MeshStandardMaterial({color:0x9fd4ea,metalness:.1,roughness:.05,envMapIntensity:1.3,transparent:true,opacity:.3,depthWrite:false,side:THREE.DoubleSide}),carL=new THREE.MeshBasicMaterial({vertexColors:true});
// collects coloured pieces into one mesh
function pile(){const p=[],c=[],k=new THREE.Color(),o={p,tri(col,...v){k.set(col);for(const q of v){p.push(q[0],q[1],q[2]);c.push(k.r,k.g,k.b)}},quad(col,a,b,d,e){o.tri(col,a,b,d);o.tri(col,a,d,e)},
  put(col,g,m){const q=g.index?g.toNonIndexed():g.clone();q.applyMatrix4(m);const a=q.attributes.position;k.set(col);for(let i=0;i<a.count;i++){p.push(a.getX(i),a.getY(i),a.getZ(i));c.push(k.r,k.g,k.b)}},
  part(s,col,x,y,z,sx,sy=sx,sz=sx,rx=0,rz=0,ry=0){o.put(col,BG[s],new THREE.Matrix4().compose(new V3(x,y,z),new THREE.Quaternion().setFromEuler(new THREE.Euler(rx,ry,rz)),new V3(sx,sy,sz)))},
  beam(col,a,b,w,h=w){const A=new V3(...a),B=new V3(...b),m=new THREE.Matrix4().lookAt(A,B,Math.abs(A.x-B.x)+Math.abs(A.z-B.z)<1e-3?new V3(0,0,1):new V3(0,1,0));m.scale(new V3(w,h,A.distanceTo(B)+w*.6));m.setPosition(A.add(B).multiplyScalar(.5));o.put(col,BG.b,m)},
  geo(){const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(p,3));g.setAttribute('color',new THREE.Float32BufferAttribute(c,3));g.computeVertexNormals();g.computeBoundingSphere();return g}};return o}
// a flat picture from [colour, points] on the front or the back of the car
function badge(o,mk,x,y,z,s,back){const[,bg,ps]=MAKE[mk],d=back?1:-1,at=(l,pts)=>{const v=[];for(let i=0;i<pts.length;i+=2)v.push(new THREE.Vector2(pts[i],pts[i+1]));return[v,THREE.ShapeUtils.triangulateShape(v,[])]},hx=r=>Array.from({length:6},(_,i)=>[Math.sin(i*1.0472)*r,Math.cos(i*1.0472)*r]).flat();
  [['#e9e6ee',hx(1.16)],[bg,hx(1)],...ps].forEach(([col,pts],l)=>{const[v,t]=at(l,pts);for(const q of t)o.tri(col,...q.map(i=>[x+v[i].x*s*(back?1:-1),y-v[i].y*s,z+d*l*.006]))})}
const RIG={};
function carRig(t,ci){const key=t+'/'+ci;if(RIG[key])return RIG[key];const ks=Object.keys(RIG);if(ks.length>90){const e=RIG[ks[0]];for(const a of['body','lamp','glass','wg','wb','door','dgl'])e[a]?.dispose();delete RIG[ks[0]]}
  const q=CARS[t],pa=ci?carHue(ci):q.c[0],c2=q.c[1],dk='#24222c',st='#c9ced8',gr='#3b3946',seat=q.lux?'#c98f5a':'#5a5566',body=pile(),lamp=pile(),glass=pile(),door=pile(),dgl=pile();
  if(q.old){for(const[s,col,x,y,z,sx,sy,sz,rx,rz]of carShape(1,pa))body.part(s,col,x,y,z,sx,sy,sz,rx,rz);return RIG[key]={body:body.geo()}}
  const{f,b,w,cl,r,zf,zr,o,g}=q,hw=w/2,mid=(f+b)/2,half=(b-f)/2,pin=z=>1-.1*Math.abs((z-mid)/half)**5,ra=r*1.16,bd=.07,top=z=>{for(let i=1;i<o.length;i++)if(z<=o[i][0]){const[a,y]=o[i-1],[c,d]=o[i];return y+(d-y)*(z-a)/(c-a||1)}return o[o.length-1][1]};
  // lower body: the side outline with wheel arches, pulled across the car
  {const s=[...o],lo=q.tr?.7:cl;s.push([b,lo+.1],[b-.1,lo]);if(!q.tr&&!q.xr)for(const z of[zr,zf]){const a0=Math.asin(clamp((lo-r)/ra,-.95,.95));for(let i=0;i<=10;i++){const a=a0+(Math.PI-2*a0)*i/10;s.push([z+Math.cos(a)*ra,r+Math.sin(a)*ra])}}s.push([f+.1,lo],[f,lo+.1]);
   const sh=new THREE.Shape(s.map(v=>new THREE.Vector2(...v))),ex=new THREE.ExtrudeGeometry(sh,{depth:w-bd*2,bevelEnabled:true,bevelThickness:bd,bevelSize:bd,bevelOffset:-bd,bevelSegments:2,steps:1}),a=ex.attributes.position,tone=new THREE.Color(pa);for(let i=0;i<a.count;i++){const z=a.getX(i),y=a.getY(i),d=a.getZ(i);a.setXYZ(i,(hw-bd-d)*pin(z),y,z)}body.put('#'+tone.getHexString(),ex,new THREE.Matrix4())}
  const X=(z,d=0)=>hw*pin(z)+d,yA=top(g[0]),wb=hw-.07,wr=q.bus||q.solid?wb*.97:wb*.84,rf=g[4],roof=q.top2?c2:pa,two=F=>[-1,1].forEach(F);
  body.part('b',dk,0,cl+.12,mid,w*.62,.2,(b-f)*.9);
  // bumpers, grille, lights, plates, badges
  const ny=o[0][1],ty=o[o.length-1][1],ch=q.chrome?st:dk;
  body.part('b',ch,0,cl+.13,f-.02,w*.88,.13,.1);body.part('b',ch,0,cl+.15,b+.02,w*.88,.14,.1);
  const gy=(ny+cl+.2)/2,gh=Math.max(.1,ny-cl-.3);if(!q.nog){body.part('b',ch===st?st:gr,0,gy,f-.012,w*.46,gh+.05,.03);body.part('b','#15141a',0,gy,f-.02,w*.43,gh,.03);if(q.chrome||q.lux)for(let i=-3;i<4;i++)body.part('b',st,i*w*.06,gy,f-.036,.018,gh,.02);else body.part('b',gr,0,gy,f-.036,w*.43,.025,.02)}
  const ly=q.slim?ny-.05:ny-.13;two(s=>{const x=s*w*.36;if(q.round){body.part('t',st,x,ly,f-.02,.145,.06,.145,Math.PI/2);lamp.part('t','#fff6cf',x,ly,f-.045,.115,.05,.115,Math.PI/2)}else if(q.slim){lamp.part('b','#f4fbff',x,ly,f-.0,.34,.05,.1,0,s*.18,s*-.25);body.part('b','#15141a',x,ly-.06,f+.0,.36,.07,.06,0,s*.18,s*-.25)}else{body.part('b','#15141a',x,ly,f-.005,.36,.17,.05);lamp.part('b','#fff6cf',x+s*.03,ly,f-.022,.24,.11,.05)}
    lamp.part('b','#ffae3b',s*(w*.36+(q.round?.0:.0)),ly-.15,f-.03,.12,.035,.03);
    if(q.round)lamp.part('s','#ff4038',s*w*.38,ty-.14,b+.02,.085,.11,.05);else lamp.part('b','#ff4038',s*w*.36,ty-.1,b+.014,q.slim?.42:.3,q.slim?.05:.13,.04);if(!q.slim&&!q.round)lamp.part('b','#fff0e0',s*w*.36,ty-.2,b+.014,.2,.04,.04);
    if(!q.quiet)body.part('t',st,s*w*.28,cl+.06,b+.05,.05,.16,.05,Math.PI/2);
    if(q.vent){body.part('b','#15141a',s*w*.4,cl+.24,f-.015,.28,.16,.05);body.part('b','#15141a',s*(hw-.0),cl+.5,zr-ra-.22,.05,.22,.34)}
    if(q.skirt)body.part('b',dk,s*(hw-.01),cl+.03,(zf+zr)/2,.1,.07,zr-zf-ra*2);
    if(q.step)body.part('b',ch,s*(hw+.1),cl-.02,(zf+zr)/2,.2,.05,zr-zf-ra*2);
    if(q.ar&&!q.xr)for(const z of[zf,zr])for(let i=0;i<7;i++){const a=.1+i*.49,v=ra+.02;body.part('b',dk,s*(X(z,-.02)),r+Math.sin(a)*v,z+Math.cos(a)*v,.14,.07,.34,Math.PI/2-a)}
    if(q.fend){for(const z of[zf,zr])for(let i=0;i<8;i++){const a=.15+i*.41,v=r+.1;body.part('b',dk,s*(hw+.14),r+Math.sin(a)*v,z+Math.cos(a)*v,.36,.05,.26,Math.PI/2-a)}body.part('b',dk,s*(hw+.14),r-.05,(zf+zr)/2,.34,.05,zr-zf-r*1.9)}
    if(q.tr)body.part('b',pa,s*.62,1.28,zr,.34,.07,1.25);
    if(q.fins){body.part('b',pa,s*(hw-.13),1.2,1.75,.07,.22,1.2,-.1);lamp.part('k','#ff4038',s*(hw-.13),1.2,2.36,.07,.18,.07,Math.PI/2)}
    if(q.band)body.part('b',c2,s*(hw+.004),cl+.42,(zf+zr)/2,.02,.12,(zr-zf)-ra*2);
    if(q.side)body.part('b',c2,s*(hw+.004),cl+.44,1.72,.02,.36,.5);
    if(q.check)for(let i=0;i<12;i++)body.part('b',i%2?'#f6f4f0':'#23222b',s*(hw+.005),cl+.56+(i%2?.05:-.05),(zf+ra+.08)+i*(zr-zf-ra*2-.16)/11,.02,.1,(zr-zf-ra*2)/12);
    if(q.leaf){const z=1.1;body.part('b',q.leaf===1?c2:'#ffc93c',s*(hw+.012),1.62,z,.02,.5,.5,Math.PI/4);body.part('b','#ffffff',s*(hw+.02),1.62,z,.02,q.leaf===1?.34:.26,q.leaf===1?.1:.26);if(q.leaf===1)body.part('b','#ffffff',s*(hw+.02),1.62,z,.02,.1,.34)}
    if(q.flame)for(let i=0;i<4;i++)body.part('k',['#ffc93c','#ff8a2e'][i%2],s*(hw+.005),cl+.5+(i%2)*.16,f+.55+i*.22,.12,.7,.02,-Math.PI/2);
    if(q.flap)body.part('b',c2,s*(hw-.08),cl-.04,zr+ra+.06,.24,.3,.03);
    if(q.sweet)for(let i=0;i<4;i++)body.part('s',['#ffe27a','#8fe0c8','#ffffff','#a8d8ff'][i],s*(hw-.0),cl+.34+(i%2)*.18,-.5+i*.34,.05,.07,.07)});
  if(q.bar3){lamp.part('b','#f4fbff',0,ly+.02,f-.0,w*.7,.03,.06);lamp.part('b','#ff4038',0,ty-.06,b+.012,w*.8,.035,.05)}
  if(q.m){badge(body,q.m,0,q.nog?ny-.16:Math.min(ny-.05,gy+gh*.3),f-.05,q.slim?.09:.125);badge(body,q.m,0,ty-.08,b+.03+(q.spare?.24:0),.1,1)}
  const strip=(x,wd,col)=>{for(let i=1;i<o.length;i++){let[a,y]=o[i-1],[c,d]=o[i];if(g[0]<c&&g[0]>a){d=top(g[0]);c=g[0]}else if(a>=g[0]&&c<=g[3])continue;else if(a<g[3]&&c>g[3]&&a>=g[0]){y=top(g[3]);a=g[3]}body.quad(col,[x-wd,y+.012,a],[x+wd,y+.012,a],[x+wd,d+.012,c],[x-wd,d+.012,c])}if(!q.open)body.quad(col,[x-wd,rf+.066,g[1]],[x+wd,rf+.066,g[1]],[x+wd,rf+.066,g[2]],[x-wd,rf+.066,g[2]])};
  if(q.stripe){strip(-.2,.11,c2);strip(.2,.11,c2)}
  if(q.scoop)body.part('b',dk,0,top(-1.6)+.05,-1.6,.5,.12,.5);
  if(q.bull){body.beam(dk,[-w*.34,cl+.1,f-.14],[-w*.34,ny+.02,f-.14],.07);body.beam(dk,[w*.34,cl+.1,f-.14],[w*.34,ny+.02,f-.14],.07);body.beam(dk,[-w*.34,ny,f-.14],[w*.34,ny,f-.14],.07)}
  if(q.lamps)for(const x of[-.5,-.18,.18,.5]){body.part('t',dk,x,ny+.1,f+.02,.12,.07,.12,Math.PI/2);lamp.part('t','#fff6cf',x,ny+.1,f-.02,.095,.05,.095,Math.PI/2)}
  if(q.spare){const y=(ty+cl)/2+.16;body.part('t',dk,0,y,b+.13,r*.84,.2,r*.84,Math.PI/2);body.part('t',q.lux?pa:st,0,y,b+.15,r*.55,.21,r*.55,Math.PI/2);if(q.lux)badge(body,q.m,0,y,b+.27,.2,1)}
  if(q.wing){const y=ty+(q.wing===2?.34:.13),z=b-.18;body.part('b',q.wing===2?dk:pa,0,y,z,w*.9,.045,.34,.1);two(s=>{body.part('b',dk,s*w*.3,(y+ty)/2,z,.05,y-ty+.08,.16);if(q.wing===2)body.part('b',c2,s*w*.45,y+.02,z,.04,.2,.4)})}
  if(q.roofw)body.part('b','#24222c',0,rf+.05,g[2]+.16,w*.78,.05,.42,.14);
  if(q.pipe){body.part('t',dk,.28,1.75,-1.5,.055,.9,.055)}
  // cabin
  const A0=s=>[s*wb,yA,g[0]],A1=s=>[s*wr,rf,g[1]],C1=s=>[s*wr,rf,g[2]],C0=s=>[s*wb,top(g[3]),g[3]],at=(p,k,u)=>p.map((v,i)=>v+(k[i]-v)*u),pw=.075,bz=q.bz,hz=q.hz,onRoof=(s,z)=>z<g[1]?at(A0(s),A1(s),(z-g[0])/(g[1]-g[0])):[s*wr,rf,z],low=(s,z)=>[s*wb,top(z),z];
  const ez=q.open?1.05:Math.min(g[3]-.1,q.bus||q.solid?1.1:g[3]);
  {const zs=[g[0]+.02,...o.map(v=>v[0]).filter(z=>z>g[0]+.03&&z<ez-.01),ez];for(let i=1;i<zs.length;i++){const a=zs[i-1],c=zs[i],y=top(a)+.016,d=top(c)+.016;body.quad('#2b2833',[-wb,y,a],[wb,y,a],[wb,d,c],[-wb,d,c])}}
  const dy=top(0);body.part('b','#33303d',0,yA+.05,g[0]+.22,w*.84,.14,.3);body.part('b',q.lux?'#a9713f':'#4a4656',0,yA+.055,g[0]+.38,w*.82,.05,.03);lamp.part('b','#7dfff0',-q.dx,yA+.11,g[0]+.375,.2,.045,.02);lamp.part('b','#ffd98a',q.dx*.1,yA+.07,g[0]+.38,.16,.09,.02);
  {const sz=Math.max(g[0]+.56,-.5),tor=new THREE.TorusGeometry(.155,.02,5,14);body.put('#1b1a22',tor,new THREE.Matrix4().compose(new V3(-q.dx,yA+.13,sz),new THREE.Quaternion().setFromEuler(new THREE.Euler(-.5,0,0)),new V3(1,1,1)));body.part('b','#1b1a22',-q.dx,yA+.13,sz,.28,.03,.02,-.5);body.beam('#1b1a22',[-q.dx,yA+.12,sz],[-q.dx,yA+.04,sz-.2],.04)}
  for(const s of q.dx?[-1,1]:[0]){body.part('b',seat,s*q.dx,dy+.14,.34,.44,.42,.13,.16);body.part('b',seat,s*q.dx,dy+.42,.39,.24,.16,.1,.16)}
  if(q.bus)for(let z=1.1;z<g[2]-.3;z+=.8)two(s=>body.part('b','#2f6fb0',s*w*.25,dy+.16,z,.72,.44,.12));else if(q.d4&&g[2]>.7){for(let z=Math.min(1.15,g[2]);z<g[2]+.05;z+=.95)body.part('b',seat,0,dy+.12,z,w*.72,.4,.14,.2)}
  const post=s=>(body.beam(q.frame||q.cage?dk:pa,A0(s),A1(s),pw),0);two(post);
  if(!q.cage){const gq=(o2,a,b2,c,d)=>o2.quad('#fff',a,b2,c,d);gq(glass,A0(-1),A0(1),A1(1),A1(-1))}body.beam(q.open?dk:pa,A1(-1),A1(1),pw);
  if(!q.open){
   two(s=>{body.beam(pa,C0(s),C1(s),q.solid||q.bus?pw:pw*1.5);body.beam(roof,A1(s),C1(s),pw);body.beam(dk,low(s,g[0]),low(s,g[3]),.035)});
   const m=wr*.62,ht=rf+.055,z1=g[1],z2=g[2],rw=wr+.03;body.quad(roof,[-m,ht,z1+.04],[m,ht,z1+.04],[m,ht,z2-.04],[-m,ht,z2-.04]);two(s=>body.quad(roof,[s*m,ht,z1+.04],[s*rw,rf,z1],[s*rw,rf,z2],[s*m,ht,z2-.04]));body.quad(roof,[-m,ht,z1+.04],[m,ht,z1+.04],[rw,rf,z1-.02],[-rw,rf,z1-.02]);body.quad(roof,[-m,ht,z2-.04],[m,ht,z2-.04],[rw,rf,z2+.02],[-rw,rf,z2+.02]);body.quad('#d8d2c6',[-wr,rf-.03,z1],[wr,rf-.03,z1],[wr,rf-.03,z2],[-wr,rf-.03,z2]);
   if(q.solid2)body.quad(pa,C0(-1),C0(1),C1(1),C1(-1));else glass.quad('#fff',C0(-1),C0(1),C1(1),C1(-1));
   two(s=>{const B0=low(s,bz),B1=onRoof(s,bz),H0=low(s,hz),H1=onRoof(s,hz);if(!q.tr)body.beam(dk,B0,B1,.06);
     if(s>0||!q.door)glass.quad('#fff',A0(s),B0,B1,A1(s));else{glass.tri('#fff',A0(s),H0,H1)}
     if(q.solid)body.quad(q.top2?c2:pa,B0,C0(s),C1(s),B1);else glass.quad('#fff',B0,C0(s),C1(s),B1);
     if(q.bus)for(let z=bz+.85;z<g[2];z+=.85)body.beam(pa,low(s,z),onRoof(s,z),.07);else if(q.d4&&g[2]>1)body.beam(dk,low(s,Math.min(bz+.95,g[2]-.1)),onRoof(s,Math.min(bz+.95,g[2]-.1)),.06)})
   if(q.frame);}
  if(q.bar){two(s=>body.beam(dk,low(s,.75),[s*wr,rf,.75],.08));body.beam(dk,[-wr,rf,.75],[wr,rf,.75],.08);body.beam(dk,[-wr,rf,.75],[-wb,top(1.4),1.4],.06);body.beam(dk,[wr,rf,.75],[wb,top(1.4),1.4],.06);body.part('b',seat,0,dy+.1,1.1,w*.7,.36,.14,.15)}
  if(q.cage){two(s=>{body.beam(pa,A1(s),[s*wr,rf,.5],.07);body.beam(pa,[s*wr,rf,.5],low(s,1.2),.07);body.beam(pa,low(s,.45),[s*wr,rf,.5],.07)});body.beam(pa,[-wr,rf,.5],[wr,rf,.5],.07);for(const z of[zf,zr])body.beam(dk,[-hw-.1,r,z],[hw+.1,r,z],.09)}
  if(q.tr)for(const z of[zf,zr])body.beam(dk,[-hw,z===zr?.72:r,z],[hw,z===zr?.72:r,z],.12);
  if(q.open&&!q.bar&&!q.cage){body.part('b',seat,0,dy+.06,1.0,w*.76,.2,.16,.2);body.part('b','#3a3644',0,top(1.25)+.05,1.25,w*.8,.12,.3)}
  // things on the roof and behind
  if(q.rack){two(s=>body.beam(dk,[s*wr*.85,rf+.13,g[1]+.15],[s*wr*.85,rf+.13,g[2]-.1],.045));for(let z=g[1]+.2;z<g[2];z+=.5)body.beam(dk,[-wr*.85,rf+.12,z],[wr*.85,rf+.12,z],.035);if(q.grp==='j'){body.part('b','#a5713f',-.25,rf+.27,1,.5,.26,.5);body.part('b','#3fae5a',.3,rf+.24,.9,.4,.2,.66)}}
  if(q.taxi){lamp.part('b','#ffe27a',0,rf+.17,.1,.5,.2,.2);body.part('b',dk,0,rf+.07,.1,.56,.06,.24)}
  if(q.siren){body.part('b',dk,0,rf+.09,g[1]+.3,w*.66,.06,.26);lamp.part('b','#ff4038',-w*.19,rf+.17,g[1]+.3,w*.26,.13,.2);lamp.part('b','#3f8bff',w*.19,rf+.17,g[1]+.3,w*.26,.13,.2)}
  if(q.bar2){const z=q.bed?q.bed+.1:g[1]+.1,y=rf+.16;if(q.bed)two(s=>body.beam(dk,low(s,z),[s*wr,rf+.1,z],.08));body.beam(dk,[-wr,y-.05,z],[wr,y-.05,z],.07);for(let i=-2;i<3;i++){body.part('t',dk,i*.28,y+.03,z-.02,.11,.07,.11,Math.PI/2);lamp.part('t','#fff6cf',i*.28,y+.03,z-.06,.09,.05,.09,Math.PI/2)}}
  if(q.bed){const z0=q.bed,zm=(z0+b)/2,l=b-z0-.14,y=top(zm);body.quad('#3a3743',[-hw+.14,y+.012,z0+.07],[hw-.14,y+.012,z0+.07],[hw-.14,y+.012,b-.07],[-hw+.14,y+.012,b-.07]);two(s=>body.part('b',pa,s*(hw-.1),y+.14,zm,.11,.3,l+.08));body.part('b',pa,0,y+.14,b-.06,w*.9,.3,.08);body.part('b',pa,0,y+.14,z0+.03,w*.9,.3,.06)}
  if(q.box){const[col,z0,z1,h]=q.box,y0=top(z0+.2);body.part('b',col,0,(y0+h)/2+.02,(z0+z1)/2,w*1.02,h-y0,z1-z0);two(s=>{for(const y of[y0+.08,h-.04])body.part('b',q.ladder?'#f6f4f0':gr,s*w*.512,y,(z0+z1)/2,.03,.07,z1-z0);if(q.ladder){for(let i=0;i<3;i++)body.part('b',st,s*w*.513,(y0+h)/2+.02,z0+.45+i*.75,.03,(h-y0)*.62,.6)}else if(!q.hop)for(let i=0;i<4;i++)body.part('b',['#2f8fe0','#ffc93c','#ff7a2e','#3fae5a'][i],s*w*.513,(y0+h)/2+.1,z0+.6+i*.68,.02,.5,.34,.4)});if(q.hop){body.part('b',gr,0,1.3,b-.1,w*.94,.9,.5,-.2);body.part('b',c2,0,1.75,b+.1,w*.94,.1,.1)}
    if(q.ladder){for(const s of[-1,1])body.beam(st,[s*.25,h+.14,z0],[s*.25,h+.34,z1+.2],.06);for(let i=0;i<9;i++)body.beam(st,[-.25,h+.16+i*.021,z0+.1+i*.29],[.25,h+.16+i*.021,z0+.1+i*.29],.04)}}
  if(q.cone){body.part('k','#e2a566',0,rf+.5,.9,.3,.9,.3,Math.PI);body.part('s','#ff9db4',0,rf+1,.9,.38,.34,.38);body.part('s','#fff4e6',0,rf+1.32,.9,.29,.25,.29);body.part('s','#e0286a',0,rf+1.6,.9,.1)}
  if(q.awn)for(let i=0;i<6;i++)body.part('b',i%2?'#ffffff':'#ff6f61',hw+.18,rf-.28,.7+i*.24,.46,.035,.24,0,-.4);
  if(q.solid&&q.awn)two(s=>body.part('b','#8fd8f0',s*(hw-.05),1.6,1.3,.05,.45,1.3));
  // doors: four cuts in the paint, the driver's one really opens
  const panel=(O,s,z0,z1,sk)=>{const y0=cl+.14,ym=(y0+top(z0))/2,h=top((z0+z1)/2)-y0-.02,x=s*(hw+.012);O.part('b',sk||pa,x,y0+h/2,(z0+z1)/2,.045,h,z1-z0-.03);if(q.band)O.part('b',c2,s*(hw+.037),cl+.42,(z0+z1)/2,.012,.12,z1-z0-.03);if(q.side)O.part('b',c2,s*(hw+.037),y0+h/2,(z0+z1)/2,.012,h,z1-z0-.03);O.part('b',q.chrome?st:dk,s*(hw+.05),top(z1)-.14,z1-.17,.035,.035,.18);O.part('b',dk,s*(hw+.016),y0+.02,(z0+z1)/2,.045,.05,z1-z0-.03)},
   mir=(O,s)=>{O.beam(dk,[s*wb,yA+.06,hz+.06],[s*(hw+.16),yA+.14,hz+.02],.04);O.part('b',pa,s*(hw+.2),yA+.17,hz+.02,.2,.14,.1);O.part('b','#bfe3f0',s*(hw+.2),yA+.17,hz+.072,.17,.11,.01)};
  if(q.door){panel(body,1,hz,bz);mir(body,1);if(q.d4){const z1=Math.min(bz+1.02,zr-(zr-bz>1.5?ra:.15)-.02,g[3]-.1);if(z1-bz>.3)two(s=>panel(body,s,bz+.02,z1))}
   // behind the driver's door: a dark opening with the seat in it
   const y0=cl+.18,h=top(0)-y0;body.part('b','#17151c',-hw-.002,y0+h/2,(hz+bz)/2,.012,h-.02,bz-hz-.06);body.part('b',seat,-hw-.006,y0+h*.3,.0,.014,h*.42,.56);body.part('b',seat,-hw-.006,y0+h*.6,.24,.014,h*.62,.14);
   panel(door,-1,hz,bz);door.part('b',q.lux?'#a9713f':'#4a4656',-hw+.016,cl+.4,(hz+bz)/2,.02,.3,bz-hz-.16);if(!q.open){const B0=low(-1,bz),B1=onRoof(-1,bz),H0=low(-1,hz),H1=onRoof(-1,hz),T=onRoof(-1,Math.max(hz,g[1])),out=v=>[v[0]-.025,v[1],v[2]];door.beam(dk,out(B0),out(B1),.04);door.beam(dk,out(H1),out(T),.04);door.beam(dk,out(T),out(B1),.04);door.beam(dk,out(H0),out(H1),.03);dgl.quad('#fff',out(H0),out(B0),out(B1),out(T));if(T[2]>H1[2]+.01)dgl.tri('#fff',out(H0),out(T),out(H1))}mir(door,-1)}
  else if(!q.cage&&!q.tr)two(s=>panel(body,s,hz,bz));
  // wheels
  const wl=(R,W2)=>{const o=pile(),T=W2/2,tw=q.white;o.part('t','#1d1c22',0,0,0,R,W2,R,0,Math.PI/2);if(q.climb||q.tr)for(let i=0;i<12;i++){const a=i*.5236;o.part('b','#1d1c22',0,Math.cos(a)*R,Math.sin(a)*R,W2*.96,.07,R*.2,a)}
    for(const s of[-1,1]){if(tw)o.part('h','#f6f4f0',s*(T-.005),0,0,R*.82,.03,R*.82,0,Math.PI/2);o.part('t','#15141a',s*(T+.002),0,0,R*.68,.03,R*.68,0,Math.PI/2);const rim=q.tr?'#ffc93c':q.lux?'#d9b64a':q.m==='owailes'?'#ffc93c':st,n=q.slim?5:q.chrome?8:q.climb?6:5;for(let i=0;i<n;i++){const a=i*Math.PI*2/n;o.part('b',rim,s*(T+.012),Math.cos(a)*R*.34,Math.sin(a)*R*.34,.03,R*.62,R*(n>6?.11:.18),a)}o.part('t',rim,s*(T+.02),0,0,R*.18,.04,R*.18,0,Math.PI/2);for(let i=0;i<14;i++){const a=i*.4488;o.part('b',rim,s*(T+.01),Math.cos(a)*R*.66,Math.sin(a)*R*.66,.03,R*.06,R*.32,a)}}return o.geo()};
  const ww=q.lw||Math.max(.22,r*.58),x0=q.xr||q.tr?hw+ww*.3:hw-ww*.42;
  const e={body:body.geo(),lamp:lamp.geo(),glass:glass.geo(),wg:wl(r,ww),ws:[[-x0,r,zf],[x0,r,zf],[-x0,r,zr],[x0,r,zr]]};if(q.tr){e.wb=wl(.86,.42);e.ws[2]=[-.86,.86,zr];e.ws[3]=[.86,.86,zr]}
  if(q.door){const mv=g2=>{g2.translate(hw,-(cl+.4),-hz);return g2};e.door=mv(door.geo());if(dgl.p.length)e.dgl=mv(dgl.geo());e.hinge=[-hw,cl+.4,hz]}
  return RIG[key]=e}
// the maker's name on a plate, front and back
const PLATE={};function plate(m){if(PLATE[m])return PLATE[m];const c=document.createElement('canvas');c.width=256;c.height=64;const g=c.getContext('2d');g.fillStyle='#fffdf6';g.fillRect(0,0,256,64);g.strokeStyle='#24222c';g.lineWidth=6;g.strokeRect(5,5,246,54);g.fillStyle='#24222c';g.font='900 38px Arial,sans-serif';g.textAlign='center';g.textBaseline='middle';g.fillText(MAKE[m][0],128,35,220);const t=new THREE.CanvasTexture(c);return PLATE[m]=new THREE.MeshLambertMaterial({map:t})}
const plateG=new THREE.PlaneGeometry(.52,.13),noGeo=new THREE.BufferGeometry();noGeo.setAttribute('position',new THREE.Float32BufferAttribute([0,0,0],3));noGeo.morphAttributes.position=[new THREE.Float32BufferAttribute([0,0,0],3),new THREE.Float32BufferAttribute([0,0,0],3)];noGeo.boundingSphere=new THREE.Sphere(new V3(0,1,0),6);
{const h=PELT.horse;PELT.horse=l=>carOf(l)?noGeo:h(l)}
const ownId=m=>{if(m.pic)return m.mine||MYCAR.cur;if(m===hoss||m.own==='me'||m.own&&m.own===me9())return MYCAR.cur;if(m.mc!==undefined)return m.mc;return m.own&&net.mates?.get(m.own)?.mc||''};
// builds the car inside its group, turns the wheels and moves the door (m.dt: wanted, m.dv: now)
function wheels(m,t,d,dt=.016){if(t&&CARS[t].boat)return boatRig(m,d);if(m.oars){m.oars=null;m.fur.rotation.z=0}const c=t?paintOf(m.look):0,mi=t===OWN?ownId(m):idOf(t),mh=mi&&MYCAR.has(mi),key=mh?c+mi+MYCAR.rev(mi):t*8192+c;if(m.whT!==key){const v=m.dv||0;if(m.wh)m.fur.remove(m.wh);m.wh=null;m.whT=key;m.whs=m.drG=null;if(CARS[t]?.ship){m.wh=modeBoat(CARS[t],m);m.whs=[];m.fur.add(m.wh)}else if(mi&&!mh&&CARS[t].car9&&MYCAR.wait(mi))m.whT=-2;else if(mh){const r=MYCAR.make(mi,c?carHue(c):0);m.wh=r.g;m.whs=r.whs;m.fur.add(r.g)}else if(t&&REAL.on){const r=REAL.auto(t,CARS[t],c?carHue(c):0,CARS[t].c[0]);if(r){m.wh=r.g;m.whs=r.whs;m.drG=r.door;m.fur.add(r.g);m.dv=v}else m.whT=-1}else if(t){const q=CARS[t],e=carRig(t,c),g=m.wh=new THREE.Group(),A=(p,geo,mat,sh)=>{const o=new THREE.Mesh(geo,mat);o.castShadow=!!sh;p.add(o);return o};A(g,e.body,carM,1);if(e.lamp)A(g,e.lamp,carL);if(e.glass)A(g,e.glass,carG);
    if(e.door){const k=m.drG=new THREE.Group();k.position.set(...e.hinge);A(k,e.door,carM,1);if(e.dgl)A(k,e.dgl,carG);g.add(k)}
    if(q.m){const y=q.cl+.15;A(g,plateG,plate(q.m)).position.set(0,y,q.b+.076+(q.hop?.18:0));const p=A(g,plateG,plate(q.m));p.position.set(0,y,q.f-.076);p.rotation.y=Math.PI;if(q.bull)p.position.z-=.11}
    if(q.glow&&!m.pic){const u=A(g,new THREE.PlaneGeometry(q.w*1.15,(q.b-q.f)*.95),new THREE.MeshBasicMaterial({color:q.glow,transparent:true,opacity:.2,blending:THREE.AdditiveBlending,depthWrite:false}));u.rotation.x=-Math.PI/2;u.position.set(0,.05,(q.f+q.b)/2)}
    m.whs=(e.ws||[[-.68,.36,-1.02],[.68,.36,-1.02],[-.68,.36,.95],[.68,.36,.95]]).map((p,i)=>{const s=new THREE.Group();s.position.set(...p);const y=A(s,i>1&&e.wb?e.wb:e.wg||carRig(8,0).wg,carM,1);if(!e.wg)y.scale.set(1.2,.97,.97);g.add(s);return[s,y,i<2,p[1]]});m.fur.add(g);m.dv=v}if(t===OWN)MYCAR.fit(CARS[OWN]);else if(mh)MYCAR.fit(CARS[t],mi)}
  if(!m.wh)return;const i=m.fur.morphTargetInfluences;i[0]=i[1]=0;m.fur.position.y=m===hoss&&!CARS[t].quiet?Math.sin(clock*31)*.006:0;
  const R=m.g?m.g.rotation.y:0;let tu=R-(m.ry0??R);m.ry0=R;tu=Math.atan2(Math.sin(tu),Math.cos(tu));m.tu=mix(m.tu||0,clamp(tu/Math.max(dt,.004)*.3,-.55,.55),Math.min(1,dt*8));
  for(const[s,y,fr,r]of m.whs){const a=d/r;if(a>0&&a<9)y.rotation.x-=a;if(fr)s.rotation.y=m.tu}
  if(m.drG){if(m.dcT>0&&(m.dcT-=dt)<=0)carDoor(m,0);const w=m.dt?1:0,v=m.dv||0;if(v!==w){m.dv=w?Math.min(1,v+dt*2.6):Math.max(0,v-dt*3);if(!m.dv)doorSnd(m,0)}const e=sm(m.dv||0);if(CARS[t].scis)m.drG.rotation.set(-e*1.15,0,0);else m.drG.rotation.set(0,-e*1.15,0)}}
const doorSnd=(m,o)=>{const p=m.g.position,k=clamp(1-Math.hypot(p.x-P.x,p.z-P.z)/22);if(k<=0||mode!=='play')return;if(o){puff(1400,.07,.2*k);tone(420,.07,.08*k,'square',300)}else{puff(210,.12,.5*k);tone(95,.13,.32*k,'triangle',52)}},
 carDoor=(m,o,t=0)=>{if(!!m.dt!==!!o){m.dt=o?1:0;if(o)doorSnd(m,1)}m.dcT=o?t:0};
let carT=0;const horn=l=>{const q=CARS[carOf(l)];if(q)q.tune.forEach((f,i)=>{tone(f,q.tune.length>2?.16:.4,.13,'square',f,q.tune.length>2?i*.17:0)})},startCar=l=>{if(CARS[carOf(l)].quiet){tone(440,.5,.1,'sine',880);return}tone(48,.7,.25,'sawtooth',120);puff(260,.5,.25)};
function stepCar(dt,sp){const q=CARS[carOf(hoss.look)];if(mode!=='play')return;if(hoss.out){vel.x*=.8;vel.z*=.8;if((hoss.dv||0)>.9){saddleOff(2);return}}carT-=dt;if(carT<=0){carT=.1;if(q.quiet)tone(300+sp*26,.12,.012,'sine',310+sp*26);else tone(44+sp*5.5,.14,.035,'sawtooth',46+sp*5.5);if(ground&&sp>5)burst(P.x+Math.sin(yaw)*(q.b-.1),P.y+.15,P.z+Math.cos(yaw)*(q.b-.1),['#d9cfe6','#ffffff'],1,.6)}
  if(sp>5&&!race)for(const m of rivals())if(!((m.rcT||0)>clock)&&Math.hypot(m.p.x-P.x,m.p.z-P.z)<2.15&&Math.abs(m.p.y-P.y)<2.4){m.rcT=clock+.75;hurtMate(m,sp*.45*(q.hit||1));puff(200,.2,.4)}
  if(sp>5)for(const m of[...mobs]){if(!KIND[m.kind].foe||(m.rcT||0)>clock)continue;const o=m.g.position;if(Math.hypot(o.x-P.x,o.z-P.z)<1.7+m.r&&Math.abs(o.y+(m.fly||0)-P.y)<2.4){m.rcT=clock+.6;wound(m,sp*.45*(q.hit||1),P.x,P.z);vel.x*=.75;vel.z*=.75;puff(200,.2,.4);shakeK=Math.max(shakeK,.2)}}}
const carCol=t=>num(S.cols?.[t],0,4096,0)|0;
function carKey(t,c=carCol(t)){const l=lookOf(t,c);if(ride){log('انزل عن التنين أولًا.');return}if(hoss){if(okRide(hoss.look)===l)return horn(l);if(carOf(hoss.look)===t){hoss.look=l|4;S.nag[4]=l;save();return}log('انزل أولًا (H)، ثم اختر سيارة.');return}if(swim){log('اخرج من الماء أولًا.');return}cool=.6;
  if(guest()){ev('hw',l);S.nag=[r2(P.x),r2(P.y),r2(P.z),S.w,l,0]}else{const q=callHorse('me',P.x,P.z,P.y,yaw,l);if(!q){log('المكان ضيق. ابحث عن مكان واسع.');return}const p=q.g.position;S.nag=[r2(p.x),r2(p.y),r2(p.z),S.w,l,0]}tKey='';horn(l);log('جاءت '+(t===OWN&&MYCAR.cur?'سيارتك':CARS[t].n)+'! '+(touch?'المس السيارة لتفتح الباب وتدخل.':CARS[t].door?'الزر الأيمن: يفتح الباب. مرة ثانية: تدخل.':'اضغط عليها بالزر الأيمن لتركبها.'));save()}
// ---- the garage: choose a car, choose its colour
const picS={};let gCar=5,gCol=0;
function carPic(t,c,w,h,mine=idOf(t)){const key=t+'/'+c+'/'+w+(mine?'/'+mine+MYCAR.rev(mine):'');if(picS[key])return picS[key];if(!picS.sc){const s=picS.sc=new THREE.Scene();s.environment=scene.environment;s.add(new THREE.HemisphereLight(0xffffff,0xa08c78,.55));const l=new THREE.DirectionalLight(0xffffff,.6);l.position.set(-3,6,-4);s.add(l);picS.cam=new THREE.PerspectiveCamera(26,w/h,REAL.on?1:.1,60)}
  const s=picS.sc,q=CARS[t],m={pic:1,mine,look:lookOf(t,c),fur:new THREE.Group()};s.environment=scene.environment;m.fur.morphTargetInfluences=[0,0];wheels(m,t,0);s.add(m.fur);let L=Math.max(q.b-q.f,(q.g?q.g[4]:1.2)*1.9+(q.cone?2:0)),cy=(q.g?q.g[4]:1)*.5+(q.cone?.6:0),mz=(q.f+q.b)/2;if((REAL.on||mine)&&m.wh){const z=new THREE.Box3().setFromObject(m.fur);L=z.max.z-z.min.z;cy=(z.max.y+z.min.y)/2;mz=(z.max.z+z.min.z)/2}const D=L*1.55+1.2,cm=picS.cam;cm.aspect=w/h;cm.updateProjectionMatrix();cm.position.set(-D*.66,cy+D*.27,mz-D*.66);cm.lookAt(0,cy,mz);
  const rt=new THREE.WebGLRenderTarget(w*2,h*2),old=ren.getRenderTarget(),e0=ren.toneMappingExposure,cc=ren.getClearColor(new THREE.Color()).clone(),ca=ren.getClearAlpha(),sh=ren.shadowMap.autoUpdate;ren.shadowMap.autoUpdate=false;ren.setRenderTarget(rt);ren.setClearColor(0xffe9cf,1);ren.clear();ren.render(s,cm);const b=new Uint8Array(w*h*16);ren.readRenderTargetPixels(rt,0,0,w*2,h*2,b);ren.setRenderTarget(old);ren.setClearColor(cc,ca);ren.toneMappingExposure=e0;ren.shadowMap.autoUpdate=sh;rt.dispose();s.remove(m.fur);
  const big=document.createElement('canvas');big.width=w*2;big.height=h*2;const g=big.getContext('2d'),im=g.createImageData(w*2,h*2);for(let y=0;y<h*2;y++)im.data.set(b.subarray((h*2-1-y)*w*8,(h*2-y)*w*8),y*w*8);for(let i=3;i<im.data.length;i+=4)im.data[i]=255;g.putImageData(im,0,0);const ks=Object.keys(picS);if(ks.length>120)delete picS[ks[2]];return picS[key]=big}
function badgePic(mk){const c=document.createElement('canvas');c.width=c.height=72;const g=c.getContext('2d'),D=(col,p)=>{g.fillStyle=col;g.beginPath();for(let i=0;i<p.length;i+=2)g.lineTo(36+p[i]*30,36+p[i+1]*30);g.closePath();g.fill()},hx=r=>Array.from({length:6},(_,i)=>[Math.sin(i*1.0472)*r,Math.cos(i*1.0472)*r]).flat();D('#ffffff',hx(1.16));D(MAKE[mk][1],hx(1));for(const[a,p]of MAKE[mk][2])D(a,p);return c}
const putPic=(cv,t,c,w,h,mine=idOf(t))=>{if(mine&&!MYCAR.has(mine)?MYCAR.wait(mine):REAL.on&&!mine&&!REAL.carOk(t)){const k=cv.dataset.c=t+'/'+c+mine;cv.width=w;cv.height=h;setTimeout(()=>{if(cv.isConnected&&cv.dataset.c===k)putPic(cv,t,c,w,h,mine)},250);return}cv.dataset.c='';const s=carPic(t,c,w,h,mine);cv.width=s.width;cv.height=s.height;cv.getContext('2d').drawImage(s,0,0)};
function openGarage(){if(mode!=='play'||!S)return;const t=hoss?carOf(hoss.look):S.nag?carOf(S.nag[4]):0;gCar=t||S.car||5;gCol=t&&hoss?paintOf(hoss.look):carCol(gCar);pause();$('menu').hidden=true;$('carp').hidden=false;$('cmsg').textContent='';drawGarage(1)}
function closeGarage(go){$('carp').hidden=true;clearTimeout(gT);play();if(go){S.car=gCar;(S.cols=S.cols||{})[gCar]=gCol;carKey(gCar,gCol)}}
const col0=q=>{const i=q===CARS[OWN]?MYCAR.cur:q.car9;return i&&(q.grp==='me'||MYCAR.has(i))?MYCAR.colour(i):q.c[0]};
// "my own cars": a button that opens a file of this device, and the cars that are already kept here
function myTiles(todo){const h=document.createElement('h3'),p=document.createElement('p'),a=document.createElement('button'),i=document.createElement('b'),t=document.createElement('span');h.textContent='سياراتي الخاصة';p.className='cown';p.textContent='عندك ملف سيارة بصيغة GLB؟ اضغط ＋ واختره. يبقى على جهازك فقط. صديقك يراها إذا أضاف الملف نفسه عنده، وغيره يرى سيارة عادية.';a.className='cadd';i.textContent='＋';t.textContent='أضف سيارتي';a.append(i,t);a.onclick=()=>$('cfile').click();
  return[h,p,a,...MYCAR.list.map(c=>{const b=document.createElement('button'),v=document.createElement('canvas'),s=document.createElement('span');s.textContent=c.name;b.append(v,s);b.dataset.c=OWN;b.dataset.m=c.id;b.onclick=()=>{MYCAR.pick(c.id);MYCAR.has(c.id);gCar=OWN;gCol=carCol(OWN);tone(520,.08,.1,'sine');drawGarage();$('cbig').scrollIntoView({block:'nearest'})};todo.push([v,OWN,c.id]);return b})]}
let addN=0;async function addMine(f){if(!f||addN)return;addN=1;const say=t=>{$('cmsg').textContent=t};$('carp').classList.add('busy');try{const r=await MYCAR.add(f,say);gCar=OWN;gCol=0;(S.cols=S.cols||{})[OWN]=0;for(const k in picS)if(k.startsWith(OWN+'/'))delete picS[k];say(r.again?'هذه السيارة موجودة عندك من قبل.':MYCAR.saved?'سيارتك جاهزة! إذا كان وجهها للخلف فاضغط «اقلب الاتجاه».':'سيارتك جاهزة، لكن هذا المتصفح لا يحفظ الملفات. ستحتاج إلى إضافتها مرة ثانية بعد إغلاق اللعبة.');if(!$('carp').hidden)drawGarage(1)}catch(e){console.error(e);say(MYCAR.told(e))}$('carp').classList.remove('busy');addN=0}
$('cfile').onchange=e=>{const f=e.target.files[0];e.target.value='';addMine(f)};
$('cflip').onclick=async()=>{await MYCAR.flip(MYCAR.cur);drawGarage(1)};
{let sure=0;$('cdel').onclick=async()=>{const b=$('cdel');if(Date.now()-sure>4000){sure=Date.now();b.textContent='اضغط مرة ثانية للحذف';setTimeout(()=>b.textContent='احذفها من جهازي',4000);return}sure=0;b.textContent='احذفها من جهازي';await MYCAR.remove(MYCAR.cur);if(!MYCAR.cur)gCar=43;drawGarage(1)}}
let gT=0;function drawGarage(all){const q=CARS[gCar];putPic($('cbig'),gCar,gCol,340,210);$('cname').textContent=gCar===OWN&&MYCAR.cur?MYCAR.list.find(c=>c.id===MYCAR.cur)?.name||q.n:q.n;$('cmine').hidden=gCar!==OWN||!MYCAR.cur;$('cinfo').textContent='السرعة: '+Math.round(q.sp*5)+' كم/س'+(q.climb?' · تصعد الجبال':'')+(q.hit?' · قوية في الصدم':'')+(q.scis?' · أبواب تفتح للأعلى':'')+(q.quiet?' · كهربائية وهادئة':'');$('cbad').replaceChildren(...(q.m&&gCar!==OWN&&!q.car9?[badgePic(q.m)]:[]));
  $('ccol').replaceChildren(...[0,...PAINT.map(toPaint)].map((i,n)=>{const b=document.createElement('button');b.style.background=i?carHue(i):col0(q);b.className=i===gCol?'on':'';b.setAttribute('aria-label',n?'لون '+n:'اللون الأصلي');if(!n)b.textContent='★';b.onclick=()=>{gCol=i;tone(560+n*22,.09,.09,'sine');drawGarage()};return b}));
  {const v=$('cpal'),W0=v.width,H0=v.height,g=v.getContext('2d'),a=g.createLinearGradient(0,0,W0-26,0),b=g.createLinearGradient(0,0,0,H0),k=g.createLinearGradient(0,0,0,H0);for(let i=0;i<7;i++)a.addColorStop(i/6,`hsl(${i*60},100%,50%)`);g.fillStyle=a;g.fillRect(0,0,W0-26,H0);b.addColorStop(0,'#fff');b.addColorStop(.5,'rgba(255,255,255,0)');b.addColorStop(.5,'rgba(0,0,0,0)');b.addColorStop(1,'#000');g.fillStyle=b;g.fillRect(0,0,W0-26,H0);k.addColorStop(0,'#fff');k.addColorStop(1,'#000');g.fillStyle=k;g.fillRect(W0-26,0,26,H0)}
  $('cnow').style.background=gCol?carHue(gCol):col0(q);
  $('cgo').textContent=hoss&&carOf(hoss.look)===gCar?'لوّن سيارتي':'أحضر السيارة';
  if(all){clearTimeout(gT);const todo=[];$('clist').replaceChildren(...myTiles(todo),...Object.keys(GRP).flatMap(k=>{const h=document.createElement('h3');h.textContent=GRP[k];return[h,...CARS.map((c,i)=>{if(!c||c.grp!==k)return null;const b=document.createElement('button'),v=document.createElement('canvas'),s=document.createElement('span');s.textContent=c.n;b.append(v,s);b.dataset.c=i;b.onclick=()=>{gCar=i;gCol=carCol(i);tone(520,.08,.1,'sine');drawGarage();$('cbig').scrollIntoView({block:'nearest'})};todo.push([v,i]);return b}).filter(Boolean)]}));const step=()=>{for(let n=0;n<2&&todo.length;n++){const[v,i,mi]=todo.shift();putPic(v,i,mi?0:carCol(i),130,82,mi)}if(todo.length&&!$('carp').hidden)gT=setTimeout(step,16)};step()}
  for(const b of $('clist').querySelectorAll('button'))b.classList.toggle('on',+b.dataset.c===gCar&&(!b.dataset.m||b.dataset.m===MYCAR.cur))}
let gP=0;const pickCol=e=>{const v=$('cpal'),r=v.getBoundingClientRect(),d=v.getContext('2d').getImageData(clamp((e.clientX-r.left)/r.width,0,.999)*v.width|0,clamp((e.clientY-r.top)/r.height,0,.999)*v.height|0,1,1).data;gCol=toPaint('#'+[d[0],d[1],d[2]].map(n=>n.toString(16).padStart(2,'0')).join(''));$('cnow').style.background=carHue(gCol);if(!gP)gP=setTimeout(()=>{gP=0;if(!$('carp').hidden)drawGarage()},90)};
$('cpal').onpointerdown=e=>{e.preventDefault();$('cpal').setPointerCapture(e.pointerId);pickCol(e)};$('cpal').onpointermove=e=>{if(e.buttons)pickCol(e)};
$('cx').onclick=()=>closeGarage();$('cgo').onclick=()=>closeGarage(1);addEventListener('keydown',e=>{if(!$('carp').hidden&&e.code==='Escape'&&!e.repeat){e.preventDefault();e.stopImmediatePropagation();closeGarage()}},true);
// ---------- Disasters: they never break what you built ----------
const DZ={quake:{n:'زلزال',t:14,s:'ابتعد عن الحفر!'},meteor:{n:'نيازك',t:22,s:'انظر إلى السماء واركض!'},twister:{n:'إعصار',t:26,s:'ابتعد عنه، فهو يرفعك!'},storm:{n:'عاصفة رعدية',t:32,s:'ابتعد عن الأماكن العالية!'},volcano:{n:'بركان',t:24,s:'كرات النار تسقط!'}};
let dis=null,disT=70,shakeK=0,flashT=0,balls=[];
const twist=(()=>{const g=new THREE.Group();for(let i=0;i<15;i++){const m=new THREE.Mesh(new THREE.TorusGeometry(.5+i*i*.028,.16+i*.045,5,14),new THREE.MeshLambertMaterial({color:i%2?0xb9b3c4:0x8f889c,transparent:true,opacity:.5,depthWrite:false}));m.rotation.x=Math.PI/2;m.position.y=i*1.35;g.add(m)}g.visible=false;scene.add(g);return g})();
const boltL=(()=>{const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.BufferAttribute(new Float32Array(13*3),3));const m=new THREE.Line(g,new THREE.LineBasicMaterial({color:0xeef2ff,fog:false}));m.frustumCulled=false;m.visible=false;scene.add(m);return m})();
const skyAt=(x,z)=>{const[a,b]=toCell(x,z);return a>0&&b>0&&a<W&&b<D?Math.max(tops[a+b*W]*H,SEAY):SEAY};
function callDis(k,from){if(S.w){log('الكوارث تأتي في '+WN[0]+' فقط.');return}if(guest()&&!from){log('صاحب الفريق هو من يشغّل الكوارث.');return}if(dis)return;k=DZ[k]?k:Object.keys(DZ)[Math.random()*5|0];let x=P.x,z=P.z;const a=Math.random()*6.3;
  if(k==='volcano'){let b=-1;for(let i=0;i<60;i++){const q=Math.random()*6.3,r=26+Math.random()*34,X=P.x+Math.cos(q)*r,Z=P.z+Math.sin(q)*r,h=skyAt(X,Z);if(h>b){b=h;x=X;z=Z}}}else if(k==='twister'){x+=Math.cos(a)*30;z+=Math.sin(a)*30}
  startDis(k,x,z,a);ev('dz',k,r2(x),r2(z),r2(a))}
function startDis(k,x,z,a){dis={k,x,z,a,t:-5,n:0,y:skyAt(x,z)};log('⚠ انتبه، '+DZ[k].n+'! '+DZ[k].s);[330,262,330,262].forEach((f,i)=>tone(f,.3,.16,'square',f,i*.34))}
// only wild blocks break: never a changed block, a gate, or anything near them
function crater(x,z,r){if(guest())return;const[a,b]=toCell(x,z);if(a<8||b<8||a>W-9||b>D-9||portals.some(p=>Math.hypot(p.x-x,p.z-z)<11))return;const y0=landTop(a,b);let mine=false;disc(a,b,r+1,(p,q)=>{for(let y=y0-r;y<y0+4;y++){const c=edits.get(at(p,y,q));if(c)mine=true}});if(mine||y0*H<SEAY)return;
  disc(a,b,r,(p,q,d)=>{for(let y=y0-r+d;y<=y0+3;y++){if(y<2||y>=HT)continue;const c=get(p,y,q);if(c&&c!==24&&c!==32&&!LAMP[c]&&!MODEL(c)&&c!==21)setCell(p,y,q,0)}})}
function hitNear(x,y,z,r,n,why){const d=Math.hypot(P.x-x,P.y-y,P.z-z);if(d<r&&mode==='play'&&!S.free)harm(n,{x,z},why);if(!guest())for(const m of[...mobs])if(KIND[m.kind].foe&&m.g.position.distanceTo(tv2.set(x,y,z))<r)wound(m,10,x,z)}
function ball(x,y,z,tx,tz,T,big){const g=new THREE.Group();add(g,sph,M.coal,0,0,0,big?.8:.5);add(g,sph,M.hotc,0,.1,0,big?.68:.42);g.position.set(x,y,z);scene.add(g);balls.push({g,x,y,z,tx,tz,ty:skyAt(tx,tz),T,t:0,big})}
function stepDis(dt){
  shakeK=Math.max(0,shakeK-dt*1.6);if(flashT>0){flashT-=dt;boltL.visible=flashT>0&&!REAL.on}
  for(let i=balls.length;i--;){const b=balls[i];b.t+=dt;const u=b.t/b.T,p=b.g.position,up=b.y<b.ty+30?Math.sin(Math.min(1,u)*Math.PI)*17:0;p.set(mix(b.x,b.tx,u),mix(b.y,b.ty,u*u)+up,mix(b.z,b.tz,u));b.g.rotation.x+=dt*5;if(Math.random()<dt*22)burst(p.x,p.y,p.z,['#ff8a2e','#ffd24a','#6a5a66'],2,1);if(u>=1){scene.remove(b.g);balls.splice(i,1);burst(b.tx,b.ty+.4,b.tz,['#ff8a2e','#ffd24a','#ffffff','#6a5a66'],b.big?46:28,b.big?8:5);const l=Math.hypot(P.x-b.tx,P.z-b.tz);puff(150,.6,.5*clamp(1-l/60));tone(70,.6,.35*clamp(1-l/60)+.01,'sawtooth',30);if(l<26)shakeK=Math.max(shakeK,.7*(1-l/26));hitNear(b.tx,b.ty,b.tz,b.big?4.2:3,2.5,'أصابتك كرة نار من السماء!');crater(b.tx,b.tz,b.big?2:1)}}
  if(!modOn('wild')||!S||S.w){dis=null;twist.visible=false;return}
  if(!dis){twist.visible=false;if(mode==='play'&&!guest()&&!boss&&(disT-=dt)<0){disT=130+Math.random()*110;callDis()}return}
  const q=dis,on=q.t>0;q.t+=dt;q.n-=dt;const end=DZ[q.k].t;
  if(on&&q.k==='quake'){shakeK=Math.max(shakeK,.8*Math.sin(Math.min(1,q.t/end)*Math.PI));if(Math.random()<dt*5)puff(90+Math.random()*80,.5,.3);if(q.n<0){q.n=1.7;if(!guest()){const a=Math.random()*6.3,r=5+Math.random()*18;for(let i=0;i<4;i++)crater(P.x+Math.cos(a)*r+Math.cos(a+1.6)*i*2,P.z+Math.sin(a)*r+Math.sin(a+1.6)*i*2,1)}burst(P.x+Math.random()*10-5,P.y+.3,P.z+Math.random()*10-5,['#8a5570','#7f86b8'],14,3)}}
  if(on&&(q.k==='meteor'||q.k==='volcano')&&q.n<0&&!guest()){q.n=q.k==='meteor'?1.5:1;const l=matesHere(),c=l[Math.random()*(l.length+1)|0],o=c?c.p:P,a=Math.random()*6.3,r=4+Math.random()*24,tx=o.x+Math.cos(a)*r,tz=o.z+Math.sin(a)*r,big=Math.random()<.3?1:0,v=q.k==='volcano',s=v?[q.x,q.y+1,q.z]:[tx+22,o.y+58,tz-14],T=v?3:2.4;ball(...s,tx,tz,T,big);ev('dm',...s.map(r2),r2(tx),r2(tz),T,big)}
  if(q.k==='volcano'){if(Math.random()<dt*30)burst(q.x+Math.random()*2-1,q.y+1,q.z+Math.random()*2-1,['#ff8a2e','#ffd24a','#4a2233'],3,7);if(on&&Math.random()<dt*2)puff(110,.6,.3);shakeK=Math.max(shakeK,on?.16:0)}
  if(q.k==='twister'){const s=on?3.4:0;const l=Math.hypot(P.x-q.x,P.z-q.z);if(!guest()||true){q.a+=Math.sin(q.t*.7)*dt*.8;if(l<38)q.a+=Math.sin(Math.atan2(P.z-q.z,P.x-q.x)-q.a)*dt*.25;q.x=clamp(q.x+Math.cos(q.a)*s*dt,12,cx(W-12,0));q.z=clamp(q.z+Math.sin(q.a)*s*dt,12,cz(D-12))}
    if(!guest()&&q.n<0){q.n=.5;ev('dw',r2(q.x),r2(q.z),r2(q.a));if(on){const[a,b]=toCell(q.x,q.z);if(!portals.some(p=>Math.hypot(p.x-q.x,p.z-q.z)<11)){let k=0;disc(a,b,2,(x,z)=>{for(let y=tops[x+z*W];y>1&&k<6;y--){const i=at(x,y-1,z),c=cells[i];if(!([7,8,9,19,20].includes(c)&&!edits.has(i)))break;setCell(x,y-1,z,0);k++}})}for(const m of mobs)if(!KIND[m.kind].boss){const e=Math.hypot(m.g.position.x-q.x,m.g.position.z-q.z);if(e<5){m.kx+=(Math.random()-.5)*18;m.kz+=(Math.random()-.5)*18}}}}
    q.y+=(skyAt(q.x,q.z)-q.y)*Math.min(1,dt*3);twist.visible=true;twist.position.set(q.x,q.y,q.z);twist.scale.setScalar(clamp((q.t+5)/4,.05,1)*clamp((end-q.t)/2,.05,1));twist.children.forEach((m,i)=>{m.position.x=Math.sin(clock*3+i*.5)*(.15+i*.05);m.position.z=Math.cos(clock*2.6+i*.5)*(.15+i*.05);m.rotation.z=clock*(9-i*.3)});if(l<45&&Math.random()<dt*9)puff(260+Math.random()*200,.4,.3*(1-l/45));
    if(on&&l<5&&P.y<q.y+16&&mode==='play'&&!S.free){softT=clock+7;const a=Math.atan2(P.z-q.z,P.x-q.x)+1.9;vel.x=Math.cos(a)*9;vel.z=Math.sin(a)*9;if(!ride)vel.y=11;ground=false;shakeK=.5;if(!q.hit){q.hit=1;harm(1,{x:q.x,z:q.z},'رفعك الإعصار!')}}}
  if(q.k==='storm'){if(on&&q.n<0&&!guest()){q.n=2.6+Math.random()*2.4;const a=Math.random()*6.3,r=5+Math.random()*26,x=P.x+Math.cos(a)*r,z=P.z+Math.sin(a)*r;bolt(x,z);ev('db',r2(x),r2(z))}}
  if(q.t>end){dis=null;log('انتهى الخطر: '+DZ[q.k].n+'. أحسنت!');if(q.k==='twister')twist.visible=false}}
function bolt(x,z,y0){const y=y0??skyAt(x,z),a=boltL.geometry.attributes.position;for(let i=0;i<13;i++)a.setXYZ(i,x+(i<12?Math.random()*3-1.5:0),y+(12-i)*4,z+(i<12?Math.random()*3-1.5:0));a.needsUpdate=true;const rb=REAL.on&&REAL.bolt(a);boltL.visible=!rb;flashT=.22;if(!rb)burst(x,y+.4,z,['#ffffff','#cfd8ff','#ffe27a'],26,6);const l=Math.hypot(P.x-x,P.z-z);puff(120,1.1,.5*clamp(1-l/90));if(y0===undefined)hitNear(x,y,z,2.6,3,'أصابك البرق!')}
const stormy=()=>!!dis&&dis.k==='storm'&&dis.t<DZ.storm.t-3;
// ---------- Space ----------
WN[SPACE]='القمر';GC[SPACE]='#cfd4ff';WK[SPACE]={hi:'#010207',lo:'#070a16',h:'#e4e8ff',g:'#6a6f8c',i:.72,s:'#ffffff',si:.75,c:'#000000',a:[0,0,0],b:[0,0,0],f:0,m:165};FOES[SPACE]=['alien','alien','alien'];
const earth=(()=>{const c=document.createElement('canvas');c.width=256;c.height=128;const g=c.getContext('2d');g.fillStyle='#1f6fd0';g.fillRect(0,0,256,128);let s=7;const r=()=>(s=s*16807%2147483647)/2147483647;for(let i=0;i<70;i++){g.fillStyle=['#4fbf6a','#3c9a55','#d9c27a'][i%3];g.beginPath();const X=[50,130,205][i%3]+r()*44-22,Y=28+r()*72;g.ellipse(X,Y,4+r()*14,3+r()*9,r()*3,0,7);g.fill()}g.fillStyle='#ffffff';g.fillRect(0,0,256,9);g.fillRect(0,119,256,9);g.globalAlpha=.6;for(let i=0;i<34;i++){g.beginPath();g.ellipse(r()*256,r()*128,8+r()*20,2+r()*3,.2,0,7);g.fill()}const m=new THREE.Mesh(new THREE.SphereGeometry(34,32,20),new THREE.MeshBasicMaterial({map:new THREE.CanvasTexture(c),fog:false}));m.visible=false;m.renderOrder=-1;scene.add(m);return m})();
BUILD.alien=(g,m)=>{const a=M.alien,b=M.alien2;add(g,sph,a,0,.55,0,.42,.5,.38);add(g,sph,b,0,.42,-.12,.32,.32,.3);for(const s of[-1,0,1]){add(g,sph,M.white,s*.2,.78+(s?0:.12),-.32,.1,.11,.06);add(g,sph,M.eye,s*.2,.78+(s?0:.12),-.375,.05,.06,.03)}for(const s of[-1,1]){add(g,rod,b,s*.18,1.12,0,.025,.3,.025).rotation.z=-s*.35;add(g,sph,M.hotc,s*.24,1.28,0,.07);add(g,sph,a,s*.2,.08,0,.16,.1,.2);add(g,sph,a,s*.42,.55,-.06,.1,.2,.1)}add(g,sph,b,0,.5,-.4,.06,.03,.03)};
BUILD.moony=(g,m)=>{add(g,sph,M.white,0,.42,0,.42,.4,.42);add(g,sph,M.alien2,0,.5,-.24,.3,.24,.22);for(const s of[-1,1]){add(g,sph,M.eye,s*.12,.54,-.43,.055,.075,.03);add(g,sph,M.white,s*.12+.02,.57,-.455,.02);add(g,sph,M.white,s*.2,.07,-.05,.13,.08,.17)}add(g,rod,M.gold,0,.9,0,.02,.22,.02);add(g,sph,M.hotc,0,1.04,0,.07)};
Object.assign(M,{alien:lam(0x8be36a,{emissive:0x143a10}),alien2:lam(0xb48cff,{emissive:0x24124a})});
Object.assign(KIND,{alien:{n:'كائن فضائي',foe:1,size:1.25,r:.55,hp:10,sp:2.6,dmg:1.2,move:'hop',push:9,bits:['#8be36a','#b48cff'],drop:()=>{give('crystal',1+(Math.random()*2|0));if(Math.random()<.3)give('diamond',1)}},moony:{n:'رائد الفضاء الصغير',tame:1,size:1.05,r:.55,hp:9,sp:1.7,move:'hop',bits:['#ffffff','#b48cff']}});
TIP.moony='هذا رائد فضاء صغير! الزر الأيمن: يعطيك هدية.';
let boost=0;function launch(){if(S.w&&S.w!==SPACE){log('الصاروخ ينطلق من '+WN[0]+' فقط.');return}if(ride||hoss){log('انزل أولًا، ثم اركب الصاروخ.');return}if(boost>0)return;const[a,b]=toCell(P.x,P.z);if(tops[a+b*W]*H>P.y+1){log('اخرج إلى مكان مفتوح تحت السماء.');return}if(boss){log('اهزم الزعيم أولًا.');return}
  boost=3.6;log('٣… ٢… ١… انطلق!');[262,262,262,523].forEach((f,i)=>tone(f,i>2?.8:.16,.2,'square',f,i*.4))}
const rocketG=(()=>{const g=new THREE.Group();add(g,rod,M.white,0,1.1,0,.75,2.2,.75);add(g,cone,M.cap,0,2.7,0,.75,1.1,.75);for(let i=0;i<4;i++){const a=i*1.571+.78;add(g,box,M.cap,Math.cos(a)*.8,.3,Math.sin(a)*.8,.12,.9,.5).rotation.y=-a}g.visible=false;scene.add(g);return g})();
function stepBoost(dt){boost-=dt;const go=boost<2.4;if(go){P.y=Math.min(74.5,P.y+dt*(3-boost)*11);shakeK=.35;if(Math.random()<dt*40)burst(P.x,P.y-.6,P.z,['#ff8a2e','#ffd24a','#ffffff'],4,4);if(Math.random()<dt*12)puff(180,.4,.4)}vel.set(0,0,0);peak=P.y;softT=clock+6;ground=false;if(boost<=0){rocketG.visible=false;const w=S.w===SPACE?0:SPACE;if(w){S.pad=[r2(P.x),0,r2(P.z)];S.open[SPACE]=1}S.done.rocket=1;travel(w)}}
function stepSpace(dt){if(sayOn!==party()){sayOn=party();$('tSay').hidden=!sayOn;document.body.classList.toggle('say',sayOn);if(!sayOn){says=[];closeSay()}}rocketG.visible=boost>0;if(boost>0)rocketG.position.set(P.x,P.y-.9,P.z);earth.visible=S.w===SPACE;if(earth.visible){earth.position.set(cam.position.x-150,cam.position.y+95,cam.position.z-190);earth.rotation.y=clock*.02;if(mode==='play'&&S.done.rocket&&!S.done.moonhi&&boost<=0){S.done.moonhi=1;log('أنت على القمر! تقفز عاليًا هنا.');log('هنا ألماس كثير ومعدن أسطوري. استعمل الصاروخ لترجع.')}}}
// ---------- The new power of the ice heart: a road of ice that grows where you look ----------
SHOT.frost={mk:glowBall(M.ice,0x8fd8ff,.4),g:0,r:.6,c:'#8fd8ff'};
let iceWay=null;function iceHeart(){if(power>0){log('قلب الجليد يستعد…');return}if(ride){log('انزل أولًا.');return}power=1.4;const a=yaw,up=clamp(Math.tan(clamp(pitch,-.9,.75)),-1,.8);iceWay={x:P.x,z:P.z,y:P.y,a,up,l:0,t:0,n:0,hit:new Set()};tone(1500,.6,.14,'sine',500);tone(700,.5,.1,'triangle',1500);S.done.iceway=1}
function stepIceWay(dt){if(S.melt&&S.melt.length&&!guest()){for(let i=S.melt.length;i--;){const m=S.melt[i];m[2]-=dt;if(m[2]>0)continue;S.melt.splice(i,1);if(m[1]===S.w){if(cells[m[0]]===27){const y=m[0]/N|0,r=m[0]%N;setCell(r%W,y,r/W|0,0);edits.delete(m[0])}}else if(wed[m[1]]?.get(m[0])===27)wed[m[1]].delete(m[0])}}
  const q=iceWay;if(!q)return;q.t-=dt;while(q.t<=0&&iceWay){q.t+=.045;q.l+=.62;const x=q.x-Math.sin(q.a)*q.l,z=q.z-Math.cos(q.a)*q.l,y=q.y-.35+q.up*Math.max(0,q.l-1.2),[a,b]=toCell(x,z),e=Math.floor(y/H);if(q.l>21||a<3||b<3||a>W-4||b>D-4||e<1||e>HT-3){iceWay=null;break}
    const list=[];for(const[c,d]of[[a,b],...[1,-1].map(s=>toCell(x+Math.cos(q.a)*s*.95,z-Math.sin(q.a)*s*.95))]){const i=at(c,e,d);if(!cells[i]&&!edits.has(i)&&(q.l>1.3||e*H+H<=P.y+.05))list.push([c,d])}
    if(list.length)ev('iw',S.w,e,list.flat());layIce(e,list);burst(x,y+.9,z,['#ffffff','#bfeaff','#58c7ff'],4,2);
    for(const m of rivals())if(!q.hit.has(m.peer)&&Math.hypot(m.p.x-x,m.p.y+.5-y,m.p.z-z)<2.9){q.hit.add(m.peer);hurtMate(m,6)}
    tv2.set(x,y+.8,z);for(const m of[...mobs])if(KIND[m.kind].foe&&!q.hit.has(m.id)&&m.g.position.distanceTo(tv2)<2.4+m.r){q.hit.add(m.id);if(guest())ev('i',m.id);freeze(m);wound(m,6,P.x,P.z)}}}
function layIce(e,list){if(!S.melt)S.melt=[];for(const[c,d]of list){const i=at(c,e,d);if(cells[i])continue;setCell(c,e,d,27);if(!guest())S.melt.push([i,S.w,22])}}
// ---------- Chat: only the people in your own party can read it ----------
const cleanSay=t=>String(t).replace(/[\u0000-\u001f\u202a-\u202e\u2066-\u2069]/g,' ').replace(/\s+/g,' ').replace(/(https?:\/\/|www\.)\S*|\S+\.(com|net|org|io|me|gg|tv|app)\S*/gi,'•••').replace(/\S+@\S+/g,'•••').replace(/[\d٠-٩][\d٠-٩\s\-.()]{5,}[\d٠-٩]/g,'•••').trim().slice(0,100);
let says=[],sayAt=0,sayMute=!!readJ('sudasia-hush'),sayOn=false;
function drawSays(){const now=Date.now(),open=!$('sayp').hidden,l=sayMute?[]:says.filter(q=>open||now-q.t<9000).slice(open?-9:-4);$('says').replaceChildren(...l.map(q=>{const p=document.createElement('p'),b=document.createElement('b');b.textContent=q.n+': ';p.append(b,document.createTextNode(q.m));return p}))}
function addSay(n,m){says.push({n,m,t:Date.now()});says=says.slice(-40);drawSays();setTimeout(drawSays,9100);tone(880,.09,.08,'sine',1180)}
function openSay(){if(!party()){log('الدردشة تعمل عندما تكون في فريق. اضغط P لتدخل فريقًا.');return}for(const k in keys)keys[k]=false;stick.on=false;stick.x=stick.y=0;btn=0;$('sayp').hidden=false;$('sayt').value='';drawSays();$('sayt').focus()}
function closeSay(){$('sayp').hidden=true;$('sayt').blur();drawSays()}
function sendSay(){const m=cleanSay($('sayt').value);if(m&&party()){if(Date.now()-sayAt<700)return;sayAt=Date.now();ev('tx',m);addSay(nick,m)}closeSay()}
$('sayf').addEventListener('submit',e=>{e.preventDefault();sendSay()});$('sayt').addEventListener('keydown',e=>{e.stopPropagation();if(e.key==='Escape'){e.preventDefault();closeSay()}});$('sayx').onclick=closeSay;
const muteUi=()=>{$('sayo').textContent=sayMute?'متوقفة':'تعمل';$('sayo').setAttribute('aria-pressed',String(!sayMute))};$('sayo').onclick=()=>{sayMute=!sayMute;store('sudasia-hush',sayMute?1:0);muteUi();drawSays()};muteUi();
// ---------- Map ----------
const tv2d=new THREE.Vector2();let mapPic=null,mapAt=-1;const MAPC={1:[86,180,110],2:[130,95,70],3:[128,132,160],4:[236,214,150],5:[120,80,55],6:[214,165,105],7:[255,160,195],8:[250,205,90],9:[175,130,235],10:[250,195,80],13:[235,230,215],14:[70,100,205],15:[205,70,70],16:[246,248,255],17:[255,165,50],18:[95,225,215],19:[190,60,100],20:[45,140,85],25:[80,68,84],26:[255,125,50],27:[160,215,250],28:[214,214,224],29:[62,56,74]};
function drawMap(){const c=$('mapc'),g=c.getContext('2d'),n=512,MS=W/512;if(!mapPic||mapAt!==S.w||S.w===0){const im=g.createImageData(n,n),d=im.data;for(let z=0;z<n;z++)for(let x=0;x<n;x++){const i=x*MS+z*MS*W,y=tops[i]-1,o=(x+z*n)*4,land=S.w===3?y>1:S.w===SPACE||landCol[i]||y>=SEA,q=land?MAPC[cells[i+y*N]]||[230,225,215]:S.w===3?[60,45,110]:S.w===1?[255,120,40]:[38,130+y*5,178+y*4],k=land?.62+y/52:1;d[o]=q[0]*k;d[o+1]=q[1]*k;d[o+2]=q[2]*k;d[o+3]=255}mapPic=im;mapAt=S.w}
  g.putImageData(mapPic,0,0);const to=(x,z)=>[x/SX/W*n,z/SZ/D*n],dot=(p,col,r,t)=>{const[x,z]=to(p[0],p[1]);g.fillStyle='#2b1640';g.beginPath();g.arc(x,z,r+2,0,7);g.fill();g.fillStyle=col;g.beginPath();g.arc(x,z,r,0,7);g.fill();if(t){g.font='700 13px sans-serif';g.textAlign='center';g.lineWidth=4;g.strokeStyle='#2b1640';g.strokeText(t,x,z-9);g.fillStyle='#fff';g.fillText(t,x,z-9)}};
  for(const p of portals)dot([p.x,p.z],GC[p.to]||'#fff',5);if(!S.w&&S.home)dot([S.home[0],S.home[2]],'#ff6f61',6,'بيتك');else if(!S.w)dot([spawn[0],spawn[2]],'#ff6f61',6,'البداية');for(const m of net.mates.values())if(m.w===S.w&&m.u&&!m.hz)dot([m.p.x,m.p.z],'#7be0ff',5,m.n);
  modeMap(dot,g,to);const[x,z]=to(P.x,P.z);g.save();g.translate(x,z);g.rotate(-yaw);g.fillStyle='#fff';g.strokeStyle='#2b1640';g.lineWidth=3;g.beginPath();g.moveTo(0,-13);g.lineTo(9,9);g.lineTo(0,4);g.lineTo(-9,9);g.closePath();g.stroke();g.fill();g.restore();
  const[a,b]=toCell(P.x,P.z);$('mapn').textContent=S.w?'أنت في '+WN[S.w]+'.':'السهم الأبيض هو أنت. '+(openLand?GATESAY():'النقاط الملوّنة هي بوابات الزعماء.')+' الخطوط الغامقة شوارع للسيارات.'+(!openLand&&a>=OFF&&a<OFF+288&&b>=OFF&&b<OFF+288?'':' أنت الآن في: '+(BIO[biomeOf[a+b*W]]||'')+'.')}
function openMap(){if(!S||mode==='load'||mode==='travel')return;const m=mode==='play';if(m)pause();$('mapp').hidden=false;$('mapp').dataset.back=m?'1':'';drawMap()}
function closeMap(){$('mapp').hidden=true;if($('mapp').dataset.back)play()}
$('mapx').onclick=closeMap;$('mapb').onclick=openMap;addEventListener('keydown',e=>{if(!$('mapp').hidden&&(e.code==='KeyG'||e.code==='Escape')&&!e.repeat){e.preventDefault();e.stopImmediatePropagation();closeMap()}},true);
function modShape(k,g){if(modeShape(k,g))return 1;if(/^car[1-4]$/.test(k)){const o={look:lookOf(+k[3],carCol(+k[3])),fur:new THREE.Group()};o.fur.morphTargetInfluences=[0,0];wheels(o,+k[3],0);o.fur.scale.setScalar(.09);o.fur.position.y=-.1;o.fur.rotation.y=.8;g.add(o.fur);return 1}
  if(k==='garage'){const q=new THREE.Group();add(q,box,DARK,0,.1,0,.16,.2,.05);add(q,sph,TEALM,0,.13,-.028,.03);add(q,sph,M.cap,0,.06,-.028,.03);add(q,box,M.gold,0,-.09,0,.05,.2,.03);add(q,box,M.gold,.04,-.16,0,.06,.03,.03);q.rotation.y=.5;q.scale.setScalar(.7);g.add(q);return 1}
  if(k==='void'){add(g,shard[3],M.ink,0,0,0,.14);for(let i=0;i<5;i++)add(g,sph,VGLOW,Math.cos(i*1.26)*.13,Math.sin(i*2.1)*.08,Math.sin(i*1.26)*.13,.03);return 1}
  if(k==='vbow'){const b=new THREE.Mesh(bowGeo,M.ink);b.scale.setScalar(.45);b.rotation.y=Math.PI/2;g.add(b);add(g,sph,VGLOW,0,0,-.33,.07);return 1}
  if(k==='rocket'){add(g,rod,M.white,0,0,0,.1,.34,.1);add(g,cone,M.cap,0,.25,0,.1,.18,.1);for(const s of[-1,1])add(g,box,M.cap,s*.11,-.14,0,.05,.14,.03);add(g,sph,TEALM,0,.06,-.09,.05);return 1}if(k==='dinoegg'){add(g,sph,M.dino,0,0,0,.17,.22,.17);for(let i=0;i<5;i++)add(g,sph,M.dino2,Math.cos(i*2.4)*.13,-.1+i*.055,Math.sin(i*2.4)*.13,.05);return 1}if(k==='dz'){add(g,box,DARK,0,0,0,.3,.2,.12);add(g,sph,M.cap,0,.12,0,.08);add(g,box,M.gold,0,0,-.065,.2,.08,.01);return 1}return 0}
Object.assign(M,{dino:lam(0x8fd0a0),dino2:lam(0x3f8a63)});
function modPic(k,poly,circ){if(modePic(k,poly,circ))return 1;if(k==='garage'){poly('#7d5bd6',[42,4,80,26,80,78,4,78,4,26]);poly('#2f2b3d',[14,34,70,34,70,78,14,78]);for(const y of[38,45])poly('#b9b3c4',[14,y,70,y,70,y+4,14,y+4]);poly('#a8e6ff',[28,58,34,50,50,50,56,58]);poly('#ff6f61',[18,58,66,58,66,71,18,71]);circ('#2f2b3d',28,71,6);circ('#2f2b3d',56,71,6);circ('#ffe27a',22,63,3);circ('#ffe27a',62,63,3);return 1}if(/^car[1-4]$/.test(k)){const t=+k[3],[a,b]=[,['#e8383f','#ffffff'],['#17a398','#ffc93c'],['#7d5bd6','#ffc93c'],['#ffb3cf','#fff4e6']][t],y=t===3?40:56,R=t===3?17:10;
  if(t===1){poly(a,[4,58,8,44,30,42,40,32,58,34,70,42,80,44,80,60,4,60]);poly('#a8e6ff',[34,42,42,35,50,36,50,42]);poly('#2f2b3d',[66,30,82,26,82,32,70,34,70,42,66,42]);poly(b,[8,50,78,50,78,54,8,54])}
  else if(t===2){poly('#2f2b3d',[36,20,70,20,70,42,64,42,64,26,42,26,34,42,28,42]);poly('#a8e6ff',[40,27,48,27,48,42,32,42]);poly(a,[6,42,78,42,78,60,4,60]);poly(b,[4,50,78,50,78,54,4,54])}
  else if(t===3){poly('#a8e6ff',[30,10,44,10,44,24,22,24]);poly('#2f2b3d',[44,8,48,8,48,24,44,24]);poly(a,[4,24,80,24,80,42,4,42]);poly(b,[8,36,20,28,34,34,48,28,76,34,76,38,8,38])}
  else{poly(b,[22,22,78,22,78,50,22,50]);poly('#a8e6ff',[10,40,20,26,30,26,30,42,10,42]);poly('#a8e6ff',[40,28,70,28,70,40,40,40]);poly('#ff6f61',[36,24,74,24,70,30,40,30]);poly(a,[4,42,78,42,78,58,4,58]);poly('#e2a566',[44,20,56,20,50,24]);circ('#ff9db4',50,13,9);circ('#e0286a',50,4,3)}
  for(const x of[20,64]){circ('#2f2b3d',x,y+6,R);circ('#ffc93c',x,y+6,R*.45)}return 1}
  if(k==='void'){poly('#1d1030',[42,6,70,20,76,50,54,76,24,74,8,48,16,20]);poly('#5b2fa8',[42,6,70,20,46,36,16,20]);circ('#7dfff0',44,44,9);circ('#1d1030',47,42,6);for(const[x,y]of[[22,40],[60,58],[32,64],[62,32]])circ('#b48cff',x,y,3);return 1}
  if(k==='vbow'){poly('#5b2fa8',[34,4,58,16,70,42,58,68,34,80,46,62,54,42,46,22]);poly('#7dfff0',[32,6,35,6,35,78,32,78]);circ('#b48cff',34,42,11);circ('#1d1030',34,42,6);return 1}
  if(k==='rocket'){poly('#fff4e6',[30,30,42,8,54,30,54,60,30,60]);poly('#ff6f61',[30,30,42,4,54,30]);poly('#ff6f61',[30,42,16,64,30,60]);poly('#ff6f61',[54,42,68,64,54,60]);circ('#17a398',42,38,7);poly('#ffc93c',[34,60,50,60,42,80]);return 1}if(k==='dinoegg'){circ('#8fd0a0',42,50,25);circ('#8fd0a0',42,36,19);circ('#3f8a63',34,40,6);circ('#3f8a63',52,50,7);circ('#3f8a63',38,60,5);circ('#3f8a63',48,30,4);return 1}if(k==='dz'){poly('#8f889c',[12,14,72,14,60,28,24,28]);poly('#b9b3c4',[24,31,60,31,54,43,30,43]);poly('#8f889c',[31,46,54,46,50,58,37,58]);poly('#b9b3c4',[38,61,50,61,44,78]);return 1}return 0}
// ---- the mods page
const RICHN=['فقير','غني'],RH=['تبحث عن المواد وتصنع أدوات المودات بنفسك.','كل أدوات المودات معك من البداية، ولا تنتهي.'];let newRich=1;
// may friends hit each other? Chosen for a new world; the life steal mod always needs it
function drawPvp(){const need=newMods.includes('steal'),v=need?1:newPvp;$('wpl').hidden=newMode===1;$('wp').querySelectorAll('button').forEach((b,i)=>{b.setAttribute('aria-pressed',String(i===v));b.disabled=need&&!i;b.onclick=()=>{newPvp=i;drawPvp()}});
  $('wph').textContent=need?'مود «سرقة القلوب» يحتاج القتال، فيبقى «نعم».':v?'كل ما يضرب يصيب أصدقاءك: السيوف والأقواس والمسدسات والقنابل والمدافع والقوى.':'لا أحد يؤذي أصدقاءه.'}
function drawRich(){const own=S&&worlds.length&&!guest()&&S.p&&!S.free&&S.mods.some(m=>MODS[m].kit),set=(box,hint,v,f)=>{box.replaceChildren(...RICHN.map((n,i)=>{const b=document.createElement('button');b.textContent=n;b.setAttribute('aria-pressed',String(i===v));b.onclick=()=>f(i);return b}));hint.textContent=RH[v]};
  $('mdr').hidden=!own;if(own){$('mdrn').textContent='أدوات المودات في «'+(worlds.find(z=>z.id===cur)?.n||S.name||'عالمي')+'»';set($('mdrb'),$('mdrh'),S.mr?1:0,i=>{setMods(S.mods,i);save();drawRich()})}
  drawPvp();$('wmr').hidden=newMode===1||!newMods.some(m=>MODS[m].kit);set($('wmrb'),$('wmrh'),newRich,i=>{newRich=i;drawRich()})}
function modCard(m){const q=MODS[m],r=document.createElement('div'),b=document.createElement('b'),p=document.createElement('p'),a=document.createElement('div'),A=(t,f,c)=>{const e=document.createElement('button');e.textContent=t;if(c)e.className=c;e.onclick=f;a.append(e);return e};r.className='mod';b.textContent=q.n;p.textContent=touch?q.d.replace('بزر T','بزر الوجه الأخضر'):q.d;r.append(icon(q.ic),b,p,a);
  if(!myMods.includes(m))A('نزّل المود',()=>{myMods.push(m);newMods.push(m);keepMods();tone(660,.2,.12,'sine',990);$('mdmsg').textContent='نزل مود «'+q.n+'»! اضغط «العب به الآن».';drawMods()},'big');
  else{if(S&&worlds.length&&!guest()&&S.p){const on=modOn(m),w=worlds.find(z=>z.id===cur);A((on?'يعمل في «':'شغّله في «')+(w?.n||S.name||'عالمي')+'»',()=>{setMods(on?S.mods.filter(z=>z!==m):[...S.mods,m]);save();drawMods()}).setAttribute('aria-pressed',String(on))}A('العب به الآن',()=>playMod(m),'big');A('احذفه',()=>{myMods=myMods.filter(z=>z!==m);newMods=newMods.filter(z=>z!==m);keepMods();$('mdmsg').textContent='';drawMods()})}return r}
// from a downloaded mod straight into the game: on in the world you have, or in a new one
function playMod(m){if(S&&worlds.length&&!guest()&&S.p){if(!modOn(m)){setMods([...S.mods,m]);save()}$('modp').hidden=$('worldp').hidden=true;play();return}if(guest()){$('mdmsg').textContent='أنت في فريق. صاحب الفريق هو من يشغّل المودات.';return}if(!newMods.includes(m))newMods.push(m);$('modp').hidden=true;openWorlds();$('nw').open=true;drawNewMods();$('wmk').scrollIntoView({block:'end'})}
function drawMods(){drawRich();$('mdl').replaceChildren(...Object.keys(MODS).map(modCard));if(!$('worldp').hidden)drawNewMods()}
function openMods(){if(mode==='load')return;$('mdmsg').textContent='';$('modp').hidden=false;drawMods()}
function drawNewMods(){newMods=newMods.filter(m=>myMods.includes(m));$('wmnone').hidden=!!myMods.length;$('wml').replaceChildren(...myMods.map(m=>{const b=document.createElement('button'),t=document.createElement('span'),on=newMods.includes(m);t.textContent=MODS[m].n+(on?' ✓':'');b.append(icon(MODS[m].ic),t);b.setAttribute('aria-pressed',String(on));b.onclick=()=>{newMods=on?newMods.filter(z=>z!==m):[...newMods,m];drawNewMods()};return b}));drawRich()}
$('mdb').onclick=$('wmb').onclick=$('wmo').onclick=openMods;$('mdx').onclick=()=>{$('modp').hidden=true;if(!$('worldp').hidden)drawWorlds()};
// ---------- The best helper: a small lantern friend that flies along and answers ----------
let pal=null;const scary=()=>modOn('scary'),helpOn=()=>scary()||modOn('helper'),PN=()=>'أفضل مساعد';
function makePal(){dropShad();if(pal)scene.remove(pal.g);pal=null;palK='?';drawPal();$('tAsk').hidden=!helpOn();document.body.classList.toggle('pal',helpOn());if(!helpOn())return;const g=new THREE.Group(),b=new THREE.Group();g.add(b);const shell=add(b,hexg,TEALM,0,0,0,.26,.34,.26);add(b,hexg,M.gold,0,.2,0,.29,.06,.29);add(b,hexg,M.gold,0,-.2,0,.29,.06,.29);const cap=add(b,cone,M.cap,0,.36,0,.24,.26,.24);const s=add(b,sph,M.hotc,0,.54,0,.06);const mouth=add(b,smileGeo,M.err,0,-.1,-.25,.3),teeth=new THREE.Group(),cheeks=[];b.add(teeth);for(let i=-2;i<3;i++)add(teeth,box,M.cream,i*.05,-.215+Math.abs(i)*.02,-.262,.028,.05,.01);const eye=[];for(const q of[-1,1]){eye.push([add(b,sph,M.white,q*.1,.03,-.225,.075,.09,.04),.09],[add(b,sph,M.eye,q*.1,.03,-.258,.035,.05,.025),.05]);cheeks.push(add(b,sph,M.blush,q*.17,-.08,-.2,.04,.025,.03))}
  const w=[-1,1].map(q=>{const j=new THREE.Group();j.position.set(q*.24,.03,.05);add(j,sph,M.cream,q*.16,.05,0,.18,.07,.1);b.add(j);return j}),h=new THREE.Mesh(sph,new THREE.MeshBasicMaterial({color:0xffe27a,transparent:true,opacity:.07,depthWrite:false}));h.scale.setScalar(.42);b.add(h);g.position.set(P.x-Math.sin(yaw)*2,P.y+1.6,P.z-Math.cos(yaw)*2);scene.add(g);pal={g,b,w,s,eye,say:1.2,joy:0,skin:{shell,cap,glow:s,mouth,teeth,cheeks}};mouth.visible=teeth.visible=false;dressPal()}
function stepPal(dt){if(!pal)return;const p=pal.g.position,L=lvl(),x=p.x-P.x,z=p.z-P.z,l=Math.hypot(x,z)||1;pal.joy=Math.max(0,pal.joy-dt);pal.cd=(pal.cd||0)-dt;pal.min=(pal.min||0)+dt;if(pal.min>45){pal.min=0;friend(1)}
  if((S.kills||0)>(pal.kills??=S.kills||0)){friend(.6*Math.min(5,S.kills-pal.kills));pal.kills=S.kills}
  if(pal.job){const j=pal.job;j.t-=dt;j.a=(j.a||0)+dt;p.y+=dt*(j.a<2?7:0);if(j.a>=2)pal.g.visible=false;if(j.t<=0){pal.job=null;pal.g.visible=true;p.set(P.x-Math.sin(yaw)*2.2,P.y+3,P.z-Math.cos(yaw)*2.2);j.done();pal.joy=3;palSay('رجعت! أحضرت لك ما طلبت.');friend(2);save()}else return pal.b.rotation.y+=dt*6}
  if(pal.build){const q=pal.build.at,k=1-Math.exp(-dt*3);p.x+=(q[0]+Math.sin(clock*2)*4.2-p.x)*k;p.z+=(q[2]+Math.cos(clock*2)*4.2-p.z)*k;p.y+=(q[1]+1-p.y)*k;stepBuild(dt)}
  else if(l>25)p.set(P.x-Math.sin(yaw)*2,P.y+1.6,P.z-Math.cos(yaw)*2);else{const a=yaw-.75,near=l<4.2&&l>1.3,k=1-Math.exp(-dt*2.6);if(!near){p.x+=(P.x-Math.sin(a)*2.3-p.x)*k;p.z+=(P.z-Math.cos(a)*2.3-p.z)*k}p.y+=(P.y+1.55+Math.sin(clock*2)*.12-p.y)*k}
  if(pal.up){pal.up-=dt*22;p.y+=pal.up*dt*2;if(pal.up<-6)pal.up=0}if(pal.game)stepGame(dt);
  if(L>=3&&pal.cd<=0&&!pal.build){let t=null,bd=13;for(const o of mobs)if(KIND[o.kind].foe&&(L>4||!KIND[o.kind].boss)){const e=o.g.position.distanceTo(p);if(e<bd){bd=e;t=o}}pal.cd=t?2.1-L*.2:.4;if(t){tv2.copy(t.g.position);tv2.y+=t.size*.5+(t.fly||0);shoot('spark',p.clone(),tv2.clone().sub(p).normalize().multiplyScalar(20),L,true)}}
  if(L>=4&&S.hp>0&&S.hp<4.5&&clock>(pal.heal||0)){pal.heal=clock+60;S.hp=Math.min(HM(),S.hp+4);ui=1;burst(P.x,P.y+1,P.z,['#ff6f8f','#ffffff'],20,3);tone(660,.5,.14,'sine',1320);palSay('لا تخف! شفيتك.')}
  const shutE=pal.game?!pal.game.open:Math.sin(clock*1.1)>.985;for(const[e,h]of pal.eye)e.scale.y=h*(shutE?.12:1);
  pal.g.rotation.y=Math.atan2(-(P.x-p.x),-(P.z-p.z));pal.b.position.y=pal.joy>0?Math.abs(Math.sin(clock*9))*.25:0;pal.b.rotation.y=pal.joy>0?Math.sin(clock*6)*.4:0;const f=Math.sin(clock*16)*.6;pal.w[0].rotation.z=-f;pal.w[1].rotation.z=f;
  if(pal.say>0&&(pal.say-=dt)<=0){pal.joy=2;[784,988,1319].forEach((q,i)=>tone(q,.18,.12,'sine',q*1.1,i*.1));speakUp('pal','hello',1);log(touch?'المس زر الوجه الأخضر في الأعلى لتسأله.':'اضغط T لتسأله.')}}
// ---- friendship: a line at the side of the screen. The longer it is, the harder the things he can do
const pf=()=>S.pal=S.pal&&typeof S.pal==='object'?S.pal:{f:0},LVP=[0,15,35,60,85],lvl=()=>{const f=num(pf().f,0,100);let n=0;while(n<4&&f>=LVP[n+1])n++;return n+1};
const DO=[{l:1,n:'أين أذهب؟',q:/اين اذهب|وين اروح|where (do|should) i go/,f:()=>wayTo()},{l:1,n:'العب معي',q:/العب معي|نلعب|لعبه|play with me|play a game/,f:()=>statue()},{l:1,n:'اعزف لي',q:/اعزف|غن|موسيقي|music|sing|song/,f:()=>palTune()},{l:1,n:'هذا بيتي',q:/هذا بيتي|تذكر بيتي|this is my (home|house)/,f:()=>{pf().home=[r2(P.x),r2(P.y),r2(P.z),S.w];save();return'سأتذكر أن بيتك هنا.'}},{l:1,n:'أين بيتي؟',q:/(اين|وين) بيتي|where.*my (home|house)/,f:()=>{const h=pf().home||(S.home?[...S.home,0]:null);return!h?'لا أعرف بيتك بعد. قف فيه وقل لي: هذا بيتي.':h[3]!==S.w?'بيتك في '+WN[h[3]]+'.':'بيتك '+toward(h[0],h[2])+'.'}},
 {l:2,n:'أحضر طعامًا',q:/(احضر|هات|اجمع|جيب).*(طعام|اكل|توت)|(bring|get).*food/,f:()=>errand('food',9,()=>{give('berry',4);give('steak',2)},'سأحضر لك طعامًا.')},{l:2,n:'أين الذهب والألماس؟',q:/(اين|وين).*(ذهب|الماس|عنبر|بلور|خام)|where.*(gold|diamond|ore)/,f:()=>oreWay()},
 {l:3,n:'اجمع خشبًا وحجرًا',q:/(احضر|هات|اجمع|جيب).*(خشب|حجر|جذوع)|(bring|get|collect).*(wood|stone)/,f:()=>errand('wood',14,()=>{give('b5',10);give('b3',12)},'سأجمع لك خشبًا وحجرًا.')},
 {l:4,n:'ابنِ لي بيتًا',q:/(ابن|ابني|اصنع|سو).*بيت|build.*(house|home)/,f:()=>palHouse()},{l:4,n:'أحضر ذهبًا وعنبرًا',q:/(احضر|هات|اجمع|جيب).*(ذهب|عنبر)|(bring|get).*(gold|amber)/,f:()=>errand('gold',22,()=>{give('gold',4);give('amber',6)},'سأبحث عن الذهب والعنبر في الجبال.')},
 {l:5,n:'أحضر ألماسًا',q:/(احضر|هات|اجمع|جيب).*(الماس|بلور)|(bring|get).*(diamond|crystal)/,f:()=>errand('gem',32,()=>{give('diamond',3);give('crystal',5)},'سأنزل إلى العمق وأحضر الألماس!')}];
const GIFT=['','صار يجيبك ويلعب معك.','يحضر لك طعامًا، ويعرف مكان الذهب.','يجمع الخشب والحجر، ويرمي الوحوش بالضوء.','يبني لك بيتًا كاملًا، ويشفيك إذا تعبت.','يحضر الألماس، ويضرب الزعماء معك!'];
const toward=(x,z)=>{const dx=x-P.x,dz=z-P.z,d=Math.round(Math.hypot(dx,dz)),a=Math.atan2(dx*Math.cos(yaw)-dz*Math.sin(yaw),-dx*Math.sin(yaw)-dz*Math.cos(yaw)),q=Math.round(a/(Math.PI/4));return d<4?'هنا، بجانبك':'على بعد '+d+' خطوة '+['أمامك','أمامك إلى اليمين','إلى يمينك','خلفك إلى اليمين','خلفك'][Math.abs(q)].replace(/اليمين|يمينك/,w=>q<0?w==='اليمين'?'اليسار':'يسارك':w)};
function friend(n){if(!helpOn())return;const q=pf(),a=lvl();q.f=clamp((q.f||0)+n,0,100);const b=lvl();drawPal();if(b>a){pal&&(pal.joy=4);VOICE.speak(ac,out,'pal','joy');log('كبرت صداقتكما! المستوى '+b+': '+GIFT[b]);[523,659,784,1046,1318].forEach((f,i)=>tone(f,.5,.13,'triangle',f,i*.1));if(pal){const p=pal.g.position;burst(p.x,p.y,p.z,['#ff6f8f','#ffe27a','#7dffcb'],34,4)}save()}}
let palK='';function drawPal(){const on=helpOn()&&!!S,k=on?Math.floor(pf().f||0)+'|'+lvl():'';if(k===palK)return;palK=k;$('palb').hidden=!on;if(!on)return;$('palf').style.height=clamp((pf().f||0)/100)*100+'%';$('pall').textContent=lvl();$('palb').setAttribute('aria-label','الصداقة مع أفضل مساعد: المستوى '+lvl()+' من 5')}
const palSay=t=>{const v=VOICE.find(t);if(v)VOICE.speak(ac,out,...v);log(PN()+': '+t);if(!$('askp').hidden)bubble(t,'he')};
function wayTo(){if(S.w){const g=portals.find(p=>!p.to);return arena&&!beaten()?'الزعيم '+toward(arena.x,arena.z)+'. استعد جيدًا!':g?'بوابة الرجوع '+toward(g.x,g.z)+'.':'أنت في '+WN[S.w]+'.'}const g=portals.filter(p=>p.to&&!S.beat[p.to]).sort((a,b)=>a.to-b.to)[0];return'مهمتك: '+say4(TASKS[S.task][0])+(g?'\nأقرب مغامرة: بوابة '+WN[g.to]+' '+toward(g.x,g.z)+'. تحتاج '+Object.keys(NEED[g.to]).map(k=>NEED[g.to][k]+' '+I[k].n).join(' و')+'.':'')}
function oreWay(){const[a,c]=toCell(P.x,P.z),y0=Math.floor(P.y/H),best={};disc(clamp(a,31,W-32),clamp(c,31,D-32),30,(x,z,d)=>{for(let y=1;y<HT;y++){const t=cells[at(x,y,z)];if(t===17||t===18||t===30||t===31){const e=d+Math.abs(y-y0)*.8;if(!best[t]||e<best[t][0])best[t]=[e,x,y,z]}}});const l=Object.keys(best).map(t=>{const[,x,y,z]=best[t],u=y-y0;return I[B[t].d].n+': '+toward(cx(x,z),cz(z))+(u<-2?'، وتحت الأرض بـ '+-u+' قطع':u>2?'، وأعلى منك بـ '+u+' قطع':'')});return l.length?l.join('\n'):'لا أرى معادن قريبة. لنذهب إلى جبل ونسأل مرة أخرى.'}
function errand(k,t,done,say){const q=pf();q.cd=q.cd||{};if(pal.job)return'أنا مشغول الآن. انتظر قليلًا.';const w=(q.cd[k]||0)-Date.now();if(w>0)return'تعبت من هذه المهمة. اطلبها بعد '+Math.ceil(w/60000)+' دقيقة.';q.cd[k]=Date.now()+(k==='gem'?420000:k==='gold'?300000:180000);pal.job={t,done};return say+' انتظرني!'}
function palTune(){[523,587,659,784,659,587,784,880,784,659,587,523].forEach((f,i)=>{tone(f,.34,.13,'sine',f,i*.24);tone(f/2,.3,.05,'triangle',f/2,i*.24)});if(pal)pal.joy=3.2;return'♪ هذه أغنيتي الصغيرة!'}
// "do not move while I look": walk while his eyes are shut, stand still when they open
function statue(){if(!pal||pal.game)return'نحن نلعب الآن!';if(night>.5||boss)return'نلعب في النهار، عندما لا توجد وحوش.';pal.game={n:0,open:true,t:4,d:0};if(!$('askp').hidden)setTimeout(()=>{if(mode==='bag')play()},1600);return'لعبة التمثال! امشِ وعيناي مغمضتان، وقف تمامًا عندما أفتحهما. خمس مرات وتفوز!'}
function stepGame(dt){const g=pal.game,sp=Math.hypot(vel.x,vel.z);g.t-=dt;if(g.open){if(g.n&&g.t<g.len-.45&&(sp>.8||!ground)){pal.game=null;palSay('رأيتك تتحرك! 😄 نلعب مرة أخرى متى شئت.');tone(300,.4,.15,'triangle',160);friend(1);return}if(g.t<=0){if(g.n>=5){pal.game=null;palSay('فزت! أنت تمثال رائع!');friend(10);pal.joy=3;return}g.open=false;g.t=1.8+Math.random()*1.7;g.d=0;tone(880,.12,.1,'sine')}}
  else{g.d+=sp*dt;if(g.t<=0){if(g.d<1.5){g.t=1.2;if(!g.w){g.w=1;log('تحرّك وعيناه مغمضتان!')}return}g.open=true;g.n++;g.w=0;g.t=g.len=1.5;tone(440,.18,.16,'square',440);log('قف! '+g.n+' من 5')}}}
// a small six-sided house with a door, a bed, a table, a stove, a chest and lamps
function palHouse(){const q=pf();q.cd=q.cd||{};if(pal.build)return'أنا أبني الآن!';const w=(q.cd.house||0)-Date.now();if(w>0)return'بنيت بيتًا قبل قليل. اطلب بيتًا آخر بعد '+Math.ceil(w/60000)+' دقيقة.';if(S.w)return'أبني البيوت في '+WN[0]+' فقط.';let a=0,c=0,y=0,lo=0,hi=0,ok=false,mine=false;
  // the nearest flat dry place in front, then to the sides
  for(let r=7;r<21&&!ok;r+=2)for(const o of[0,.5,-.5,1,-1,1.6,-1.6,2.3,-2.3,3.1]){const X=P.x-Math.sin(yaw+o)*r,Z=P.z-Math.cos(yaw+o)*r;[a,c]=toCell(X,Z);if(a<8||c<8||a>W-9||c>D-9)continue;lo=99;hi=0;let bad=false;disc(a,c,4,(x,z,d)=>{const t=landTop(x,z);if(d<4){lo=Math.min(lo,t);hi=Math.max(hi,t)}for(let e=t-1;e<t+7&&e<HT;e++)if(edits.get(at(x,e,z)))bad=true});if(bad){mine=true;continue}
    if(lo*H<=SEAY+.2||hi-lo>4||hi+7>=HT||Math.abs(hi*H-P.y)>5||portals.some(p=>Math.hypot(p.x-X,p.z-Z)<8)||seedSpots.some(p=>Math.hypot(p[0]-X,p[2]-Z)<4))continue;ok=true;break}
  if(!ok)return mine?'يوجد بناء قريب، ولا أريد أن أكسره. لنذهب إلى مكان أوسع.':'الأرض هنا غير مناسبة. لنذهب إلى أرض مستوية.';
  y=hi-(hi-lo>2?1:0);const L=[],put=(x,e,z,t,rot)=>L.push([x,e,z,t,rot]);let door=null,dd=99;disc(a,c,3,(x,z,d)=>{if(d===3){const e=Math.hypot(cx(x,z)-P.x,cz(z)-P.z);if(e<dd){dd=e;door=[x,z]}}});
  disc(a,c,4,(x,z)=>{for(let e=y;e<y+6;e++)if(get(x,e,z))put(x,e,z,0)});disc(a,c,3,(x,z,d)=>{for(let e=Math.max(1,landTop(x,z)-1);e<y-1;e++)put(x,e,z,3);put(x,y-1,z,6)});for(let e=y;e<y+4;e++)disc(a,c,3,(x,z,d)=>{if(d===3&&!(x===door[0]&&z===door[1]&&e<y+3))put(x,e,z,e===y+1&&hash(x,z,5)<.4?11:e===y+3?5:13)});disc(a,c,3,(x,z)=>put(x,y+4,z,15));disc(a,c,1,(x,z)=>put(x,y+5,z,15));
  const face=Math.atan2(cx(...door)-cx(a,c),cz(door[1])-cz(c)),spot=(k,r0)=>{let b=null,m=99;disc(a,c,2,(x,z,d)=>{if(d!==2)return;const g=Math.atan2(cx(x,z)-cx(a,c),cz(z)-cz(c)),e=Math.abs(Math.atan2(Math.sin(g-face-r0),Math.cos(g-face-r0)));if(e<m){m=e;b=[x,z,g]}});put(b[0],y,b[1],k,r2(b[2]+Math.PI));};spot(23,Math.PI);spot(21,1.7);spot(22,-1.7);spot(39,2.5);spot(12,-2.5);for(let i=0;i<3;i++)put(door[0],y+i,door[1],33+i,r2(face));
  q.cd.house=Date.now()+600000;q.home=[r2(cx(a,c)),r2(y*H),r2(cz(c)),0];pal.build={L,t:0,at:[cx(a,c),(y+3)*H,cz(c)]};return'سأبني لك بيتًا '+toward(cx(a,c),cz(c))+'!'}
function stepBuild(dt){const b=pal.build;b.t-=dt;if(b.t>0)return;b.t=.05;for(let i=0;i<4&&b.L.length;i++){const[x,y,z,t,rot]=b.L[0];if(t&&!fits(x,y,z)){if(!b.w){b.w=1;palSay('ابتعد قليلًا، أنت تقف في مكان البيت!')}return}b.L.shift();if(rot!==undefined)(S.bd=S.bd||{})[at(x,y,z)]=rot;if(!t)S.grow=S.grow.filter(g=>g[0]!==at(x,y,z));if(get(x,y,z)!==t)setCell(x,y,z,t);if(t&&i===0){puff(pitch0(t)*.6,.06,.1);burst(cx(x,z),(y+.5)*H,cz(z),COL[t]||['#fff'],2,1)}}if(!b.L.length){const p=b.at;pal.build=null;burst(p[0],p[1]+3,p[2],['#ffe27a','#ff6f8f','#7dffcb'],50,6);[523,659,784,1046].forEach((f,i)=>tone(f,.4,.13,'triangle',f,i*.1));palSay('انتهيت! هذا بيتك الجديد.');save()}}
function rayPal(){if(!pal||!pal.g.visible)return false;tv.copy(pal.g.position).sub(O);const t=tv.dot(dir);return t>0&&t<4.2&&!(ray.hit&&ray.hit[4]<t-.3)&&tv.addScaledVector(dir,-t).length()<.42}
function palTouch(){const k=S.bar[S.sel],q=pf();if(k&&I[k].eat){take(k,1);pal.joy=2;const p=pal.g.position;burst(p.x,p.y+.4,p.z,['#ff6f91','#ffd24a'],10,3);tone(900,.2,.12,'sine',1400);if(clock>(pal.full||0)){pal.full=clock+20;palSay('لذيذ! شكرًا لك.');friend(5)}else{palSay('أنا شبعان الآن، لكن شكرًا!');friend(.5)}anger(-35);return}openAsk()}
function palPoke(){anger(26);pal.poke=(pal.pokeT>clock?pal.poke:0)+1;pal.pokeT=clock+5;pal.up=6;tone(700,.12,.12,'triangle',1100);if(pal.poke>3){pal.poke=0;palSay('آه! هذا ليس لطيفًا.');friend(-6)}else if(pal.poke===1&&!mood())palSay(scary()?'آي! لا تضربني من فضلك.':'هيه! أنا أقفز مثل الكرة!')}
// ---- the helper who can get angry: a friend until you are rude to him. Our own look, no blood
const angry=()=>scary()?num(pf().ang,0,100):0,mood=()=>{const a=angry();return a>=80?2:a>=40?1:0};
const EERIE=[[],['لماذا فعلت ذلك؟ كنت أظن أننا أصدقاء…','أنا لا أنسى أبدًا.','هل تسمع هذا الصوت؟ أنا أسمعه.','لا تدر ظهرك لي الآن.'],['أنا خلفك.','سأقتلك!','لا تركض. أنا أسرع منك.','الفانوس انطفأ… وأنا لم أنطفئ.','كنت لطيفًا معك. انظر ماذا فعلت.','أعدّ خطواتك: واحد… اثنان… ثلاثة…']];
let shad=null,eerT=12,shadHit=0;
function anger(n,why){if(!scary())return;const q=pf(),a=mood();q.ang=clamp((q.ang||0)+n,0,100);const b=mood();if(b!==a){dressPal();if(b===1&&a===0){palSay('توقف. لا يعجبني هذا.');tone(140,1.2,.2,'sawtooth',90);log('انتبه! هو يغضب. قل له: آسف.')}else if(b===2){palSay('سأقتلك!');darkT=3;[90,84,60].forEach((f,i)=>tone(f,1.4,.3,'sawtooth',f*.6,i*.4));puff(220,1.2,.5);shakeK=.8;makeShad();log('انظر إليه فيتوقف! أطعمه، أو قل: آسف، أو المسه بفانوس.')}else if(b===0){dropShad();pal&&(pal.joy=3);palSay(why||'سامحتك! لنبقَ أصدقاء!');if(why)VOICE.speak(ac,out,'pal','sorry');[523,659,784].forEach((f,i)=>tone(f,.4,.12,'sine',f,i*.12))}else{dropShad();palSay('ما زلت غاضبًا قليلًا.')}save()}}
function dressPal(){if(!pal||!pal.skin)return;const k=mood(),s=pal.skin;s.shell.material=k===2?M.ink:k?M.hood2:TEALM;s.cap.material=k===2?M.ink2:M.cap;s.glow.material=k===2?M.err:k?M.mag:M.hotc;s.mouth.visible=s.teeth.visible=k>0;s.mouth.scale.set(k===2?.62:.4,k===2?.55:.3,1);s.mouth.rotation.z=k===2?0:Math.PI;s.teeth.visible=k===2;s.cheeks.forEach(o=>o.visible=!k);pal.eye.forEach(([e],i)=>{e.material=i%2===0?(k===2?M.ink:M.white):(k===2?M.err:M.eye)})}
function makeShad(){dropShad();const g=new THREE.Group(),dark=new THREE.MeshBasicMaterial({color:0x07050c,transparent:true,opacity:.96}),arm=[];add(g,rod,dark,0,1.75,0,.17,1.6,.13);add(g,cone,dark,0,.75,0,.36,1.6,.3);for(const s of[-1,1]){const j=new THREE.Group();j.position.set(s*.2,2.45,0);add(j,rod,dark,0,-.85,0,.045,1.75,.045);for(let i=-1;i<2;i++)add(j,rod,dark,i*.05,-1.85,-.03,.014,.4,.014).rotation.z=i*.2;j.rotation.z=s*.16;g.add(j);arm.push(j)}
  const h=new THREE.Group();h.position.y=2.95;g.add(h);add(h,hexg,dark,0,0,0,.3,.5,.3);add(h,cone,dark,0,.42,0,.32,.34,.32);for(const s of[-1,1])add(h,sph,M.err,s*.12,.06,-.27,.055,.075,.03);const m=add(h,smileGeo,M.err,0,-.06,-.28,.62);for(let i=-2;i<3;i++)add(h,box,M.cream,i*.055,-.17+Math.abs(i)*.022,-.29,.03,.06,.01);
  const a=Math.random()*6.3;g.position.set(P.x+Math.cos(a)*22,P.y,P.z+Math.sin(a)*22);scene.add(g);shad={g,h,arm,seen:0,t:0};if(pal)pal.g.visible=false}
function dropShad(){if(shad){scene.remove(shad.g);shad=null}if(pal&&!pal.job)pal.g.visible=true}
function stepScary(dt){if(!scary()||!pal){if(shad)dropShad();return}const q=pf(),k=mood();if(q.ang>0&&k<2)anger(-dt*.55);else if(k===2)anger(-dt*.16);if(pal.dress!==k){pal.dress=k;dressPal()}
  if(!k){if(shad)dropShad();return}eerT-=dt;if(eerT<0){eerT=(k===2?9:20)+Math.random()*12;palSay(EERIE[k][Math.random()*EERIE[k].length|0]);tone(k===2?70:190,1.6,.16,'sine',k===2?52:150);if(!boss&&Math.random()<.6)darkT=Math.max(darkT,1.6)}
  if(k===1){pal.b.rotation.z=Math.sin(clock*23)>.9?.25:0;return}if(!shad)makeShad();pal.g.visible=false;const s=shad,p=s.g.position,dx=P.x-p.x,dz=P.z-p.z,d=Math.hypot(dx,dz)||1,[a,b]=toCell(p.x,p.z);
  if(d>45||a<3||b<3||a>W-4||b>D-4){const t=Math.random()*6.3;p.set(P.x+Math.cos(t)*24,P.y,P.z+Math.sin(t)*24);return}
  cam.getWorldDirection(tv2);const see=(-dx*tv2.x-dz*tv2.z)/d>.6&&d<36;s.seen=see?s.seen+dt:0;p.y+=(tops[a+b*W]*H-p.y)*Math.min(1,dt*6);s.g.rotation.y=Math.atan2(-dx,-dz);s.h.rotation.z=see?Math.sin(clock*1.3)*.1:Math.sin(clock*31)*.16;s.arm.forEach((o,i)=>o.rotation.x=see?0:-1.15+Math.sin(clock*7+i*3)*.35);
  const lamp=lit(p.x+dx/d*1.5,p.z+dz/d*1.5,5,P.y);if(!see&&!lamp){const v=(d>14?5.2:3.5)*dt;p.x+=dx/d*v;p.z+=dz/d*v;s.t-=dt;if(s.t<0){s.t=.62;puff(150,.09,.3*clamp(1-d/26))}}
  if(d<1.5&&Math.abs(P.y-p.y)<2.6&&mode==='play'){const t=Math.random()*6.3;darkT=2.5;shakeK=1;tone(1500,.7,.3,'sawtooth',300);tone(75,1.1,.35,'square',40);puff(900,.8,.5);harm(2.5,{x:p.x,z:p.z},'أمسك بك الظل!');p.x=P.x+Math.cos(t)*26;p.z=P.z+Math.sin(t)*26}}
function rayShad(){if(!shad)return false;const p=shad.g.position;return Math.hypot(P.x-p.x,P.z-p.z)<4.6&&(()=>{const d=Math.hypot(p.x-P.x,p.z-P.z)||1;return((p.x-P.x)*dir.x+(p.z-P.z)*dir.z)/d>.7})()}
function touchShad(){const k=S.bar[S.sel];if(k&&I[k].eat){take(k,1);anger(-45,'طعام؟ لي أنا؟ حسنًا… سامحتك.');tone(600,.2,.1,'sine',900);return}if(I[k]?.block&&LAMP[I[k].block]){const p=shad.g.position;burst(p.x,p.y+2,p.z,['#ffe27a','#ffffff'],50,5);anger(-100,'الضوء… كم اشتقت إليه. سامحتك!');friend(6);return}palSay('لا تلمسني.');shakeK=.3}
const RUDE=/غبي|احمق|سخيف|اكرهك|ما احبك|لا احبك|اسكت|انقلع|قبيح|حمار|تافه|فاشل|ممل|stupid|idiot|dumb|hate you|ugly|shut up|boring|useless/,SORRY=/اسف|اسفه|سامحني|اعتذر|احبك|لا تزعل|لا تغضب|معليش|sorry|forgive|love you/;
// his own words when no AI can be reached
const CHAT=[[/كيف حالك|كيفك|شلونك|اخبارك|how are you/,['أنا بخير! وأنت كيف حالك اليوم؟','نوري قوي اليوم. وأنت؟']],[/انا بخير|الحمد لله|تمام|im (good|fine)/,['يسعدني هذا! ماذا نبني اليوم؟']],[/انا (حزين|زعلان)|متضايق|i am sad|im sad/,['أنا هنا معك. أحيانًا يساعدك أن تتكلم مع شخص تحبه. هل نتمشى قليلًا؟']],[/ملل|زهقان|طفشان|bored/,['لنلعب! قل لي: العب معي. أو نذهب لنهزم زعيمًا!']],[/كم عمرك|how old/,['عمري كعمر هذا العالم: '+'أيام قليلة فقط!']],[/وين تعيش|اين تسكن|where do you live/,['أعيش في هذا الفانوس. إنه صغير، لكنه دافئ.']],[/صاحبي|صديقي|friends\?|هل نحن اصدقاء/,['نحن أصدقاء! ما دمت لطيفًا معي…']],[/تحب|ما تحب|favorite|do you like/,['أحب الضوء والتوت والأغاني. وأنت ماذا تحب؟']],[/خايف|خائف|scared|afraid/,['ابقَ قرب الفوانيس. الضوء يحمينا.']],[/قصه|story|احكي/,['كان هناك فانوس صغير وحده في الليل. ثم جاء لاعب شجاع، وحمله معه. ومن يومها لم ينطفئ.']],[/باي|مع السلامه|bye|تصبح علي خير|good night/,['إلى اللقاء! سأنتظرك هنا. لن أتحرك.']],[/^(نعم|ايوه|اي|yes|ok|اوكي|طيب)\b/,['رائع! هيا بنا.']],[/^(لا|no)\b/,['حسنًا، كما تريد.']],[/احسنت|شاطر|جميل|رائع|good job|cool/,['شكرًا! كلامك يجعل نوري أقوى.']],[/العفريت|شبح|ghost|horror|رعب/,['الأشباح؟ لا يوجد أحد هنا… غيري.']],[/لماذا|ليش|why/,['سؤال جميل! ما رأيك أنت؟']],[/من صنعك|who made you/,['صنعني استوديو Owailes مع هذه اللعبة.']]];
function chatty(q){for(const[r,l]of CHAT)if(r.test(q))return l[Math.random()*l.length|0];return''}
// the AI that answers freely: Claude inside the Claude app, or the studio's own small service elsewhere
const AIURL=String(window.NITE_AI||'');
const canTalk=()=>!!brain||!!AIURL;
const rules=()=>{const k=mood(),s=scary();return'You are "'+PN()+'", a small flying lantern friend inside Survive the Night, a family-friendly survival and building game. The player may be a child. '+(s?['Right now you are warm, curious and a little mysterious.','Right now you are ANNOYED because the player was rude: cold, short, eerie answers that hint you remember everything.','Right now you are FURIOUS and have turned into a tall shadow that follows the player in the game: whisper short, creepy, theatrical lines, and hint that an apology, food or a lantern would calm you.'][k]+' Spooky is fine; never gore, never threats about the real world, never claim to see the player or know where they really are, never encourage self-harm. If the player seems truly upset or afraid, drop the act at once and be kind. ':'You are cheerful and kind. ')+'Chat naturally about anything suitable for a child. Reply in simple Arabic (or the language of the question), at most 4 short sentences, plain text without markdown. Be truthful and say when unsure. If asked, say you are an AI. Never ask for or repeat a real name, age, address, school, password or contact details. For unsafe or adult topics, kindly decline and suggest a trusted adult. '+(s?'End your reply with [UP] if the player was rude to you, or [DOWN] if they apologised or were very kind; otherwise add nothing. ':'')+'Game facts: the player is in '+WN[S.w]+', day '+S.day+(night>.5?', night':', daytime')+', health '+Math.ceil(S.hp)+' of 10, monsters beaten '+(S.kills||0)+', goal: '+TASKS[S.task][0]+'. Do not invent game features.'};
const untag=t=>String(t).replace(/\[(UP|DOWN)\]?|\[[UDOWNP]*$/g,'').trim();
async function think(t,hint,p){const r=rules()+(hint?' The game itself says about this: "'+hint.slice(0,500)+'". Use it if it fits.':'');let out='';
  if(brain){const a=await brain([...chatL.slice(-8),{role:'user',content:r+'\n\nThe player says: '+t}],{cache:false,onText:({text})=>{p.textContent=untag(text)||'…';$('asks').scrollTop=1e6}});out=a.text||''}
  else{const c=new AbortController(),w=setTimeout(()=>c.abort(),20000);try{const a=await fetch(AIURL,{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({m:chatL.slice(-8).map(q=>({r:q.role==='user'?'u':'a',t:q.content.slice(0,300)})),t,k:scary()?mood():-1,g:[S.w,S.day,night>.5?1:0,Math.ceil(S.hp)],h:hint.slice(0,400)}),signal:c.signal});if(!a.ok)throw{code:a.status===429?'rate_limited':'down'};const j=await a.json();out=typeof j.t==='string'?j.t.slice(0,900):''}finally{clearTimeout(w)}}
  if(/\[UP\]/.test(out))anger(30);else if(/\[DOWN\]/.test(out))anger(-45);return untag(out)}
const nrm=t=>String(t).toLowerCase().replace(/[٠-٩]/g,c=>c.charCodeAt(0)-0x660).replace(/[\u064b-\u0652\u0640]/g,'').replace(/[أإآ]/g,'ا').replace(/ة/g,'ه').replace(/ى/g,'ي').replace(/[؟?!.,،:«»"']/g,' ').replace(/\s+/g,' ').trim(),bare=t=>nrm(t).split(' ').map(w=>w.length>4?w.replace(/^(وال|بال|لل|ال)/,''):w).join(' ');
const EN={garage:'garage',car:'garage',cars:'garage',sword:'sword2',bow:'bow',arrow:'arrow',spear:'spear2',axe:'axe2',pickaxe:'pick2',pick:'pick2',bed:'b23',door:'b33',chest:'b39',furnace:'b22',oven:'b22',stove:'b22',table:'b21',gun:'pistol',pistol:'pistol',ammo:'ammo',bullet:'ammo',bomb:'bomb',gold:'gold',diamond:'diamond',amber:'amber',crystal:'crystal',wool:'wool',milk:'milk',meat:'meat',steak:'steak',cheese:'cheese',lamp:'b12',lantern:'b12',egg:'egg',cloak:'cloak',cape:'cloak',glider:'glider',drill:'drill',hook:'hook',sniper:'sniper',laser:'laser',minigun:'minigun',flamethrower:'flamer',plasma:'plasma',rifle:'rifle',revolver:'heavy',rocket:'launcher',totem:'charm',apple:'gapple',owailes:'oapple',owais:'oapple',car:'car1',jeep:'car2',truck:'car3',void:'vpick',tnt:'tntpick'},
 AL={'كراج':'garage','سياره':'garage','سيارات':'garage','سيف':'sword2','قوس':'bow','سهم':'arrow','سهام':'arrow','رمح':'spear2','فاس':'axe2','معول':'pick2','سرير':'b23','باب':'b33','صندوق':'b39','موقد':'b22','فرن':'b22','طاوله':'b21','مسدس':'pistol','رصاص':'ammo','طلقات':'ammo','قنبله':'bomb','لحم':'meat','الماس':'diamond','ذهب':'gold','بيضه':'egg','عباءه':'cloak','خوذه':'head2','درع':'chest2','صدريه':'chest2','حذاء':'feet2','الواح':'b6','خشب':'b5','فانوس':'b12','مصباح':'b12','رشاش':'smg','دوار':'minigun','ليزر':'laser','بلازما':'plasma','لهب':'flamer','بندقيه':'rifle','كاسر':'bossgun','صاروخ':'launcher','مظله':'glider','تفاحه':'gapple','ذهبيه':'gapple','اويس':'oapple','اويلس':'oapple','سياره':'car1','سيارات':'car1','جيب':'car2','شاحنه':'car3','مثلجات':'car4','فراغ':'vpick','متفجرات':'tntpick'};
const TALK=[[/^(hi|hello|hey|مرحبا|اهلا|هلا|سلام|السلام عليكم)/,()=>'أهلًا بك! ماذا تريد أن نفعل اليوم؟'],[/من انت|اسمك|who are you|your name/,()=>scary()?'أنا فانوس صغير. صديقك… ما دمت لطيفًا معي.':'أنا أفضل مساعد! فانوس صغير يطير معك ويجيب عن أسئلتك.'],[/شكرا|thank/,()=>'على الرحب والسعة! أنا هنا دائمًا.'],[/نكته|joke|اضحك/,()=>['لماذا لا يلعب التنين بالثلج؟ لأنه كلما أمسكه ذاب!','سأل الخروف البقرة: لماذا أنت سعيدة؟ قالت: لأن يومي أبيض مثل الحليب!','لماذا أخذ الزومبي وسادة؟ لأنه يلبس البيجاما طوال الليل!'][Math.random()*3|0]],
 [/ماذا افعل|وش اسوي|ايش اسوي|شو اعمل|what (should|do) i do|what now|next|المهمه|مهمتي/,()=>'مهمتك الآن: '+say4(TASKS[S.task][0])],[/dragon|تنين/,()=>S.pet?S.pet.g>=GROWN?'تنينك كبير! اضغط R لتركبه، والزر الأيسر يطلق النار.':'امسك أي طعام، فيأتي تنينك أمامك. اضغط عليه بالزر الأيمن. بعد أربع أو خمس مرات يكبر وتركبه.':'اهزم التنين سرمد في عرش الرياح (البوابة البنفسجية)، فيترك لك بيضة. ضعها قرب موقد وانتظر حتى تفقس.'],
 [/dino|ديناصور|trex|سبينو|جيجا/,()=>'الديناصورات الصيّادة تشمّ رائحتك وتطاردك. ارمِ لحمًا بعيدًا عنك لتنشغل به، أو اركب سيارة. وإذا أمسكك بفمه، فاضغط بسرعة لتخرج. والطيبة تعطيك هدايا بالزر الأيمن.'],
 [/zombie|زومبي|ليل|night/,()=>'في الليل تأتي الوحوش. احمل سيفًا وقوسًا، وضع فوانيس حول بيتك، وأغلق الباب. أو نم في السرير حتى الصباح.'],[/جائع|جوع|طعام|اكل|food|hungry|eat/,()=>'اجمع التوت، أو اضرب بقرة أو خروفًا لتأخذ لحمًا. امسك اللحم واضغط بالزر الأيمن على الموقد لتطبخه.'],[/horse|حصان/,()=>'اضغط على الحصان بالزر الأيمن لتركبه. اضغط H لتنزل أو لتناديه من بعيد.'],[/cow|بقره/,()=>'الزر الأيمن على البقرة يعطيك حليبًا، وضربها يعطيك لحمًا.'],[/sheep|خروف/,()=>'الزر الأيمن على الخروف يعطيك صوفًا، وضربه يعطيك لحمًا.'],
 [/friend|صديق|اصدقا|اخوي|multiplayer|party|فريق/,()=>'اضغط P، ثم «ابدأ فريقًا»، وأرسل الرمز لصديقك. الفريق يتسع لخمسة لاعبين.'],[/save|حفظ|احفظ/,()=>'اللعبة تحفظ عالمك وحدها كل بضع ثوانٍ.'],[/قارب|boat|جزير|بحر/,()=>openLand===2?'اصنع قاربًا من 12 لوحًا. اتبع الشارع إلى شاطئ البحر، وامسك القارب، واضغط الزر الأيمن. في الجزيرة البعيدة كل البوابات، وصاحبها هائج يترك لك كنزًا.':'اصنع قاربًا من 12 لوحًا، وقف قرب الماء، وامسكه، واضغط الزر الأيمن.'],[/portal|gate|بواب/,()=>'لكل زعيم بوابة بلون مختلف. '+(openLand?GATESAY():'البوابات متباعدة، وتصل إليها الشوارع.')+' افتح الخريطة (G) لتراها. البوابات تحتاج: '+NEED.map((q,i)=>q?WN[i]+' ('+Object.keys(q).map(k=>q[k]+' '+I[k].n).join(' و')+')':'').filter(Boolean).join('، ')+'.'],
 [/mod\b|mods|مود|modes/,()=>'افتح القائمة واضغط «المودات». نزّل ما تريد، ثم شغّله في عالمك.'],[/fly|طير|اطير|جناح|اجنحه/,()=>'اجمع كل بذور الضوء (الأعمدة الصفراء) فتصير لك أجنحة. أو اركب تنينك، أو العب بناء حر.'],[/كم الساعه|الوقت|time|اي يوم/,()=>'نحن في اليوم '+S.day+(night>.5?'، والآن ليل.':'، والآن نهار.')],[/اين انا|وين انا|where am i/,()=>'أنت في '+WN[S.w]+'.'],[/صحتي|health|دم/,()=>'صحتك '+Math.ceil(S.hp)+' من 10. الأكل والنوم وشاي الضوء تعيد لك الصحة.'],[/نظارات|بطيء|lag|تقطيع/,()=>'افتح القائمة، وفي الجودة اختر «تلقائي».']];
const BOSST={black:'لا يموت بسرعة. احمل سيفًا قويًا ودرعًا، ودُر حوله وابتعد عن الظلام.',yeti:'ابتعد عن كرات الثلج واضربه بعد كل قفزة.',dragon:'احمل قوسًا وسهامًا كثيرة. اضربه وهو يطير، واقترب عندما يهبط.',pieces:'يعود ثلاث مرات. اضربه عندما يتجمّع.',smith:'انتظر حتى تعلق مطرقته في الأرض، ثم اضربه.',boxer:'ابتعد عن لكماته حتى يدوخ، ثم اضربه.',titan:'اهرب من الدائرة الحمراء. بعد الرمية يتعب، فاضربه.',spool:'اقفز فوق حبله الدوّار، واضربه عندما يتوقف.',hacker:'اخرج من الخطوط الحمراء، وصدّ الفيروس أو اهرب منه. اضربه عندما يتعطل حاسوبه. يعطيك حاسوبه!'};
function sums(q){const m=q.replace(/×|x(?=\s*\d)|في(?=\s*\d)|ضرب/g,'*').replace(/÷|على(?=\s*\d)|قسمه/g,'/').replace(/زائد|جمع|plus/g,'+').replace(/ناقص|طرح|minus/g,'-').match(/(-?\d+(?:\.\d+)?)\s*([-+*\/])\s*(\d+(?:\.\d+)?)/);if(!m)return'';const a=+m[1],b=+m[3],r=m[2]==='+'?a+b:m[2]==='-'?a-b:m[2]==='*'?a*b:b?a/b:NaN;return Number.isFinite(r)?'الجواب: '+Math.round(r*1000)/1000:'لا يمكن القسمة على صفر.'}
function recipe(k){const q=REC.find(r=>r[0]===k);const src={b5:'اقطع شجرة: أبقِ الزر الأيسر مضغوطًا على الجذع.',b3:'احفر الصخر بالمعول.',amber:'احفر الصخر البرتقالي بمعول حجري أو أقوى.',gold:'احفر داخل الجبال بمعول حجري.',meat:'اضرب بقرة.',void:'احفر إلى قاع العالم واكسره بمعول الفراغ.',chop:'اضرب خروفًا.'}[k];const o=!okItem(k)?' هذا من مود «'+MODS[I[k].mod].n+'». شغّله أولًا من صفحة المودات.':'';return q?'لتصنع '+I[k].n+': '+Object.keys(q[2]).map(j=>q[2][j]+' '+NN(j)).join(' و')+(q[3]===1?'. قف قرب طاولة الصنع':q[3]===2?'. قف قرب الموقد':'')+'، وافتح الحقيبة بزر E.'+o:src?I[k].n+': '+src:''}
// what the game itself knows; '' when it does not know
function know(t){const q=nrm(t),b=bare(t),ws=b.split(' ');if(!q)return'';const m=sums(q);if(m)return m;
  for(const k in KIND)if(KIND[k].boss&&b.includes(bare(KIND[k].n))&&!(k==='dragon'&&!q.includes('سرمد')))return KIND[k].n+': '+(BOSST[k]||'راقب حركته، واضربه عندما يتعب.');
  const make=/كيف|اصنع|اسوي|اعمل|اجيب|احصل|من وين|اين اجد|make|craft|get|find|وصفه/.test(q);let hit='',hl=0;for(const k in I)if(!I[k].pw&&I[k].n.length>hl&&!/^b(2[4-9]|3[4-8])$/.test(k)){const n=bare(I[k].n);if(n.length>2&&(' '+b+' ').includes(' '+n+' ')){hit=k;hl=I[k].n.length}}
  if(!hit)for(const v of ws){const w=AL[v]||EN[v]?v:v.replace(/ا$/,'');if(AL[w]||EN[w]||EN[w.replace(/s$/,'')]){hit=AL[w]||EN[w]||EN[w.replace(/s$/,'')];break}}
  if(hit&&(make||ws.length<4))return[recipe(hit),make?'':about(hit)].filter(Boolean).join('\n')||about(hit);
  for(const[r,f]of TALK)if(r.test(q))return say4(f());return hit?[about(hit),recipe(hit)].filter(Boolean).join('\n'):''}
let brain=null,chatL=[],asking=false;(async()=>{try{brain=window.claude&&await window.claude.use('sample')||null}catch(e){}})();
function bubble(t,c){const p=document.createElement('p');p.className=c;p.textContent=t;$('asks').append(p);$('asks').scrollTop=1e6;return p}
function openAsk(){if(!helpOn())return;shut();for(const k in keys)keys[k]=false;stick.on=false;stick.x=stick.y=0;btn=0;mode='bag';$('bagp').hidden=true;$('askp').hidden=false;if(document.pointerLockElement)document.exitPointerLock();if(!$('asks').children.length)bubble(scary()?'مرحبًا! تكلم معي في أي شيء تريده.':'مرحبًا! أنا أفضل مساعد. اسألني أي شيء!','he');document.querySelector('#askp h2').textContent=MODS[scary()?'scary':'helper'].n;
$('askn').textContent=canTalk()?'هذا ذكاء اصطناعي وقد يخطئ. كلامك يُرسل إلى خدمة الذكاء. لا تكتب اسمك الحقيقي أو عنوانك أو رقمك.':'هنا أعرف كل شيء عن اللعبة، وأتكلم معك قليلًا. الكلام الحر في نسخة كلاود.';drawAsk();if(!touch)$('aski').focus()}
function drawAsk(){const L=lvl();$('askl').textContent='الصداقة: المستوى '+L+' من 5. '+GIFT[L]+(L<5?' التالي: '+GIFT[L+1]:'');$('askq').replaceChildren(...DO.map(o=>{const b=document.createElement('button');b.textContent=o.n+(o.l>L?' (مستوى '+o.l+')':'');b.className=o.l>L?'lock':'';b.onclick=()=>ask(o.n);return b}),...['كيف أصنع سيفًا؟','قل لي نكتة'].map(t=>{const b=document.createElement('button');b.textContent=t;b.onclick=()=>ask(t);return b}))}
async function ask(t){t=String(t).trim().slice(0,200);if(!t||asking)return;$('aski').value='';bubble(t,'me');if(pal)pal.joy=1.5;const nq=nrm(t),keep=a=>{bubble(a,'he');chatL.push({role:'user',content:t},{role:'assistant',content:a});chatL=chatL.slice(-10)};
  const was=mood(),rude=scary()&&RUDE.test(nq),sorry=scary()&&SORRY.test(nq);
  if(!canTalk()||was===2){if(rude)anger(38);else if(sorry)anger(-45)}if(was&&sorry&&!mood())return;if(was===2&&mood()===2&&!canTalk()){keep(sorry?'قلها مرة أخرى… وأطعمني.':EERIE[2][Math.random()*EERIE[2].length|0]);return}if(!canTalk()&&rude){keep(mood()===2?'ستندم على هذا الكلام…':'هذا الكلام يؤلمني. لا تقله مرة أخرى.');return}
  if(!canTalk()&&sorry){keep(mood()?'همم… قلها مرة أخرى.':'سامحتك! نحن أصدقاء.');return}
  const job=DO.find(o=>o.q.test(nq)||nrm(o.n)===nq);if(job){bubble(was===2?'لا. ليس قبل أن تعتذر.':lvl()<job.l?'أحتاج أن نصبح أصدقاء أكثر لأفعل هذا. (المستوى '+job.l+') أطعمني، والعب معي، وتحدث معي!':job.f(),'he');drawAsk();return}
  if(clock>(pal?.talk||0)&&pal){pal.talk=clock+12;friend(1)}const a=know(t);
  if(!canTalk()){keep(a||chatty(nq)||(scary()?['أخبرني أكثر…','هممم. ولماذا تقول هذا؟','أفكر في كلامك. ماذا حدث بعد ذلك؟'][Math.random()*3|0]:'لا أعرف جواب هذا هنا. اسألني عن الأدوات أو الوحوش أو الزعماء أو التنين، أو أعطني مسألة حساب.'));return}
  asking=true;const p=bubble('…','he');try{p.textContent=await think(t,a,p)||a||'لم أفهم. قلها بطريقة أخرى.';chatL.push({role:'user',content:t},{role:'assistant',content:p.textContent})}
  catch(e){p.textContent=a||chatty(nq)||(e&&e.code==='rate_limited'?'تكلمنا كثيرًا! انتظر قليلًا ثم كلمني.':'لا أستطيع الكلام بحرية الآن. اسألني عن اللعبة.');if(rude)anger(38);else if(sorry)anger(-45);if(e&&e.code==='not_granted')brain=null}asking=false;chatL=chatL.slice(-10)}
$('askb').onclick=()=>ask($('aski').value);$('aski').addEventListener('keydown',e=>{if(e.isComposing)return;if(e.key==='Enter'){e.preventDefault();ask($('aski').value)}else if(e.key==='Escape'){e.preventDefault();play()}});$('askx').onclick=()=>play();

// ---------- My worlds ----------
let newMode=0,newDiff=1,newPvp=0,killId='';const DN=['سهل','متوسط','صعب'];
function openWorlds(){if(net.room){openTeam();note('اخرج من الفريق أولًا، ثم افتح عالمًا آخر.');return}if(S&&S.p&&worlds.length)save();killId='';$('worldp').hidden=false;$('nw').open=!worlds.length;$('wn').value='';newMods=myMods.slice();newPvp=0;drawWorlds()}
function drawWorlds(){
  drawNewMods();
  $('wl').replaceChildren(...worlds.slice().sort((a,b)=>(b.at||0)-(a.at||0)).map(w=>{const r=document.createElement('div'),h=document.createElement('div'),n=document.createElement('b'),m=document.createElement('small'),A=(t,f,c)=>{const b=document.createElement('button');b.textContent=t;if(c)b.className=c;b.onclick=f;return b};r.className='world'+(w.id===cur?' on':'');n.textContent=w.n;m.textContent=(w.f?'بناء حر':'بقاء · '+DN[w.d??1])+' · اليوم '+(w.day||1)+(okMods(w.m).length?' · مودات: '+okMods(w.m).map(m=>MODS[m].n).join('، ')+(!w.f&&okMods(w.m).some(m=>MODS[m].kit)?' ('+RICHN[w.r?1:0]+')':''):'')+(w.id===cur?' · مفتوح الآن':'');h.append(n,m);r.append(h);
    if(killId===w.id)r.append(A('نعم، احذفه نهائيًا',()=>killWorld(w.id),'warn'),A('لا، أبقه',()=>{killId='';drawWorlds()}));else r.append(A(w.id===cur?'العب':'افتح',()=>pickWorld(w.id),'big'),A('حذف',()=>{killId=w.id;drawWorlds()}));return r}));
  $('wnone').textContent=worlds.length?'اختر عالمًا والعب فيه، أو اصنع عالمًا جديدًا.':'اصنع عالمك الأول.';$('wx').hidden=false;const full=worlds.length>=12;$('wmk').disabled=full;$('wfull').hidden=!full;
  $('wm').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===newMode)));$('wd').querySelectorAll('button').forEach((b,i)=>b.setAttribute('aria-pressed',String(i===newDiff)));$('wdl').hidden=newMode===1;$('wh').textContent=newMode?'كل الأغراض معك، ولا شيء يؤذيك، وتطير. بوابات الزعماء مفتوحة.':['وحوش أضعف، وجوع أبطأ.','مغامرة متوازنة.','وحوش وزعماء أقوى وأسرع، وجوع أسرع.'][newDiff];
}
async function pickWorld(id){if(net.room){$('worldp').hidden=true;openTeam();return}if(id===cur){$('worldp').hidden=true;play();return}cur=id;SAVE='sudasia-save-'+id;canSave=true;keepWorlds();$('worldp').hidden=true;$('sub').textContent=worlds.find(w=>w.id===id)?.n||'';await start(readSave())}
async function makeWorld(){if(net.room||worlds.length>=12||mode==='load')return;const n=$('wn').value.replace(/\s+/g,' ').trim().slice(0,18)||'عالم '+(worlds.length+1),first=!worlds.length&&!readSave(),o={free:newMode,diff:newMode?1:newDiff,pvp:newMode?0:newPvp,name:n};$('worldp').hidden=true;
  if(!first){let id;do id=rid(6);while(worlds.some(w=>w.id===id));cur=id;SAVE='sudasia-save-'+id;canSave=true;await start(null)}
  Object.assign(S,o);if(S.free){S.bar=['b6','b10','b13','b14','b5','b11','b12','pick6','b8'];handKey='?'}setMods(newMods,newRich);ui=1;save();$('go').textContent='ادخل عالمك';$('sub').textContent=n;if(first)play()}
async function killWorld(id){for(const x of['','-small'])try{localStorage.removeItem('sudasia-save-'+id+x)}catch(e){}worlds=worlds.filter(w=>w.id!==id);killId='';if(id===cur){cur=worlds[0]?.id||rid(6);SAVE='sudasia-save-'+cur;canSave=true;keepWorlds();$('worldp').hidden=true;await start(readSave());openWorlds()}else{keepWorlds();drawWorlds()}}
$('wb').onclick=openWorlds;$('wf').onclick=()=>{$('worldp').hidden=true;openTeam()};$('wx').onclick=()=>{$('worldp').hidden=true};$('wmk').onclick=makeWorld;$('wm').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{newMode=i;drawWorlds()});$('wd').querySelectorAll('button').forEach((b,i)=>b.onclick=()=>{newDiff=i;drawWorlds()});
// ---------- Four more mods: pirates, deep sea, racing, hide and seek ----------
Object.assign(WN,{[SEAS]:'بحر القراصنة',[DEEP]:'أعماق البحر',[TRACK]:'جزيرة السباق'});Object.assign(GC,{[SEAS]:'#ffc93c',[DEEP]:'#2fd6c8',[TRACK]:'#ff6f61'});
Object.assign(WK,{[SEAS]:{hi:'#2c86c9',lo:'#ffe2b0',h:'#fff6e4',g:'#b0936e',i:.78,s:'#ffe6b0',si:.58,c:'#fff4e2',a:[.3,.86,.8],b:[.03,.42,.62],f:1,m:147},[DEEP]:{hi:'#1a8fb0',lo:'#0b4560',h:'#a8ecf4',g:'#2b5f78',i:.72,s:'#bff4ff',si:.4,c:'#1a8fb0',a:[.3,.8,.8],b:[.04,.4,.6],f:0,m:98},[TRACK]:{hi:'#3aa0e0',lo:'#fff0d0',h:'#fffaf0',g:'#a8a088',i:.78,s:'#fff0c8',si:.6,c:'#ffffff',a:[.33,.87,.82],b:[.04,.5,.66],f:1,m:196}});
Object.assign(FOES,{[SEAS]:['bucc','bucc','gunner'],[DEEP]:['angler','shark','jelly2'],[TRACK]:[]});for(const w of[SEAS,DEEP,TRACK])NEED[w]={b24:99};
const MODEOF={[SEAS]:'pirates',[DEEP]:'deep',[TRACK]:'race'},modeW=w=>w===SEAS||w===DEEP||w===TRACK,mo=()=>{const m=S.mo;if(!m||typeof m!=='object'||!Array.isArray(m.dug)||!Array.isArray(m.prl))S.mo={dug:[],prl:[]};return S.mo},okMo=m=>{const l=(a,n)=>(Array.isArray(a)?a:[]).filter((v,i,q)=>Number.isInteger(v)&&v>=0&&v<n&&q.indexOf(v)===i);return{dug:l(m&&m.dug,5),prl:l(m&&m.prl,8)}};
const PEARLS=5,CROSSES=3,meK=()=>net.ex&&me9()||'me',Hm=HM;
// ---- ships and the submarine share the riding of horses and cars
const SHIP=CARS.length;CARS.push({n:'السفينة',ship:1,old:1,sp:13,up:0,e:3.05,dx:0,lift:1.6,door:false,b:12,back:10,w:3,c:['#8a5234','#ffc93c'],tune:[196,196],bits:['#8a5234','#ffffff']});
const SUBM=CARS.length;CARS.push({n:'الغواصة',ship:2,old:1,sp:9,up:0,e:1.45,dx:0,lift:.15,door:false,b:3,back:3.5,w:2,c:['#ffc22e','#17a398'],tune:[880,660],bits:['#ffc22e','#ffffff']});
const isBoat=l=>CARS[carOf(l)]?.ship||0,onBoat=()=>hoss?isBoat(hoss.look):0;
let bYaw=0,bTurn=0,bSp=0,boatCd=0,crew=null,bMat=null;
const hexStar=(R0,k=6,q=.5)=>Array.from({length:k*2},(_,i)=>{const r=i%2?R0*q:R0,a=i*Math.PI/k;return[Math.sin(a)*r,Math.cos(a)*r]});
// the hull is pulled over cross sections from the bow (z -7.6) to the stern (z 2.2); the one who steers stands at 0
const shipG={};function shipGeo(foe){if(shipG[foe])return shipG[foe];const o=pile(),l=pile(),wd=foe?'#3b2a3f':'#8a5234',w2=foe?'#4d3850':'#a5683f',trimC=foe?'#b0344a':'#ffc93c',dk='#4a2b22',deck=foe?'#6a4e5c':'#c98f5a',sail=foe?'#3a2c4d':'#fff4e0',sail2=foe?'#b0344a':'#ff8f6b',n=14,
  Z=t=>-7.6+9.8*t,wi=t=>1.72*Math.pow(Math.sin(Math.min(1,t*1.55+.03)*Math.PI/2),.75)*(1-.2*Math.max(0,t-.72)/.28),hi=t=>1.95+1.15*Math.pow(1-t,3)+.75*sm(clamp((t-.7)/.12)),row=t=>{const w=wi(t),h=hi(t),k=1-Math.pow(1-t,4);return[[0,-.75*k],[.5*w,-.55*k],[.86*w,.05],[1*w,.75],[1.02*w,1.3],[.99*w,h]]};
  for(let i=0;i<n;i++){const a=i/n,b=(i+1)/n,A=row(a),B2=row(b);for(let j=0;j<5;j++)for(const s of[-1,1])o.quad(j===4?(foe?trimC:w2):j===3?w2:(j+i)%2?wd:w2,[s*A[j][0],A[j][1],Z(a)],[s*B2[j][0],B2[j][1],Z(b)],[s*B2[j+1][0],B2[j+1][1],Z(b)],[s*A[j+1][0],A[j+1][1],Z(a)]);
    const dy=t=>t>.72?1.58:1.45,wa=wi(a)*.95,wb=wi(b)*.95;o.quad(i%2?deck:'#b87f4d',[-wa,dy(a),Z(a)],[wa,dy(a),Z(a)],[wb,dy(b),Z(b)],[-wb,dy(b),Z(b)]);for(const s of[-1,1]){o.beam(dk,[s*wi(a)*.99,hi(a)+.03,Z(a)],[s*wi(b)*.99,hi(b)+.03,Z(b)],.11);o.beam(trimC,[s*(wi(a)*1.02+.02),1.32,Z(a)],[s*(wi(b)*1.02+.02),1.32,Z(b)],.1)}}
  {const E=row(1);for(let j=0;j<5;j++)o.quad(j===4?(foe?trimC:w2):wd,[-E[j][0],E[j][1],Z(1)],[E[j][0],E[j][1],Z(1)],[E[j+1][0],E[j+1][1],Z(1)],[-E[j+1][0],E[j+1][1],Z(1)]);for(const x of[-.7,0,.7]){l.part('b','#ffe27a',x,1.05,Z(1)+.02,.34,.34,.04);o.part('b',dk,x,1.05,Z(1)+.03,.05,.36,.04)}}
  o.beam(dk,[0,2.5,-7.1],[0,3.5,-9.6],.16);o.part('k',trimC,0,1.9,-7.75,.2,.7,.2,-.9);
  const mast=(z,h,w)=>{o.part('t',dk,0,1.4+h/2,z,.13,h,.13);for(const[y0,y1,k,c]of[[2.5,1.4+h*.62,1,sail],[1.4+h*.66,1.4+h*.94,.74,sail2]]){o.beam(dk,[-w*k,y1,z-.12],[w*k,y1,z-.12],.09);const g=6,P0=(u,v)=>{const x=(u*2-1)*w*k*(1-.06*Math.sin(v*3.14)),y=mix(y1,y0,v),b=Math.sin(u*Math.PI)*Math.sin(v*Math.PI*.9+.15)*.85;return[x,y,z-.14-b]};for(let i=0;i<g;i++)for(let j=0;j<g;j++)o.quad(c,P0(i/g,j/g),P0((i+1)/g,j/g),P0((i+1)/g,(j+1)/g),P0(i/g,(j+1)/g))
      if(k===1){const s0=hexStar(.72*w/2.1),cy=(y0+y1)/2;for(const q of[-1.06,-.93])for(let i=0;i<s0.length;i++){const a=s0[i],b=s0[(i+1)%s0.length];o.tri(trimC,[0,cy,z+q],[a[0],cy+a[1],z+q+Math.abs(a[0])*.12],[b[0],cy+b[1],z+q+Math.abs(b[0])*.12])}}}
    o.part('t',dk,0,1.4+h*.96,z,.42,.34,.42);o.quad(trimC,[0,1.4+h+.5,z],[0,1.4+h+.02,z],[0,1.4+h+.12,z+1.1],[0,1.4+h+.42,z+1.1]);o.part('t',dk,0,1.4+h+.25,z,.05,.6,.05);for(const s of[-1,1])o.beam('#d9c39a',[s*1.6,1.95,z+.8],[0,1.4+h*.92,z],.035),o.beam('#d9c39a',[s*1.6,1.95,z-.8],[0,1.4+h*.92,z],.035)};
  mast(-3.1,7.2,2.25);mast(-5.6,5.6,1.7);
  for(const z of[-1.5,-3.9])for(const s of[-1,1]){o.part('t','#2c2a33',s*1.45,1.78,z,.15,1.1,.15,0,Math.PI/2);o.part('t','#2c2a33',s*1.98,1.78,z,.19,.12,.19,0,Math.PI/2);o.part('b',dk,s*1.25,1.58,z,.5,.18,.34)}
  o.part('b',dk,0,2.05,-.72,.14,.9,.14);{const t=new THREE.TorusGeometry(.34,.045,6,18);o.put('#a5683f',t,new THREE.Matrix4().compose(new V3(0,2.58,-.66),new THREE.Quaternion(),new V3(1,1,1)));for(let i=0;i<4;i++){const a=i*Math.PI/4;o.beam('#a5683f',[Math.cos(a)*.46,2.58+Math.sin(a)*.46,-.66],[-Math.cos(a)*.46,2.58-Math.sin(a)*.46,-.66],.04)}}
  for(const x of[-1,1]){o.part('t',dk,x*1.1,2.95,2.05,.05,.8,.05);l.part('b','#ffe27a',x*1.1,3.45,2.05,.22,.3,.22);o.part('k',trimC,x*1.1,3.7,2.05,.2,.2,.2)}
  o.part('b','#8a5234',.7,1.72,-4.9,.6,.45,.5);o.part('t','#a5683f',-.8,1.78,-4.7,.28,.6,.28);o.part('t','#a5683f',-.8,1.78,-5.3,.28,.6,.28);return shipG[foe]={body:o.geo(),lamp:l.geo()}}
let subG=null;function subGeo(){if(subG)return subG;const o=pile(),l=pile(),g=pile(),y='#ffc22e',t='#17a398',dk='#39415a',c=.85;
  o.put(y,new THREE.SphereGeometry(1,22,16),new THREE.Matrix4().compose(new V3(0,c,.35),new THREE.Quaternion(),new V3(1.05,1,2.1)));for(const z of[-.7,.5,1.5])o.part('t',t,0,c,z,Math.sqrt(1-((z-.35)/2.1)**2)*1.06,.12,Math.sqrt(1-((z-.35)/2.1)**2)*1.02,Math.PI/2);
  o.part('b',y,0,c+1.1,.5,.62,.55,1);o.part('t',t,0,c+1.4,.5,.36,.1,.5);o.part('t',dk,.12,c+1.8,.7,.05,.8,.05);o.part('b',dk,.12,c+2.18,.6,.1,.1,.3);
  g.put('#fff',new THREE.SphereGeometry(.82,20,14),new THREE.Matrix4().makeTranslation(0,c+.05,-1.15));o.put(dk,new THREE.TorusGeometry(.8,.07,8,24),new THREE.Matrix4().makeTranslation(0,c+.03,-1.08));
  for(const s of[-1,1]){for(const z of[.1,1]){o.part('t',dk,s*.99,c+.18,z,.27,.1,.27,0,Math.PI/2);l.part('t','#bff6ff',s*1.02,c+.18,z,.2,.1,.2,0,Math.PI/2)}o.part('b',t,s*1.15,c-.1,1.5,.9,.08,.55,0,s*.12);o.part('t',dk,s*.62,c-.72,-.7,.16,.9,.16,Math.PI/2);l.part('t','#fff6cf',s*.62,c-.72,-1.16,.13,.03,.13,Math.PI/2);o.part('t',dk,s*.75,c-.9,.4,.09,2.2,.09,Math.PI/2)}
  o.part('b',t,0,c+.55,2.1,.08,1,.6,.3);o.part('t',dk,0,c,2.5,.13,.5,.13,Math.PI/2);
  const p=pile();for(let i=0;i<4;i++){const a=i*Math.PI/2;p.part('b',dk,Math.cos(a)*.34,Math.sin(a)*.34,0,.5,.2,.05,.4,a)}return subG={body:o.geo(),lamp:l.geo(),glass:g.geo(),prop:p.geo()}}
function modeBoat(q,m){const g=new THREE.Group(),A=(geo,mat,sh)=>{const o=new THREE.Mesh(geo,mat);o.castShadow=!!sh;g.add(o);return o};if(!bMat){bMat=carM.clone();bMat.metalness=.05;bMat.roughness=.72}
  const r=REAL.on&&REAL.model&&REAL.model(q.ship===1?'ship':'sub');if(r)g.add(r);else if(q.ship===1){const e=shipGeo(0);A(e.body,bMat,1);A(e.lamp,carL)}else{const e=subGeo();A(e.body,carM,1);A(e.lamp,carL);A(e.glass,carG);const p=A(e.prop,carM);p.position.set(0,.85,2.72);g.userData.prop=p}return g}
// a ship needs deep water under its whole length
const hull=(x,z,h)=>{const s=Math.sin(h),c=Math.cos(h);let n=0;for(const[f,l]of[[7.2,0],[4.5,1.2],[4.5,-1.2],[1,1.5],[1,-1.5],[-2,1.1],[-2,-1.1]]){const[a,b]=toCell(x-s*f+c*l,z-c*f-s*l);if(a<8||b<8||a>W-9||b>D-9||tops[a+b*W]>SEA-2)n++}return n};
const noRide=()=>{if(ride){log('انزل عن التنين أولًا.');return true}if(hoss&&!onBoat()){log('انزل أولًا (H).');return true}if(hunt){log('أكمل الغميضة أولًا.');return true}return false};
function aboard(look,quiet){sitOn(look);fly=glide=false;vel.set(0,0,0);bSp=0;peak=P.y;view3=true;tKey='';if(!quiet){horn(look);const t=carOf(look)===SHIP;if(!S.done['bt'+t]){S.done['bt'+t]=1;if(t){log(touch?'ادفع العصا للأمام لتبحر، ويمينًا ويسارًا لتدور. زر الأداة: المدفع!':'W للأمام، وA وD للدوران. الزر الأيسر يطلق المدفع!');log(touch?'زر الحصان: تنزل عند الشاطئ.':'H: تنزل عند الشاطئ.')}else log(touch?'انظر إلى مكان واسبح إليه بالعصا. زر الأداة يطلق.':'W: إلى حيث تنظر. Space للصعود، وShift للنزول، والزر الأيسر يطلق.')}}ui=1}
function callShip(quiet,r0=5){if(noRide())return;if(onBoat()){horn(hoss.look);return}if(S.w===DEEP||S.w===SPACE||S.w===3||S.w===1){log('السفينة تحتاج بحرًا.');return}cool=.6;crew=null;
  let best=null;for(let r=r0;r<r0+14&&!best;r+=1.5)for(let i=0;i<24&&!best;i++){const a=yaw+(i%2?1:-1)*(i>>1)*.262,x=P.x-Math.sin(a)*r,z=P.z-Math.cos(a)*r;for(const h of[a,a+1.57,a-1.57,a+3.14])if(!hull(x,z,h)){best=[x,z,h];break}}
  if(!best){if(!quiet)log('اقترب من البحر العميق أولًا، ثم استعمل السفينة.');return false}P.set(best[0],SEAY,best[1]);bYaw=yaw=best[2];pitch=-.12;burst(P.x,SEAY+.5,P.z,['#ffffff','#7ff0e4'],30,5);aboard(lookOf(SHIP,0),quiet);if(!quiet)log('جاءت سفينتك!');return true}
const nearSea=()=>{for(let r=0;r<9;r+=1.5)for(let i=0;i<12;i++){const a=i*.524,[x,z]=toCell(P.x+Math.cos(a)*r,P.z+Math.sin(a)*r);if(x>1&&z>1&&x<W-2&&z<D-2&&!landCol[x+z*W]&&tops[x+z*W]<SEA-1)return true}return false};
function callSub(){if(hoss&&onBoat()!==2&&!onBoat()||ride||hunt){noRide();return}cool=.6;if(S.w===DEEP){if(hoss){horn(hoss.look);return}aboard(lookOf(SUBM,0));return}if(S.w){log('الغواصة تعمل من جزر النهار.');return}if(!nearSea()){log('اقترب من البحر أولًا، ثم استعمل الغواصة.');return}log('ننزل إلى الأعماق…');[330,262,196,147].forEach((f,i)=>tone(f,.6,.14,'sine',f*.8,i*.18));travel(DEEP)}
// every land of the mods is for the whole party, and brings you back to the place you left
function goMode(w){if(S.w===w)return;if(S.w){log('ارجع إلى جزر النهار أولًا.');return}travel(w)}
function modeTravel(w,from){race=null;hunt=null;crew=null;if(modeW(w)){if(!modeW(from))S.pad=[r2(P.x),0,r2(P.z)];if(S.beat[w]){delete S.beat[w];const m=mo();if(w===SEAS)m.dug=[];if(w===DEEP)m.prl=[]}sailed=w}else if(!w&&modeW(from)&&Array.isArray(S.pad))S.back=toCell(S.pad[0],S.pad[2])}
let sailed=0;const modeBack=(w,from)=>modeW(from)&&!w;
function modeArrive(){modeClear();S.mo=okMo(S.mo);const w=S.w;if(w===DEEP){aboard(lookOf(SUBM,0),1);buildPearls()}else if(sailed===SEAS&&(!w||w===SEAS)){const i=[meK(),...net.mates.keys()].sort().indexOf(meK());if(w){const z=modeInfo.home[1]+32;P.set(cx(modeInfo.home[0],z),(SEA+1)*H+.05,cz(z));yaw=Math.PI;peak=P.y}callShip(1,5+Math.max(0,i)*5)}view3=onBoat()?true:!!S.tp;if(!w)sailed=0;if(w===TRACK&&!guest())setTimeout(()=>{if(S.w===TRACK&&!race)log('امسك علم السباق واضغط الزر الأيمن ليبدأ السباق!')},1500);if(w===SEAS)setTimeout(()=>{if(S.w===SEAS)log('اتبع السهم إلى الكنز، واحفر عند العلامة الحمراء.')},1500);if(w===DEEP)setTimeout(()=>{if(S.w===DEEP)log('اجمع 5 لآلئ ضوء، فيستيقظ الحبّار العملاق.')},1500)}
function boatNear(){let b=null,bd=8;for(const m of mobs)if(m.kind==='horse'&&isBoat(m.look)){const d=Math.hypot(m.g.position.x-P.x,m.g.position.z-P.z);if(d<bd){bd=d;b=m}}return b}
function boardNear(go){if(hoss||ride||crew||hunt)return false;const k=I[S.bar[S.sel]];if(!go&&k&&(k.eat||k.act||k.block))return false;const m=boatNear();if(m){const p=m.g.position,l=okRide(m.look);P.copy(p);bYaw=yaw=m.g.rotation.y;ev('mo','bd',m.id);skipId=m.id;skipT=clock+2.5;scene.remove(m.g);mobs=mobs.filter(o=>o!==m);aboard(l);cool=.5;return true}
  for(const q of net.mates.values())if(q.w===S.w&&q.u&&q.hs&&isBoat(q.hs-1)===1&&Math.hypot(q.p.x-P.x,q.p.z-P.z)<8){crew={k:q.peer,x:-.5,z:-2.2+Math.random()*.6};view3=true;yaw=q.bw||0;pitch=-.1;cool=.5;log('صعدت إلى سفينة '+q.n+'! H: تنزل.');tone(300,.2,.1,'triangle',420);return true}return false}
let jumpT=-9;function boatLeave(){const sub=onBoat()===2,px=P.x,pz=P.z;if(sub){const l=hoss.look,y=P.y;letGo();leaveBoat(l,px,y,pz);P.y+=1.9;if(hitWall(P.x,P.y,P.z))P.y=y;view3=!!S.tp;log('خرجت لتسبح. H: ترجع إلى الغواصة.');return}
  let to=null;for(let r=2;r<11&&!to;r+=.8)for(let i=0;i<20&&!to;i++){const a=i*.314,x=px+Math.cos(a)*r,z=pz+Math.sin(a)*r,[q,w]=toCell(x,z);if(q<3||w<3||q>W-4||w>D-4)continue;const f=landTop(q,w)*H;if(f>SEAY-.1&&f<SEAY+3.2&&!hitWall(x,f+.02,z))to=[x,f+.02,z]}
  if(!to&&!S.w&&openLand===2&&deepSea(P.x,P.z)){log('الماء عميق هنا. اقترب من الشاطئ، ثم انزل.');return}
  if(!to&&clock-jumpT>3){jumpT=clock;log(touch?'الشاطئ بعيد. المس الزر مرة أخرى لتقفز في الماء.':'الشاطئ بعيد. اضغط H مرة أخرى لتقفز في الماء.');return}
  if(crew)crew=null;else{const l=hoss.look;letGo();leaveBoat(l,px,SEAY,pz)}view3=!!S.tp;if(to)P.set(...to);else{P.x+=Math.cos(bYaw)*2.4;P.z-=Math.sin(bYaw)*2.4;P.y=SEAY-.4}vel.set(0,0,0);peak=P.y;tKey='';ui=1}
function leaveBoat(l,x,y,z){if(guest())ev('mo','bl',okRide(l),r2(x),r2(y),r2(z),r2(bYaw));else parkBoat(l,x,y,z,bYaw)}
function parkBoat(l,x,y,z,h){const b=mobs.filter(m=>m.own==='boat');if(b.length>5){scene.remove(b[0].g);mobs=mobs.filter(m=>m!==b[0])}const m=stable(x,y,z,l,'boat');m.g.rotation.y=h}
function endBoat(){letGo();crew=null;view3=!!S.tp;tKey=''}
const easeLife=dt=>{hurtT=Math.max(0,hurtT-dt);if(S.free){S.en=S.hp=10;return}S.en=Math.max(0,S.en-dt*.016);if(S.en>4&&S.hp<Hm()){regen+=dt;if(regen>4){regen=0;S.hp=Math.min(Hm(),S.hp+1);ui=1}}};
const drive=()=>[stick.on?stick.y:(keys.KeyW||keys.ArrowUp?1:0)-(keys.KeyS||keys.ArrowDown?1:0),stick.on?stick.x:(keys.KeyD||keys.ArrowRight?1:0)-(keys.KeyA||keys.ArrowLeft?1:0)];
function moveBoat(dt){const[f,s]=drive(),q=CARS[SHIP],fast=keys.ShiftLeft||stick.on?1.25:1;boatCd-=dt;bSp+=((f>0?f*q.sp*fast:f*3.2)-bSp)*(1-Math.exp(-dt*(f?.9:.6)));const tr=-s*(.35+.65*Math.min(1,Math.abs(bSp)/7))*.95;bTurn+=(tr-bTurn)*(1-Math.exp(-dt*3));
  const h=bYaw+bTurn*dt,n0=hull(P.x,P.z,bYaw);if(hull(P.x,P.z,h)<=n0){bYaw=h;yaw+=bTurn*dt}else bTurn*=-.3;let x=P.x-Math.sin(bYaw)*bSp*dt,z=P.z-Math.cos(bYaw)*bSp*dt;
  if(hull(x,z,bYaw)>n0){if(Math.abs(bSp)>4){puff(180,.3,.5);shakeK=Math.max(shakeK,.3);burst(P.x-Math.sin(bYaw)*6,SEAY+.4,P.z-Math.cos(bYaw)*6,['#ffffff','#ffd9a0'],12,3)}bSp*=-.25}else{P.x=x;P.z=z}
  P.y=SEAY;vel.set(-Math.sin(bYaw)*bSp,0,-Math.cos(bYaw)*bSp);ground=true;swim=glide=false;airT=0;peak=P.y;easeLife(dt)}
// a friend who stands on a ship is drawn on the ship as we see it here, so the friend never trails behind it
function crewAt(m,g){const[k,x,z]=m.cw;let p=P,h=bYaw;if(k===meK()){if(onBoat()!==1)return}else{const q=net.mates.get(k);if(!q||!q.u||q.w!==S.w||!q.hs)return;p=q.p;h=q.bw||0}g.position.set(p.x+Math.cos(h)*x+Math.sin(h)*z,SEAY+1.55,p.z-Math.sin(h)*x+Math.cos(h)*z)}
function moveCrew(dt){const m=net.mates.get(crew.k);boatCd-=dt;if(!m||!m.u||m.w!==S.w||!m.hs||isBoat(m.hs-1)!==1){crew=null;vel.set(0,0,0);return}const h=m.bw||0,dx=m.p.x-P.x,s=Math.sin(h),c=Math.cos(h);if(crew.h!==undefined)yaw+=Math.atan2(Math.sin(h-crew.h),Math.cos(h-crew.h));crew.h=h;const[f,q]=drive();crew.x=clamp(crew.x+(Math.cos(yaw-h)*q-Math.sin(yaw-h)*f)*dt*2.4,-1.1,1.1);crew.z=clamp(crew.z-(Math.cos(yaw-h)*f+Math.sin(yaw-h)*q)*dt*2.4,-5.8,1.6);P.set(m.p.x+c*crew.x+s*crew.z,SEAY+1.55,m.p.z-s*crew.x+c*crew.z);vel.set(0,0,0);ground=true;swim=glide=false;peak=P.y;easeLife(dt);if(Math.abs(dx)>30)crew=null}
let upT=0;function moveDeep(dt){const sub=onBoat()===2,[f,s]=drive(),u=(keys.Space?1:0)-(keys.ShiftLeft||keys.ShiftRight?1:0),sp=(sub?9.5:4.8)*(slowT>0?.55:1),k=1-Math.exp(-dt*(sub?2.2:4)),cp=Math.cos(pitch);boatCd-=dt;tmp.set((-Math.sin(yaw)*f*cp+Math.cos(yaw)*s)*sp,Math.sin(pitch)*f*sp+u*sp*.7+(sub||f||s||u?0:-.25),(-Math.cos(yaw)*f*cp-Math.sin(yaw)*s)*sp);vel.lerp(tmp,k);if(!f&&!u){const e=Math.exp(-dt*5);vel.multiplyScalar(e);vel.y*=e}
  const n=Math.max(1,Math.ceil(vel.length()*dt/.2)),q=dt/n;ground=glide=false;swim=true;for(let i=0;i<n;i++){walk(vel.x*q,vel.z*q);P.y+=vel.y*q;if(hitWall(P.x,P.y,P.z)){P.y-=vel.y*q;if(hitWall(P.x,P.y,P.z))P.y+=.12;vel.y*=-.1}}P.y=clamp(P.y,1,33);peak=P.y;airT=0;bYaw=yaw;easeLife(dt);if(Math.random()<dt*(sub?5:1.5))bub9(P.x+Math.sin(yaw)*(sub?2.4:0),P.y+1,P.z+Math.cos(yaw)*(sub?2.4:0));
  if(P.y>31&&(u>0||f>0&&pitch>0)){upT+=dt;if(upT>.5){upT=-9;log('نصعد إلى السطح…');travel(0)}}else upT=Math.min(0,upT+dt*4)}
const bub9=(x,y,z)=>{const b=bubs[bubI=(bubI+1)%bubs.length];b.visible=true;b.position.set(x+Math.random()*.5-.25,y,z+Math.random()*.5-.25);b.userData.t=2.5;b.scale.setScalar(.04+Math.random()*.08)};
let bubI=0;const bubs=Array.from({length:40},()=>{const b=new THREE.Mesh(sph,new THREE.MeshBasicMaterial({color:0xd8fbff,transparent:true,opacity:.45,depthWrite:false}));b.visible=false;scene.add(b);return b});
function stepBoat(dt){const g=hoss.g,q=CARS[carOf(hoss.look)],s=q.ship===2;hoss.lift=q.lift;g.position.set(P.x,P.y+eyeOff,P.z);g.rotation.order='YXZ';if(s){g.rotation.set(clamp(pitch*.5,-.5,.5),yaw,clamp(-vel.x*Math.cos(yaw)*.02+vel.z*Math.sin(yaw)*.02,-.2,.2));g.visible=view3}else g.rotation.set(Math.sin(clock*1.1)*.014-bSp*.0016,bYaw,Math.sin(clock*.8)*.02-bTurn*.05);pose(hoss,dt);if(hoss.fur)hoss.fur.position.y=0;const w=hoss.wh&&hoss.wh.userData.prop;if(w)w.rotation.z+=dt*(3+vel.length()*2);
  if(!s&&mode==='play'&&Math.abs(bSp)>2&&Math.random()<dt*Math.abs(bSp)*1.6){const c=Math.random()<.5?1:-1;burst(P.x-Math.sin(bYaw)*6+Math.cos(bYaw)*c,SEAY+.1,P.z-Math.cos(bYaw)*6-Math.sin(bYaw)*c,['#ffffff','#bff4ee'],1,1.4)}}
// ---- what a ship and a submarine shoot
Object.assign(SHOT,{cball:{mk:()=>{const g=new THREE.Group();add(g,sph,lam(0x2c2a33),0,0,0,.2);return g},g:9,r:1,c:'#ffffff',life:4},pball:{mk:()=>{const g=new THREE.Group();add(g,sph,lam(0x2c2a33),0,0,0,.24);return g},g:9,r:.45,c:'#ff8a2e',life:5},torp:{mk:()=>{const g=new THREE.Group();const b=add(g,rod,met(0xffc22e,.4),0,0,0,.12,.8,.12);b.rotation.x=Math.PI/2;add(g,sph,M.cap,0,0,.42,.13);return g},g:0,r:.6,c:'#bff6ff',life:3.2,sea:1},ink:{mk:glowBall(lam(0x2b1646),0x6a3fc0,.36),g:0,r:.4,c:'#6a3fc0',life:6,sea:1,hit:()=>{slowT=1.6;log('حبر! صرت أبطأ.')}},bolt:{mk:glowBall(basic(0xbff6ff),0x2fd6c8,.26),g:0,r:.7,c:'#2fd6c8',life:3,sea:1}});
const canFire=()=>(onBoat()||crew)&&!held()?.gun;
function boatFire(){if(boatCd>0||mode!=='play')return;const s=onBoat()===2;boatCd=s?.55:.95;cam.getWorldDirection(dir);const o=new V3(P.x,P.y+(s?.6:crew?1:2.5),P.z).addScaledVector(dir,s?2.2:2.4);if(s)shoot('torp',o,dir.clone().multiplyScalar(24),7,true);else{const v=dir.clone();v.y+=.09;shoot('cball',o,v.normalize().multiplyScalar(36),11,true)}puff(s?700:110,.4,.55);tone(s?260:72,.35,.3,s?'sine':'sawtooth',s?120:34);if(!s)shakeK=Math.max(shakeK,.18);burst(o.x,o.y,o.z,s?['#bff6ff','#ffffff']:['#ffffff','#d9cfe6','#ffb45a'],12,2)}
function capWave(){if(power>0){log('السيف يستعد…');return}power=3;wave(P.x,P.y,P.z,8,9,0xffc93c,true);tone(330,.5,.2,'triangle',660)}
function seaBolt(){if(power>0)return;power=1.1;cool=.3;shoot('bolt',O.clone().addScaledVector(dir,.8),dir.clone().multiplyScalar(26),9,true);tone(420,.3,.15,'sine',160);puff(600,.2,.2)}
// ---- pirates and sea creatures
Object.assign(M,{coat:lam(0xb0344a),coat2:lam(0x2f4f8f),sash:lam(0xffc93c),skin3:lam(0xe0a98a),beard:lam(0x3a241c),hat:lam(0x231b2e),boot:lam(0x3b2a22),steel:met(0xd8dee8,.3),sqd:lam(0xb0456a),sqd2:lam(0xf2a8a0),shk:lam(0x6f8aa8),shk2:lam(0xe8eef2),angl:lam(0x3d4f74),barkM:lam(0x8e4f50),rockG:lam(0x8d94bd)});
function sailor(g,m,coat,big){add(g,sph,coat,0,.95,0,.34,.44,.27);add(g,hexg,M.sash,0,.72,0,.34,.1,.28);add(g,hexg,M.white,0,1.06,-.2,.16,.36,.08);const h=m.hd=new THREE.Group();h.position.y=1.52;g.add(h);add(h,sph,M.skin3,0,0,0,.25,.26,.24);eyes(h,.03,-.215,.1,.04);add(h,sph,M.skin3,0,-.04,-.25,.05);
  if(big){add(h,sph,M.beard,0,-.17,-.1,.24,.2,.2);add(h,cone,M.beard,0,-.36,-.16,.16,.34,.12).rotation.x=Math.PI;add(h,hexg,M.hat,0,.2,0,.34,.08,.3);add(h,sph,M.hat,0,.3,0,.25,.16,.22);for(const s of[-1,1]){const b=add(h,box,M.hat,s*.2,.32,-.12,.3,.24,.05);b.rotation.set(.1,-s*.7,s*.25)}add(h,hexg,M.gold,0,.34,-.25,.08,.04,.08).rotation.x=Math.PI/2;for(const s of[-1,1])add(g,hexg,M.gold,s*.33,1.24,0,.14,.06,.14)}
  else{add(h,sph,coat===M.coat?M.coat2:M.coat,0,.12,.02,.265,.17,.26);add(h,sph,coat===M.coat?M.coat2:M.coat,.2,.06,.16,.07)}
  m.limbs=[limb(g,coat,-.38,1.24,0,.55,.1,M.skin3),limb(g,coat,.38,1.24,0,.55,.1,M.skin3),limb(g,M.coat2,-.16,.62,0,.5,.12,M.boot),limb(g,M.coat2,.16,.62,0,.5,.12,M.boot)];m.armUp=.7;const s=new THREE.Group();s.position.set(0,-.58,-.05);m.limbs[1].add(s);return s}
const blade9=(s,mt,l=1)=>{const b=add(s,box,mt,0,0,-.42*l,.03,.1,.7*l);b.rotation.x=.12;add(s,box,mt,0,.07,-.78*l,.03,.1,.28*l).rotation.x=.45;add(s,sph,M.gold,0,0,-.05,.08,.1,.05);add(s,rod,M.boot,0,0,.04,.03,.14,.03).rotation.x=Math.PI/2};
Object.assign(BUILD,{bucc(g,m){blade9(sailor(g,m,M.coat),M.steel)},gunner(g,m){const s=sailor(g,m,M.coat2);add(s,rod,M.steel,0,.02,-.35,.06,.6,.06).rotation.x=Math.PI/2;add(s,box,M.wood,0,-.04,-.05,.07,.12,.26);m.armUp=1.3},
 captain(g,m){const b=new THREE.Group();b.scale.setScalar(2);g.add(b);const s=sailor(b,m,M.coat,1);blade9(s,M.gold,1.35);m.cap=b;const k=add(m.limbs[0],new THREE.TorusGeometry(.11,.03,6,14,4.4),M.steel,0,-.66,-.04,1);k.rotation.y=Math.PI/2;for(const q of[-1,1])add(b,box,M.coat,q*.17,.5,.14,.28,.55,.06).rotation.x=.25},
 pship(g,m){if(REAL.on&&REAL.model){const q=REAL.model('pship');g.add(q);m.hull=q;return}const e=shipGeo(1);if(!bMat)modeBoat(CARS[SHIP]);const q=new THREE.Group();q.position.z=2.7;g.add(q);const a=new THREE.Mesh(e.body,bMat);a.castShadow=true;q.add(a,new THREE.Mesh(e.lamp,carL));m.hull=q;const s=new THREE.Group();s.position.set(0,1.55,0);q.add(s);const f={};sailor(s,f,M.coat);f.limbs[0].rotation.x=f.limbs[1].rotation.x=1.2},
 shark(g,m){const b=new THREE.Group();b.position.y=.5;g.add(b);add(b,sph,M.shk,0,0,0,.34,.36,1.05);add(b,sph,M.shk2,0,-.1,-.1,.3,.28,.9);const f=add(b,cone,M.shk,0,.45,.05,.07,.5,.3);f.rotation.x=.35;for(const s of[-1,1]){const q=add(b,cone,M.shk,s*.45,-.1,-.15,.22,.6,.06);q.rotation.set(.3,0,-s*1.9);add(b,sph,M.eye,s*.24,.08,-.72,.05)}for(let i=0;i<5;i++)add(b,cone,M.white,(i-2)*.07,-.16,-.86+Math.abs(i-2)*.05,.03,.09,.03).rotation.x=Math.PI;const t=m.tl=new THREE.Group();t.position.z=.85;b.add(t);add(t,sph,M.shk,0,0,.15,.15,.17,.4);add(t,cone,M.shk,0,.3,.5,.05,.7,.2).rotation.x=.6;add(t,cone,M.shk,0,-.2,.48,.05,.5,.18).rotation.x=Math.PI-.6},
 angler(g,m){const b=new THREE.Group();b.position.y=.55;g.add(b);add(b,sph,M.angl,0,0,0,.46,.46,.56);add(b,sph,M.eye,0,-.14,-.42,.34,.16,.16);for(let i=0;i<7;i++){const x=(i-3)*.1;add(b,cone,M.cream,x,-.03,-.52+Math.abs(x)*.3,.035,.16,.035).rotation.x=Math.PI;add(b,cone,M.cream,x,-.27,-.5+Math.abs(x)*.3,.035,.15,.035)}eyes(b,.14,-.46,.18,.08,M.glow);for(const s of[-1,1])add(b,cone,M.angl,s*.48,0,.1,.18,.4,.05).rotation.z=-s*1.7;const r=add(b,rod,M.angl,0,.6,-.28,.025,.6,.025);r.rotation.x=-.7;add(b,sph,M.coreG,0,.84,-.52,.11);const t=m.tl=new THREE.Group();t.position.z=.5;b.add(t);add(t,cone,M.angl,0,0,.2,.05,.55,.4).rotation.x=-Math.PI/2},
 jelly2(g,m){add(g,sph,frosty(0xff9ecf,{transparent:true,opacity:.85}),0,1,0,.5,.42,.5);add(g,hexg,M.mag,0,.82,0,.3,.12,.3);eyes(g,1.02,-.45,.17,.07);m.arms=[];for(let i=0;i<7;i++)m.arms.push(limb(g,M.blush,Math.cos(i*.9)*.3,.78,Math.sin(i*.9)*.3,.9,.035,M.glow))},
 // the giant squid: a tall mantle, two great eyes and ten arms that curl
 squid(g,m){const b=m.bd=new THREE.Group();g.add(b);add(b,sph,M.sqd,0,2.9,.5,1.15,1.9,1.1).rotation.x=.35;add(b,cone,M.sqd,0,5,1.25,.75,1.5,.7).rotation.x=.35;for(const s of[-1,1]){const f=add(b,cone,M.sqd,s*1,4.6,1.1,.5,1.6,.14);f.rotation.set(.3,0,-s*1.15);const e=add(b,sph,M.white,s*.78,1.75,-.55,.5,.55,.35);e.rotation.y=-s*.5;const c=add(b,sph,M.hotc,s*.84,1.72,-.78,.34,.4,.22);c.rotation.y=-s*.5;add(b,sph,M.eye,s*.86,1.7,-.95,.13,.3,.1)}add(b,sph,M.sqd2,0,1.2,-.1,.95,.7,.85);for(let i=0;i<9;i++)add(b,sph,M.sqd2,Math.cos(i*2.4)*.8,2.6+i*.28,-.35+Math.sin(i*2.4)*.35,.14,.14,.1);
  m.ten=[];for(let i=0;i<10;i++){const a=i*.628+.31,long=i===2||i===7,r=new THREE.Group();r.position.set(Math.cos(a)*.6,.95,Math.sin(a)*.55-.1);r.rotation.y=-a;b.add(r);const c=[];let p=r;for(let j=0;j<(long?8:6);j++){const q=new THREE.Group();q.position.x=j?.62:0;p.add(q);const w=.27-j*.03;add(q,sph,M.sqd,.3,0,0,.42,w,w);add(q,sph,M.sqd2,.3,-w*.55,0,.3,w*.6,w*.7);c.push(q);p=q}if(long)add(p,sph,M.sqd2,.7,0,0,.45,.14,.3);m.ten.push({c,a,i})}}});
const HIDK=['hid0','hid1','hid2','hid3'];
Object.assign(KIND,{bucc:{n:'قرصان',foe:1,size:1.75,r:.5,hp:11,sp:2.9,dmg:1.5,move:'walk',bits:['#b0344a','#ffc93c'],drop:()=>{give('gold',1);if(Math.random()<.4)give('berry',2)}},gunner:{n:'قرصان بمدفع صغير',foe:1,size:1.75,r:.5,hp:9,sp:2,dmg:1.5,move:'walk',shot:'pball',bits:['#2f4f8f','#ffc93c'],drop:()=>give('gold',1+(Math.random()*2|0))},
 pship:{n:'سفينة قراصنة',foe:1,size:3.4,r:2.9,hp:55,sp:7,dmg:2,push:0,far:120,move:'sail',bits:['#3b2a3f','#ffb45a'],step:stepSail,drop:()=>{give('gold',3);give('b6',4);log('غرقت السفينة! هربوا بقارب صغير.')}},
 captain:{n:'القبطان موج',foe:1,boss:1,size:3.7,r:1.25,hp:420,dmg:2.5,push:0,bits:['#b0344a','#ffc93c'],drop:()=>{give('capsword',1);give('gold',12);give('diamond',4);log('أعطاك القبطان سيفه الذهبي!')}},
 squid:{n:'الحبّار العملاق',foe:1,boss:1,size:5.4,r:1.9,hp:460,dmg:2.5,push:0,bits:['#b0456a','#f2a8a0'],hurt:(m,n)=>m.st==='rest'?n*1.8:n,drop:()=>{give('trident',1);give('diamond',6);give('crystal',10);log('ترك لك الحبّار رمح البحر!')}},
 shark:{n:'قرش',foe:1,size:1.2,r:.8,hp:12,sp:4.6,dmg:1.5,move:'fly',bits:['#6f8aa8','#e8eef2'],anim:swimTail,drop:()=>give('gold',1)},angler:{n:'سمكة المصباح',foe:1,size:1.2,r:.7,hp:10,sp:3.1,dmg:1,move:'fly',bits:['#3d4f74','#7dfff0'],anim:swimTail,drop:()=>give('crystal',1)},jelly2:{n:'قنديل البحر',foe:1,size:1.3,r:.65,hp:7,sp:1.7,dmg:1.5,move:'fly',bits:['#ff9ecf','#ffe27a'],drop:()=>give('amber',1)}});
for(const[i,k]of HIDK.entries()){BUILD[k]=g=>{g.add(disguise(i+1))};KIND[k]={n:'شيء غريب',tame:1,day:1,still:1,far:140,size:[3.6,1.1,1,1][i],r:[.7,.8,.6,.55][i],hp:99,sp:0,move:'still',bits:['#ff9db4','#ffe27a'],step:stepHid}}
function swimTail(m){if(m.tl)m.tl.rotation.y=Math.sin(clock*7+m.id)*.5;m.body.rotation.z=Math.sin(clock*2+m.id)*.08}
// a pirate ship sails round you and shows its side to fire
function stepSail(m,dt,d,dx,dz){const p=m.g.position;m.h??=Math.atan2(-dx,-dz);m.v9=(m.v9||0)+((d>70?KIND.pship.sp*1.5:KIND.pship.sp)-(m.v9||0))*dt;const to=Math.atan2(-dx,-dz)+(d<30?1.57*(m.sd??=Math.random()<.5?1:-1):d<42?.9*(m.sd??1):0),df=Math.atan2(Math.sin(to-m.h),Math.cos(to-m.h)),h=m.h+clamp(df,-.55,.55)*dt*1.3;
  const ok=(x,z,a)=>hull(x+Math.sin(a)*2.7,z+Math.cos(a)*2.7,a)===0,nx=p.x-Math.sin(h)*m.v9*dt,nz=p.z-Math.cos(h)*m.v9*dt;if(ok(nx,nz,h)){m.h=h;p.x=nx;p.z=nz;m.bad=0}else{m.bad=(m.bad||0)+dt;m.h+=dt*.9*(m.sd??1);m.v9=1;if(m.bad>2.5){const x=p.x+Math.sin(m.h)*dt*6,z=p.z+Math.cos(m.h)*dt*6;p.x=x;p.z=z}if(m.bad>9)return vanish(m)}
  p.y=SEAY;m.g.rotation.y=m.h;m.body.rotation.z=Math.sin(clock*.8+m.id)*.025;m.body.scale.setScalar(m.flash>0?1.03:1);if(d<46&&m.cd<=0&&P.y<SEAY+9){m.cd=3.4+Math.random()*1.4;const s=Math.sign(Math.cos(m.h)*dx-Math.sin(m.h)*dz)||1;for(const q of[-1.6,1.2]){const o=new V3(p.x+Math.cos(m.h)*s*2-Math.sin(m.h)*q,SEAY+1.9,p.z-Math.sin(m.h)*s*2-Math.cos(m.h)*q),sp=19,t=Math.max(.4,Math.hypot(P.x-o.x,P.z-o.z)/sp),v=new V3((P.x+vel.x*t*.5-o.x)/t,(P.y+1-o.y)/t+SHOT.pball.g*t/2,(P.z+vel.z*t*.5-o.z)/t);v.x+=Math.random()*3-1.5;v.z+=Math.random()*3-1.5;shoot('pball',o,v,2,false)}puff(110,.4,.5);tone(70,.35,.25,'sawtooth',34)}}
function spawnSail(a){const r=52;for(let i=0;i<10;i++){const b=a+i*.63,x=P.x+Math.cos(b)*r,z=P.z+Math.sin(b)*r;if(x<20||z<20||x>cx(W-20,0)||z>cz(D-20))continue;const h=b;if(hull(x,z,h)||hull(x,z,h+1.57))continue;const m=makeMob('pship',x,SEAY,z);m.cd=4;log('سفينة قراصنة! استعد!');tone(147,.8,.2,'sawtooth',110);return m}}
Object.assign(BOSS,{
 captain(m,dt,d,dx,dz,rage){const p=m.g.position,w=Math.sin(m.gait*2.2),l=m.limbs,T=(t,s)=>{m.st=s;m.t=t};p.y=arena.y;m.body.rotation.y=0;
  if(m.st==='walk'){if(d>2.6){const s=(rage?4.1:3.2)*dt;p.x+=dx/d*s;p.z+=dz/d*s;m.gait+=s}if(d<3.3&&m.cd<=0){m.cd=1.3;m.hitT=.4;harm(2.4,p);tone(1400,.1,.12,'triangle',900)}if(m.t<=0){m.n++;const k=m.n%4;if(rage&&!m.crew9){m.crew9=1;say('القبطان موج: إليّ يا بحّارة!');for(let i=0;i<3;i++)spawnMob(i?'bucc':'gunner',arena.x+Math.cos(i*2.1)*9,arena.z+Math.sin(i*2.1)*9)}if(k===1)T(.9,'aim');else if(k===2){T(.95,'charge');const q={x:P.x+dx/d*3,z:P.z+dz/d*3};toArena(q);m.tx=q.x;m.tz=q.z;m.x0=p.x;m.z0=p.z;warn(q.x,arena.y,q.z,3,.95,0xffb52e);tone(220,.9,.25,'sawtooth',440)}else if(k===3)T(.7,'volley');else T(.8,'spin')}}
  else if(m.st==='aim'){m.hitT=.2;if(m.t<=0){const o=p.clone();o.y+=2.3;for(let i=-1;i<(rage?3:2);i++){const v=aimAt(o,15,.6,i*.2);v.y+=Math.min(4,d*.28);shoot('pball',o.clone(),v,1.8,false)}puff(110,.4,.5);tone(80,.3,.25,'sawtooth',36);T(2.2,'walk')}}
  else if(m.st==='charge'){if(m.t<=0){T(.5,'dash')}}
  else if(m.st==='dash'){const u=clamp(1-m.t/.5);p.x=mix(m.x0??p.x,m.tx??p.x,u);p.z=mix(m.z0??p.z,m.tz??p.z,u);m.gait+=dt*9;if(d<2.4&&m.cd<=0){m.cd=1;harm(3,p)}if(m.t<=0){wave(p.x,arena.y,p.z,rage?8:6,1.8,0xffb52e);T(rage?1.4:2.4,'dizzy');say('القبطان تعب! اضربه الآن!')}}
  else if(m.st==='volley'){if(m.t<=0){rain(m,rage?7:5,0xffb52e);say('القبطان موج: أطلقوا المدافع!');puff(110,.6,.6);T(2.6,'walk')}}
  else if(m.st==='spin'){if(m.t<=0){wave(p.x,arena.y,p.z,rage?11:8,2,0xff6f61);m.hitT=.5;T(2.3,'walk')}}
  else if(m.st==='dizzy'){m.body.rotation.y=Math.sin(clock*5)*.35;if(m.t<=0)T(1.6,'walk')}else if(m.t<=0)T(1.5,'walk');
  const u=m.st==='aim'||m.hitT>0?2.1:m.st==='spin'?1.57:m.st==='dizzy'?.1:.5;if(m.st==='spin')m.body.rotation.y=clock*12;l[0].rotation.x=u*.6+w*.3;l[1].rotation.x=u-w*.3;l[2].rotation.x=w*.7;l[3].rotation.x=-w*.7},
 squid(m,dt,d,dx,dz,rage){const p=m.g.position,T=(t,s)=>{m.st=s;m.t=t},hit=(x,z,r,n)=>{if(Math.hypot(P.x-x,P.z-z)<r&&P.y<arena.y+13)harm(n,{x,z})},wantY=m.st==='rest'?arena.y+.6:arena.y+3+Math.sin(clock*.9)*.9;m.rainT=99;p.y+=(wantY-p.y)*Math.min(1,dt*1.6);
  if(m.st==='walk'){const s=(rage?3.4:2.5)*dt,o=d<9?-1:1;if(Math.abs(d-9)>1.5){p.x+=dx/d*s*o;p.z+=dz/d*s*o}if(d<4&&m.cd<=0&&Math.abs(P.y-p.y)<5){m.cd=1.6;harm(2,p)}if(m.t<=0){m.n++;const k=m.n%4;if(k===1){T(1.15,'slam');const q={x:P.x,z:P.z};toArena(q);m.tx=q.x;m.tz=q.z;warn(q.x,Math.max(arena.y,0),q.z,3.6,1.15,0xff6fa8);tone(70,1.1,.3,'sine',140)}else if(k===2)T(.9,'ink');else if(k===3){T(3,'spin');say('الحبّار يدور! ابتعد!')}else{T(rage?3.2:4.4,'rest');say('الحبّار تعب! اضرب الآن، فالضربة أقوى!')}}}
  else if(m.st==='slam'){if(m.t<=0){hit(m.tx??P.x+99,m.tz??0,3.6,2.8);burst(m.tx??p.x,arena.y+1,m.tz??p.z,['#ffffff','#f2a8a0','#bff6ff'],36,6);puff(120,.5,.6);shakeK=Math.max(shakeK,.35);if(rage&&!m.again){m.again=1;m.n--;T(.25,'walk')}else{m.again=0;T(2.1,'walk')}}}
  else if(m.st==='ink'){if(m.t<=0){const o=p.clone();o.y+=1.2;for(let i=-2;i<3;i++)shoot('ink',o.clone(),aimAt(o,rage?10:8,.9,i*.26),1.6,false);puff(300,.5,.4);tone(160,.5,.2,'sine',60);T(2.3,'walk')}}
  else if(m.st==='spin'){const s=(rage?5.6:4.6)*dt;p.x+=dx/Math.max(d,1)*s;p.z+=dz/Math.max(d,1)*s;m.face=clock*6;if(d<4.6&&m.cd<=0&&Math.abs(P.y-p.y)<5){m.cd=1;harm(2.4,p)}if(m.t<=0){m.face=null;T(1.8,'walk')}}
  else if(m.st==='rest'){if(m.t<=0)T(1.4,'walk')}else if(m.t<=0)T(1.5,'walk');
  if(m.bd){m.bd.scale.set(1,1+Math.sin(clock*2)*.03,1);m.bd.rotation.x=m.st==='rest'?.25:0;for(const t of m.ten){const up=m.st==='slam'&&t.i<4?1.25*Math.min(1,(1.15-m.t)*2):m.st==='spin'?.35:m.st==='rest'?-.5:-.25;t.c.forEach((q,j)=>{q.rotation.z+=((j?Math.sin(clock*2.1+t.i*1.7-j*.6)*.3+(m.st==='spin'?0:-.06):up)-q.rotation.z)*Math.min(1,dt*7);q.rotation.y=Math.sin(clock*1.3+t.i-j*.5)*.16})}}}});
const bossReady=()=>S.w===SEAS?mo().dug.length>=CROSSES:S.w===DEEP?mo().prl.length>=PEARLS:true;
// ---- digging for treasure
let pops=[];
function digX(x,y,z,c){if(S.w!==SEAS||c!==15)return false;const i=modeInfo.x.findIndex(q=>y===q[2]-1&&hexDist(q[0],q[1],x,z)<=2);if(i<0||mo().dug.includes(i))return false;const[X,Z,h]=modeInfo.x[i];for(const k of[-1,1,2,4,5]){let a=X,b=Z;if(k<0){setCell(a,h-1,b,4);continue}for(let j=0;j<2;j++){const o=nb(b,k);a+=o[0];b+=o[1];setCell(a,h-1,b,4)}}ev('mo','dig',i);dug(i,1);return true}
function dug(i,mine){const m=mo();if(m.dug.includes(i)||!modeInfo.x||!modeInfo.x[i])return;m.dug.push(i);const[a,b,h]=modeInfo.x[i],x=cx(a,b),z=cz(b),y=h*H;const g=REAL.on&&REAL.model&&REAL.model('chest')||chestModel();g.position.set(x,y-.9,z);scene.add(g);pops.push({g,y,t:0});[392,523,659,784,1046].forEach((f,j)=>tone(f,.6,.15,'triangle',f,j*.1));burst(x,y+.6,z,['#ffe27a','#ffc93c','#ffffff'],50,6);
  for(const[k,n]of[[['gold',6],['diamond',2],['honey',3]],[['gold',5],['crystal',6],['gapple',1]],[['diamond',4],['gold',4]],[['gold',6],['amber',8],['pie',2]],[['diamond',3],['star',1],['gold',5]]][i])give(k,n);
  const n=m.dug.length;say4x(n<CROSSES?'كنز! بقي '+(CROSSES-n===1?'كنز واحد':'كنزان')+' ليظهر القبطان موج.':n===CROSSES?'القبطان موج غاضب! اتبع السهم إلى حصنه.':'كنز آخر! رائع!');if(!guest())for(let j=0;j<3;j++)spawnMob(j===2?'gunner':'bucc',x+Math.cos(j*2.1+1)*6,z+Math.sin(j*2.1+1)*6);save()}
const say4x=t=>log(t);
// ---- pearls of light
let pearls=[];const pearlM=new THREE.MeshBasicMaterial({color:0xeafcff}),haloM=new THREE.MeshBasicMaterial({color:0x7dfff0,transparent:true,opacity:.28,depthWrite:false}),pBeam=new THREE.MeshBasicMaterial({color:0xa8fff4,transparent:true,opacity:.16,depthWrite:false,fog:false,side:THREE.DoubleSide});
function buildPearls(){pearls.forEach(g=>scene.remove(g));pearls=modeInfo.p?modeInfo.p.map((p,i)=>{const g=new THREE.Group();add(g,sph,pearlM,0,0,0,.34);add(g,sph,haloM,0,0,0,.72).castShadow=false;const b=new THREE.Mesh(new THREE.CylinderGeometry(.25,.5,26,12,1,true),REAL.ray(pBeam));b.position.y=12;g.add(b);g.position.set(...p);g.visible=!mo().prl.includes(i);scene.add(g);return g}):[]}
function gotPearl(i){const m=mo();if(m.prl.includes(i)||!pearls[i])return;m.prl.push(i);pearls[i].visible=false;const p=pearls[i].position;burst(p.x,p.y,p.z,['#eafcff','#7dfff0','#ffffff'],30,5);[659,784,988,1318].forEach((f,j)=>tone(f,.7,.13,'sine',f,j*.1));give('crystal',2);S.hp=Math.max(S.hp,Hm());ui=1;const n=m.prl.length;log(n<PEARLS?'لؤلؤة ضوء! بقي '+(PEARLS-n)+'.':n===PEARLS?'استيقظ الحبّار العملاق! اتبع السهم.':'لؤلؤة أخرى!');save()}
// ---- fish: two schools that turn together
const FISH=70,fish=new THREE.InstancedMesh((()=>{const a=new THREE.ConeGeometry(.12,.5,5);a.rotateX(-Math.PI/2);a.scale(.5,1,1);return a})(),new THREE.MeshLambertMaterial(),FISH);fish.visible=false;fish.frustumCulled=false;scene.add(fish);for(let i=0;i<FISH;i++)fish.setColorAt(i,tc.set(i<35?['#ffb52e','#ff7a5f'][i%2]:['#7fe0ff','#c8a8ff'][i%2]));
function stepFish(){fish.visible=S.w===DEEP&&!(REAL.on&&REAL.model);if(!fish.visible)return;const m=tmpM;for(let i=0;i<FISH;i++){const k=i<35?0:1,t=clock*(k?.23:.17)+k*3,r=13+k*7,X=P.x*.0+Math.round(P.x/40)*40,Z=Math.round(P.z/40)*40,a=t+(i%35)*.035+Math.sin(i*7.1)*.12,y=clamp(11+k*4+Math.sin(clock*.5+i)*.5+Math.sin(i*3.3)*1.8,5,28);m.makeRotationY(-a+Math.PI).setPosition(X+Math.cos(a)*(r+Math.sin(i*5.7)*2.2),y,Z+Math.sin(a)*(r+Math.cos(i*4.1)*2.2));fish.setMatrixAt(i,m)}fish.instanceMatrix.needsUpdate=true}
function deepLight(){if(S.w!==DEEP)return;const u=clamp(cam.position.y/30),c=scene.fog.color.set('#07324a').lerp(tc.set('#2aa0b8'),u);scene.fog.near=3;scene.fog.far=gq?54:44;skyU.lo.value.copy(c);skyU.hi.value.copy(c).lerp(tc.set('#9fe8f0'),.25+u*.4);skyU.nt.value=0;skyU.sc.value.set('#9fe8f0').multiplyScalar(.5);clouds.visible=false;sea.visible=false;$('water').style.opacity=.1}
// ---- racing. The host keeps the race: who is where, and who came first
let race=null,raceMe=null,raceDone='',raceOff=0,padT=0;const BOTN=['برق','نجم','فهد'],BOTC=[11,14,13];
function raceFlag(){cool=.6;if(S.w!==TRACK){if(noRide()||onBoat())return;goMode(TRACK);return}if(race&&race.ph<2){log('السباق بدأ. أكمله أولًا!');return}if(guest()){ev('mo','rs');return}startRace()}
function startRace(){if(S.w!==TRACK||race&&race.ph<2)return;for(const m of[...mobs])if(m.bot){scene.remove(m.g);mobs=mobs.filter(q=>q!==m)}const l=[[meK(),nick],...matesHere().map(m=>[m.peer,m.n])].slice(0,5),b=Math.max(0,4-l.length);for(let i=0;i<b;i++)l.push(['b'+i,BOTN[i]]);
  race={id:rid(4),ph:0,t:5.5,r:l.map(([k,n],i)=>({k,n,p:0,f:0,a:null}))};for(const[i,q]of race.r.entries())if(/^b\d$/.test(q.k)){const[x,z,h]=slot9(i),[a,c]=toCell(x,z),m=makeMob('horse',x,landTop(a,c)*H,z);m.bot=+q.k[1]+1;m.own='bot';m.look=okRide(lookOf(BOTC[m.bot-1],toPaint(['#ffc93c','#7d5bd6','#3fae5a'][m.bot-1])))|4;m.ba=Math.atan2(z-RACE.z,x-RACE.x);m.lat=i%2?2.3:-2.3;m.v9=0;m.g.rotation.y=h;m.y1=m.g.position.y}}
const slot9=i=>{const a=-(5+(i>>1)*6.5)/RACE.r(0),l=i%2?2.3:-2.3,[x,z]=RACE.at(a,l),[dx,dz]=RACE.dir(a);return[x,z,Math.atan2(-dx,-dz)]};
function joinRace(){const i=race.r.findIndex(q=>q.k===meK());raceMe={id:race.id,i};padT=raceOff=0;if(i<0)return;if(ride)dismount();saddleOff(true);const c=modOn('cars')&&S.car&&!CARS[S.car]?.ship?S.car:11,l=lookOf(c,modOn('cars')?carCol(c):toPaint(['#e8383f','#2f8fe0','#3fae5a','#ff8fc0','#f6f4f0'][i%5])),[x,z,h]=slot9(i),[a,b]=toCell(x,z);P.set(x,landTop(a,b)*H+.05,z);vel.set(0,0,0);peak=P.y;yaw=h;pitch=-.06;sitOn(l);fly=false;view3=true;startCar(l);tKey='';ui=1}
function leaveRace(){if(raceMe){raceMe=null;if(hoss&&!onBoat())letGo();view3=!!S.tp;tKey=''}}
const racing=()=>!!(raceMe&&race&&race.ph<2&&raceMe.i>=0&&race.r[raceMe.i]&&!race.r[raceMe.i].f);
let quitT=-9;function raceQuit(){if(clock-quitT>3){quitT=clock;log(touch?'المس الزر مرة أخرى لتخرج من السباق.':'اضغط H مرة أخرى لتخرج من السباق.');return}raceMe.i=-1;letGo();view3=!!S.tp;tKey='';if(guest())ev('mo','rq');else{const q=race.r.find(o=>o.k===meK());if(q)q.gone=2}log('خرجت من السباق.')}
function raceSp(){const o=Math.abs(RACE.off(P.x,P.z));return race.ph===0?0:padT>0?29:o>7?10:o>RACE.half?17:21}
function tickRace(dt){ // the host
  const R=race;if(!R)return;R.t+=R.ph===0?-dt:dt;if(R.ph===0){if(R.t<=0){R.ph=1;R.t=0}return}if(R.ph===2){if(R.t>14){race=null;for(const m of[...mobs])if(m.bot)vanish(m)}return}
  for(const q of R.r){if(q.gone===2)continue;const b=/^b(\d)$/.exec(q.k);let x,z;if(b){const m=mobs.find(o=>o.bot===+b[1]+1);if(!m)continue;x=m.g.position.x;z=m.g.position.z}else if(q.k===meK()){x=P.x;z=P.z}else{const m=net.mates.get(q.k);if(!m||!m.u||m.w!==S.w){q.gone=1;continue}x=m.p.x;z=m.p.z}
    const a=Math.atan2(z-RACE.z,x-RACE.x);if(q.a===null){q.a=a;q.p=a;continue}const d=Math.atan2(Math.sin(a-q.a),Math.cos(a-q.a));if(Math.abs(RACE.off(x,z))<16&&Math.abs(d)<.6){q.p+=d;q.a=a}if(!q.f&&q.p>=RACE.n*Math.PI*2){q.f=Math.round(R.t*100)/100;const n=R.r.filter(o=>o.f).length;say(q.n+' وصل! المركز '+n+'.')}}
  const hu=R.r.filter(q=>!/^b\d$/.test(q.k)&&!q.gone);if(hu.every(q=>q.f)||R.t>420){R.ph=2;R.t=0}}
function stepBot(m,dt){const p=m.g.position,q=race&&race.r.find(o=>o.k==='b'+(m.bot-1));m.y1??=p.y;if(race&&race.ph===1||q&&q.f){const me=race.r.filter(o=>!/^b\d$/.test(o.k)).reduce((a,o)=>Math.max(a,o.p),0),gap=(q?q.p-me:0)*RACE.r(0),want=q&&q.f?8:clamp(20.2-gap*.05+[.9,0,-1][m.bot-1]+Math.sin(clock*.7+m.bot*2)*1.3,15,23.5);m.v9+=(want-m.v9)*dt*1.1;m.ba+=m.v9*dt/Math.hypot(RACE.r(m.ba),RACE.d(m.ba));m.lat+=(Math.sin(m.ba*3+m.bot*2.1)*2.6-m.lat)*dt*.8;m.gait+=m.v9*dt}
  const[x,z]=RACE.at(m.ba,m.lat),[dx,dz]=RACE.dir(m.ba),[a,b]=toCell(x,z);p.x=x;p.z=z;m.y1=landTop(a,b)*H;p.y+=(m.y1-p.y)*Math.min(1,dt*9);m.g.rotation.y=Math.atan2(-dx,-dz);pose(m,dt)}
function stepRaceMe(dt){if(!race){leaveRace();return}if(!raceMe||raceMe.id!==race.id){if(race.ph<2)joinRace();return}if(raceMe.i<0)return;padT-=dt;if(!racing()){const q=race.r[raceMe.i];if(q&&q.f&&raceDone!==race.id){raceDone=race.id;const n=race.r.filter(o=>o.f&&o.f<q.f).length+1;cheer(n);log(n===1?'فزت! المركز الأول!':'انتهيت في المركز '+n+'.');if(n<4)give('cup'+n,1);for(const[k,c]of[[],[['diamond',3],['gold',5]],[['gold',5]],[['gold',3]],[['honey',2]]][Math.min(n,4)])give(k,c);save()}return}
  const[a,b]=toCell(P.x,P.z),o=Math.abs(RACE.off(P.x,P.z));if(race.ph===0){vel.x=vel.z=0;return}if(ground&&get(a,Math.floor(P.y/H-.5),b)===26&&padT<=0){padT=1.5;tone(520,.5,.18,'sawtooth',1040);puff(900,.4,.3);burst(P.x,P.y+.4,P.z,['#ffe27a','#ff8a2e'],14,3)}
  raceOff=o>11?raceOff+dt:0;if(raceOff>2.6||P.y<SEAY-1){raceOff=0;const g=Math.atan2(P.z-RACE.z,P.x-RACE.x),[x,z]=RACE.at(g),[dx,dz]=RACE.dir(g),[c,d]=toCell(x,z);P.set(x,landTop(c,d)*H+.1,z);vel.set(0,0,0);peak=P.y;yaw=Math.atan2(-dx,-dz);log('ارجع إلى الطريق!')}}
function cheer(n){const c=[,['#ffc93c','#fff0a0'],['#d8dee8','#ffffff'],['#d08a4a','#ffd9a0']][Math.min(n,3)]||['#7fe0ff'];for(let i=0;i<5;i++)burst(P.x+Math.random()*4-2,P.y+2+i*.5,P.z+Math.random()*4-2,[...c,'#ff6f8f','#7fe0ff'],24,7);[523,659,784,1046].forEach((f,i)=>tone(f,.5,.15,'triangle',f,i*.11));cool=.6}
// ---- hide and seek
let hunt=null,huntMe=null,shape=0,shapeG=null,shapeK='',lastH='';const HR=44,SHN=['','شجرة','صخرة','شجيرة','صندوق'],disguises={};
function disguise(i){const g=new THREE.Group();if(REAL.on&&REAL.model){const r=REAL.model(['','tree','rock','bush','box'][i]);if(r){g.add(r);return g}}const c=(id,x,y,z,s=1,h=1)=>{const o=new THREE.Mesh(blockGeo(id),mats[0]);o.position.set(x,y+H*h/2,z);o.scale.set(s,h,s);o.castShadow=true;g.add(o);return o};
  if(i===1){for(let y=0;y<4;y++)c(5,0,y*H,0,.8);for(let k=0;k<6;k++)c(7,Math.cos(k*Math.PI/3)*SX,3*H,Math.sin(k*Math.PI/3)*SX);for(const k of[0,1,2,3,4,5])if(k%2)c(7,Math.cos(k*Math.PI/3)*SX,4*H,Math.sin(k*Math.PI/3)*SX);c(7,0,4*H,0);c(7,0,5*H,0)}else if(i===2){c(3,0,0,0,1.05);c(3,.7,0,.45,.7,.7);c(3,-.55,0,-.5,.6,.55)}else if(i===3)c(20,0,0,0,1.02,.95);else if(i===4)g.add(chestModel());return g}
function hideFlag(){cool=.5;if(hunt&&hunt.ph<2){if(huntMe&&huntMe.r==='h'){shape=shape%4+1;tone(700,.1,.12,'sine',1000);burst(P.x,P.y+.8,P.z,['#ffffff','#ffe27a'],14,3);log('صرت '+SHN[shape]+'!');return}log('اللعبة بدأت. ابحث عنهم!');return}if(S.w===DEEP||S.w===SPACE||race){log('الغميضة لا تعمل هنا.');return}if(hoss||ride||crew){log('انزل أولًا (H).');return}if(swim){log('اخرج من الماء أولًا.');return}if(guest()){ev('mo','hs');return}startHunt()}
function startHunt(){if(hunt&&hunt.ph<2||race||S.w===DEEP||S.w===SPACE)return;const l=[meK(),...matesHere().map(m=>m.peer)],solo=l.length<2,sk=solo?l[0]:l.length>2&&lastH?l.filter(k=>k!==lastH)[Math.random()*(l.length-1)|0]:l[Math.random()*l.length|0];lastH=sk;const o=[P.x,P.z];
  for(const m of[...mobs])if(HIDK.includes(m.kind))vanish(m);if(!S.w)mobs.filter(m=>KIND[m.kind].foe).forEach(m=>vanish(m));hunt={id:rid(4),ph:0,t:solo?6:25,c:[r2(o[0]),r2(o[1])],s:[sk],h:l.filter(k=>k!==sk),n:0,m:0,w:0,g:12};const n=solo?6:3;
  for(let i=0,t=0;i<400&&t<n;i++){const a=Math.random()*6.283,r=11+Math.random()*(HR-16),x=o[0]+Math.cos(a)*r,z=o[1]+Math.sin(a)*r,[c,d]=toCell(x,z);if(c<4||d<4||c>W-5||d>D-5)continue;const y=landTop(c,d)*H;if(y<SEAY+.2||Math.abs(y-P.y)>7||tops[c+d*W]!==landTop(c,d)||mobs.some(q=>HIDK.includes(q.kind)&&Math.hypot(q.g.position.x-x,q.g.position.z-z)<7))continue;const m=makeMob(HIDK[t%4],cx(c,d),y,cz(d));m.g.rotation.y=Math.random()*6.3;t++;hunt.m=t}
  if(!hunt.m&&solo){hunt=null;log('المكان ضيق. ابدأ من أرض واسعة.')}}
function tickHunt(dt){const Q=hunt;if(!Q)return;Q.t-=dt;if(Q.ph===0){if(Q.t<=0){Q.ph=1;Q.t=Q.h.length?170:150;say('بدأ البحث!')}return}if(Q.ph===2){if(Q.t<=0){hunt=null;for(const m of[...mobs])if(HIDK.includes(m.kind))vanish(m)}return}
  Q.h=Q.h.filter(k=>k===meK()||net.mates.has(k));Q.s=Q.s.filter(k=>k===meK()||net.mates.has(k));Q.n=Q.m-mobs.filter(m=>HIDK.includes(m.kind)).length;const end=w=>{Q.ph=2;Q.t=10;Q.w=w};
  Q.g-=dt;if(Q.g<0){Q.g=14;const l=mobs.filter(m=>HIDK.includes(m.kind)).map(m=>m.g.position);for(const k of Q.h){const p=k===meK()?P:net.mates.get(k)?.p;if(p)l.push(p)}const p=l[Math.random()*l.length|0];if(p){ev('mo','gg',r2(p.x),r2(p.y),r2(p.z));giggle(p.x,p.y,p.z)}}
  if(!Q.s.length)end('h');else if(!Q.h.length&&Q.n>=Q.m)end('s');else if(Q.t<=0)end('h')}
function giggle(x,y,z){const d=Math.hypot(P.x-x,P.z-z),v=clamp(1.15-d/38,.06,1)*.14;[1050,1250,1180,1400].forEach((f,i)=>tone(f,.09,v,'triangle',f*1.15,i*.11));if(d<26)burst(x,y+1.2,z,['#ffffff','#ffe27a'],3,1.5)}
function stepHid(m,dt){const q=Math.max(0,Math.sin(clock*.9+m.id*1.7)-.96)*25;m.body.rotation.z=Math.sin(clock*24)*.06*q;m.body.position.y=0;m.g.position.y=m.y1}
function caught(m){cool=.4;if(!hunt||hunt.ph!==1||!huntMe||huntMe.r!=='s')return;if(guest()){ev('mo','ff',m.id);return}foundHid(m,nick)}
function foundHid(m,n){const p=m.g.position,x=p.x,y=p.y,z=p.z;burst(x,y+1,z,['#ff9db4','#ffe27a','#ffffff'],30,5);scene.remove(m.g);mobs=mobs.filter(q=>q!==m);const f=makeMob('puff',x,y,z);f.happy=3;ev('an',f.id);[880,1100,1320,1760].forEach((q,i)=>tone(q,.14,.12,'sine',q,i*.08));if(hunt){hunt.t=Math.min(hunt.t+4,170);hunt.n=hunt.m-mobs.filter(q=>HIDK.includes(q.kind)).length;say((party()?n+' وجد':'وجدت')+' فوفو متخفّيًا! '+hunt.n+' من '+hunt.m+'.')}}
function catchMate(){if(!hunt||hunt.ph!==1||!huntMe||huntMe.r!=='s'||cool>0)return false;for(const m of net.mates.values()){if(!m.u||m.w!==S.w||!hunt.h.includes(m.peer))continue;for(const y of[.4,1,1.7]){tv.copy(m.p);tv.y+=y;tv.sub(O);const t=tv.dot(dir);if(t>0&&t<4.8&&tv.addScaledVector(dir,-t).length()<.75){swing=1;cool=.4;if(guest())ev('mo','hit',m.peer);else foundMate(m.peer,nick);return true}}}return false}
function foundMate(k,n){if(!hunt||hunt.ph!==1||!hunt.h.includes(k))return;hunt.h=hunt.h.filter(q=>q!==k);hunt.s.push(k);say(n+' وجد '+(k===meK()?nick:net.mates.get(k)?.n||'صديقه')+'! صار يبحث معه.')}
function stepHuntMe(dt){if(!hunt){if(huntMe){huntMe=null;shape=0;view3=!!S.tp}return}const k=meK(),r=hunt.s.includes(k)?'s':hunt.h.includes(k)?'h':'';if(!huntMe||huntMe.id!==hunt.id){huntMe={id:hunt.id,r,paid:0,me0:r};if(ride)dismount();if(hoss)saddleOff(true);crew=null;shape=r==='h'?1+(Math.random()*4|0):0;if(r==='h'){log('اختبئ! أنت الآن '+SHN[shape]+'.');log(S.bar.includes('hflag')?'امسك عصا الغميضة واضغط الزر الأيمن لتغيّر شكلك.':'قف بلا حركة حتى لا يكشفك أحد!')}else if(r==='s')log(hunt.h.length?'أنت تبحث! أغمض عينيك وانتظر.':'اختبأ الفوفو! أغمض عينيك وانتظر.')}
  if(r!==huntMe.r){huntMe.r=r;if(r==='s'){shape=0;view3=!!S.tp;log('وجدوك! الآن ابحث معهم.')}}if(r==='h')view3=true;if(hunt.ph===2){shape=0;view3=!!S.tp;if(!huntMe.paid){huntMe.paid=1;const won=hunt.w==='h'?r==='h':huntMe.me0==='s'||r==='s'&&hunt.w==='s'&&huntMe.me0==='s';if(won){cheer(1);log(hunt.w==='h'?'لم يجدوك! فزت!':'وجدتم الكل! فزت!'.replace('وجدتم',party()?'وجدتم':'وجدت'));give('gold',3);give('honey',2)}else log(hunt.w==='h'?'انتهى الوقت! فاز المتخفّون.':'انتهت اللعبة! فاز الباحثون.');save()}return}
  if(r){const dx=P.x-hunt.c[0],dz=P.z-hunt.c[1],d=Math.hypot(dx,dz);if(d>HR+30&&!r)return;if(d>HR){P.x=hunt.c[0]+dx/d*(HR-.1);P.z=hunt.c[1]+dz/d*(HR-.1);hint('لا تبتعد. اللعبة داخل الدائرة.')}}}
const blind=()=>!!(hunt&&hunt.ph===0&&huntMe&&huntMe.r==='s');
// what the others see instead of a hidden player
function showShape(o,i,x,y,z,on){if(o.hzK!==i+(REAL.on?'r':'')){if(o.hzG)scene.remove(o.hzG);o.hzG=null;o.hzK=i+(REAL.on?'r':'');if(i){o.hzG=disguise(i);scene.add(o.hzG)}}if(o.hzG){o.hzG.visible=on;o.hzG.position.set(x,y,z)}return!!o.hzG&&on}
const meShape={};
// ---- every frame
let mdK='',mdB='?',cntK='',sailT=12,hudT=0;const md=document.createElement('div'),mdc=document.createElement('div'),mdd=document.createElement('div');md.id='md';mdc.id='mdc';mdd.id='mdd';md.innerHTML='<i></i><b></b>';$('hud').append(mdd,md,mdc);md.hidden=mdc.hidden=mdd.hidden=true;
function modeClear(){crew=null;if(!modeW(S.w)||S.w!==DEEP){pearls.forEach(g=>scene.remove(g));pearls=[]}pops.forEach(q=>scene.remove(q.g));pops=[];raceMe=null;huntMe=null;shape=0;fish.visible=false;for(const b of bubs)b.visible=false;if(!guest()){race=null;hunt=null}}
function stepModes(dt){if(!guest()){tickRace(dt);tickHunt(dt);if(S.w===SEAS&&modeOn()){sailT-=dt;if(sailT<0){sailT=9;const l=[null,...matesHere()],t=l[Math.random()*l.length|0],q=t?t.p:P;if(q.y<SEAY+2&&mobs.filter(m=>m.kind==='pship').length<(l.length>1?3:2)&&Math.hypot(q.x-cx(W/2,0),q.z-cz(D/2))>62&&!boss){const was=inMob;inMob=true;asPlayer(t,()=>spawnSail(Math.random()*6.28));inMob=was;sailT=26}}}}
  if(mode==='play'||party()){stepRaceMe(dt);stepHuntMe(dt)}
  for(const q of[...pops]){q.t+=dt;q.g.position.y=q.y-.9+Math.min(1,q.t*1.6)*.95;q.g.rotation.y=Math.sin(Math.min(1,q.t)*3)*.3;if(q.t>9){scene.remove(q.g);pops.splice(pops.indexOf(q),1)}}
  for(const b of bubs)if(b.visible){b.userData.t-=dt;b.position.y+=dt*(1.4+b.scale.x*6);b.position.x+=Math.sin(clock*5+b.id)*dt*.3;if(b.userData.t<0||b.position.y>33)b.visible=false}
  if(S.w===DEEP){pearls.forEach((g,i)=>{if(!g.visible)return;g.children[1].scale.setScalar(.72+Math.sin(clock*2+i)*.1);if(mode==='play'&&g.position.distanceToSquared(tmp.set(P.x,P.y+.8,P.z))<9){ev('mo','prl',i);gotPearl(i)}});stepFish()}
  hero.hz=showShape(meShape,shape,P.x,P.y+eyeOff,P.z,view3&&mode!=='menu');if(hero.hz)hero.g.visible=false;modeHud(dt)}
const modeOn=()=>mode==='play'||party();
// ---- the line at the top: what to do, how long, and an arrow that points the way
function aimFor(){if(S.w===SEAS){const m=mo();if(S.beat[SEAS])return[modeInfo.home,'فزت على القبطان! ارجع من البوابة'];if(m.dug.length>=CROSSES)return[modeInfo.fort,'حصن القبطان موج'];let b=null,bd=1e9;modeInfo.x?.forEach((q,i)=>{if(m.dug.includes(i))return;const d=Math.hypot(cx(q[0],q[1])-P.x,cz(q[1])-P.z);if(d<bd){bd=d;b=q}});return[b,'كنز '+(m.dug.length+1)+' من '+CROSSES]}
  if(S.w===DEEP){if(S.beat[DEEP])return[null,'اصعد إلى الأعلى لترجع'];const n=mo().prl.length;if(n>=PEARLS)return[[arena],'الحبّار العملاق'];let b=null,bd=1e9;pearls.forEach(g=>{if(!g.visible)return;const d=g.position.distanceTo(P);if(d<bd){bd=d;b=g.position}});return[b&&[b],'لآلئ الضوء '+n+' / '+PEARLS]}return null}
const clockT=t=>(t/60|0)+':'+String(t%60|0).padStart(2,'0');
function modeHud(dt){hudT-=dt;const c=race&&race.ph===0&&raceMe?Math.ceil(race.t-.6):0,ct=c>0&&c<4?String(c):race&&race.ph===1&&race.t<1&&raceMe?'انطلق!':blind()?String(Math.ceil(hunt.t)):'';if(ct!==cntK){cntK=ct;mdc.hidden=!ct;mdc.textContent=ct;if(race&&ct)tone(ct==='انطلق!'?880:440,ct==='انطلق!'?.6:.2,.2,'square')}const bl=blind()&&mode==='play';if(bl===mdd.hidden){mdd.hidden=!bl;mdd.textContent=hunt&&hunt.h.length?'لا تنظر! أصحابك يتخفّون…':'لا تنظر! الفوفو يتخفّون…'}
  if(hudT>0)return;hudT=.08;let t='',ar=null,q;if(race&&raceMe&&raceMe.i>=0&&race.r[raceMe.i]){const me=race.r[raceMe.i];if(race.ph===2||me.f)t='النتيجة: '+[...race.r].sort((a,b)=>(a.f||1e4-a.p)-(b.f||1e4-b.p)).map((o,i)=>(i+1)+'. '+o.n).join('  ');else{const n=race.r.filter(o=>o!==me&&(o.f||o.p>me.p)).length+1;t='لفّة '+clamp(Math.floor(me.p/6.2832)+1,1,RACE.n)+' / '+RACE.n+'  ·  المركز '+n+' / '+race.r.length+(race.ph?'  ·  '+clockT(race.t):'')}}
  else if(hunt&&huntMe&&huntMe.r&&hunt.ph<2)t=(huntMe.r==='h'?'أنت '+SHN[shape]+'. لا تتحرك!':'ابحث!')+'  ·  '+(hunt.h.length?'أصحابك: '+hunt.h.length+'  ·  ':'')+(hunt.m?'فوفو: '+hunt.n+' / '+hunt.m+'  ·  ':'')+clockT(Math.max(0,hunt.t));
  else if((q=aimFor())&&!boss){t=q[1];if(q[0]){const p=q[0].length>1?{x:cx(q[0][0],q[0][1]),z:cz(q[0][1])}:q[0][0],d=Math.hypot(p.x-P.x,p.z-P.z);t+='  ·  '+Math.round(d)+' م';ar=Math.atan2(p.x-P.x,-(p.z-P.z))+yaw;if(p.y!==undefined&&d<14)t+=p.y-P.y>2?'  (فوقك)':P.y-p.y>2?'  (تحتك)':''}}
  if(t!==mdK){mdK=t;md.hidden=!t;md.lastChild.textContent=t}const a=ar===null?'':Math.round(ar*57.3)+'';if(a!==mdB){mdB=a;md.firstChild.style.display=a?'':'none';md.firstChild.style.transform='rotate('+a+'deg)'}}
// ---- the map
function modeMap(dot,g,to){if(S.w===SEAS&&modeInfo.x){const m=mo();modeInfo.x.forEach((q,i)=>{const[x,z]=to(cx(q[0],q[1]),cz(q[1]));g.strokeStyle='#2b1640';g.lineCap='round';for(const[w,c]of[[8,'#2b1640'],[4.5,m.dug.includes(i)?'#b9b3c4':'#ff3f4f']]){g.lineWidth=w;g.strokeStyle=c;g.beginPath();g.moveTo(x-6,z-6);g.lineTo(x+6,z+6);g.moveTo(x+6,z-6);g.lineTo(x-6,z+6);g.stroke()}});if(modeInfo.fort)dot([cx(...modeInfo.fort),cz(modeInfo.fort[1])],'#b0344a',6,'حصن القبطان')}
  if(S.w===DEEP){pearls.forEach(q=>{if(q.visible)dot([q.position.x,q.position.z],'#7dfff0',4)});if(arena)dot([arena.x,arena.z],'#b0456a',6,'الحبّار')}if(S.w===TRACK&&race)for(const m of mobs)if(m.bot)dot([m.g.position.x,m.g.position.z],'#ffc93c',4)}
function readMap(){cool=.5;if(S.w===SEAS){openMap();return}if(S.w){log('افتح الخريطة في جزر النهار.');return}if(onBoat()!==1&&!crew){log('اركب سفينتك في البحر أولًا، ثم افتح الخريطة.');return}log('نبحر إلى بحر القراصنة!');travel(SEAS)}
// ---- the party: one short state travels with the host's place, single events for the rest
const modeTell=()=>({r:race?[race.id,race.ph,r2(race.t),race.r.map(q=>[q.k,q.n,r2(q.p),q.f])]:0,h:hunt?[hunt.id,hunt.ph,r2(hunt.t),hunt.c,hunt.s,hunt.h,hunt.n,hunt.m,hunt.w]:0});
function modeHearState(d){if(!d||typeof d!=='object')return;const r=d.r,h=d.h,st=s=>String(s).slice(0,40);
  if(Array.isArray(r)&&Array.isArray(r[3]))race={id:st(r[0]),ph:num(r[1],0,2)|0,t:num(r[2],-9,999),r:r[3].slice(0,6).filter(Array.isArray).map(q=>({k:st(q[0]),n:nick0(q[1]),p:num(q[2],-9,99),f:num(q[3],0,999)}))};else race=null;
  if(Array.isArray(h)&&Array.isArray(h[3])&&Array.isArray(h[4])&&Array.isArray(h[5]))hunt={id:st(h[0]),ph:num(h[1],0,2)|0,t:num(h[2],-9,999),c:[num(h[3][0],0,9e3),num(h[3][1],0,9e3)],s:h[4].slice(0,6).map(st),h:h[5].slice(0,6).map(st),n:num(h[6],0,9)|0,m:num(h[7],0,9)|0,w:h[8]==='h'?'h':h[8]==='s'?'s':0};else hunt=null}
function modeHear(m,t,a,b,c,d,e){const own=f=>{hush=false;try{f()}finally{hush=true}};
  if(t==='dig'&&S.w===SEAS&&Number.isInteger(a))dug(a);else if(t==='prl'&&S.w===DEEP&&Number.isInteger(a))gotPearl(a);else if(t==='gg'&&m.host)giggle(num(a,0,XM),num(b,0,99),num(c,0,XM));
  else if(!net.host)return;else if(t==='rq'&&race){const q=race.r.find(o=>o.k===m.peer);if(q)q.gone=2}else if(t==='rs'&&modOn('race'))own(startRace);else if(t==='hs'&&modOn('hide')&&m.w===S.w)own(startHunt);else if(t==='hit'&&hunt&&hunt.s.includes(m.peer)&&net.mates.has(a)===(a!==meK())){const p=a===meK()?P:net.mates.get(a).p;if(p.distanceTo(m.p)<8)own(()=>foundMate(a,m.n))}
  else if(t==='ff'&&hunt&&hunt.s.includes(m.peer)){const q=mobs.find(o=>o.id===a);if(q&&HIDK.includes(q.kind)&&q.g.position.distanceTo(m.p)<9)own(()=>foundHid(q,m.n))}
  else if(t==='bd'){const q=mobs.find(o=>o.id===a);if(q&&q.own==='boat'){scene.remove(q.g);mobs=mobs.filter(o=>o!==q)}}else if(t==='bl'&&m.w===S.w&&isBoat(okRide(a)))parkBoat(okRide(a),num(b,3,XM),num(c,0,60),num(d,3,XM),num(e,-1e6,1e6))}
// ---- shapes in the hand and pictures in the bag
function modeShape(k,g){const t=(q,s,x=0,y=0,z=0)=>{q.scale.multiplyScalar(s);q.position.set(x,y,z);g.add(q);return q};
  if(k==='ship'||k==='sub'){const q=modeBoat(CARS[k==='ship'?SHIP:SUBM]);t(q,k==='ship'?.036:.09,0,-.16,k==='ship'?-.1:0).rotation.y=.9;return 1}
  if(k==='cutlass'||k==='capsword'){const q=new THREE.Group();blade9(q,k==='cutlass'?M.steel:M.gold,1);t(q,1,0,-.05,0).rotation.x=1.15;return 1}
  if(k==='trident'){add(g,rod,M.gold,0,.1,0,.025,1.2,.025);add(g,box,M.gold,0,.7,0,.3,.04,.04);for(const x of[-.14,0,.14])add(g,cone,M.coreG,x,.84+(x?0:.05),0,.035,.3,.035);return 1}
  if(k==='tmap'){add(g,box,M.cream,0,0,0,.36,.26,.015);for(const s of[-1,1])add(g,rod,M.wood,s*.19,0,0,.025,.32,.025);for(const r of[.7,-.7]){const b=add(g,box,M.cap,.07,0,.012,.1,.02,.01);b.rotation.z=r}return 1}
  if(k==='rflag'){add(g,rod,M.wood,0,.05,0,.018,.9,.018);for(let i=0;i<4;i++)for(let j=0;j<3;j++)add(g,box,(i+j)%2?M.white:M.eye,.07+i*.09,.44-j*.09,0,.09,.09,.012);return 1}
  if(/^cup[123]$/.test(k)){const m=[,M.gold,M.steel,met(0xc98046,.35)][+k[3]];add(g,hexs,m,0,.08,0,.14,.2,.14);add(g,rod,m,0,-.07,0,.025,.14,.025);add(g,hexg,M.wood,0,-.15,0,.1,.05,.1);for(const s of[-1,1])add(g,new THREE.TorusGeometry(.06,.014,6,12),m,s*.15,.1,0,1);return 1}
  if(k==='hflag'){add(g,rod,M.wood,0,0,0,.02,.7,.02);add(g,sph,M.leaf,0,.4,0,.13);add(g,sph,M.leaf,.09,.34,0,.09);add(g,sph,M.leaf,-.09,.34,0,.09);eyes(g,.41,-.12,.045,.028,M.white);eyes(g,.41,-.14,.045,.014);return 1}return 0}
function modePic(k,poly,circ){const wd='#a5605b',go='#ffc93c';
  if(k==='ship'){poly(wd,[6,52,78,52,68,74,18,74]);poly(go,[6,52,78,52,76,57,8,57]);poly('#8e4f50',[40,6,44,6,44,52,40,52]);poly('#fff4e0',[46,12,72,44,46,46]);poly('#ff8f6b',[38,16,38,46,16,44]);poly('#3a1f3d',[44,2,60,6,44,10]);circ(go,56,36,5);return 1}
  if(k==='sub'){circ('#ffc22e',50,48,20);circ('#ffc22e',32,48,20);poly('#ffc22e',[30,28,52,28,52,68,30,68]);poly('#ffc22e',[36,16,52,16,52,32,36,32]);poly('#39415a',[46,4,50,4,50,16,46,16]);poly('#39415a',[46,4,60,4,60,9,46,9]);circ('#39415a',28,46,12);circ('#a8f0ff',28,46,9);circ('#39415a',52,48,8);circ('#a8f0ff',52,48,5.5);poly('#17a398',[68,40,82,30,82,66,68,56]);return 1}
  if(k==='tmap'){poly('#e0b070',[8,16,30,10,54,18,76,12,76,66,54,72,30,64,8,70]);poly('#fff0cc',[12,20,30,15,54,23,72,17,72,62,54,67,30,59,12,65]);for(const[x,y]of[[20,52],[30,46],[38,38]])circ(wd,x,y,3);poly('#e8383f',[46,26,50,22,68,40,64,44]);poly('#e8383f',[64,22,68,26,50,44,46,40]);return 1}
  if(k==='cutlass'||k==='capsword'){const c=k==='cutlass'?'#d8dee8':'#ffd34d',d=k==='cutlass'?'#9aa3b8':'#e0981c';poly(wd,[8,70,20,58,28,66,16,78]);poly(d,[24,58,52,40,70,8,80,6,76,30,58,54,32,66]);poly(c,[22,52,46,34,68,8,80,6,70,28,52,48,28,60]);poly(k==='cutlass'?go:'#e8383f',[12,50,24,46,40,64,34,74,28,72,26,62]);return 1}
  if(k==='trident'){poly(go,[10,76,16,80,52,44,46,38]);poly(go,[32,26,58,52,54,58,28,32]);for(const[x,y]of[[30,10],[48,18],[56,36]])poly('#2fd6c8',[x,y+18,x+20,y-6,x+24,y-2,x+6,y+24]);return 1}
  if(k==='rflag'){poly(wd,[12,6,18,6,18,80,12,80]);for(let i=0;i<5;i++)for(let j=0;j<4;j++)poly((i+j)%2?'#ffffff':'#2f2b3d',[18+i*12,10+j*11+i,30+i*12,11+j*11+i,30+i*12,22+j*11+i,18+i*12,21+j*11+i]);return 1}
  if(/^cup[123]$/.test(k)){const[a,b]=[,['#f0a81c','#ffe27a'],['#9aa3b8','#e8eef6'],['#b06a30','#eab07a']][+k[3]];circ(a,16,28,11);circ(a,68,28,11);circ('#fff4e0',16,28,5);circ('#fff4e0',68,28,5);poly(a,[20,8,64,8,60,42,48,54,36,54,24,42]);poly(b,[26,12,40,12,38,48,30,40]);poly(a,[38,54,46,54,48,66,36,66]);poly(wd,[24,66,60,66,64,78,20,78]);return 1}
  if(k==='hflag'){poly(wd,[38,44,46,44,46,82,38,82]);circ('#2aa58d',26,36,16);circ('#2aa58d',58,36,16);circ('#38b89a',42,24,19);circ('#38b89a',42,42,15);circ('#ffffff',35,30,7);circ('#ffffff',50,30,7);circ('#2b1640',36,31,3.5);circ('#2b1640',51,31,3.5);return 1}return 0}
// ---- where the older parts of the game ask the new ones
function modeMove(dt){if(blind()){vel.set(0,0,0);easeLife(dt);return true}if(crew){moveCrew(dt);return true}if(onBoat()===1){moveBoat(dt);return true}if(S.w===DEEP){moveDeep(dt);return true}if(racing()){if(race.ph===0){vel.set(0,0,0);peak=P.y;return true}yaw-=drive()[1]*dt*1.75}return false}
function modeWhistle(){if(onBoat()||crew){boatLeave();return true}if(racing()){raceQuit();return true}if(hunt&&hunt.ph<2&&huntMe&&huntMe.r){log('أكمل الغميضة أولًا.');return true}if(boardNear(1))return true;if(S.w===DEEP){callSub();return true}return false}
function modeStrike(){if(blind())return true;if(canFire()){boatFire();return true}if(catchMate())return true;if(ray.mob&&HIDK.includes(ray.mob.kind)&&cool<=0){swing=1;caught(ray.mob);return true}return huntMe&&huntMe.r==='h'&&!!hunt&&hunt.ph<2}
function modeUse(){const m=ray.mob;if(blind())return true;if(m&&HIDK.includes(m.kind)){if(huntMe&&huntMe.r==='s')caught(m);return true}if(m&&m.kind==='horse'&&isBoat(m.look)){boardNear(1);return true}return !m&&boardNear()}
// ---------- Playing together ----------
// Everyone in a party shares two small rooms: one carries where people and creatures are right now,
// the other carries things that happened (kept until every member has confirmed them) and the copy of the world.
// The host runs the creatures. Everything heard from others is checked before use.
const net={lobby:null,why:'wait',room:null,ex:null,code:'',host:false,hid:null,ready:false,busy:false,own:null,won:{},out:[],seq:0,seen:{},snap:{},ask:null,parts:[],hold:null,gone:0,mates:new Map(),bossId:0,same:false,invite:null,sent:'',t:0,swap:null,late:[],heirs:[],home:false,led:0,solo:0,stay:0};
const store=(k,v)=>{try{if(v===undefined)return JSON.parse(localStorage.getItem(k));localStorage.setItem(k,JSON.stringify(v))}catch(e){}return null};
const rid=n=>Array.from({length:n},()=>'abcdefghjkmnpqrstuvwxyz23456789'[Math.random()*31|0]).join('');
const nick0=s=>String(s??'').replace(/[\u0000-\u001f\u200b-\u200f\u202a-\u202e\u2066-\u2069]/g,'').trim().slice(0,14);
const myKey0=store('sudasia-id');let myKey=myKey0;if(typeof myKey!=='string'){myKey=rid(12);store('sudasia-id',myKey)}
let nick=nick0(store('sudasia-nick'))||'لاعب '+(10+Math.random()*90|0),friends=(store('sudasia-friends')||[]).filter(f=>f&&typeof f.k==='string').map(f=>({k:f.k,n:nick0(f.n)}));
const num=(v,a,b,d=0)=>typeof v==='number'&&isFinite(v)?clamp(v,a,b):d,r2=v=>Math.round(v*100)/100,bytes=x=>new TextEncoder().encode(JSON.stringify(x)).length;
const party=()=>!!net.room&&net.ready,guest=()=>!!net.room&&!net.host,hosting=()=>!!net.room&&net.host&&net.mates.size>0;
const others=r=>r?r.peers().filter(p=>!p.sameTab&&p.kind!=='agent'):[],meIn=r=>r.peers().find(p=>p.sameTab);
let inMob=false,target=null,lootTo=null,hush=false;
const KEEP=['b','c','dn','e','iw'];
function ev(...a){if(net.swap&&!net.host){if(!hush&&KEEP.includes(a[0])&&net.late.length<900)net.late.push(a);return}if(!net.ex||hush||(!net.host&&!net.ready)||!others(net.ex).length)return;net.out.push([++net.seq,...a]);if(net.out.length>400)net.out.splice(0,net.out.length-400)}
const quietly=f=>{const h=hush;hush=true;try{return f()}finally{hush=h}};
// creatures chase whoever is nearest: while one thinks, that player stands in for "you"
const keepP=new V3();
let myYaw=0;function asPlayer(t,f){if(!t)return f();const y=yaw;myYaw=y;keepP.copy(P);P.copy(t.p);yaw=t.yaw;target=t;try{f()}finally{P.copy(keepP);yaw=y;target=null}}
const matesHere=()=>net.host&&net.room?[...net.mates.values()].filter(m=>m.w===S.w&&m.u):[];
function nearestTo(p){const l=matesHere();if(!l.length)return null;let b=null,bd=P.distanceTo(p)+(mode==='play'?0:200);for(const m of l){const d=m.p.distanceTo(p)+(m.awake?0:200);if(d<bd){bd=d;b=m}}return b}
// ---- the world, packed small enough to send in pieces
const pack=m=>{let o=0,c0=-1;return[...m].sort((a,b)=>a[0]-b[0]).map(([i,c])=>{const s=(i-o).toString(36)+(c===c0?'':'.'+c.toString(36));o=i;c0=c;return s}).join(',')};
const unpack=s=>{const m=new Map();let o=0,c=0;if(typeof s==='string'&&s)for(const q of s.split(',')){const[a,b]=q.split('.');o+=parseInt(a,36);if(b!==undefined)c=parseInt(b,36);if(o>=0&&o<cells.length&&c>=0&&(c===0||B[c]))m.set(o,c)}return m};
const XM=Math.ceil(cx(W,0)),VER=W+31; // players in one party need the same items and the same land
function makeSnap(){const s=JSON.stringify({z:VER,md:S.mods,mr:S.mr?1:0,pv:S.pvp?1:0,fr:S.free,df:S.diff,seed:S.seed,mo:okMo(S.mo),w:S.w,time:r2(S.time),day:S.day,open:S.open,beat:S.beat,got:S.got,ch:S.ch,bd:S.bd||{},p:[r2(P.x),r2(P.y+.1),r2(P.z)],ed:wed.map(pack),dr:S.dr.map(d=>({...d,p:d.p.map(r2)})),org:S.org,ln:S.ln,gs:packGs(),kp:S.kp,mp:S.mp}),a=[];for(let i=0;i<s.length;i+=1700)a.push(s.slice(i,i+1700));return a}
// ---- joining and leaving
const SAY={no_party:'لا يوجد فريق بهذا الرمز الآن. تأكد من الرمز، واطلب من صديقك أن يبقي اللعبة مفتوحة أمامه.',full:'الفريق ممتلئ.',taken:'حاول مرة أخرى.',service:'لم نصل إلى خدمة الربط. تأكد من الإنترنت وحاول بعد قليل.',blocked:'لم يتصل الجهازان. حدّثا الصفحة عندكما، ثم جرّبا شبكة أخرى.',invalid_argument:'الرمز غير صحيح',limit_reached:'الغرف مزدحمة الآن. حاول بعد قليل.',not_permitted:'حسابك لا يستطيع دخول الفرق هنا.',upstream_error:'لم يصل الاتصال. حاول مرة أخرى.'};
function note(t){$('tmsg').textContent=t}
// numbers are easy to type on an Arabic keyboard
const digits=n=>Array.from({length:n},()=>Math.random()*10|0).join(''),typed=t=>String(t).toLowerCase().replace(/[٠-٩]/g,c=>c.charCodeAt(0)-0x660).replace(/[۰-۹]/g,c=>c.charCodeAt(0)-0x6f0).replace(/[^a-z0-9]/g,'');
// a host keeps one code, so an old invitation still works; a guest who comes early waits for the host
const myCode=n=>{let c=store('sudasia-code');if(typeof c!=='string'||!/^\d+$/.test(c)||c.length!==n)store('sudasia-code',c=digits(n));return c};
let tryT=0;const stopTry=()=>{clearTimeout(tryT);tryT=0};
let comeBack='';let tries=0,after=null; // after: what the player asked for while we were still trying
async function openParty(code,n=0,take=0){stopTry();if(!n&&!take)comeBack='';if(net.busy&&!net.room){after={code};note('لحظة…');return}tries=n;if(n&&code&&mode==='load'&&!net.room){tryT=setTimeout(()=>openParty(code,n),600);return}
  if(!net.lobby||net.busy||net.room||!S||mode==='load')return;const host=!code;if(net.lobby.web){net.lobby.host=host;net.lobby.take=!!take;net.lobby.id=''}code=host?net.lobby.web?myCode(8):digits(6):typed(code);if(!/^[a-z0-9]{4,8}$/.test(code)){note(SAY.invalid_argument);return}
  net.busy=true;note(host?'نجهّز فريقك…':'نبحث عن الفريق…');drawTeam();
  try{
    save();const room=await net.lobby.join('nite-'+code),ex=await net.lobby.join('nite-'+code+'-x');while(mode==='load')await wait(); // a world opened meanwhile comes first
    Object.assign(net,{room,ex,code,host,ready:host,hid:null,won:{},out:[],seq:0,seen:{},snap:{},ask:null,parts:[],hold:null,gone:0,same:false,joined:performance.now(),swap:null,late:[],heirs:[],home:false,led:0,solo:0,stay:0,cut:0,off:0,in:0});if(host&&!S.org)S.org={k:myKey,w:cur,o:nick};
    attach(room,ex);
    if(host){net.busy=false;note('فريقك جاهز! ادعُ أصدقاءك.')}else{net.own=JSON.parse(JSON.stringify({...S,edits:[...wed[0]],ew:wed.slice(1).map(m=>[...m])}));net.ask=[rid(4),0];await ex.presence({q:net.ask})}
    tries=0;lobbyMe();
    if(after){const a=after;after=null;await closeParty('');if(!a.stop)return openParty(a.code)}
  }catch(e){if(!net.lobby.web)net.lobby.join('nite-'+code).then(r=>r.leave(),()=>{}).catch(()=>{});net.room=net.ex=null;net.busy=false;if(after){const a=after;after=null;tries=0;if(a.stop){note('');drawTeam();return}return openParty(a.code)}
    // our own code is busy: friends went on without us, so go to them; if nobody answers, take the code back
    if(host&&e&&e.code==='taken'&&!take){comeBack=code;note('أصدقاؤك ما زالوا يلعبون. ننضم إليهم…');return openParty(code,1)}
    if(!host&&comeBack===code&&n>1){comeBack='';return openParty(undefined,0,1)}
    if(!host&&net.lobby.web&&e&&['no_party','service','blocked'].includes(e.code)&&n<25){note((e.code==='no_party'?'صاحب العالم لم يبدأ الفريق بعد. ':'الاتصال صعب الآن. ')+'نحاول وحدنا… اترك هذه الصفحة مفتوحة. (الرمز '+code+')');tryT=setTimeout(()=>openParty(code,n+1),2500);drawTeam();return}note(SAY[e&&e.code]||SAY.upstream_error)}
  drawTeam();
}
async function closeParty(why){
  if(!net.room)return;const g=!net.host,was=net.ready,into=net.in;net.in=0;if(was)save();const{room,ex}=net,own=net.home&&readSave()||net.own;net.swap=null;net.home=false;askStay(false);if(net.host)sought.delete(cur);net.room=net.ex=null;net.ready=net.busy=false;net.code='';net.ask=net.hold=null;net.mates.forEach(dropMate);net.mates.clear();
  room.leave().catch(()=>{});ex.leave().catch(()=>{});lobbyMe();if(why){log(why);note(why)}
  if(g&&(was||into)){shut();if(document.pointerLockElement)document.exitPointerLock();$('hud').hidden=true;$('bagp').hidden=true;$('menu').hidden=false;$('fade').style.opacity=0;while(mode==='load')await wait();await start(own)}
  drawTeam();
}
// a guest's things belong to the host's world: kept here by that world's seed, never mixed with the guest's own worlds
const VISIT='sudasia-visits';
function saveGuest(){
  if(!net.own&&!(S.org&&S.org.k!==myKey))return;const b={...S.bag};if(S.egg)b.egg=(b.egg||0)+1;const old=net.kept||{},l=readJ(VISIT),all=l&&typeof l==='object'&&!Array.isArray(l)?l:{};
  net.kept=JSON.parse(JSON.stringify({...old,...(S.free?{}:{bag:b,bar:S.bar,wear:S.wear,hp:S.hp,en:S.en,xh:S.xh,lh:S.lh}),sel:S.sel,pet:S.pet,pal:S.pal,done:S.done,task:S.task,kills:S.kills,tp:S.tp,mz:4,at:Date.now()}));
  all[S.seed]=net.kept;for(const k of Object.keys(all).sort((x,y)=>(all[y].at||0)-(all[x].at||0)).slice(24))delete all[k];store(VISIT,all);
}
// the guest's own world as it is at the moment of leaving it
function keepOwn(){const r=net.room;net.room=null;try{save()}finally{net.room=r}net.own=JSON.parse(JSON.stringify({...S,edits:[...wed[0]],ew:wed.slice(1).map(m=>[...m])}))}
async function enterParty(d,seq){shut();net.in=1;
  mode='load';$('load').hidden=$('loadt').hidden=false;$('loadt').textContent='ندخل عالم الفريق…';$('btns').hidden=true;$('teamp').hidden=$('worldp').hidden=$('movep').hidden=true;$('menu').hidden=false;$('hud').hidden=$('bagp').hidden=true;if(document.pointerLockElement)document.exitPointerLock();
  mobs.forEach(m=>scene.remove(m.g));mobs=[];shots.forEach(q=>scene.remove(q.g));shots=[];lights.clear();dirty.clear();const seed=num(d.seed,0,1e9)|0,here=net.stay&&S&&S.seed===seed&&S.w===d.w?[P.x,P.y+.1,P.z]:null,home=comeHome(d,seed),l=readJ(VISIT),k0=l&&Object.hasOwn(l,seed)&&l[seed];net.kept=k0&&typeof k0==='object'?k0:null;if(net.kept&&net.kept.mz!==4){if(net.kept.pal)delete net.kept.pal.home;net.kept.mz=4}const c=home||{...fresh(seed),...JSON.parse(JSON.stringify(net.kept||{}))},ok=v=>v&&typeof v==='object'?v:{};
  S={...fresh(seed),...(home?{...home,edits:undefined,ew:undefined,solo:0}:{}),org:okOrg(d.org),ln:okLn(d.ln),gs:openGs(d.gs),kp:okKp(d.kp),mp:d.mp===2?2:0,mods:okMods(d.md),mr:d.mr?1:0,pvp:d.pv?1:0,free:d.fr?1:0,diff:num(d.df,0,2,1)|0,bag:c.bag,bar:c.bar,sel:c.sel,wear:c.wear,hp:c.hp,en:c.en,xh:c.xh,lh:c.lh,pet:c.pet,pal:c.pal,done:c.done,task:c.task,tp:c.tp,kills:c.kills,w:num(d.w,0,WN.length-1)|0,time:num(d.time,0,1),day:num(d.day,1,1e5,1)|0,mo:okMo(d.mo),open:{...ok(d.open)},beat:{...ok(d.beat)},got:Array.isArray(d.got)?d.got.filter(n=>Number.isInteger(n)):[],bd:{...ok(d.bd)},ch:Object.fromEntries(Object.entries(ok(d.ch)).slice(0,2000).filter(([k])=>/^\d+:\d+$/.test(k)).map(([k,v])=>[k,cleanChest(v)]))};
  S.dr=Array.isArray(d.dr)?d.dr:[];wed=WN.map((_,i)=>unpack(Array.isArray(d.ed)?d.ed[i]:''));const p=Array.isArray(d.p)?d.p:[];S.p=p.length===3?[num(p[0],3,cx(W-3,0)),num(p[1],0,75),num(p[2],3,cz(D-3))]:null;if(here)S.p=here;else if(home&&home.p&&home.w===S.w)S.p=home.p;net.stay=1;boss=null;ride=false;net.seen[net.hid]=seq;
  await enter(0,$('load').firstChild);if(!net.room){mode='menu';return}
  net.ready=true;net.busy=false;if(S.free&&!net.kept&&!home){S.bar=['b6','b10','b13','b14','b5','b11','b12','pick6','b8'];handKey='?'}modBar();ui=1;shown='';mode='menu';$('load').hidden=$('loadt').hidden=true;$('btns').hidden=false;$('go').textContent='ادخل والعب مع الفريق';note(home?'رجعت إلى عالمك. هذا آخر ما وصل إليه أصدقاؤك.':'أنت مع الفريق!');if(fights())log('في هذا العالم يقدر اللاعبون أن يضربوا بعضهم. انتبه!');if(net.home)save();else newerCopy();drawTeam();
}
// ---- when the one who leads the party leaves
// Everyone already holds the whole world. The leader names the others in order; the first of them goes on as the leader,
// under the same code, and the rest find that code again. S.org says whose world it is, S.ln grows each time someone takes over.
const okOrg=o=>o&&typeof o.k==='string'&&typeof o.w==='string'&&/^[a-z0-9]{1,16}$/.test(o.k)&&/^[a-z0-9]{1,12}$/.test(o.w)?{k:o.k,w:o.w,o:nick0(o.o)||'صديق'}:null,okLn=l=>(Array.isArray(l)?l:[]).filter(t=>typeof t==='string'&&t.length<9).slice(-30);
const mineW=()=>!S||!S.org||S.org.k===myKey;
// While the owner is away nobody can touch what is theirs. S.gs lists the pieces that friends placed; every other placed piece is the owner's.
const away=()=>!mineW()&&![...net.mates.values()].some(m=>m.k===S.org.k),prot=(i,w=S.w)=>wed[w]?.get(i)>0&&!(S.gs&&S.gs[w+':'+i]),sameThing=(a,b)=>isDoor(a)&&isDoor(b)||a===20&&b===19,
  shutOut=(i,w=S.w)=>away()&&prot(i,w),packGs=()=>{const l=WN.map(()=>new Map());for(const k in S.gs||{}){const[w,i]=k.split(':');l[w]?.set(+i,1)}return l.map(pack)},openGs=l=>{const o={};if(Array.isArray(l))l.slice(0,WN.length).forEach((s,w)=>{for(const i of unpack(s).keys())o[w+':'+i]=1});return o};
let lockT=0;const lockSay=()=>{if(clock<lockT)return;lockT=clock+2;log('هذا لـ '+S.org.o+'. لا أحد يلمسه وصاحبه غائب.');tone(170,.15,.12,'square',120)};
function brand(w,i,was,id,own){const g=S.gs=S.gs||{},k=w+':'+i;if(!id)delete g[k];else if(own){if(!was)delete g[k];else if((was===19||was===20)&&!wed[w].has(i))g[k]=1}else if(!prot(i,w))g[k]=1}
function attach(room,ex){
  const bad=e=>{if(net.room!==room)return;const c=e&&e.code;if(c==='moved'&&net.host)return giveWay();if(!net.host&&['ended','lost','moved'].includes(c))return leaderGone(c==='moved'?1:0);if(net.swap)return;closeParty('انقطع الاتصال بالفريق.')};
  room.onPeers(()=>{},bad);ex.onPeers(()=>{},bad)}
function leaderGone(k=0){
  if(!net.room||net.host||net.swap)return;const code=net.code;
  if(!net.ready){closeParty('').then(()=>openParty(code,1));return}
  const me=meIn(net.ex)?.peer,lead=net.mates.get(net.hid),rank=net.heirs.indexOf(me),now=performance.now(),was=net.leadN||'صاحب العالم',owner=!net.leadK||net.leadK===S.org?.k;
  net.late=net.out.map(e=>e.slice(1)).filter(e=>KEEP.includes(e[0]));net.out=[];net.ask=null;net.parts=[];
  net.swap={at:now,rank:(rank<0?net.heirs.length+1:rank)+k,me,was,old:net.hid};if(lead){dropMate(lead);net.mates.delete(lead.peer)}for(const m of net.mates.values())m.seen=now+45000;net.hid=null;
  if(chestI!==null&&shutOut(chestI)){shut();play()}log(was+' خرج. اللعب مستمر!');drawTeam();if(owner&&!mineW())askStay(true,was);
  const s=net.swap;if(net.lobby.web)follow(s);else waitLead(s)}
async function waitLead(s){ // in the Claude version everyone stays in the same room, only the leader changes
  while(net.swap===s){if(performance.now()-s.at>s.rank*7000&&settled())return lead(s);await new Promise(r=>setTimeout(r,300));if(net.swap===s&&net.hid){net.swap=null;rejoined()}}}
async function follow(s){
  const L=net.lobby,code=net.code;if(s.rank)await new Promise(r=>setTimeout(r,2200));
  while(net.swap===s){if(performance.now()-s.at>=s.rank*14000){if(settled())return lead(s);await new Promise(r=>setTimeout(r,200));continue}
    try{L.drop();L.host=false;L.take=false;L.id=s.me;const room=await L.join('nite-'+code),ex=await L.join('nite-'+code+'-x');if(net.swap!==s){if(!net.room)L.drop();return}
      net.room=room;net.ex=ex;net.swap=null;attach(room,ex);rejoined();return}catch(e){if(e&&e.code==='full'){net.swap=null;closeParty('الفريق ممتلئ.');return}}
    await new Promise(r=>setTimeout(r,800))}}
function rejoined(){net.seen={};net.snap={};net.sent='';net.out=[];net.gone=0;net.parts=[];net.ask=[rid(4),0]}
async function lead(s){
  saveGuest();const me=net.ex&&meIn(net.ex)?.peer||s.me,own=net.home;net.swap=null;net.host=true;net.led=.1;net.hid=null;net.ready=true;rejoined();net.ask=null;net.home=false;
  if(!S.org)S.org={k:myKey,w:cur,o:nick};
  if(!own&&!mineW()){ // the world goes on in its own place, beside this player's own worlds
    const of=S.org.k+S.org.w,w=worlds.find(q=>q.of===of&&(!q.ln||(S.ln||[]).includes(q.ln)));cur=w?w.id:rid(6);SAVE='sudasia-save-'+cur;canSave=true;S.name=w?w.n:('عالم '+S.org.o).slice(0,18)}
  regrow();
  for(const m of mobs){if(!m.to)continue;delete m.to;if(m.own===me)m.own='me';if(KIND[m.kind].boss){m.t=Math.max(.4,m.nt||0);m.cd=.8}else{m.y0=m.y1=m.g.position.y;m.t=Math.random()*2;m.w=m.w||0}m.flash=0;mobId=Math.max(mobId,m.id)}
  for(const e of net.late){if(e[0]==='c'&&e[4]>0){const k=e[1]+':'+e[2],o=S.ch[k]=S.ch[k]||{};o[e[3]]=(o[e[3]]||0)+e[4]}else if(e[0]==='dn')give(e[2],e[3],true)}net.late=[];
  save();log('أنت تقود العالم الآن. اللعب مستمر!');ui=1;drawTeam();
  const L=net.lobby;if(L.web)try{L.drop();L.host=true;L.take=true;L.id='';const code=net.code,room=await L.join('nite-'+code),ex=await L.join('nite-'+code+'-x');if(!net.host||!net.room||net.code!==code)return L.drop();net.room=room;net.ex=ex;net.sent='';attach(room,ex)}catch(e){console.error(e)}
  lobbyMe()}
// two leaders with one code (a lost line that came back): the one playing with fewer friends joins the other
// A device that slept for a while counts for nothing at first: the others have gone on without it.
let nap=-1e9;const score=()=>performance.now()-nap<40000?[0,0]:[[...net.mates.values()].filter(m=>m.hid===undefined||m.hid===meIn(net.room)?.peer).length,Math.round(net.led||net.solo)];
function giveWay(){if(!net.room||!net.host)return;const code=net.code;log('وجدنا فريقك. ننضم إليهم…');closeParty('').then(()=>{if(net.lobby.web)net.lobby.drop();openTeam();openParty(code,2)})}
const regrow=()=>{const on=new Set(S.grow.map(g=>g[0]));for(const[i,c]of wed[0])if(c===20&&!on.has(i))S.grow.push([i,110])};
// the owner is back: the newest world replaces the older copy, with the owner's own things. Played alone meanwhile? That copy stays too.
function comeHome(d,seed){
  const g=okOrg(d.org);if(!g||g.k!==myKey||!worlds.some(w=>w.id===g.w))return null;let o=null;try{o=JSON.parse(localStorage.getItem('sudasia-save-'+g.w))}catch(e){}if(!o||o.v!==1||o.seed!==seed)return null;o=grown(o);
  if(!net.home){const l=okLn(d.ln),apart=(o.solo||0)>20||okLn(o.ln).some(t=>!l.includes(t));
    if(apart){const id=rid(6),w=worlds.find(q=>q.id===g.w),n=(w.n.slice(0,11)+' (نسختي)');try{localStorage.setItem('sudasia-save-'+id,JSON.stringify({...o,name:n,org:undefined,ln:undefined,solo:0}))}catch(e){log('لا توجد مساحة لحفظ نسختك القديمة. عالمك القديم باقٍ كما هو.');return null}worlds.push({...w,id,n,pc:undefined});keepWorlds();log('لعبت وحدك في عالمك، فحفظنا ذلك باسم «'+n+'».')}}
  net.home=true;cur=g.w;SAVE='sudasia-save-'+cur;canSave=true;return o}
// a friend who led this world later than what the host has now
function newerCopy(){const o=S.org,w=o&&worlds.find(q=>q.of===o.k+o.w&&q.ln);if(!w||(S.ln||[]).includes(w.ln))return;const t='عند '+nick+' نسخة أحدث من هذا العالم. لتكملوا منها: يفتح '+nick+' «'+w.n+'» من عوالمي، ويبدأ فريقًا.';log(t);ev('tx','عندي نسخة أحدث من هذا العالم. أفتحها من «عوالمي» ونكمل منها؟')}
// after a change of leader: take what the new leader has, and keep and tell what was built in between
function resync(d,seq){
  const to=wed.map((_,i)=>unpack(Array.isArray(d.ed)?d.ed[i]:'')),mine=[];let n=0;for(const[i,c]of to[S.w])if(cells[i]!==c)n++;if(n>4000)return false;
  const late=net.late;net.late=[];const ok=v=>v&&typeof v==='object'?v:{};
  wed.forEach((m,w)=>{for(const[i,c]of m)if(!to[w].has(i))mine.push([w,i,c])});
  quietly(()=>{S.bd={...(S.bd||{}),...ok(d.bd)};to.forEach((m,w)=>{for(const[i,c]of m)if(w!==S.w)wed[w].set(i,c);else if(cells[i]!==c){const r=i%N;setCell(r%W,i/N|0,r/W|0,c)}else edits.set(i,c)})});
  S.org=okOrg(d.org);S.ln=okLn(d.ln);S.gs=openGs(d.gs);S.time=num(d.time,0,1);S.day=num(d.day,1,1e5,1)|0;S.open={...ok(d.open)};S.beat={...ok(d.beat)};S.ch=Object.fromEntries(Object.entries(ok(d.ch)).slice(0,2000).filter(([k])=>/^\d+:\d+$/.test(k)).map(([k,v])=>[k,cleanChest(v)]));
  S.dr=Array.isArray(d.dr)?d.dr:[];buildDrops();net.seen[net.hid]=seq;
  const b=new Set(late.filter(e=>e[0]==='b').map(e=>e[1]+':'+e[2]));
  for(const e of late)if(e[0]==='b'){const[,w,i,c,r]=e;if(wed[w].get(i)!==c)brand(w,i,wed[w].get(i),c,mineW());wed[w].set(i,c);if(w===S.w&&cells[i]!==c){const q=i%N;quietly(()=>setCell(q%W,i/N|0,q/W|0,c))}ev(...e)}else ev(...e);
  for(const[w,i,c]of mine.slice(-300))if(!b.has(w+':'+i))ev('b',w,i,c);
  net.ready=true;net.busy=false;ui=1;drawTeam();return true}
// each friend chooses alone: go on, or go back to their own world. Nothing stops while they think.
function askStay(on,who){if(!on){if(net.invite&&net.invite.stay){net.invite=null;$('inv').hidden=true}return}
  net.invite={stay:1};$('invt').textContent='خرج '+who+' من عالمه. هل تكمل اللعب؟';$('invy').textContent='نعم، أكمل (Y)';$('invn').textContent='لا، أخرج (N)';$('inv').hidden=false;[660,880].forEach((f,j)=>tone(f,.4,.14,'triangle',f,j*.15))}
// friends may still be playing in a world that is opened alone
const sought=new Set();async function seek(){
  const w=worlds.find(q=>q.id===cur),L=net.lobby;if(!w||!w.pc||!L||net.room||net.busy||sought.has(w.id))return;sought.add(w.id);let on=false;
  try{if(L.web)on=await L.look(w.pc);else{const r=await L.join('nite-'+w.pc);await new Promise(y=>setTimeout(y,1500));on=others(r).some(p=>p.presence&&p.presence.h===1);if(!net.room)await r.leave()}}catch(e){}
  if(!on||net.room||net.busy||net.invite||cur!==w.id)return;sought.delete(w.id);net.invite={code:w.pc};$('invt').textContent='أصدقاؤك يلعبون الآن في «'+w.n+'». هل ترجع إليهم؟';$('invy').textContent='نعم (Y)';$('invn').textContent='لا (N)';$('inv').hidden=false;tone(660,.4,.14,'triangle',880)}
// ---- things that happened
const cellOK=i=>Number.isInteger(i)&&i>=N&&i<cells.length;
const HEAR={
  b(m,w,i,c,r){if(!cellOK(i)||!(c===0||B[c])||!wed[w])return;{const was=w===S.w?cells[i]:wed[w].get(i);if(was!==c){if(shutOut(i,w)&&!sameThing(was,c))return;brand(w,i,was,c,m.k===S.org?.k)}}if(typeof r==='number')(S.bd=S.bd||{})[i]=num(r,-9,9);if(w!==S.w){wed[w].set(i,c);return}if(cells[i]===c)return;const y=i/N|0,q=i%N,x=q%W,z=q/W|0,o=cells[i];setCell(x,y,z,c);if(m.p.distanceTo(P)<22){puff(pitch0(c||o)*.6,.08,.14);if(!c&&COL[o])burst(cx(x,z),(y+.5)*H,cz(z),COL[o],8)}if(!w)S.grow=S.grow.filter(g=>g[0]!==i)},
  s(m,k,x,y,z,a,b,c,dmg,mine){if(!Object.hasOwn(SHOT,k)||(!mine&&!m.host))return;const v=new V3(num(a,-40,40),num(b,-40,40),num(c,-40,40));if(v.length()<.5)return;shoot(k,new V3(num(x,0,XM),num(y,-5,99),num(z,0,XM)),v,num(dmg,0,6),!!mine);if(mine)shots[shots.length-1].ghost=true},
  w(m,x,y,z,r,dmg,col,mine){if(!mine&&!m.host)return;wave(num(x,0,XM),num(y,0,99),num(z,0,XM),num(r,1,16,5),num(dmg,0,5),num(col,0,0xffffff),!!mine);if(mine)rings[rings.length-1].ghost=true},
  r(m,x,y,z,r,t,col){if(m.host)warn(num(x,0,XM),num(y,0,99),num(z,0,XM),num(r,1,16,3),num(t,.1,5,1),num(col,0,0xffffff))},
  l(m,t){if(m.host)log(String(t).slice(0,90))},
  h(m,to,n,x,z,hot){if(m.host&&to===meIn(net.ex)?.peer)harm(num(n,0,6),{x:num(x,0,XM),z:num(z,0,XM)},null,!!hot)},
  pv(m,to,n){if(to!==meIn(net.ex)?.peer||!fights()||clock<safeT||hurtT>0||mode!=='play'||!m.u||m.w!==S.w||m.p.distanceTo(P)>200)return;foeP={peer:m.peer,t:clock};harm(num(n,0,3.5),{x:m.p.x,z:m.p.z})},
  pk(m,to,k){if(!fights())return;if(to!==meIn(net.ex)?.peer){const w=net.mates.get(to);if(w&&k===1)log(w.n+' أخذ قلبًا من '+m.n+'!');return}
    if(!(clock-m.hitMe<20))return;m.hitMe=-99;if(k===3||!steal()){log('هزمت '+m.n+'!');tone(660,.4,.13,'sine',990);return}if(k===1&&myH()<HTOP){S.lh=myH()+1;S.hp=Math.min(HM(),S.hp+2);ui=1;[523,659,784,1046].forEach((f,i)=>tone(f,.4,.13,'sine',f*1.01,i*.08));burst(P.x,P.y+1,P.z,['#ff6f8f','#ffb3c9','#ffffff'],30,4);log('هزمت '+m.n+' وأخذت قلبًا! عندك الآن '+hearts(myH())+'.');save()}
    else log(k===0?'هزمت '+m.n+'! لكن عنده أقل عدد من القلوب، فلا يؤخذ منه.':'هزمت '+m.n+'! عندك أكثر عدد من القلوب.')},
  d(m,id,n,x,z){if(!net.host)return;const q=mobs.find(o=>o.id===id);if(!q||KIND[q.kind].foe!==1&&!KIND[q.kind].food)return;if(KIND[q.kind].food){q.run=2.6;q.t=0}lootTo=m.peer;hush=false;try{wound(q,num(n,0,160),num(x,0,XM),num(z,0,XM))}finally{lootTo=null;hush=true}},
  i(m,id,t){if(!net.host)return;const q=mobs.find(o=>o.id===id);if(q&&KIND[q.kind].foe)freeze(q,num(t,.2,4.5))},
  k(m,to,kind){if(m.host&&to===meIn(net.ex)?.peer&&Object.hasOwn(KIND,kind)&&!KIND[kind].boss){KIND[kind].drop?.();S.kills=(S.kills||0)+1;[660,880,1170].forEach((f,i)=>tone(f,.25,.1,'sine',f,i*.06))}},
  x(m,kind){if(!m.host||!Object.hasOwn(KIND,kind)||!KIND[kind].boss||!arena)return;net.won[S.w]=1;bossWon(kind,new V3(arena.x,arena.y,arena.z));KIND[kind].drop?.();save()},
  o(m,w){if(NEED[w]&&!S.open[w]){S.open[w]=1;log('انفتحت البوابة إلى '+WN[w]+'!')}},
  dz(m,k,x,z,a){if(m.host&&Object.hasOwn(DZ,k)&&!S.w)startDis(k,num(x,0,XM),num(z,0,XM),num(a,-9,9))},
  dm(m,x,y,z,a,b,T,g){if(m.host&&!S.w&&balls.length<40)ball(num(x,0,XM),num(y,0,140),num(z,0,XM),num(a,0,XM),num(b,0,XM),num(T,.5,6,2),!!g)},
  dw(m,x,z,a){if(m.host&&dis&&dis.k==='twister'){dis.x=num(x,0,XM);dis.z=num(z,0,XM);dis.a=num(a,-99,99)}},
  eb(m,x,y,z){bolt(num(x,0,XM),num(z,0,XM),num(y,0,99))},
  db(m,x,z){if(m.host&&!S.w)bolt(num(x,0,XM),num(z,0,XM))},
  iw(m,w,e,l){if(net.host&&Number.isInteger(w)&&Number.isInteger(e)&&Array.isArray(l)&&wed[w])for(let i=0;i<Math.min(l.length,6);i+=2){const c=l[i],d=l[i+1];if(Number.isInteger(c)&&Number.isInteger(d)&&c>2&&d>2&&c<W-3&&d<D-3&&e>0&&e<HT){(S.melt=S.melt||[]).push([at(c,e,d),w,22])}}},
  tx(m,t){if(typeof t!=='string'||sayMute)return;const n=Date.now();if(n-(m.said||0)<500)return;m.said=n;const q=cleanSay(t);if(q)addSay(m.n,q)},
  md(m,l,r){if(m.host&&typeof l==='string'){S.mods=okMods(l.split(','));S.mr=r?1:0;if(realOn!==modOn('real')){realLook(modOn('real'));dressWorld()}makePal();modBar()}},
  mo(m,t,...a){modeHear(m,t,...a)},
  g(m,w){if(net.host&&Number.isInteger(w)&&WN[w]&&w!==S.w&&(!w||modeW(w)&&modOn(MODEOF[w])||S.open[w]||w===SPACE&&modOn('space'))){hush=false;log(m.n+' دخل البوابة. ننتقل معًا!');travel(w);hush=true}},
  t(m,w){if(m.host&&Number.isInteger(w)&&WN[w]){log('ننتقل معًا!');travel(w,true)}},
  e(m,i){if(!S.w&&seeds[i]&&!S.got.includes(i)){seeds[i].visible=false;S.got.push(i);ui=1;log(m.n+' وجد بذرة ضوء!')}},
  c(m,w,i,k,n){if(!net.host||!cellOK(i)||!Object.hasOwn(I,k)||!Number.isInteger(n)||!n||Math.abs(n)>9999||!wed[w])return;hush=false;try{if(shutOut(i,w)){if(n>0)ev('cg',m.peer,k,n);return}const key=w+':'+i,o=S.ch[key]||{},there=(w===S.w?cells[i]:wed[w].get(i))===CHEST;
    if(n>0){if(!there||(!o[k]&&Object.keys(o).length>=CHESTN))ev('cg',m.peer,k,n);else{o[k]=(o[k]||0)+n;S.ch[key]=o}}else if(there){const q=Math.min(-n,o[k]||0);if(q){o[k]-=q;if(!o[k])delete o[k];ev('cg',m.peer,k,q)}}tellChest(w,i)}finally{hush=true}ui=1},
  cg(m,to,k,n){if(m.host&&to===meIn(net.ex)?.peer&&Object.hasOwn(I,k)&&Number.isInteger(n)&&n>0&&n<=9999){give(k,n,true);tone(500,.06,.08);save()}},
  cs(m,w,i,o){if(m.host&&cellOK(i)&&wed[w]){S.ch[w+':'+i]=cleanChest(o);ui=1}},
  an(m,id){const q=net.host&&mobs.find(o=>o.id===id);if(q&&KIND[q.kind].tame&&q.kind!=='horse'){q.gift=80;q.happy=.8}},
  as(m,id){const q=net.host&&mobs.find(o=>o.id===id);if(q&&KIND[q.kind].tame){q.run=2.6;q.t=0;if(!carOf(q.look))voice(q.kind,.5)}},
  jw(m,to,id){if(m.host&&to===meIn(net.ex)?.peer)jawIn(id)},
  jx(m,id,w){const q=net.host&&mobs.find(o=>o.id===id);if(q){q.chew=0;q.full=w?7:9}},
  hm(m,id){const q=net.host&&mobs.find(o=>o.id===id);if(!q||q.kind!=='horse'||q.own&&q.own!==m.peer)return;if(!q.own)unown(m.peer);scene.remove(q.g);mobs=mobs.filter(o=>o!==q)},
  hd(m,w,x,y,z,l){if(!net.host||w!==S.w||mobs.length>70)return;unown(m.peer);{const q=stable(num(x,3,XM),num(y,0,75),num(z,3,XM),okRide(l),m.peer);if(CARS[carOf(q.look)]?.door)openNow(q)}},
  cd(m,id){const q=mobs.find(o=>o.id===id);if(q&&q.kind==='horse'&&CARS[carOf(q.look)]?.door)carDoor(q,1,14)},
  hw(m,l){if(net.host&&m.w===S.w)callHorse(m.peer,m.p.x,m.p.z,m.p.y,m.yaw,okRide(l))},
  dn(m,w,k,n,x,y,z,a,b,c){if(!net.host||!okDrop(w,k,n))return;hush=false;try{if(w!==S.w||S.dr.length>=DMAX)ev('cg',m.peer,k,n);else layDrop(k,n,[num(x,3,XM),num(y,0,80),num(z,3,XM)],new V3(num(a,-14,14),num(b,-14,14),num(c,-14,14)),m.k===S.org?.k)}finally{hush=true}},
  di(m,i,w,k,n,x,y,z,a,b,c,u){if(!m.host||!Number.isInteger(i)||!okDrop(w,k,n)||S.dr.length>=DMAX+5||S.dr.some(d=>d.i===i))return;const d={i,w,k,n,p:[num(x,3,XM),num(y,0,80),num(z,3,XM)],...(u?{u:1}:{})};S.dr.push(d);showDrop(d,new V3(num(a,-14,14),num(b,-14,14),num(c,-14,14)))},
  dt(m,i){if(!net.host)return;const o=drops.get(i);if(!o||o.d.u&&away()||m.p.distanceTo(o.g.position)>7)return;hideDrop(i);hush=false;try{ev('dg',m.peer,i)}finally{hush=true}},
  dg(m,to,i){if(!m.host)return;const d=S.dr.find(q=>q.i===i);if(!d)return;hideDrop(i);if(to&&to===meIn(net.ex)?.peer)gotDrop(d)},
  z(m){if(!net.host)return;if(S.time>.3)S.day++;S.time=.02;clearShades();log(m.n+' نام حتى الصباح. صباح الخير!');ui=1}
};
// every player says which world they are in; one who is still in another world is not drawn and changes nothing here
const astray=d=>!!d&&d.sd!==undefined&&d.sd!==S.seed;
// a guest that stays apart from the leader (another world, or another land of it) asks for the world again
function inStep(d,dt){if(!net.ready||net.ask||net.swap||!settled()||!Array.isArray(d.tm)||d.tm[2]===-1){return}
  const t=astray(d)?3:d.tm[2]!==S.w?15:0;if(!t){net.off=0;return}net.off=(net.off||0)+dt;if(net.off>t){net.off=0;net.ask=[rid(4),0];net.parts=[]}}
const settled=()=>!['load','travel','faint','sleep'].includes(mode);
function netTick(){
  const now=performance.now(),idle=Math.min(1,(now-(net.t||now))/1000);if(net.t&&now-net.t>12000)nap=now;net.t=now;if(S&&!guest()){if(net.room&&net.mates.size)S.solo=net.solo=0;else if(mode==='play'){S.solo=(S.solo||0)+idle;net.solo+=idle}if(net.room&&net.led){if(net.led<20&&net.led+idle>=20)S.ln=[...(S.ln||[]),rid(6)].slice(-30);net.led+=idle}}if(!net.room)return;const me=meIn(net.ex);if(!me)return;const xs=others(net.ex),ms=others(net.room);
  // The leader's page can close without a goodbye and come back with the same code, maybe with another world open.
  // Then the line finds the new page by itself: follow that leader, and fetch the world again. The same after a line that was cut for a while.
  if(!net.host&&net.ready&&!net.swap&&net.hid){
    const old=ms.some(q=>q.peer===net.hid),q=!old&&ms.find(q=>q.presence&&q.presence.h===1);
    if(q){net.late=net.out.map(e=>e.slice(1)).filter(e=>KEEP.includes(e[0]));const m=net.mates.get(net.hid);if(m){dropMate(m);net.mates.delete(net.hid)}net.hid=q.peer;net.cut=0;rejoined()}
    else if(!old)net.cut=1;else if(net.cut&&!net.ask){net.cut=0;net.ask=[rid(4),0];net.parts=[]}
  }
  for(const q of ms){const d=q.presence;if(!d||!d.n||net.swap&&q.peer===net.swap.old)continue;let m=net.mates.get(q.peer);
    if(!m){if(typeof d.fk==='string')for(const o of[...net.mates.values()])if(o.k===d.fk&&!ms.some(x=>x.peer===o.peer)){dropMate(o);net.mates.delete(o.peer)}if(net.mates.size>=4)continue;m={peer:q.peer,p:new V3(),to:new V3(),yaw:0,pitch:0,u:null,w:-1,n:'',gait:0};net.mates.set(q.peer,m);m.n=nick0(d.n)||'صديق';if(net.ready&&!net.ask&&!(net.led&&net.led<20))log(m.n+' انضم إلى الفريق!');drawTeam()}
    m.n=nick0(d.n)||'صديق';m.host=d.h===1&&(net.hid===null||net.hid===q.peer);m.hid=typeof d.hd==='string'?d.hd:undefined;if(m.host&&!net.host&&!net.hid&&!(net.swap&&q.peer===net.swap.old)){net.hid=q.peer;net.same=d.fk===myKey}if(m.host&&q.peer===net.hid){net.leadN=m.n;net.leadK=d.fk}if(m.host&&q.peer===net.hid)if(Array.isArray(d.hr))net.heirs=d.hr.filter(p=>typeof p==='string').slice(0,4);
    if(d.h===1&&net.host&&!net.lobby.web&&Array.isArray(d.sc)){const a=score(),x=num(d.sc[0],0,9)-a[0]||num(d.sc[1],0,1e9)-a[1]||(q.peer>me.peer?1:-1);if(x>0){giveWay();return}}
    if(typeof d.fk==='string'&&d.fk!==myKey&&m.k!==d.fk){m.k=d.fk.slice(0,16);befriend(m.k,m.n)}
    if(m.last!==d){m.last=d;hearMate(m,d);if(m.host&&!net.host&&net.ready&&settled()&&!astray(d))hearMobs(d)}m.seen=now;if(m.host&&!net.host)inStep(d,idle)}
  for(const m of[...net.mates.values()])if(!ms.some(q=>q.peer===m.peer)&&now-m.seen>3000){dropMate(m);net.mates.delete(m.peer);log(m.n+' خرج من الفريق.');drawTeam()}
  if(!net.host){const h=ms.some(q=>q.presence&&q.presence.h===1);if(net.swap)net.gone=now;else if(h||!net.gone||!net.room.connected()&&now-net.gone<40000)net.gone=h?now:net.gone||now;if(net.ready&&net.hid&&now-net.gone>(net.lobby.web?12000:3500)&&net.room.connected()){leaderGone();return}if(now-net.gone>(net.ready?12000:8000)&&net.room.connected()||now-net.gone>40000){closeParty(net.ready?'انتهى الفريق. رجعت إلى عالمك.':'لا يوجد فريق بهذا الرمز الآن.');return}}
  if(net.ready&&settled())for(const q of xs){const m=net.mates.get(q.peer),l=q.presence&&q.presence.v;if(!m||!Array.isArray(l)||astray(m.last))continue;
    for(const e of l){if(!Array.isArray(e)||!Number.isInteger(e[0]))continue;const s=net.seen[q.peer];
      if(s===undefined)net.seen[q.peer]=e[0]-1;else if(e[0]<=s)continue;else if(m.host&&e[0]>s+1&&!net.ask){net.ask=[rid(4),0];net.parts=[];break}
      if(net.ask)break;net.seen[q.peer]=e[0];if(Object.hasOwn(HEAR,e[1]))quietly(()=>{try{HEAR[e[1]](m,...e.slice(2))}catch(x){console.error(x)}});if(!settled())break}
    if(m.host&&!net.host&&!net.ask&&Number.isInteger(q.presence.n)&&net.seen[q.peer]!==undefined&&q.presence.n>net.seen[q.peer]){net.ask=[rid(4),0];net.parts=[]} // something was missed while the line was cut
    if(!settled())break}
  if(!net.room)return;
  // the copy of the world, piece by piece
  if(net.ask){const s=xs.map(q=>q.presence&&q.presence.s).find(s=>Array.isArray(s)&&s[0]===me.peer&&s[1]===net.ask[0]);if(s&&s[2]===net.ask[1]&&typeof s[5]==='string'&&(s[2]+1<s[3]||settled())){net.parts[s[2]]=s[5];net.ask=[net.ask[0],s[2]+1];if(!net.ready)note('نحمّل العالم… '+Math.round((s[2]+1)/s[3]*100)+'%');if(s[2]+1>=s[3]){net.ask=null;let d=null;try{d=JSON.parse(net.parts.join(''))}catch(e){}net.parts=[];if(d&&typeof d==='object'&&d.z!==VER){closeParty('عند صديقك نسخة مختلفة من اللعبة. أغلقا الصفحة وافتحاها من جديد.');return}if(!d||typeof d!=='object'){closeParty('لم يصل العالم كاملًا. حاول مرة أخرى.');return}const q=num(s[4],0,1e9);if(net.ready&&d.seed===S.seed&&d.w===S.w&&(d.mp||0)===(S.mp||0)&&String(okKp(d.kp))===String(S.kp||[])&&settled()&&resync(d,q))return;if(net.ready){save();if(d.seed!==S.seed){net.late=[];log('ننتقل إلى العالم المفتوح الآن…')}}else keepOwn();net.ready=false;enterParty(d,q)}}}
  const out={q:net.ask,s:null};
  if(net.host&&settled()){for(const q of xs){const a=q.presence&&q.presence.q;if(!Array.isArray(a)||typeof a[0]!=='string')continue;let s=net.snap[q.peer];if(!s||s.id!==a[0])s=net.snap[q.peer]={id:a[0],seq:net.seq,parts:makeSnap()};const n=num(a[1],0,1e5)|0;if(s.parts[n]!==undefined&&!out.s)out.s=[q.peer,s.id,n,s.parts.length,s.seq,s.parts[n]]}}
  // drop what everyone has confirmed, show the rest
  let low=Infinity;for(const q of xs){const a=q.presence&&q.presence.a,k=a&&a[me.peer]!==undefined?num(a[me.peer],0,1e9):undefined,s=net.snap[q.peer];const v=net.host?s?Math.max(s.seq,k??0):k:q.peer===net.hid?k??0:k;if(v!==undefined)low=Math.min(low,v)}
  while(net.out.length&&net.out[0][0]<=low)net.out.shift();
  let n=0;out.v=[];for(const e of net.out){n+=bytes(e)+1;if(n>(out.s?1500:3000))break;out.v.push(e)}
  if(net.host&&!net.out.length)out.n=net.seq;
  out.a={};for(const q of xs)if(net.seen[q.peer]!==undefined)out.a[q.peer]=net.seen[q.peer];
  const j=JSON.stringify(out);if(j!==net.sent){net.sent=j;net.ex.presence(out).catch(()=>{})}
  tell();
}
function tell(){
  const o={n:nick,fk:myKey,h:net.host?1:0,hd:net.host?null:net.hid,hr:null,sc:null};if(net.host){const k=S&&S.org&&S.org.k;o.sc=score();o.hr=[...net.mates.values()].filter(m=>m.u).sort((a,b)=>(b.k===k)-(a.k===k)||(b.awake?1:0)-(a.awake?1:0)).map(m=>m.peer)}if(net.ready&&S&&mode!=='load'){o.u=[r2(P.x),r2(P.y),r2(P.z),r2(yaw),r2(pitch),mode==='play'?1:0,mode==='travel'?-1:S.w,r2(shield),S.bar[S.sel]||'',Math.ceil(S.hp),ground?1:0,glide?1:0,swing>.6?1:0,HM()];o.g=['head','chest','feet','back'].map(p=>S.wear[p]||'');o.pt=S.pet&&pet0?[r2(S.pet.g),r2(pet0.g.position.x),r2(pet0.g.position.y),r2(pet0.g.position.z),r2(pet0.g.rotation.y),ride?1:0]:null;o.hs=hoss?okRide(hoss.look)+1:0;o.bw=onBoat()?r2(bYaw%6.2832):undefined;o.hz=shape||undefined;o.cw=crew?[crew.k,r2(crew.x),r2(crew.z)]:undefined;
    if(net.host){o.tm=[Math.round(S.time*1e4)/1e4,S.day,mode==='travel'?-1:S.w];o.mb=mobs.slice(0,40).map(m=>{const p=m.g.position;return[m.id,KN.indexOf(m.kind),r2(p.x),r2(p.y),r2(p.z),r2(m.g.rotation.y%6.2832),m.scale,Math.ceil(m.hp*4)/4,(m.ice>0?1:0)|(m.aimT>0?2:0)|(m.hitT>0?4:0)|(m.happy>0?8:0)|(m.eat?16:0),...(m.fur?[m.look,m.own?m.own==='me'?me9():m.own:0]:[])]});o.mo=modeTell();o.bs=boss?[boss.id,boss.st,r2(boss.t),r2(boss.gait),boss.max,r2(Math.max(0,darkT)),boss.n||0,boss.v||0]:null}}
  o.sd=S&&mode!=='load'?S.seed:undefined;o.mc=MYCAR.cur||null; // only the mark of the shape, never the file
  net.room.presence(o).catch(()=>{});
}
const KN=Object.keys(KIND);
function hearMobs(d){
  if(!Array.isArray(d.tm)||!Array.isArray(d.mb))return;if(d.tm[2]!==S.w)return;const t=num(d.tm[0],0,1);if(Math.abs(t-S.time)>.003)S.time=t;const day=num(d.tm[1],1,1e5,1);if(day!==S.day){S.day=day;ui=1}
  const ids=new Set();quietly(()=>{for(const a of d.mb.slice(0,40)){if(!Array.isArray(a)||!Number.isInteger(a[0])||!KN[a[1]])continue;const kind=KN[a[1]],x=num(a[2],0,XM),y=num(a[3],-9,99),z=num(a[4],0,XM);ids.add(a[0]);if(a[0]===skipId&&clock<skipT)continue;let m=mobs.find(q=>q.id===a[0]);if(m&&m.kind!==kind){scene.remove(m.g);mobs=mobs.filter(q=>q!==m);m=null}
    if(!m){m=makeMob(kind,x,y,z,num(a[6],.3,3,1));m.id=a[0];m.to=new V3(x,y,z);m.g.rotation.y=num(a[5],-9,9);if(KIND[kind].boss){boss=m;m.st='in';m.t=2;m.n=0}}
    m.to.set(x,y,z);m.ry=num(a[5],-9,9);const hp=num(a[7],0,1e4,1);if(hp<m.hp-.2&&m.flash<=0)m.flash=.18;m.hp=hp;const f=a[8]|0;if(f&1){if(!m.box&&!KIND[kind].boss)boxIt(m)}else if(m.box){m.g.remove(m.box);m.box=null}m.aimT=f&2?.3:0;if(f&4)m.hitT=.2;if(f&8)m.happy=.3;if(m.fur){m.eat=!!(f&16);m.look=num(a[9],0,kind==='horse'?4194303:1)|0;{const w=m.own;m.own=typeof a[10]==='string'?a[10]:0;if(w===undefined&&clock<outT&&mineH(m)&&CARS[carOf(m.look)]?.door)openNow(m)}}}
   const b=d.bs;if(boss&&Array.isArray(b)&&b[0]===boss.id){boss.st=String(b[1]);boss.nt=num(b[2],-1,20);boss.gait=num(b[3],-1e6,1e6);boss.max=num(b[4],1,1e4,1);darkT=num(b[5],0,20);boss.n=num(b[6],0,1e6);boss.v=num(b[7],-1e6,1e6)}
   for(const m of[...mobs])if(!ids.has(m.id)){vanish(m);if(m===boss)boss=null}});
}
// a guest only shows the creatures; the host decides what they do
function stepGhosts(dt){
  quietly(()=>{for(const m of mobs){const p=m.g.position,k=KIND[m.kind],ox=p.x,oz=p.z,f=1-Math.exp(-dt*(k.boss?14:11));m.flash-=dt;m.gift-=dt;m.hitT=(m.hitT||0)-dt;m.happy=(m.happy||0)-dt;if(!m.to)continue;
    if(p.distanceTo(m.to)>7)p.copy(m.to);else p.lerp(m.to,f);const v=Math.hypot(p.x-ox,p.z-oz),ry=m.g.rotation.y+Math.atan2(Math.sin(m.ry-m.g.rotation.y),Math.cos(m.ry-m.g.rotation.y))*f;
    if(k.boss){const x=p.x,y=p.y,z=p.z,g=m.gait+v*.6,h=m.hitT;m.nt=(m.nt??2)-dt;m.t=Math.max(m.nt,.01)+dt;m.cd=9;hush=true;ghosting=true;try{stepBoss(m,dt,Math.max(.1,Math.hypot(P.x-x,P.z-z)),P.x-x,P.z-z)}finally{ghosting=false}m.gait=g;if(h>0)m.hitT=h;p.set(x,y,z);m.g.rotation.y=ry;continue}
    m.g.rotation.y=ry;m.gait+=v;const fl=m.flash>0?1.14:1;m.body.scale.setScalar(fl);m.body.position.y=m.happy>0?Math.abs(Math.sin(clock*12))*.35:0;if(k.anim)k.anim(m);else if(k.step){if(k.move==='sail')m.body.rotation.z=Math.sin(clock*.8+m.id)*.025}else if(k.move==='fly')flutter(m);else legs(m)}});
}
let ghosting=false;
// ---- drawing the others
const MCOL=[0xd9562f,0x5f6fd0,0xffa62e,0xd860a8];
function hearMate(m,d){
  const u=d.u;if(!Array.isArray(u)||astray(d)){m.u=null;return}const n=!m.u;m.u=u;m.w=num(u[6],-1,WN.length-1,-1);m.bw=num(d.bw,-9,9);m.hz=num(d.hz,0,4)|0;m.cw=Array.isArray(d.cw)&&typeof d.cw[0]==='string'?[d.cw[0],num(d.cw[1],-3,3),num(d.cw[2],-8,8)]:null;if(m.host&&!net.host)modeHearState(d.mo);m.awake=u[5]===1;m.to.set(num(u[0],0,XM),num(u[1],-9,99),num(u[2],0,XM));if(n||m.p.distanceTo(m.to)>9)m.p.copy(m.to);m.yaw=num(u[3],-1e6,1e6);m.pitch=num(u[4],-2,2);m.shield=num(u[7],0,1);m.item=typeof u[8]==='string'&&Object.hasOwn(I,u[8])?u[8]:'';m.hp=num(u[9],0,HTOP);m.mx=num(u[13],HLOW,HTOP,10);m.ground=u[10]===1;m.glide=u[11]===1;if(u[12]===1&&!(m.swing>0))m.swing=1;
  m.wear=Array.isArray(d.g)?d.g.map(k=>typeof k==='string'&&Object.hasOwn(I,k)&&I[k].wear?k:''):[];m.mc=typeof d.mc==='string'&&/^[0-9a-f]{8}$/.test(d.mc)?d.mc:'';m.hs=num(d.hs,0,4194304)|0;if(m.hs)m.hs=okRide(m.hs-1)+1;m.pet=Array.isArray(d.pt)?d.pt.map(v=>num(v,-1e6,1e6)):null;
}
function tag(m){if(!m.tag){const c=document.createElement('canvas');c.width=256;c.height=80;const t=new THREE.CanvasTexture(c);m.tag=new THREE.Sprite(new THREE.SpriteMaterial({map:t,depthTest:false,fog:false,sizeAttenuation:false,transparent:true}));m.tag.scale.set(.2,.0625,1);m.tag.renderOrder=9;scene.add(m.tag);m.tc=c}
  const k=m.n+m.hp+'/'+m.mx;if(k!==m.tk){m.tk=k;const g=m.tc.getContext('2d');g.clearRect(0,0,256,80);g.font='700 34px "Baloo Bhaijaan 2",Tahoma,sans-serif';g.textAlign='center';g.direction='rtl';g.lineWidth=8;g.lineJoin='round';g.strokeStyle='#3a1f3d';g.strokeText(m.n,128,40);g.fillStyle='#fff';g.fillText(m.n,128,40);g.fillStyle='#3a1f3d';g.fillRect(58,56,140,14);g.fillStyle='#ff6f8f';g.fillRect(61,59,134*clamp(m.hp/(m.mx||10)),8);m.tag.material.map.needsUpdate=true}}
function dropMate(m){if(S&&S.org&&m.k===S.org.k)for(const o of[...mobs])if(o.own===m.peer){scene.remove(o.g);mobs=mobs.filter(q=>q!==o)}if(m.hg)scene.remove(m.hg.g);m.hg=null;showShape(m,0);unown(m.peer);if(m.h)scene.remove(m.h.g);if(m.tag)scene.remove(m.tag);if(m.d)scene.remove(m.d.g);m.h=m.tag=m.d=null}
function drawMates(dt){
  let i=0;for(const m of net.mates.values()){const c=MCOL[i++%4];if(!m.h){m.h=makeHero(c)}const on=!!m.u&&m.w===S.w&&mode!=='load';const h=m.h,g=h.g;if(m.u)tag(m);g.visible=on;if(m.tag)m.tag.visible=on;if(m.d)m.d.g.visible=on&&!!m.pet;if(m.hg)m.hg.g.visible=on&&m.hs>0;showShape(m,on?m.hz:0,m.p.x,m.p.y,m.p.z,on);if(on&&(m.hz||isBoat(m.hs-1)===2)){g.visible=false;if(m.hz){m.tag.visible=false;if(m.d)m.d.g.visible=false}}if(!on)continue;
    const f=1-Math.exp(-dt*13),ox=m.p.x,oz=m.p.z,oy=m.p.y;m.p.lerp(m.to,f);const v=dt>0?Math.hypot(m.p.x-ox,m.p.z-oz)/dt:0,vy=dt>0?(m.p.y-oy)/dt:0;m.sp=mix(m.sp||0,v,Math.min(1,dt*10));m.gait+=v*dt*1.9;m.swing=Math.max(0,(m.swing||0)-dt*5);const dr=m.pet&&m.pet[5]===1,hs=!dr&&m.hs>0,rd=dr||hs&&isBoat(m.hs-1)!==1,ps=m.pet?.32+clamp(m.pet[0]/1.35)*1.35*1.15:0;
    const w=Math.sin(m.gait)*Math.min(1,m.sp/3),s=sm(clamp(m.shield)),[a,b,l,r]=h.limbs;const cr=hs&&CARS[carOf(m.hs-1)],cx0=cr?cr.dx:0,cs=cr&&!cr.old?.78:1,ry=g.rotation.y;g.scale.setScalar(cs);{let e=0;if(REAL.on&&m.ground&&!rd){const q=REAL.ground(m.p.x,m.p.y,m.p.z);if(q!==null&&Math.abs(q-m.p.y)<1.2)e=clamp(q-m.p.y,-.45,.45)}m.fy=(m.fy||0)+(e-(m.fy||0))*Math.min(1,dt*14)}g.position.set(m.p.x-Math.cos(ry)*cx0,m.p.y+(dr?ps*1.12-.55:cs<1?cr.e-(REAL.on?1.27:1.13):hs?liftOf(m.hs-1)-.05:m.fy),m.p.z+Math.sin(ry)*cx0);if(m.cw)crewAt(m,g);if(!hs)m.hsIn=0;if(hs){if(!m.hg){const q=new THREE.Group(),e=new THREE.Group();q.add(e);m.hg={g:q,kind:'horse',id:2,gait:0};BUILD.horse(e,m.hg);scene.add(q)}m.hg.look=m.hs-1|4;m.hg.mc=m.mc||'';if(!m.hsIn){m.hsIn=1;if(cr&&cr.door){m.hg.g.position.copy(m.p);openNow(m.hg);m.hg.dcT=.35}}m.hg.g.position.copy(m.p);m.hg.g.rotation.y=cr&&cr.ship?m.bw||0:g.rotation.y;m.hg.gait+=v*dt;pose(m.hg,dt)}g.rotation.y+=Math.atan2(Math.sin(m.yaw-g.rotation.y),Math.cos(m.yaw-g.rotation.y))*f;h.head.rotation.x=clamp(m.pitch,-.7,.7);
    a.rotation.x=rd?1:mix(-w*.8,1.5,s);b.rotation.x=rd?1:mix(w*.8+(m.swing>0?Math.sin(m.swing*Math.PI)*1.9:.12),1.5,s);a.rotation.z=s*.7;b.rotation.z=-s*.7;l.rotation.x=rd?1.35:!m.ground?.5:w*.85;r.rotation.x=rd?1.35:!m.ground?-.4:-w*.85;l.rotation.z=rd?-.6:0;r.rotation.z=rd?.6:0;
    PART.forEach((p,j)=>{const k=m.wear[j];if(p==='feet')h.boots.forEach(q=>q.visible=!!k);else h.wear[p].visible=!!k;if(k)h.am[p].color.set(base(k)==='armor'?'#5fa8f5':WCOL[I[k].set]||'#ffffff')});
    if(m.held!==m.item){m.held=m.item;h.hold.clear();if(m.item){const q=heldMesh(m.item);q.scale.setScalar(.8);h.hold.add(q)}}h.hold.visible=s<.5;h.cape.visible=base(m.wear[3])==='cloak';
    if(h.cape.visible){m.cv=mix(m.cv||0,clamp(m.sp/7+(m.glide?.7:0)+(rd?.8:0),0,1),Math.min(1,dt*5));capeShape(h,m.cv,s)}
    m.tag.position.set(m.p.x,g.position.y+2.15,m.p.z);
    if(m.pet){if(!m.d){const q=new THREE.Group(),e=new THREE.Group();q.add(e);m.d={g:q};dragonBody(e,m.d,M.jel,M.cream,M.gold);scene.add(q);q.position.set(m.pet[1],m.pet[2],m.pet[3])}const q=m.d.g;tv.set(m.pet[1],m.pet[2],m.pet[3]);if(dr)q.position.set(m.p.x,m.p.y-.25*ps,m.p.z);else if(q.position.distanceTo(tv)>9)q.position.copy(tv);else q.position.lerp(tv,f);q.rotation.y+=Math.atan2(Math.sin(m.pet[4]-q.rotation.y),Math.cos(m.pet[4]-q.rotation.y))*f;q.scale.setScalar(ps);flap(m.d,.55,ps<.6?13:6);m.d.legs.forEach(o=>o.rotation.x=1)}
  }
}
// ---- the lobby: who is online, friends, invitations
function befriend(k,n){const f=friends.find(q=>q.k===k);if(f){if(f.n===n)return;f.n=n}else friends.push({k,n});friends=friends.slice(-30);store('sudasia-friends',friends);drawTeam()}
function lobbyMe(x={}){net.lobby?.presence({n:nick,fk:myKey,b:net.room?1:0,iv:null,...x}).catch(()=>{})}
function invite(p){if(!net.room)return;lobbyMe({iv:[p.peer,net.code,rid(4)]});note('أرسلت الدعوة إلى '+(nick0(p.presence.n)||'صديقك')+'.');setTimeout(()=>{if(net.lobby)lobbyMe()},25000)}
const heard=new Set();
function lobbyNews(){
  const me=net.lobby.peers().find(p=>p.sameTab);if(me)for(const p of others(net.lobby)){const i=p.presence&&p.presence.iv;if(!Array.isArray(i)||i[0]!==me.peer||typeof i[1]!=='string'||heard.has(p.peer+i[2]))continue;heard.add(p.peer+i[2]);if(net.room)continue;net.invite={code:i[1],n:nick0(p.presence.n)||'صديقك'};$('invt').textContent=net.invite.n+' يدعوك إلى فريقه!';$('invy').textContent='انضم (Y)';$('invn').textContent='لا (N)';$('inv').hidden=false;[660,880].forEach((f,j)=>tone(f,.4,.14,'triangle',f,j*.15))}
  drawTeam();
}
function answer(yes){const i=net.invite;net.invite=null;$('inv').hidden=true;if(i&&i.stay){if(!yes)closeParty('رجعت إلى عالمك. أصدقاؤك يكملون.');return}if(!i||!yes)return;if(mode==='play'||mode==='bag')pause();openTeam();openParty(i.code)}
$('invy').onclick=()=>answer(true);$('invn').onclick=()=>answer(false);
function openTeam(){if(mode==='play'||mode==='bag')pause();$('teamp').hidden=false;$('nick').value=nick;drawTeam()}
$('team').onclick=openTeam;$('teamx').onclick=()=>{$('teamp').hidden=true};
$('nick').onchange=()=>{nick=nick0($('nick').value)||nick;$('nick').value=nick;store('sudasia-nick',nick);lobbyMe()};
async function copyFrom(l){l.focus();l.select();try{await navigator.clipboard.writeText(l.value);return true}catch(e){try{return document.execCommand('copy')}catch(x){return false}}}
if($('cp'))$('cp').onclick=async()=>note(await copyFrom($('link'))?'نسخت الرابط. أرسله إلى صديقك.':'الرابط محدد. اضغط Ctrl و C لتنسخه.');
$('cpl').onclick=async()=>{const u=window.INVITE_URL+'#join='+net.code;try{await navigator.clipboard.writeText(u);note('نسخت رابط الدعوة. أرسله إلى أصدقائك.')}catch(e){note(u)}};$('cpc').onclick=async()=>note(await copyFrom($('code'))?'نسخت رمز الفريق.':'الرمز محدد. اضغط Ctrl و C لتنسخه.');
// ---- moving a world to another copy of the game, as one long piece of text
const b64=u=>{let s='';for(let i=0;i<u.length;i+=8192)s+=String.fromCharCode(...u.subarray(i,i+8192));return btoa(s)},through=async(b,t)=>new Uint8Array(await new Response(new Blob([b]).stream().pipeThrough(t)).arrayBuffer());
async function worldOut(){save();const d=readSave();if(!d)throw 0;return'NITE1.'+b64(await through(new TextEncoder().encode(JSON.stringify(d)),new CompressionStream('gzip')))}
async function worldIn(t){t=String(t).replace(/\s+/g,'');if(!t.startsWith('NITE1.'))throw 0;const u=Uint8Array.from(atob(t.slice(6)),c=>c.charCodeAt(0)),d=JSON.parse(new TextDecoder().decode(await through(u,new DecompressionStream('gzip'))));
  if(!d||d.v!==1||!Number.isFinite(d.seed)||!Array.isArray(d.edits)||!d.bag)throw 0;const known=k=>typeof k==='string'&&Object.hasOwn(I,k);d.bag=Object.fromEntries(Object.entries(d.bag).filter(([k,n])=>known(k)&&n>0));d.bar=Array.from({length:9},(_,i)=>known(d.bar?.[i])&&d.bag[d.bar[i]]?d.bar[i]:null);d.wear=Object.fromEntries(Object.entries(d.wear||{}).filter(([p,k])=>known(k)&&I[k].wear===p&&d.bag[k]));d.ch=Object.fromEntries(Object.entries(d.ch||{}).map(([k,v])=>[k,cleanChest(v)]));d.w=WN[d.w]?d.w:0;delete d.org;delete d.ln;return d}
const mvNote=t=>{$('mvmsg').textContent=t};let bring=null;
$('mv').onclick=()=>{$('movep').hidden=false;$('mvyes').hidden=true;mvNote('');$('mvo').value='';$('mvi').value=''};$('mvx').onclick=()=>{$('movep').hidden=true};
$('mvc').onclick=async()=>{if(net.room){mvNote('اخرج من الفريق أولًا.');return}try{$('mvo').value=await worldOut()}catch(e){mvNote('لا يوجد عالم محفوظ بعد. العب قليلًا أولًا.');return}mvNote(await copyFrom($('mvo'))?'نسخت رمز عالمك. الصقه في النسخة الأخرى من اللعبة.':'الرمز محدد. اضغط Ctrl و C لتنسخه.')};
$('mvl').onclick=async()=>{if(net.room){mvNote('اخرج من الفريق أولًا.');return}try{bring=await worldIn($('mvi').value)}catch(e){bring=null;mvNote('هذا الرمز غير صحيح أو ناقص. انسخه كاملًا.');return}mvNote('وجدت عالمًا في اليوم '+(+bring.day||1)+'. سنضيفه إلى عوالمك، ولن يُحذف شيء.');$('mvyes').hidden=false};
$('mvyes').onclick=async()=>{const d=bring;if(!d)return;bring=null;$('mvyes').hidden=true;if(worlds.length>=12){mvNote('عندك 12 عالمًا. احذف واحدًا أولًا.');return}if(S&&S.p&&worlds.length)save();cur=rid(6);SAVE='sudasia-save-'+cur;canSave=true;d.name=(typeof d.name==='string'?d.name.slice(0,18):'')||'عالم منقول';d.free=d.free?1:0;d.diff=[0,1,2].includes(d.diff)?d.diff:1;$('movep').hidden=true;await start(d);save()};
$('mk').onclick=()=>openParty();$('teamx').addEventListener('click',()=>{if(tryT){stopTry();tries=0;note('')}else if(net.busy&&tries)after={stop:1}});$('jn').onclick=()=>openParty($('jc').value);$('jc').onkeydown=e=>{if(e.key==='Enter')openParty($('jc').value)};$('lv').onclick=()=>closeParty(net.host?net.mates.size?'خرجت من الفريق. أصدقاؤك يقدرون أن يكملوا، وترجع إليهم بالرمز نفسه.':'أنهيت الفريق.':'رجعت إلى عالمك.');
function row(n,s,...bs){const d=document.createElement('div'),b=document.createElement('b'),t=document.createElement('small');b.textContent=n;t.textContent=s;d.append(b,t);for(const w of bs)if(w&&w[0]){const[l,f]=w,q=document.createElement('button');q.textContent=l;q.onclick=f;d.append(q)}return d}
function drawTeam(){
  if($('teamp').hidden)return;const L=net.lobby,r=net.room;$('tnet').textContent=L?'':net.why==='wait'?'نتصل… قد يحتاج هذا دقيقة.':'اللعب مع الأصدقاء لا يعمل هنا الآن. '+(window.PEER_WEB?'':'سجّل الدخول في claude.ai، وافتح اللعبة من دعوة صاحبها. ')+'يمكنك أن تلعب وحدك.';
  $('tnone').hidden=!L||!!r||net.busy&&!tries;$('tin').hidden=!r||net.busy;$('code').value=net.code.toUpperCase();
  $('mem').replaceChildren(row(nick,net.host?mineW()?'أنت · صاحب العالم':'أنت · تقود العالم الآن':'أنت'),...[...net.mates.values()].map(m=>{const v=window.MIKE?MIKE.row(m):['',null];return row(m.n,(S&&S.org&&m.k===S.org.k?'صاحب العالم':m.host?'يقود العالم الآن':'في الفريق')+v[0],m.u&&m.w===S.w&&net.ready&&['اذهب إليه',()=>{if(openLand===2&&!S.w&&P.z<ISLEZ!==m.to.z<ISLEZ){note(m.to.z<ISLEZ?m.n+' في الجزيرة البعيدة. اذهب إليها بالقارب.':'ارجع من الجزيرة بالقارب.');return}dismount();P.copy(m.to);P.y+=.1;vel.set(0,0,0);peak=P.y;note('أنت الآن قرب '+m.n+'.')}],v[1])}));
  const on=L?others(L).filter(p=>p.presence&&p.presence.n):[],inv=p=>r&&![...net.mates.values()].some(m=>m.k===p.presence.fk)&&(p.presence.b?null:['ادعُه',()=>invite(p)]);
  $('fr').replaceChildren(...friends.map(f=>{const p=on.find(q=>q.presence.fk===f.k);return row(f.n,p?p.presence.b?'متصل · في فريق':'متصل الآن':'غير متصل',p&&inv(p)||[],['احذف',()=>{friends=friends.filter(q=>q!==f);store('sudasia-friends',friends);drawTeam()}])}));if(!friends.length)$('fr').textContent='لا يوجد أصدقاء بعد.';
  const st=on.filter(p=>p.presence.fk!==myKey&&!friends.some(f=>f.k===p.presence.fk));$('onl').replaceChildren(...st.map(p=>row(nick0(p.presence.n),'متصل الآن',inv(p)||[],['أضفه صديقًا',()=>befriend(String(p.presence.fk).slice(0,16),nick0(p.presence.n))])));if(!st.length)$('onl').textContent='لا أحد آخر هنا الآن. اطلب من أخيك أن يفتح اللعبة.';
}
(async()=>{let r=null;try{r=window.claude&&await window.claude.use('room')}catch(e){}if(!r){net.why='none';drawTeam();return}const end=()=>{net.lobby=null;net.why='none';closeParty('انقطع الاتصال بالفريق.');drawTeam()};net.lobby=r;r.score=score;r.onPeers(lobbyNews,end);lobbyMe();drawTeam()})();
setInterval(()=>{try{netTick()}catch(e){console.error(e)}},80);
// ---------- Start ----------
const wait=()=>new Promise(r=>setTimeout(r,0));
let entered=false;const JOIN=/^#join=([a-z0-9]{4,8})$/;
function byLink(c){try{history.replaceState(null,'',location.pathname+location.search)}catch(e){}$('worldp').hidden=true;openTeam();const t=setInterval(()=>{if(!net.lobby||mode==='load')return;clearInterval(t);if(!net.room)openParty(c)},200)}
addEventListener('hashchange',()=>{const j=JOIN.exec(location.hash);if(!j||!entered)return;if(net.room){if(net.code===j[1])return;closeParty('ننتقل إلى الفريق الآخر.').then(()=>byLink(j[1]));return}if(mode==='play'||mode==='bag')pause();byLink(j[1])});
async function start(d){
  mode='load';$('load').hidden=$('loadt').hidden=false;$('btns').hidden=true;if(REAL.on&&!REAL.ready){const t0=$('loadt').textContent,b0=$('load').firstChild;try{await REAL.load(k=>{b0.style.width=k*100+'%';$('loadt').textContent='ننزّل الشكل الواقعي… '+Math.round(k*100)+'%'});fx.fresh=true}catch(e){console.error(e);REAL.pick('blocks');return}$('loadt').textContent=t0}
  mobs.forEach(m=>scene.remove(m.g));mobs=[];shots.forEach(q=>scene.remove(q.g));shots=[];lights.clear();dirty.clear();
  const bar=$('load').firstChild;bar.style.width='5%';await wait();
  if(d)d=grown(d);S=d?{...fresh(d.seed),...d}:{...fresh(Math.random()*1e6|0),mp:2};S.mods=okMods(S.mods);wed=[new Map(d?d.edits:[]),...WN.slice(1).map((_,i)=>new Map(d&&d.ew&&d.ew[i]||[]))];delete S.edits;delete S.ew;regrow();
  if(has('armor')&&!S.wear.chest&&!S.done.wear)S.wear.chest='armor';if(has('cloak')&&!S.wear.back&&!S.done.wear)S.wear.back='cloak';
  if(S.beat[1]&&!has('fireheart'))give('fireheart',1,1);if(S.beat[2]&&!has('iceheart'))give('iceheart',1,1);if(S.beat[3]&&!S.pet&&!S.egg&&!has('egg'))give('egg',1,1);boss=null;ride=false;
  await enter(0,bar);
  ui=1;shown='';mode='menu';$('load').hidden=$('loadt').hidden=true;$('btns').hidden=false;$('go').textContent=d?'أكمل اللعب':'ابدأ اللعب';if(d&&worlds.length>1)$('sub').textContent=worlds.find(w=>w.id===cur)?.n||'';if(!entered){entered=true;const j=JOIN.exec(location.hash);if(j)byLink(j[1]);else if(!window.NOINTRO&&!net.room)openWorlds()}
}
async function enter(from,bar){
  realLook(modOn('real'));pull=null;makePal();
  mobs.forEach(m=>scene.remove(m.g));mobs=[];letGo();clearFx();boss=null;lights.clear();dirty.clear();edits=wed[S.w];const step=async p=>{if(bar)bar.style.width=p+'%';await wait()};
  if(bar)await step(8);WN[0]=S.mp===2?'أرض النهار':'جزر النهار';generate(S.seed,S.w,S.kp=okKp(S.kp),S.mp);if(bar)await step(14);for(const i of[...beds.keys()])setBed(i,0);if(S.w===0)S.seedN=seedSpots.length;restT=0;if(S.w&&S.beat[S.w]&&arena)portals.push({x:arena.x,y:arena.y,z:arena.z,to:0});
  for(const[i,c]of edits)cells[i]=c;allTops();if(bar)await step(20);for(let i=0;i<N;i++)hmap[i]=Math.min(255,tops[i]*5);htex.needsUpdate=ltex.needsUpdate=true;
  for(const[i,c]of edits)if(MODEL(c))setBed(i,c);const every=(c,f)=>{for(let i=cells.indexOf(c,N);i>=0;i=cells.indexOf(c,i+1))f(i)};if(REAL.on)for(let c=1;c<B.length;c++)if(REAL.isThing(c))every(c,i=>setBed(i,c));
  for(const c of[12,22,40])every(c,i=>{const y=i/N|0,r=i%N,x=r%W,z=r/W|0;lights.set(i,[cx(x,z),y*H+H/2,cz(z)])});
  const g0=from&&portals.find(p=>p.to===from);if(S.back){const[a,b]=S.back;delete S.back;if(!S.w&&!S.p&&a>2&&b>2&&a<W-3&&b<D-3)S.p=[cx(a,b),Math.max(landTop(a,b)*H,SEAY)+.1,cz(b)]}fly=false;S.p=S.p||(g0?[g0.x,g0.y,g0.z+2]:[...spawn]);P.set(...S.p);P.y+=.02;peak=P.y;vel.set(0,0,0);if(S.w&&!bar)S.yaw=0;yaw=S.yaw;pitch=bar?S.pitch:-.05;
  const Q=WK[S.w];sea.visible=S.w!==3&&S.w!==SPACE;seaU.ca.value.set(...(Q?Q.a:realOn?[.2,.46,.46]:[.33,.87,.82]));seaU.cb.value.set(...(Q?Q.b:realOn?[.02,.15,.25]:[.04,.5,.66]));seaU.cf.value.set(...(S.w===1?[1,.9,.45]:[1,1,1]));
  await step(25);for(const i of[...live])dropChunk(i);queueLand(P.x,P.z);for(let n=line.length,k=0;line.length;k++){buildChunk(line.pop()[1]);if(k%8===7)await step(25+k/n*75)}
  buildGates();makePet();makeEgg();view3=!!S.tp;shield=0;fx.fresh=true;
  buildDrops();buildPlants();queuePlants(P.x,P.z);layPlants(1e9);buildSeeds();if(!guest())for(let i=0;i<30;i++){const a=Math.random()*6.3,r=4+Math.random()*26;if(mobs.length<10)spawnMob(S.w===SPACE?'moony':S.w?'puff':['horse','cow','sheep','puff'][mobs.length%4],P.x+Math.cos(a)*r,P.z+Math.sin(a)*r)}homeHorse();modeArrive();
}
// ---------- Loop ----------
// ---------- Floating motes and halos round lamps ----------
const MOTES=260,motes=(()=>{const g=new THREE.BufferGeometry(),p=new Float32Array(MOTES*3);for(let i=0;i<p.length;i++)p[i]=Math.random()*26;g.setAttribute('position',new THREE.BufferAttribute(p,3));const m=new THREE.Points(g,new THREE.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{o:{value:new V3},t:{value:0},v:{value:new V3},c:{value:new THREE.Color},k:{value:0},s:{value:1},gl:{value:0}},vertexShader:'uniform vec3 o,v;uniform float t,s,gl;varying float a;void main(){vec3 q=position+v*t+vec3(sin(t*.8+position.y),sin(t*.6+position.x)*.4,cos(t*.7+position.z))*.6;q=mod(q-o,26.)-13.+o;vec4 m=viewMatrix*vec4(q,1.);float d=-m.z;a=smoothstep(13.,8.,length(q-o))*smoothstep(.4,1.4,d)*mix(1.,.35+.65*max(0.,sin(t*2.+position.x*9.)),gl);gl_Position=projectionMatrix*m;gl_PointSize=s*(.6+.4*fract(position.x*7.))/max(d,.1);}',fragmentShader:'uniform vec3 c;uniform float k;varying float a;void main(){float r=length(gl_PointCoord-.5);gl_FragColor=vec4(c,smoothstep(.5,.12,r)*a*k);\n#include <tonemapping_fragment>\n}'}));m.frustumCulled=false;scene.add(m);return m})();
function stepMotes(dt){const u=motes.material.uniforms,h=innerHeight*pr;u.o.value.copy(cam.position);u.t.value=still?0:clock;const w=S.w,[c,k,s,v,g]=realOn&&!w?['#fff6dc',.3*(1-night),.03,[.2,.05,.1],0]:w===1?['#ffb04a',.95,.05,[.3,1.3,.1],1]:w===2?['#ffffff',.9,.055,[.8,-1.5,.3],0]:w===3?['#fff0b8',.8,.045,[1.2,.1,.2],1]:w===4?['#ffd9a0',.6,.04,[.5,.3,0],0]:night>.5&&!modeW(w)?['#d9ff8a',.95*night,.075,[.15,.05,.1],1]:['#ffc4d6',.75*(1-night),.05,[.7,-.45,.35],0];u.c.value.set(c);u.k.value=mode==='play'&&cam.position.y>SEAY?k:0;u.s.value=s*h;u.v.value.set(...v);u.gl.value=g;motes.visible=u.k.value>.02;motes.geometry.setDrawRange(0,[80,160,MOTES][gq]);
  hT-=dt;if(hT<0){hT=.5;const a=[...lights.values()].map(p=>[(p[0]-P.x)**2+(p[2]-P.z)**2,p]).sort((x,y)=>x[0]-y[0]).slice(0,HN),q=halos.geometry.attributes.position;a.forEach((o,i)=>q.setXYZ(i,...o[1]));q.needsUpdate=true;halos.geometry.setDrawRange(0,a.length)}halos.material.size=1.9;halos.material.opacity=(S.w?.3:.08+night*.42)*(still?1:1+Math.sin(clock*5)*.05);halos.visible=halos.geometry.drawRange.count>0}
let hT=0,seeT=0;const HN=48,halos=(()=>{const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,2,32,32,32);r.addColorStop(0,'rgba(255,214,140,1)');r.addColorStop(.35,'rgba(255,176,80,.4)');r.addColorStop(1,'rgba(255,150,60,0)');g.fillStyle=r;g.fillRect(0,0,64,64);const b=new THREE.BufferGeometry();b.setAttribute('position',new THREE.BufferAttribute(new Float32Array(HN*3),3));b.setDrawRange(0,0);const m=new THREE.Points(b,new THREE.PointsMaterial({map:new THREE.CanvasTexture(c),size:1.9,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,fog:false}));m.frustumCulled=false;scene.add(m);return m})();
// ---------- Quality ----------
const fx=makeFx({ren,scene,cam,sea,sky,skyU,seaU,still,hide:()=>[outline,...lawn,...plants,motes,halos,...[...net.mates.values()].map(m=>m.tag).filter(Boolean)],heroOn:v=>{const o=hero.g.visible;hero.g.visible=mode==='play'&&!ride||o?v||o&&view3:o;return o}});fx.speed=look0.s!==0;fx.lite=!strong;
function setLook(n){gq=n;rs=1;calm=3;const m=gq>1?rich:plain;if(mats[0]!==m){mats[0]=m;for(const c of chunks)if(c&&c[0]&&!REAL.on)c[0].material=m}handKey=heroHeld='?';sun.castShadow=true;{const c=sun.shadow.camera,v=SPAN[gq];c.left=c.bottom=-v;c.right=c.top=v;c.updateProjectionMatrix()}const z=gq>1&&strong?2048:gq>1?1536:1024;if(sun.shadow.mapSize.x!==z){sun.shadow.mapSize.set(z,z);if(sun.shadow.map){sun.shadow.map.dispose();sun.shadow.map=null}}ren.setPixelRatio(pr=ratio()*rs);fx.set(gq);size();if(S&&mode!=='load')buildLawn();lookUi()}
function lookUi(){document.querySelectorAll('#gq button').forEach((b,i)=>b.setAttribute('aria-pressed',String((pick===null?3:pick)===i)));$('spd').setAttribute('aria-pressed',String(fx.speed));$('spd').textContent=fx.speed?'يعمل':'متوقف'}
const keepLook=()=>{try{localStorage.setItem('sudasia-look',JSON.stringify({k:pick,s:fx.speed?1:0,m:mvol,c:lv,g:gpu}))}catch(e){}};
if(REAL.can){const d=document.createElement('div');d.className='opt';d.innerHTML='<b>شكل العالم</b><span><button>مكعبات</button><button>واقعي</button></span>';$('gq').closest('.opt').before(d);d.querySelectorAll('button').forEach((b,i)=>{b.id=i?'styR':'styB';b.className=(i===1)===REAL.on?'on':'';b.setAttribute('aria-pressed',(i===1)===REAL.on);b.onclick=()=>{if((i===1)===REAL.on)return;save();REAL.pick(i?'real':'blocks')}});if(REAL.on){const c=document.createElement('div');c.className='opt';c.innerHTML='<b>من صنع المجسمات</b><span><button id=madeB>الأسماء</button></span>';d.after(c);c.querySelector('button').onclick=()=>REAL.credits()}}
document.querySelectorAll('#gq button').forEach((b,i)=>b.onclick=()=>{pick=i>2?null:i;tried=null;capped=false;if(pick===null){lv=coarse?2:strong?0:feeble?START:1;level(lv)}else{setLook(pick);ease()}keepLook()});$('spd').onclick=()=>{fx.speed=!fx.speed;lookUi();keepLook()};
$('qv').parentNode.hidden=!canQuick;$('qv').textContent=quick?'يعمل':'متوقف';$('qv').setAttribute('aria-pressed',String(quick));$('qv').onclick=()=>{try{quick?localStorage.setItem('sudasia-slowview','1'):localStorage.setItem('sudasia-slowview','0')}catch(e){}if(!net.room)save();$('qv').textContent='نعيد فتح اللعبة…';setTimeout(()=>location.reload(),300)};
// every player picks the voices on their own device
function drawVox(){$('voxl').replaceChildren(...Object.keys(VOICE.NAME).filter(k=>VOICE.T.say[k]&&(KIND[k]||k==='pal'||k==='mad')).map(k=>{const d=document.createElement('div'),h=document.createElement('b'),q=document.createElement('p'),r=document.createElement('div'),L=Object.keys(VOICE.T.say[k]);d.className='vox';h.textContent=VOICE.NAME[k];r.className='pick';let n=0;const hear=()=>{const l=L[k==='mad'&&!n?1:n%L.length];n++;q.textContent='«'+VOICE.text(k,l)+'»';audio();VOICE.speak(ac,out,k,l)};q.textContent='«'+VOICE.text(k,L[k==='mad'?1:0])+'»';
  r.append(...VOICE.T.names[k].map((t,i)=>{const b=document.createElement('button');b.textContent=t;b.setAttribute('aria-pressed',String(VOICE.of(k)===i+1));b.onclick=()=>{VOICE.set(k,i+1);n=0;[...r.children].forEach((o,j)=>o.setAttribute('aria-pressed',String(j===i)));hear()};return b}));const a=document.createElement('button');a.textContent='اسمع جملة أخرى';a.onclick=hear;d.append(h,q,r,a);return d}))}
$('voxo').onclick=()=>{drawVox();$('voxv').value=Math.round(VOICE.vol*100);$('voxp').hidden=false};$('voxx').onclick=()=>{$('voxp').hidden=true;VOICE.stop()};$('voxv').oninput=()=>{VOICE.vol=$('voxv').value/100};
const volUi=()=>{$('mvs').value=Math.round(mvol*100);$('mmu').textContent=mvol?'إيقاف':'تشغيل';if(mus)mus.gain.value=mvol};let mlast=.6;$('mvs').oninput=()=>{mvol=$('mvs').value/100;volUi()};$('mvs').onchange=keepLook;$('mmu').onclick=()=>{if(mvol){mlast=mvol;mvol=0}else mvol=mlast||.6;volUi();keepLook()};volUi();
function size(){const w=innerWidth,h=innerHeight;ren.setPixelRatio(pr=ratio()*rs);ren.setSize(w,h,false);cam.aspect=w/h;cam.updateProjectionMatrix();fx.fit()}addEventListener('resize',size);addEventListener('orientationchange',()=>setTimeout(size,300));
let last=performance.now(),saveT=0,slow=0,frames=0,low=0,high=0,tried=null,capped=false,proof=false;
// Automatic quality: fewer effects first, a softer picture only at the very end.
// If a step down does not make it faster, the browser itself is holding the speed (battery saver), so go back to the clear picture.
function level(n){const g=Math.max(0,2-n);if(gq!==g)setLook(g);rs=[1,1,1,.85,.72,.55][n];sun.castShadow=n<4;calm=2;size();ease()}
// the realistic look also draws fewer plants when the computer is slow
function ease(){fx.dim=REAL.on&&(pick===null?lv>2:!gq&&rs<1);if(REAL.on)REAL.ease(pick===null?[1,.85,.75,.6,.5,.4][lv]:gq?1:rs<1?.5:.75)}
function pace(raw){
  if(document.hidden||raw>.4)return;if(calm>0){calm-=raw;frames=slow=0;return}
  frames++;slow+=raw;if(slow<1.5)return;const fps=frames/slow;$('fpsv').textContent='السرعة: '+Math.round(fps)+' صورة في الثانية'+(gpu?' · '+gpu.replace(/^ANGLE \([^,]*, |\(0x.*$|Direct3D.*$/g,'').trim():'');frames=slow=0;if(Math.abs(ratio()*rs-pr)>.01)size();if(capped)return;
  if(proof){proof=false;if(fps<54&&pick===null&&lv===0){level(lv=1);keepLook();return}}
  if(tried){const t=tried;tried=null;if(fps<t.fps*1.1&&t.fps>27&&pick===null&&!t.two&&lv<4){tried={fps:t.fps,lv:t.lv,two:1};level(lv=Math.min(4,lv+2));return}if(fps<t.fps*1.1&&t.fps>27){capped=true;if(pick===null)level(lv=Math.max(1,t.lv));else{rs=1;size();ease()}keepLook();return}keepLook()}
  if(fps<48){high=0;if(++low<2&&fps>40)return;low=0;if(pick===null?lv<5:rs===1){tried={fps,lv};if(pick===null)level(lv=Math.min(5,lv+(fps<30?2:1)));else{rs=.85;calm=2;size();ease()}}}
  else{low=0;if(pick===null&&lv===1&&!rose&&!coarse&&fps>57&&++high>4){high=0;rose=proof=true;level(lv=0);keepLook()}}
}
// a slow computer draws fewer frames, but time in the game must not slow down: the missed moments are played without drawing them
function catchUp(dt){clock+=dt;S.time+=dt/DAY;movePlayer(dt);seaGuard();cool=Math.max(0,cool-dt);gunT=Math.max(0,gunT-dt);stepMobs(dt);stepShots(dt);stepWaves(dt);stepShield(dt);stepPet(dt);stepPal(dt);stepRope(dt);stepHoss(dt);stepDrops(dt);stepDis(dt);stepIceWay(dt);stepModes(dt);if(btn===1){aim();dig(dt)}eyeOff*=Math.exp(-dt*12)}
// "العرض السريع" makes some computers stop for a whole second now and then. If that keeps happening, turn it off by itself.
// A stop counts only when the game's own work was short, so loading land or models does not count.
let gapN=0,gapT=0,workT=0,onBat=false,batSaid=false,slowT0=0;
function watchGaps(raw){if(mode!=='play'||document.hidden||!document.hasFocus()){slowT0=0;return}
  if(onBat&&!batSaid){slowT0=raw>.024?slowT0+raw:Math.max(0,slowT0-raw);if(slowT0>12){batSaid=true;log('الكمبيوتر على البطارية فتبطؤ اللعبة. وصّل الشاحن لتصير أسرع.')}}
  if(!quick)return;gapT+=raw;if(gapT>60){gapT=0;gapN=0}if(raw>.28&&raw<1.3&&workT<raw*300&&++gapN===5){try{localStorage.setItem('sudasia-slowview',onBat?'b':'1')}catch(e){}save();log('حدّث الصفحة لتصير اللعبة أسرع.')}}
// On battery Windows slows the processor and the card down. The game then starts lighter, and looks again when the charger is in.
const battery=async()=>{try{const b=await Promise.race([navigator.getBattery(),new Promise(r=>setTimeout(r,400))]);if(!b)return;const set=e=>{onBat=!b.charging;if(onBat&&pick===null&&lv<1)level(lv=1);if(onBat)rose=true;else if(e)rose=false};set();b.addEventListener('chargingchange',set);
  // measured on a Windows laptop: on battery the fast view stops for a third of a second again and again, with the charger it is the smooth one
  const v=localStorage.getItem('sudasia-slowview');if(canQuick&&(onBat?v===null:v==='b')&&!sessionStorage.getItem('sudasia-view')){sessionStorage.setItem('sudasia-view','1');onBat?localStorage.setItem('sudasia-slowview','b'):localStorage.removeItem('sudasia-slowview');location.reload();return new Promise(()=>{})}}catch(e){}};
// Laptops with two graphics cards often give the browser the weak one. The page cannot change that, so it says how to.
const weakCard=/Windows/.test(navigator.userAgent)&&!strong&&/Intel|Radeon\(TM\) Graphics|Vega/i.test(gpu);$('gpuh').hidden=!weakCard;
let rose=look0.c>0;
setLook(gq);if(pick===null)level(lv);else ease();
function frame(now){requestAnimationFrame(frame);const a=performance.now();tick(now);workT=performance.now()-a}
function tick(now){
  const raw=(now-last)/1000;last=now;watchGaps(raw);let dt=Math.min(.25,Math.max(0,raw));if(S&&mode==='play'&&dt>.05){const n=Math.ceil(dt/.05);dt/=n;for(let i=1;i<n&&mode==='play';i++)catchUp(dt)}else dt=Math.min(.05,dt);clock+=dt;if(!S||mode==='load'||mode==='travel')return;
  if(mode==='play'){
    movePlayer(dt);seaGuard();cool=Math.max(0,cool-dt);gunT=Math.max(0,gunT-dt);
    for(let i=S.grow.length;i--;){const g=S.grow[i];g[1]-=dt;if(g[1]<=0&&S.w)g[1]=1;else if(g[1]<=0){const y=g[0]/N|0,r=g[0]%N;S.grow.splice(i,1);if(cells[g[0]]===20)setCell(r%W,y,r/W|0,19)}}
    seeds.forEach((s,i)=>{if(s.visible&&s.position.distanceToSquared(tmp.set(P.x,P.y+.8,P.z))<2.6){s.visible=false;S.got.push(i);ev('e',i);ui=1;S.hp=HM();burst(s.position.x,s.position.y,s.position.z,['#ffe27a','#ffffff'],30,6);[523,659,784,1046].forEach((f,j)=>tone(f,.6,.14,'triangle',f,j*.1));log(wings()?'جمعت كل البذور! صارت لك أجنحة!':'وجدت بذرة ضوء!');save()}});
    saveT+=dt;if(saveT>8){saveT=0;save()}
    pace(raw);
  }
  if(mode==='play'){stepMobs(dt);stepShots(dt);stepWaves(dt);checkBoss();stepShield(dt);stepPet(dt);stepEgg(dt);stepPal(dt);stepVoice(dt);sing(dt);foeBar(dt);stepGates(dt)}
  else if(party()&&net.mates.size){stepMobs(dt);stepShots(dt);stepWaves(dt);checkBoss()}
  if(net.room)drawMates(dt);
  for(const g of beds.values())g.userData.step?.(dt);spinLight(dt);stepRope(dt);stepHoss(dt);stepDrops(dt);stepDis(dt);stepIceWay(dt);stepSpace(dt);stepModes(dt);if(mode==='play'){stepDinos(dt);stepScary(dt)}else if(party())stepDinos(dt);
  if(mode!=='load')music(dt);
  seeds.forEach((s,i)=>{s.children[0].rotation.y=clock*1.5;s.children[0].position.y=Math.sin(clock*2+i)*.12});
  eyeOff*=Math.exp(-dt*12);
  if(mode==='menu'&&!everLocked&&!drag){const a=still?.6:.6+clock*.035,X0=cx(W/2,0),Z0=cz(D/2),far=S.p&&Math.hypot(P.x-X0,P.z-Z0)>70,X=far?P.x:X0,Z=far?P.z:Z0,Y=far?P.y+22:S.w===3?42:31;cam.position.set(X+Math.cos(a)*62,Y,Z+Math.sin(a)*62);{const[q,w]=toCell(cam.position.x,cam.position.z);if(far&&q>0&&w>0&&q<W&&w<D)cam.position.y=Math.max(Y,tops[q+w*W]*H+5)}tmp.set(X,far?P.y:S.w===3?20:9,Z);cam.lookAt(tmp);cam.translateX(-15);cam.position.y=Math.max(cam.position.y,20)}
  else{const dx=hoss&&carOf(hoss.look)?CARS[carOf(hoss.look)].dx:0;cam.position.set(P.x-Math.cos(yaw)*dx,P.y+eye+(ride?petSize()*1.62:hoss?hoss.lift:0)+eyeOff+(ground&&!still&&!dx?Math.abs(Math.sin(bob*.5))*.035:0),P.z+Math.sin(yaw)*dx);cam.rotation.set(pitch,yaw,0,'YXZ');if(REAL.on){cam.position.y+=foot9=REAL.feet(dt,P,ground&&!swim&&!ride&&!crew&&!onBoat())}if(REAL.on&&ride&&!view3){const z=petSize();cam.position.y-=z*.7;cam.position.x+=Math.sin(yaw)*z*.55;cam.position.z+=Math.cos(yaw)*z*.55}eyeAt.copy(cam.position);if(view3)camBack()}
  if(shakeK>.01&&!still){cam.position.x+=(Math.random()-.5)*shakeK*.22;cam.position.y+=(Math.random()-.5)*shakeK*.22}
  cam.updateMatrixWorld();
  daylight(dt);lampLights(dt);stepHand(dt);canopy.visible=!!glide&&mode==='play'&&!view3&&!HC();drawFlaps();drawHero(dt);
  if(mode==='play'){aim();dig(dt);if(btn===2&&cool<=0&&I[S.bar[S.sel]]?.block&&ray.hit&&ray.hit[3]!==21&&ray.hit[3]!==22&&!MODEL(ray.hit[3])&&I[S.bar[S.sel]].block<33)use();dial(dt)}else outline.visible=false;
  if(S&&S.news&&mode==='play'){delete S.news;log('كبرت الخريطة كثيرًا!');log('البوابات الآن متباعدة، وبينها شوارع للسيارات.');log(touch?'افتح الخريطة لتراها.':'اضغط G لتفتح الخريطة وتراها.')}
  if(hdirty){hdirty=false;if(hdots.size>60)htex.needsUpdate=true;else for(const i of hdots){hdot.image.data[0]=hmap[i];ren.copyTextureToTexture(tv2d.set(i%W,i/W|0),hdot,htex)}hdots.clear()}if(dirty.size){for(const i of dirty)if(live.has(i))buildChunk(i);dirty.clear()}if(line.length)layLand(gq?3:2);else if(patchLine.length)layPlants(2);
  const m=tmpM;for(let i=0;i<160;i++){const b=bit[i];if(b.l>0){b.l-=dt;b.v.y-=dt*9;b.p.addScaledVector(b.v,dt);const s=clamp(b.l*3);m.makeScale(s,s,s).setPosition(b.p)}else m.copy(ZERO);bits.setMatrixAt(i,m)}bits.instanceMatrix.needsUpdate=true;
  if((seeT-=dt)<0){seeT=.3;seeNear()}
  if(REAL.on&&S)REAL.live(dt,{lamps,mobs,KIND,hoss,car:hoss&&!!carOf(hoss.look),pet:pet0,petS:pet0?petSize():0,ride,pal,hero,swing,sit:ride||!!hoss,view3,mates:net.room?net.mates.values():null,cloak:k=>!!k&&base(k)==='cloak',wear:S.wear,cape:HC(),hue:k=>base(k)==='armor'?'#5fa8f5':WCOL[I[k].set]||'#ffffff'});bendJoints(dt);stepMotes(dt);stepRain(dt);draw();{const sp=Math.hypot(vel.x,vel.y*(ride||glide?1:.6),vel.z),d=skyU.du.value;fx.render(dt,{play:mode==='play'&&!view3||mode==='play'&&ride,world:true,t:clock,speed:ride||hoss?clamp((sp-6)/9):clamp((sp-5.6)/(sp>9?6:4.5)),windy:sp>6.5,under:wet(cam.position.x,cam.position.y,cam.position.z),sea:waterNear,noMask:()=>[...gates.map(g=>g.o),...seeds,bits,...(REAL.on?REAL.soft():[])],rays:S.w===1?.16:S.w===2?.2:S.w?.26:mix(.17+d*.5,.13,night)});if(REAL.on)REAL.post(fx)}
  window.MIKE?.frame();
}
const tmp=new V3(),tmpM=new THREE.Matrix4();
window.sudasia={callShip,hideFlag,raceFlag,onBoat,letGo,goMode,callSub,travel9:goMode,startRace,startHunt,digX,mo,modeInfoOf:()=>modeInfo,boatFire,boatLeave,boardNear,RACE,get race(){return race},get raceMe(){return raceMe},get hunt(){return hunt},get huntMe(){return huntMe},get shape(){return shape},get crew(){return crew},get pearls(){return pearls},set bYaw(v){bYaw=v},get bYaw(){return bYaw},hull,makeMob,bossWon,faint,stepVoice,palSay,useBoat,boatOn,seaGuard,checkBoss,openGarage,addMine,ownId,get adding(){return addN},chunks,live,cam,ren,scene,sun,hemi,seaU,skyU,fx,away,prot,brand,leaderGone,seek,get cur(){return cur},save,DINO,KIND,CALM,HUNT,jawIn,jawHit,get jaw(){return jaw},saddleOff,view(v){view3=S.tp=v},CARS,carRig,carPic,openGarage,closeGarage,drawGarage,carKey,carHue,toPaint,anger,mood,get shad(){return shad},stepScary,openLap,lapDo,get inv(){return invT},touchShad,get streams(){return[live.size,line.length,patchLive.size,ren.info.memory.geometries,ren.info.render.triangles]},streamTest(){queueLand(P.x,P.z);const n=line.length;let m=0;while(line.length){const t=performance.now();layLand(0);m=Math.max(m,performance.now()-t)}queuePlants(P.x,P.z);while(patchLine.length){const t=performance.now();layPlants(0);m=Math.max(m,performance.now()-t)}return[n,m]},callDis,get dis(){return dis},openSay,openMap,launch,iceHeart,get balls(){return balls},get says(){return says},hatchDino,MODS,DO,friend,lvl,ask,setMods,realLook,know,openAsk,boom,timber,get myMods(){return myMods},set rain(v){rainOn=v;rainT=99;rainK=v?1:0},get zoomed(){return zoomed},get pal(){return pal},strong,quick,toss,drops,pace,get look3(){return lv+"/"+gq+"/"+pr.toFixed(2)},get lv(){return lv},worldOut,worldIn,I,openChest,openFlower,toChest,fromChest,stopLight,breakCell,swingDoor,powersOf,charm,shut,get bloom(){return bloom},get chestI(){return chestI},drop:()=>{ui=1;draw()},net,openParty,closeParty,invite,answer,get marks(){return marks},grown,get rest(){return restT},checkBoss,get friends(){return friends},set nick(v){nick=v},setMob(k,x,z){return spawnMob(k,x,z)},whistle,tend,scare,saddleUp,get hoss(){return hoss},beds,wet,get stars(){return starOre},cam,look2:()=>aim(),sim(sec){for(let i=0;i<sec*40&&mode==='play';i++){const dt=.025;clock+=dt;movePlayer(dt);seaGuard();cool=Math.max(0,cool-dt);stepMobs(dt);stepShots(dt);stepWaves(dt);stepShield(dt);stepPet(dt);stepEgg(dt);stepHoss(dt);stepPal(dt);stepDis(dt);stepIceWay(dt);stepDinos(dt);stepModes(dt)}},get power(){return power},get shield(){return shield},set rt(v){btn=v},set v3(v){S.tp=view3=v},shoot,dress,guard,fireHeart,iceHeart,placeEgg,rayEgg,travel,makePet,feed,mount,enter,get boss(){return boss},get arena(){return arena},get gates(){return gates},get ride(){return ride},get pet(){return pet0},harm,wound,vanish,get shots(){return shots},get S(){return S},P,vel,get mobs(){return mobs},give,setCell,spawnMob,keys,get mode(){return mode},set mode(v){mode=v},ray,look:(a,b)=>{yaw=a;pitch=b},use,strike,play,openBag,near,set btn(v){btn=v},info:ren.info,openWorlds,makeWorld,get worlds(){return worlds},get fly(){return fly},tapSky,get mus(){return[ac,mus,song]},fx,setLook:n=>{pick=n;setLook(n)},joints,get gq(){return gq},get lawn(){return lawn},lights,save,get ground(){return ground}};
const T0=performance.now(),intro=$('intro');let introT=0;
function endIntro(){if(introT||!intro)return;introT=1;intro.classList.add('out');setTimeout(()=>intro.remove(),700)}
if(window.NOINTRO)intro.remove();else{let skip=false;const go=()=>{skip=true};intro.addEventListener('pointerup',go);addEventListener('keydown',go,{once:true});const w=setInterval(()=>{if(mode!=='load'&&(skip||performance.now()-T0>6200)){clearInterval(w);endIntro()}else if(performance.now()-T0>6200)intro.classList.add('wait')},120)}
window.MIKE?.begin({net,log,cv,play,pause,openTeam,drawTeam,mode:()=>mode,touch:()=>touch,audio:()=>{audio();return[ac,out]}});
new Promise(r=>window.NOINTRO?r():requestAnimationFrame(()=>setTimeout(r,80))).then(battery).then(()=>start(readSave())).catch(e=>{$('loadt').textContent='حدث خطأ أثناء تجهيز العالم. حدّث الصفحة.';console.error(e)});
requestAnimationFrame(frame);
}
