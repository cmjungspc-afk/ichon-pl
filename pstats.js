/* 접속 로그 화면 — 네 앱 공용 (관리자 비밀번호)
   PStats.open()  : 어느 앱에서든 전체 화면으로 열기
   PStats.mount(el): 손익봇 접속 로그 탭 안에 그리기
   PStats.addButton(): 각 앱의 소리 버튼 옆에 '접속 로그' 버튼 달기 */
(function(){
  if(window.PStats)return;
  var PWH='6fce82dc47170ed88072a8cb1f2063250675ec40b58cb4e3d4308fe776723c72';
  var APPS=[['ichon-bot','이촌봇','#c6f432'],['ichon-schedule','스케쥴표','#4f9dff'],['card-proof','법카증빙','#2fd2ff'],['ichon-pl','손익봇','#ffd43b']];
  var ST={days:14,rows:[],devs:[],live:{},liveDev:{},err:'',unsub:null,re:null,el:null,edit:null};
  var $=function(s,r){return (r||document).querySelector(s)};
  var esc=function(s){return String(s==null?'':s).replace(/[&<>"']/g,function(c){return{'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
  var pad=function(n){return String(n).padStart(2,'0')};
  var dk=function(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())};
  var skipOn=function(){try{return localStorage.getItem('ptrack_skip')==='1'}catch(e){return false}};
  var unl=function(){try{return sessionStorage.getItem('pstat_unl')==='1'||sessionStorage.getItem('plbot_unl')==='1'}catch(e){return false}};
  var snd=function(k){try{window.__SFX2&&window.__SFX2[k]&&window.__SFX2[k]()}catch(e){}};
  var GAL={'S938':'갤럭시 S25 울트라','S936':'갤럭시 S25+','S931':'갤럭시 S25','S928':'갤럭시 S24 울트라','S926':'갤럭시 S24+','S921':'갤럭시 S24','S918':'갤럭시 S23 울트라','S916':'갤럭시 S23+','S911':'갤럭시 S23','S908':'갤럭시 S22 울트라','S906':'갤럭시 S22+','S901':'갤럭시 S22','G998':'갤럭시 S21 울트라','G991':'갤럭시 S21','N986':'갤럭시 노트20 울트라','F966':'갤럭시 Z 폴드7','F766':'갤럭시 Z 플립7','F956':'갤럭시 Z 폴드6','F741':'갤럭시 Z 플립6','F946':'갤럭시 Z 폴드5','F731':'갤럭시 Z 플립5','F936':'갤럭시 Z 폴드4','F721':'갤럭시 Z 플립4','A566':'갤럭시 A56','A556':'갤럭시 A55','A546':'갤럭시 A54','A356':'갤럭시 A35','A346':'갤럭시 A34','A256':'갤럭시 A25','A165':'갤럭시 A16','S721':'갤럭시 S24 FE','S711':'갤럭시 S23 FE','X':'갤럭시 탭'};
  function modelName(m){if(!m)return '';var k=(m.match(/SM-([A-Z]\d{3})/)||[])[1];if(k&&GAL[k])return GAL[k];if(/SM-X/.test(m))return '갤럭시 탭';return m}
  function ago(ts){if(!ts)return '';var t=ts.toMillis?ts.toMillis():+ts,s=(Date.now()-t)/1000;if(s<90)return '방금';if(s<3600)return Math.round(s/60)+'분 전';if(s<86400)return Math.round(s/3600)+'시간 전';return Math.round(s/86400)+'일 전'}
  async function sha(t){var b=await crypto.subtle.digest('SHA-256',new TextEncoder().encode(t));return Array.prototype.map.call(new Uint8Array(b),function(x){return x.toString(16).padStart(2,'0')}).join('')}

  /* ---------- 스타일 ---------- */
  var css='.pst{--pb:#14171c;--pl:rgba(255,255,255,.1);--pt:#e8eaee;--pm:#8b93a0;--pg:#c6f432;color:var(--pt);font:14px/1.45 "Pretendard Variable",Pretendard,system-ui,-apple-system,"Apple SD Gothic Neo",sans-serif;text-align:left}'+
  '.pst *{box-sizing:border-box}.pst h2{margin:0;font-size:19px;letter-spacing:-.01em;color:var(--pt)}.pst h3{margin:0 0 10px;font-size:14px;color:var(--pt)}.pst .sm{font-size:12px;color:var(--pm)}'+
  '.pst .pshd{display:flex;align-items:flex-end;justify-content:space-between;gap:10px;margin-bottom:14px}'+
  '.pst .pslive{display:grid;grid-template-columns:repeat(4,minmax(0,1fr));gap:8px;margin-bottom:16px}'+
  '.pst .lc{border-radius:14px;padding:12px 10px;background:#0b0d10;border:1px solid var(--pl);position:relative;overflow:hidden}'+
  '.pst .lc .n{font-weight:800;font-size:30px;line-height:1;font-family:inherit;font-variant-numeric:tabular-nums}.pst .lc .a{font-size:12px;color:var(--pm);margin-top:6px;font-weight:600}'+
  '.pst .lc .psdot{position:absolute;top:10px;right:10px;width:8px;height:8px;border-radius:50%}.pst .lc .psdot.on{animation:pstd 1.6s ease-out infinite}'+
  '@keyframes pstd{0%{box-shadow:0 0 0 0 currentColor}100%{box-shadow:0 0 0 10px transparent}}'+
  '.pst .pstot{display:flex;align-items:center;gap:10px;margin-bottom:10px;font-size:13px;color:var(--pm)}.pst .pstot b{font-size:22px;color:var(--pt)}'+
  '.pst .pscard{border-radius:14px;background:#0b0d10;border:1px solid var(--pl);padding:14px;margin-bottom:12px}'+
  '.pst table{width:100%;border-collapse:collapse;font-size:13px}.pst td,.pst th{padding:7px 4px;border-bottom:1px solid var(--pl);text-align:right;font-variant-numeric:tabular-nums;color:var(--pt)}'+
  '.pst th{color:var(--pm);font-weight:600;font-size:12px}.pst td:first-child,.pst th:first-child{text-align:left}'+
  '.pst .pslg{display:flex;flex-wrap:wrap;gap:4px 12px;font-size:11.5px;color:var(--pm);margin-top:8px}.pst .pslg i{display:inline-block;width:9px;height:9px;border-radius:3px;margin-right:5px;vertical-align:-1px}'+
  '.pst .pslock{text-align:center;padding:60px 10px}.pst .psbtn{min-height:36px;padding:0 14px;border-radius:999px;border:1px solid var(--pl);background:#1c2027;color:var(--pt);font-weight:700;font-size:13px;font-family:inherit;cursor:pointer}.pst .psbtn.pri{background:var(--pg);color:#0b0d10;border-color:var(--pg)}'+
  '.pst .psseg{display:inline-flex;flex:none;background:#0b0d10;border:1px solid var(--pl);border-radius:999px;padding:3px}.pst .psseg button{white-space:nowrap;border:0;background:transparent;color:var(--pm);font-weight:700;font-size:12px;font-family:inherit;padding:6px 10px;border-radius:999px;cursor:pointer}.pst .psseg button.on{background:#fff;color:#0b0d10}'+
  '.pst .dv{display:grid;gap:8px}.pst .dvr{display:grid;grid-template-columns:auto minmax(0,1fr) auto;gap:10px;align-items:center;padding:10px;border-radius:12px;background:#12151a;border:1px solid var(--pl)}'+
  '.pst .dvi{width:38px;height:38px;border-radius:10px;display:grid;place-items:center;font-size:19px;background:#1c2027;position:relative}.pst .dvi.on::after{content:"";position:absolute;right:-2px;top:-2px;width:10px;height:10px;border-radius:50%;background:#2fbf71;border:2px solid #12151a}'+
  '.pst .dvn{font-weight:800;font-size:14px;display:flex;align-items:center;gap:6px;flex-wrap:wrap}.pst .dvn .me{font-size:10.5px;padding:2px 7px;border-radius:999px;background:rgba(198,244,50,.15);color:var(--pg)}'+
  '.pst .dvn .nm{font-size:10.5px;padding:2px 7px;border-radius:999px;background:rgba(255,255,255,.08);color:var(--pm);font-weight:600}'+
  '.pst .dvs{font-size:11.5px;color:var(--pm);margin-top:2px}.pst .dva{display:flex;gap:4px;flex-wrap:wrap;margin-top:5px}.pst .dva span{font-size:10.5px;padding:2px 6px;border-radius:6px;background:#1c2027;color:var(--pt)}'+
  '.pst .dvt{text-align:right;font-size:11.5px;color:var(--pm);white-space:nowrap}.pst .ed{border:0;background:transparent;color:var(--pm);cursor:pointer;font-size:14px;padding:4px}'+
  '.pst .edf{display:flex;gap:6px;margin-top:6px}.pst .edf input{flex:1;min-width:0;height:34px;border-radius:9px;border:1px solid var(--pl);background:#0b0d10;color:var(--pt);padding:0 10px;font-size:14px;font-family:inherit}'+
  '@media(max-width:520px){.pst .pslive{grid-template-columns:repeat(2,minmax(0,1fr))}}'+
  '#pstx{position:fixed;inset:0;z-index:2147482000;background:#05070a!important;isolation:isolate;overflow:auto;-webkit-overflow-scrolling:touch;padding:max(14px,env(safe-area-inset-top)) 12px 40px}'+
  '#pstx .in{max-width:760px;margin:0 auto}#pstx .x{position:sticky;top:0;float:right;width:40px;height:40px;border-radius:50%;border:1px solid rgba(255,255,255,.15);background:#1c2027;color:#fff;font-size:16px;cursor:pointer;z-index:2}'+
  '.pstm{position:fixed;inset:0;z-index:2147482500;display:grid;place-items:center;background:rgba(0,0,0,.6)}.pstm .bx{width:min(320px,88vw);background:#14171c;border:1px solid rgba(255,255,255,.12);border-radius:18px;padding:22px 18px 16px;text-align:center;color:#e8eaee;font-family:"Pretendard Variable",Pretendard,system-ui,sans-serif}'+
  '.pstm b{display:block;font-size:17px}.pstm p{margin:4px 0 14px;font-size:12.5px;color:#8b93a0}.pstm input{width:100%;height:46px;border-radius:12px;border:1px solid rgba(255,255,255,.15);background:#0b0d10;color:#fff;text-align:center;font-size:20px;letter-spacing:6px}'+
  '.pstm .e{min-height:18px;margin:6px 0 2px;font-size:12px;color:#ff8f8f}.pstm .bb{display:flex;gap:8px;margin-top:6px}.pstm .bb button{flex:1;height:42px;border-radius:12px;border:1px solid rgba(255,255,255,.15);background:transparent;color:#e8eaee;font-weight:700;cursor:pointer}.pstm .bb .ok{background:#c6f432;color:#0b0d10;border-color:#c6f432}'+
  '.pstbtn-x{white-space:nowrap}';
  function injectCss(){if(document.getElementById('pstcss'))return;var s=document.createElement('style');s.id='pstcss';s.textContent=css;document.head.appendChild(s)}

  /* ---------- 비밀번호 ---------- */
  function askPw(then){if(document.querySelector('.pstm'))return;injectCss();var m=document.createElement('div');m.className='pstm';
    m.innerHTML='<div class="bx" role="dialog" aria-label="비밀번호"><b>📡 접속 로그</b><p>관리자 비밀번호를 입력하세요</p><input type="password" inputmode="numeric" autocomplete="off" maxlength="20"><div class="e"></div><div class="bb"><button type="button" class="cn">취소</button><button type="button" class="ok">확인</button></div></div>';
    document.body.appendChild(m);var i=m.querySelector('input');setTimeout(function(){i.focus()},50);
    var close=function(){m.remove()};
    var go=async function(){var v=i.value.replace(/\s+/g,'');if(!v)return;if(await sha('plbot:'+v)===PWH){try{sessionStorage.setItem('pstat_unl','1')}catch(e){}snd('unlock');close();then&&then()}else{snd('wrong');m.querySelector('.e').textContent='비밀번호가 맞지 않아요';i.select()}};
    m.querySelector('.ok').onclick=go;m.querySelector('.cn').onclick=close;i.addEventListener('keydown',function(e){if(e.key==='Enter')go();if(e.key==='Escape')close()});m.addEventListener('click',function(e){if(e.target===m)close()})}

  /* ---------- 데이터 ---------- */
  async function load(){var P=window.__ptrack;if(!P){ST.err='접속 기록 모듈을 못 불러왔어요';return}
    try{var db=await P.ready;var from=new Date();from.setDate(from.getDate()-(ST.days-1));
      var q=await db.collection('pstats').where('day','>=',dk(from)).get();ST.rows=q.docs.map(function(d){return d.data()});
      try{var dq=await db.collection('pdev').orderBy('last','desc').limit(150).get();ST.devs=dq.docs.map(function(d){var x=d.data();x.id=d.id;return x})}catch(e){ST.devs=[];ST.err='기기 목록을 읽지 못했어요 — Firebase 규칙에 pdev를 추가해 주세요'}
      if(!ST.unsub){var sub=function(){var cut=firebase.firestore.Timestamp.fromMillis(Date.now()-100000);
        return db.collection('presence').where('t','>',cut).onSnapshot(function(sn){var L={},D={};sn.forEach(function(d){var x=d.data();L[x.app]=(L[x.app]||0)+1;D[x.dev]=1});ST.live=L;ST.liveDev=D;draw()},function(){ST.err='실시간 접속 정보를 읽지 못했어요 (보안 규칙 확인)';draw()})};
        ST.unsub=sub();ST.re=setInterval(function(){ST.unsub&&ST.unsub();ST.unsub=sub()},60000)}
    }catch(e){ST.err='통계를 읽지 못했어요 — Firebase 보안 규칙을 먼저 넣어 주세요'}}
  function stop(){if(ST.unsub){ST.unsub();ST.unsub=null;clearInterval(ST.re)}}

  /* ---------- 그리기 ---------- */
  function lockView(){ST.el.innerHTML='<div class="pst"><div class="pslock"><div style="font-size:40px">📡</div><h2>접속 로그</h2><p class="sm">관리자만 볼 수 있어요</p><button class="psbtn pri" id="pstUn">🔒 비밀번호 입력</button></div></div>';
    $('#pstUn',ST.el).onclick=function(){askPw(start)}}
  function draw(){var el=ST.el;if(!el)return;if(!unl())return lockView();
    var me=(window.__ptrack||{}).dev,skip=skipOn();
    var days=[];for(var i=ST.days-1;i>=0;i--){var d=new Date();d.setDate(d.getDate()-i);days.push(dk(d))}
    var by={};ST.rows.forEach(function(r0){var r=r0;if(skip&&me&&r0.d&&r0.d[me]!==undefined){var mine=typeof r0.d[me]==='number'?r0.d[me]:1;var dd=Object.assign({},r0.d);delete dd[me];r=Object.assign({},r0,{n:Math.max(0,(r0.n||0)-mine),d:dd})}by[r.app+'|'+r.day]=r});
    var today=dk(new Date()),liveT=APPS.reduce(function(a,x){return a+(ST.live[x[0]]||0)},0);
    var h='<div class="pst"><div class="pshd"><div><h2>📡 접속 로그</h2><div class="sm">기기 기준 · '+new Date().toLocaleTimeString('ko-KR',{hour:'2-digit',minute:'2-digit'})+' 기준</div></div><span class="psseg">'+[7,14,30].map(function(n){return '<button data-sd="'+n+'" class="'+(ST.days===n?'on':'')+'">'+n+'일</button>'}).join('')+'</span></div>';
    if(ST.err)h+='<div class="pscard" style="border-color:#5a4c1e;color:#f2dc8c">'+esc(ST.err)+'</div>';
    h+='<div class="pscard" style="display:flex;align-items:center;gap:10px;padding:10px 12px"><div style="flex:1"><b style="font-size:13.5px">내 접속은 통계에서 빼기</b><div class="sm">이 기기(이 브라우저)에서 연 네 앱 모두 기록하지 않고, 지난 기록도 숫자에서 빼요</div></div><button class="psbtn '+(skip?'pri':'')+'" id="pstSkip">'+(skip?'빼는 중 ✓':'포함 중')+'</button></div>';
    h+='<div class="pstot">지금 접속 중 <b>'+liveT+'</b>명</div><div class="pslive">'+APPS.map(function(a){var v=ST.live[a[0]]||0;return '<div class="lc"><i class="psdot '+(v?'on':'')+'" style="background:'+(v?a[2]:'#3a414c')+';color:'+a[2]+'"></i><div class="n" style="color:'+(v?a[2]:'#8b93a0')+'">'+v+'</div><div class="a">'+a[1]+'</div></div>'}).join('')+'</div>';
    var tRow=function(k){return by[k+'|'+today]||{n:0,d:{},h:{}}};
    h+='<div class="pscard"><h3>오늘 ('+today.slice(5).replace('-','/')+')</h3><table><tr><th>앱</th><th>방문</th><th>기기 수</th></tr>'+APPS.map(function(a){var r=tRow(a[0]);return '<tr><td><i style="display:inline-block;width:8px;height:8px;border-radius:50%;background:'+a[2]+';margin-right:7px"></i>'+a[1]+'</td><td>'+(r.n||0)+'</td><td>'+Object.keys(r.d||{}).length+'</td></tr>'}).join('')+'</table></div>';
    /* 기기 목록 */
    var devs=ST.devs.filter(function(x){return !(skip&&x.id===me)});
    h+='<div class="pscard"><h3>기기 목록 <span class="sm">· 최근 접속 순 · ✏로 별명 붙이기</span></h3><div class="dv">'+(devs.length?devs.map(function(x){
      var ic=x.kind==='PC'?'💻':x.kind==='태블릿'?'📱':'📱',on=ST.liveDev[x.id],mn=modelName(x.model);
      var title=x.name?esc(x.name):esc(mn||((x.os||'')+' '+(x.kind||'')));
      var sub=[x.name&&mn?esc(mn):'',esc(x.os||''),esc(x.br||''),x.pwa?'앱 설치':'브라우저'].filter(Boolean).join(' · ');
      var ap=APPS.map(function(a){var c=(x.apps||{})[a[0]];return c?'<span style="box-shadow:inset 3px 0 0 '+a[2]+'">'+a[1]+' '+c+'</span>':''}).join('');
      var ed=ST.edit===x.id?'<div class="edf"><input id="pstNm" maxlength="20" placeholder="예: 점장 폰" value="'+esc(x.name||'')+'"><button class="psbtn pri" id="pstNmOk">저장</button></div>':'';
      return '<div class="dvr"><div class="dvi '+(on?'on':'')+'">'+ic+'</div><div><div class="dvn">'+title+(x.id===me?' <span class="me">이 기기</span>':'')+(x.name?'':' <span class="nm">별명 없음</span>')+'<button class="ed" data-ed="'+esc(x.id)+'" aria-label="별명 바꾸기">✏</button></div><div class="dvs">'+sub+'</div><div class="dva">'+ap+'</div>'+ed+'</div><div class="dvt">'+(on?'<b style="color:#2fbf71">접속 중</b>':ago(x.last))+'</div></div>'}).join(''):'<div class="sm">아직 기록된 기기가 없어요</div>')+'</div></div>';
    /* 날짜별 */
    var tot=days.map(function(d){return APPS.map(function(a){return (by[a[0]+'|'+d]||{}).n||0})});var mx=Math.max.apply(null,[1].concat(tot.map(function(a){return a.reduce(function(x,y){return x+y},0)})));
    var W=640,H=180,pd=24,bw=(W-pd)/days.length,sv='<svg viewBox="0 0 '+W+' '+(H+22)+'" style="width:100%;height:auto;display:block">';
    for(var g=0;g<=2;g++){var y=H-g*(H-10)/2;sv+='<line x1="'+pd+'" x2="'+W+'" y1="'+y+'" y2="'+y+'" stroke="rgba(255,255,255,.07)"/><text x="'+(pd-6)+'" y="'+(y+4)+'" fill="#8b93a0" font-size="10" text-anchor="end">'+Math.round(mx*g/2)+'</text>'}
    days.forEach(function(d,i){var yy=H;tot[i].forEach(function(v,j){if(!v)return;var hg=v/mx*(H-10);yy-=hg;sv+='<rect x="'+(pd+i*bw+bw*.18)+'" y="'+yy+'" width="'+(bw*.64)+'" height="'+hg+'" rx="2" fill="'+APPS[j][2]+'"><title>'+d+' '+APPS[j][1]+' '+v+'회</title></rect>'});
      if(days.length<=14||i%3===0)sv+='<text x="'+(pd+i*bw+bw/2)+'" y="'+(H+15)+'" fill="#8b93a0" font-size="10" text-anchor="middle">'+d.slice(8)+'</text>'});sv+='</svg>';
    h+='<div class="pscard"><h3>날짜별 방문 (최근 '+ST.days+'일)</h3>'+sv+'<div class="pslg">'+APPS.map(function(a){return '<span><i style="background:'+a[2]+'"></i>'+a[1]+' '+days.reduce(function(s,d){return s+((by[a[0]+'|'+d]||{}).n||0)},0)+'회</span>'}).join('')+'</div></div>';
    /* 시간대 */
    var hrs=[];for(var k=0;k<24;k++)hrs.push(0);ST.rows.forEach(function(r){Object.keys(r.h||{}).forEach(function(hh){hrs[+hh]+=r.h[hh]})});var hm=Math.max.apply(null,[1].concat(hrs));
    var hv='<svg viewBox="0 0 640 140" style="width:100%;height:auto;display:block">';hrs.forEach(function(v,i){var bh=v/hm*110;hv+='<rect x="'+(i*26.6+3)+'" y="'+(118-bh)+'" width="20" height="'+bh+'" rx="3" fill="'+(i>=6&&i<=10?'#c6f432':i>=17&&i<=22?'#ffd43b':'#4f9dff')+'" opacity="'+(v?1:.15)+'"><title>'+i+'시 '+v+'회</title></rect>';if(i%3===0)hv+='<text x="'+(i*26.6+13)+'" y="134" fill="#8b93a0" font-size="10" text-anchor="middle">'+i+'시</text>'});hv+='</svg>';
    h+='<div class="pscard"><h3>시간대별 (최근 '+ST.days+'일 합계)</h3>'+hv+'</div>';
    h+='<div class="pscard"><h3>앱별 합계 (최근 '+ST.days+'일)</h3><table><tr><th>앱</th><th>방문</th><th>기기 수</th><th>하루 평균</th></tr>'+APPS.map(function(a){var v=0,dv={};days.forEach(function(d){var r=by[a[0]+'|'+d];if(r){v+=r.n||0;Object.keys(r.d||{}).forEach(function(x){dv[x]=1})}});return '<tr><td>'+a[1]+'</td><td>'+v+'</td><td>'+Object.keys(dv).length+'</td><td>'+(v/ST.days).toFixed(1)+'</td></tr>'}).join('')+'</table></div></div>';
    el.innerHTML=h;
    el.querySelectorAll('[data-sd]').forEach(function(b){b.onclick=async function(){ST.days=+b.dataset.sd;snd('open');await load();draw()}});
    $('#pstSkip',el).onclick=function(){var on=!skipOn();try{on?localStorage.setItem('ptrack_skip','1'):localStorage.removeItem('ptrack_skip')}catch(e){}var P=window.__ptrack;if(on&&P&&P.presenceRef)P.presenceRef.delete().catch(function(){});snd('open');draw()};
    el.querySelectorAll('[data-ed]').forEach(function(b){b.onclick=function(){ST.edit=ST.edit===b.dataset.ed?null:b.dataset.ed;draw();var i=$('#pstNm',el);if(i)i.focus()}});
    var ok=$('#pstNmOk',el);if(ok){var save=async function(){var v=$('#pstNm',el).value.trim().slice(0,20),id=ST.edit;try{var db=await window.__ptrack.ready;await db.collection('pdev').doc(id).set({name:v},{merge:true});ST.devs.forEach(function(x){if(x.id===id)x.name=v});snd('calc')}catch(e){ST.err='별명을 저장하지 못했어요 (보안 규칙 확인)'}ST.edit=null;draw()};ok.onclick=save;$('#pstNm',el).addEventListener('keydown',function(e){if(e.key==='Enter')save()})}
  }
  async function start(){if(!ST.el)return;if(!unl())return lockView();ST.el.innerHTML='<div class="pst"><div class="pslock"><div class="sm">불러오는 중…</div></div></div>';await load();draw()}

  window.PStats={
    mount:function(el){injectCss();ST.el=el;start()},
    unmount:function(){stop();ST.el=null},
    open:function(){injectCss();var go=function(){var o=document.getElementById('pstx');if(!o){o=document.createElement('div');o.id='pstx';o.innerHTML='<div class="in"><button class="x" aria-label="닫기">✕</button><div class="body"></div></div>';document.body.appendChild(o);
        o.querySelector('.x').onclick=function(){stop();ST.el=null;o.remove();document.documentElement.style.overflow=''}}
      document.documentElement.style.overflow='hidden';ST.el=o.querySelector('.body');start()};
      if(unl())go();else askPw(go)},
    addButton:function(){var tries=0,t=setInterval(function(){tries++;var a=document.querySelector('#bMusic,#bgmB,#tsnd');if(!a&&tries<50)return;clearInterval(t);if(!a||document.getElementById('pstBtn'))return;
      var b=document.createElement('button');b.type='button';b.id='pstBtn';b.className=a.className+' pstbtn-x';b.setAttribute('aria-label','접속 로그');
      var txt=(a.textContent||'').trim();b.innerHTML=txt.length>1?'📡 접속 로그':'<span style="font-size:20px;line-height:1">📡</span>';
      b.onclick=function(e){e.preventDefault();window.PStats.open()};a.insertAdjacentElement('afterend',b)},200)}
  };
})();
