/* 접속 기록 — 네 앱(이촌봇·스케쥴표·법카증빙·손익봇) 공용
   · 지금 보고 있는 기기 수(45초마다 신호, 닫으면 지움)
   · 날짜별 방문 수 / 시간대별 / 기기 수 (이름 없이 무작위 기기번호만)
   저장: 스케쥴표 Firebase(ichon-schedule) Firestore — presence, pstats 컬렉션 */
(function(){
  if(window.__ptrack)return;
  var me=document.currentScript,APP=(me&&me.dataset.app)||(location.pathname.split('/')[1]||'app');
  var CFG={apiKey:"AIzaSyDQc581uTIftCreCMgXrG46-7CX1_kGFKs",authDomain:"ichon-schedule.firebaseapp.com",projectId:"ichon-schedule",storageBucket:"ichon-schedule.firebasestorage.app",messagingSenderId:"156976976207",appId:"1:156976976207:web:ea6c92532387681f5b353a"};
  var V='10.12.2',base='https://www.gstatic.com/firebasejs/'+V+'/';
  var P={app:APP,ready:null,db:null,dev:''};window.__ptrack=P;
  try{P.dev=localStorage.getItem('ptrack_dev')||'';if(!P.dev){P.dev=Math.random().toString(36).slice(2,10)+Date.now().toString(36).slice(-4);localStorage.setItem('ptrack_dev',P.dev)}}catch(e){P.dev='x'+Math.random().toString(36).slice(2,10)}
  function load(src){return new Promise(function(ok,no){var s=document.createElement('script');s.src=src;s.onload=ok;s.onerror=no;document.head.appendChild(s)})}
  function pad(n){return String(n).padStart(2,'0')}
  function dayKey(d){return d.getFullYear()+'-'+pad(d.getMonth()+1)+'-'+pad(d.getDate())}
  /* 기기 정보 (이름 없음) */
  P.info=async function(){var ua=navigator.userAgent||'',o={};
    o.os=/Android/i.test(ua)?'안드로이드':/iPhone|iPad|iPod/i.test(ua)||(/Macintosh/.test(ua)&&'ontouchend' in document)?'iOS':/Windows/i.test(ua)?'윈도우':/Mac OS X/i.test(ua)?'맥':'기타';
    o.kind=/iPad/i.test(ua)||(/Android/i.test(ua)&&!/Mobile/i.test(ua))||(/Macintosh/.test(ua)&&'ontouchend' in document)?'태블릿':/Mobi|iPhone|Android/i.test(ua)?'폰':'PC';
    o.br=/KAKAOTALK/i.test(ua)?'카톡':/NAVER\(inapp|NAVER\//i.test(ua)?'네이버앱':/SamsungBrowser/i.test(ua)?'삼성 인터넷':/Edg\//i.test(ua)?'엣지':/CriOS|Chrome\//i.test(ua)?'크롬':/Safari/i.test(ua)?'사파리':'기타';
    o.pwa=!!((window.matchMedia&&matchMedia('(display-mode: standalone)').matches)||navigator.standalone);
    o.model='';try{if(navigator.userAgentData&&navigator.userAgentData.getHighEntropyValues){var h=await navigator.userAgentData.getHighEntropyValues(['model']);o.model=(h&&h.model||'').slice(0,28)}}catch(e){}
    if(!o.model){var m=ua.match(/Android [\d.]+; ([^;)]+)/);if(m&&!/^K$/.test(m[1]))o.model=m[1].trim().slice(0,28)}
    if(!o.model&&o.os==='iOS')o.model=/iPad/i.test(ua)?'iPad':'iPhone';
    return o};
  P.ready=(async function(){
    if(!window.firebase||!window.firebase.initializeApp)await load(base+'firebase-app-compat.js');
    if(!window.firebase.firestore)await load(base+'firebase-firestore-compat.js');
    var app;try{app=firebase.app('ptrack')}catch(e){app=firebase.initializeApp(CFG,'ptrack')}
    P.db=app.firestore();return P.db})();
  P.ready.catch(function(){});
  async function start(){
    P.skip=function(){try{return localStorage.getItem('ptrack_skip')==='1'}catch(e){return false}};
    if(P.skip())return; /* 관리자 기기: 기록하지 않음 */
    var db=await P.ready,FV=firebase.firestore.FieldValue,now=new Date(),day=dayKey(now),hh=pad(now.getHours());
    /* 방문: 탭 하나당 한 번 */
    var sk='ptrack_v_'+APP+'_'+day;var first=true;try{first=!sessionStorage.getItem(sk);sessionStorage.setItem(sk,'1')}catch(e){}
    if(first){var h={},d={};h[hh]=FV.increment(1);d[P.dev]=FV.increment(1);
      db.collection('pstats').doc(APP+'_'+day).set({app:APP,day:day,n:FV.increment(1),h:h,d:d},{merge:true}).catch(function(){})}
    /* 기기 정보: 열 때마다 마지막 접속 시각 갱신, 앱별 횟수는 탭당 한 번 */
    P.info().then(function(o){o.last=FV.serverTimestamp();if(first){var ap={};ap[APP]=FV.increment(1);o.apps=ap}return db.collection('pdev').doc(P.dev).set(o,{merge:true})}).catch(function(e){P.devErr=String(e&&e.code||e)})
    /* 지금 접속 중 */
    var ref=db.collection('presence').doc(P.dev+'_'+APP),tm=null;
    P.presenceRef=ref;
    var beat=function(){if(P.skip()){off();return}ref.set({app:APP,dev:P.dev,t:FV.serverTimestamp()}).catch(function(){})};
    var on=function(){if(tm)return;beat();tm=setInterval(beat,45000)};
    var off=function(){clearInterval(tm);tm=null;ref.delete().catch(function(){})};
    document.addEventListener('visibilitychange',function(){document.hidden?off():on()});
    window.addEventListener('pagehide',off);
    if(!document.hidden)on();
  }
  /* 손익봇이 아닌 앱: 소리 버튼 옆에 '접속 로그' 버튼 */
  if(APP!=='ichon-pl'){var addBtn=function(){if(window.PStats)return window.PStats.addButton();load('https://cmjungspc-afk.github.io/ichon-pl/pstats.js').then(function(){window.PStats&&window.PStats.addButton()}).catch(function(){})};
    if(document.readyState==='loading')document.addEventListener('DOMContentLoaded',addBtn);else addBtn()}
  var go=function(){setTimeout(function(){start().catch(function(){})},1200)};
  if(document.readyState==='complete')go();else window.addEventListener('load',go);
})();
