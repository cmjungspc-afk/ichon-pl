const CORE = {
  ETC: ['통신비','수도비','여비교통비','세금과공과','보험료','관리비','광고선전비','운반비','연료비','수선비','잡비','물류비','제휴카드+HPC'],
  // KSB 계정 → [항목키, 기타세부]
  classify(name, gisa){
    if(/국민연금/.test(name)) return ['etc','세금과공과'];
    if(/고용보험/.test(name)) return ['etc','보험료'];
    if(gisa){
      if(/매출원가-직영(급여|상여|퇴충|휴가비|KPI|잡급)/.test(name)||/^(급여|상여|퇴직|잡급)/.test(name)) return ['gisa',''];
      if(/^복리후생비/.test(name)) return ['labor',''];
      if(/여비교통/.test(name)) return ['etc','여비교통비'];
    }
    if(/매출원가/.test(name)){ if(/직사입/.test(name)) return ['jik','']; if(/폐기|실사/.test(name)) return ['loss','']; return ['hqk','']; }
    if(/^(급여|상여|포상|퇴직|잡급)/.test(name)||/^복리후생비/.test(name)) return ['labor',''];
    if(/^소모품비/.test(name)) return ['supply',''];
    if(/^감가상각/.test(name)) return ['dep',''];
    if(/^지급임차료/.test(name)) return ['rent',''];
    if(/전력비/.test(name)) return ['power',''];
    if(/^지급수수료-관리비/.test(name)) return ['etc','관리비'];
    if(/^지급수수료/.test(name)) return ['fee',''];
    if(/^세금과공과/.test(name)) return ['etc','세금과공과'];
    if(/^보험료/.test(name)) return ['etc','보험료'];
    if(/^광고선전비/.test(name)) return ['etc','광고선전비'];
    if(/가스|연료/.test(name)) return ['etc','연료비'];
    if(/^수도광열비-수도/.test(name)) return ['etc','수도비'];
    if(/^통신비/.test(name)) return ['etc','통신비'];
    if(/^여비교통/.test(name)) return ['etc','여비교통비'];
    if(/^운반비/.test(name)) return ['etc','운반비'];
    if(/^수선비/.test(name)) return ['etc','수선비'];
    if(/^잡비/.test(name)) return ['etc','잡비'];
    if(/^물류비/.test(name)) return ['etc','물류비'];
    return ['etc',name.split('-')[0]];
  },
  detect(rows){ const h=rows[0]?Object.keys(rows[0]):[]; if(h.includes('원가요소이름')) return 'ksb'; if(h.includes('입고일자')&&h.includes('공급가액')&&h.includes('대분류')) return 'sik'; if(h.includes('출하매출액')) return 'out'; return null; },
  ksb(rows){
    const acc={}, sums={}, etc={}; let ym='';
    for(const r of rows){
      const name=String(r['원가요소이름']||'').trim(); if(!name) continue;
      const amt=Number(r['리포트 통화 총계'])||0;
      const gisa=String(r['코스트 센터'])==='820272'||/기사/.test(String(r['CO 오브젝트이름']||''));
      const [k,sub]=CORE.classify(name,gisa);
      const key=(gisa?'[기사] ':'')+name;
      acc[key]=acc[key]||{name:key,line:k,sub,amt:0}; acc[key].amt+=amt;
      if(k==='etc') etc[sub]=(etc[sub]||0)+amt/1000; else sums[k]=(sums[k]||0)+amt/1000;
      if(r['회계연도']&&r['기간']) ym=String(r['회계연도'])+'-'+String(r['기간']).padStart(2,'0');
    }
    return {acc:Object.values(acc),sums,etc,ym};
  },
  /* 식유통 주문원장(매출처용): 공급가액 합계, 대분류 '비식품'은 소모품비로 */
  sikItem(r){ return r['상품코드']!==undefined&&r['상품코드']!==''&&r['상품코드']!==null&&String(r['입고일자']||'')!=='총계'; },
  sikSup(r){ return String(r['대분류']||'').trim()==='비식품'; },
  sik(rows){
    let f=0,u=0,n=0,un=0; const ymc={};
    for(const r of rows){ if(!CORE.sikItem(r)) continue; const a=Number(r['공급가액'])||0; n++;
      if(CORE.sikSup(r)){u+=a;un++} else f+=a;
      const m=String(r['입고일자']||'').match(/^(\d{4})[-.\/](\d{1,2})/); if(m){const k=m[1]+'-'+m[2].padStart(2,'0'); ymc[k]=(ymc[k]||0)+1} }
    const ym=Object.entries(ymc).sort((a,b)=>b[1]-a[1])[0]?.[0]||'';
    return {food:f/1000,sup:u/1000,n,supN:un,ym};
  },
  isSup(r){ return /^(소모품?|장비)$/.test(String(r['As-Is 유형']||'').trim()); }, /* As-Is 유형 소모·장비만 */
  out(rows){
    let s=0,c=0,n=0,u=0,un=0;
    for(const r of rows){ if(r['자재']===undefined||r['자재']===''||r['자재']===null) continue; const cc=Number(r['매출원가(표준)'])||0; s+=Number(r['출하매출액'])||0; c+=cc; n++;
      /* 소모·장비는 원가가 아니라 소모품비 */ if(CORE.isSup(r)){u+=cc;un++} }
    return {sales:s/1000,std:c/1000,n,sup:u/1000,supN:un};
  },
  // 파일에서 나오는 자동값 (천원)
  auto(ksb,out,sik){
    const a={};
    if(out){ a.hq=out.std-(out.sup||0); /* 본사출하 = 상품·원료·재료·제품 (소모·장비 제외) */ a.__sup=out.sup||0; /* 소모·장비 → 소모품비에 더함 */ }
    if(sik){ a.sik=sik.food; a.__sup=(a.__sup||0)+(sik.sup||0); /* 식유통 비식품 → 소모품비 */ }
    if(ksb){ const k=t=>ksb.sums[t]||0;
      a.jik=k('jik'); a.gisa=k('gisa'); a.labor=k('labor'); a.supply=k('supply');
      a.dep=k('dep'); a.rent=k('rent'); a.power=k('power'); a.fee=k('fee');
      for(const s of CORE.ETC) if(s!=='물류비'&&s!=='제휴카드+HPC') a['e:'+s]=0;
      for(const [s,v] of Object.entries(ksb.etc)) a['e:'+s]=v; }
    return a;
  },
  // v(key) = 덮어쓴 값 또는 자동값
  calc(v, etcNames){
    const t={};
    t.prog=v('prog'); t.target=v('target'); t.hq=v('hq');
    /* 출하마진: 금액을 넣으면 비율 자동, 비율을 넣으면 금액 자동 (항상 (-)) */
    const ma=v('mamt',null);
    if(ma){ t.mtop=-Math.abs(ma); t.mrate=t.prog?t.mtop/t.prog*100:0; } else { t.mrate=v('mrate'); t.mtop=t.prog*t.mrate/100; }
    t.sik=v('sik'); t.jik=v('jik'); t.liq=v('liq'); t.inv0=v('inv0'); t.inv1=v('inv1');
    t.invd=t.inv1&&t.inv0?t.inv1-t.inv0:0;
    t.realTop=t.hq+t.sik+t.jik+t.liq-t.invd; t.goodsTop=t.realTop+t.mtop;
    const b={};
    b.target=v('b:target',t.target); b.sales=v('b:sales',t.prog);
    b.real=v('b:real',t.realTop); b.margin=v('b:margin',t.mtop); b.goods=b.real+b.margin; b.gisa=v('gisa'); b.cogs=b.goods+b.gisa;
    for(const k of ['labor','mfgsup','supply','dep','rent','power','fee']) b[k]=v(k);
    b.etcd={}; let e=0;
    for(const s of etcNames){ const x=s==='물류비'?v('e:물류비',b.sales*v('lrate',3.14)/100):v('e:'+s); b.etcd[s]=x; e+=x; }
    b.etc=e; b.store=b.labor+b.mfgsup+b.supply+b.dep+b.rent+b.power+b.fee+b.etc;
    b.int1=v('int1'); b.int2=v('int2'); b.nonop=b.int1+b.int2;
    b.profit=b.sales-b.cogs-b.store-b.nonop;
    return {t,b};
  }
};
if(typeof module!=='undefined') module.exports=CORE;
