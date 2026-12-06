/* ================= app ================= */
const $=s=>document.querySelector(s);
const h=s=>String(s==null?"":s).replace(/[&<>"]/g,c=>({"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;"}[c]));
const norm=n=>String(n).replace(/\s*\([^()]*\)\s*$/,"").replace(/^\d+\s+/,"").trim().toLowerCase();
const splitMol=n=>String(n).split(/ \+ | · /).map(norm).filter(Boolean);
const splitCof=s=>String(s||"").split(/,\s*| → | \/ /).map(norm).filter(Boolean);
const PBY={};P.forEach(p=>PBY[p.id]=p);
const isMulti=e=>typeof e==="string"&&e.charAt(0)==="*";
const enzName=id=>{const e=E[id];return e?(e.ab||e.n):id;};
const DIR={"+":["up","↑","활성↑"],"-":["down","↓","억제↓"],"~":["mix","~","혼합"]};
const store={get(k,d){try{const v=localStorage.getItem(k);return v?JSON.parse(v):d;}catch(e){return d;}},set(k,v){try{localStorage.setItem(k,JSON.stringify(v));}catch(e){}}};

/* indexes */
const MOLIDX={},ENZUSE={};
P.forEach(p=>p.segs.forEach((sg,si)=>sg.steps.forEach(st=>{
  const add=(nm,role,disp)=>{(MOLIDX[nm]=MOLIDX[nm]||[]).push({pid:p.id,si:si,role:role,disp:disp});};
  splitMol(st.s).forEach(m=>add(m,"substrate",st.s));
  splitMol(st.p).forEach(m=>add(m,"product",st.p));
  splitCof(st.i).forEach(m=>add(m,"co-substrate",st.i));
  splitCof(st.o).forEach(m=>add(m,"co-product",st.o));
  if(!isMulti(st.e)){(ENZUSE[st.e]=ENZUSE[st.e]||[]);if(!ENZUSE[st.e].some(u=>u.pid===p.id&&u.si===si))ENZUSE[st.e].push({pid:p.id,si:si});}
})));
function hubFor(nm){const n=norm(nm);return HUBS.find(hb=>hb.match.indexOf(n)>=0);}

/* state */
const ui=store.get("mpa.ui",{});
const S={view:"map",pid:PBY[ui.pid]?ui.pid:"gng",sel:null,st:ui.st||"none",hide:false,rev:new Set(),hub:"acetylcoa",cmp:0,
  q:{chs:new Set([22,23,24,25]),types:new Set(["rx","prod","loc","reg","key","drug","state","concept"]),cur:null,done:false,pick:-1,recent:[],
     score:store.get("mpa.score",{c:0,t:0,streak:0,best:0}),wrong:store.get("mpa.wrong",[])}};
function saveUI(){store.set("mpa.ui",{pid:S.pid,st:S.st});}

/* ---------- header ---------- */
const sel=$("#stateSel");
sel.innerHTML=STATES.map(s=>`<option value="${s.id}">${h(s.lab)}</option>`).join("");
sel.value=S.st;
sel.addEventListener("change",()=>{S.st=sel.value;saveUI();render();});

/* ---------- map view ---------- */
function fluxChip(d){if(!d)return"";const x=DIR[d];return `<span class="chip ${x[0]}">${x[1]} ${x[2]}</span>`;}
function renderSide(){
  let out="";
  [22,23,24,25].forEach(c=>{
    out+=`<h3><span class="chdot" style="background:var(--c${c})"></span>${h(CH[c])}</h3>`;
    P.filter(p=>p.ch===c).forEach(p=>{
      const d=S.st!=="none"&&p.pst?p.pst[S.st]:null;
      out+=`<button class="pw" data-pid="${p.id}" aria-current="${p.id===S.pid}">${h(p.short)}${d?`<span class="flux" style="color:var(--${DIR[d][0]})">${DIR[d][1]}</span>`:""}</button>`;
    });
  });
  $("#sideList").innerHTML=out;
  const ps=$("#pwSel");
  if(ps){
    ps.innerHTML=[22,23,24,25].map(c=>`<optgroup label="${h(CH[c])}">${P.filter(p=>p.ch===c).map(p=>{const d=S.st!=="none"&&p.pst?p.pst[S.st]:null;return `<option value="${p.id}">${h(p.short)}${d?"  "+DIR[d][1]:""}</option>`;}).join("")}</optgroup>`).join("");
    ps.value=S.pid;
  }
}
const isPhone=()=>window.matchMedia("(max-width:760px)").matches;
const detailEl=()=>S.view==="overview"?$("#ovDetail"):$("#detail");
function syncSheet(){document.body.classList.toggle("sheet-open",(S.view==="map"||S.view==="overview")&&!!S.sel&&isPhone());}
function refreshSel(){if(S.view==="overview")ovHighlight();else renderCanvas();renderDetail();syncSheet();}
function closeSheet(){S.sel=null;refreshSel();}
function molBtn(name,loc){
  const on=S.sel&&S.sel.t==="mol"&&splitMol(name).indexOf(S.sel.id)>=0;
  return `<button class="mol l-${loc}${on?" sel":""}" data-mol="${h(name)}">${h(name)}<span class="lt">${h(LOC[loc]||"")}</span></button>`;
}
function rxBlock(p,si,ti,st){
  let pill;
  if(isMulti(st.e)){pill=`<span class="enz multi">⋯ ${h(st.e.slice(1))}</span>`;}
  else{
    const e=E[st.e]||{n:st.e};const key=p.id+"-"+si+"-"+ti;
    let cls="enz";if(e.kind)cls+=" k-"+e.kind;
    let arw="";
    if(S.st!=="none"&&e.st&&e.st[S.st]){const d=DIR[e.st[S.st][0]];cls+=" st-"+d[0];arw=`<span class="arw">${d[1]}</span>`;}
    if(S.sel&&S.sel.t==="enz"&&S.sel.id===st.e)cls+=" sel";
    let label=h(e.ab||e.n);
    if(e.key)cls+=" key "+keyClass(e);
    if(S.hide&&!S.rev.has(key)&&e.kind!=="tr"&&e.kind!=="spont"){cls+=" hidden-name";label="? ? ?";arw="";}
    pill=`<button class="${cls}" data-enz="${h(st.e)}" data-k="${key}" title="${h(e.n)}">${label}${arw}</button>${keyBadges(e)}`;
  }
  const kind=(!isMulti(st.e)&&E[st.e])?E[st.e].kind:"";
  const rc="rx"+(st.rev?" rev":"")+(kind==="tr"?" tr":"")+(st.inh?" inh":"");
  let cof="";
  if(st.i)cof+=`<div>+ <b>${h(st.i)}</b></div>`;
  if(st.o)cof+=`<div>→ ${h(st.o)}</div>`;
  return `<div class="${rc}"><div class="ln"></div><div class="rx-body">${pill}${cof?`<div class="cof">${cof}</div>`:""}${st.inh?`<div class="inhnote">⊣ 억제/차단</div>`:""}${st.note?`<div class="cof">${h(st.note)}</div>`:""}</div></div>`;
}
function keyClass(e){const t=e.key.t;return t.indexOf("rl")>=0?"k-rl":t.indexOf("cm")>=0?"k-cm":"k-irr";}
function keyBadges(e){if(!e.key)return"";return `<span class="kbs" title="${h(e.key.p)}">${e.key.t.map(t=>`<span class="kb ${KTAG[t][1]}">${h(KTAG[t][0])}</span>`).join("")}</span>`;}
function keyLegend(){return `<div class="legend klegend"><span><span class="kb k-rl">Rate-limiting</span> 전체 속도를 정하는 단계</span><span><span class="kb k-cm">Committed</span> 경로에 들어가는 첫 비가역 단계</span><span><span class="kb k-irr">비가역</span> 우회가 필요한 비가역 조절점</span></div>`;}
function renderCanvas(){
  const p=PBY[S.pid];
  const d=S.st!=="none"&&p.pst?p.pst[S.st]:null;
  let out=`<div class="pw-head"><div class="eyebrow" style="color:var(--c${p.ch})">${h(CH[p.ch])}</div>
   <h2>${h(p.t)}</h2><div class="meta"><span class="chip">${h(p.tissue)}</span>${d?`<span class="chip ${DIR[d][0]}">${h(STATES.find(s=>s.id===S.st).short)}: 경로 flux ${DIR[d][1]}</span>`:""}</div>
   <p class="sum">${h(p.sum)}</p>
   <ul class="keyfacts">${p.key.map(k=>`<li>${h(k)}</li>`).join("")}</ul>
   <div class="tools"><button class="toggle" id="hideBtn" aria-pressed="${S.hide}">${S.hide?"효소 이름 가림 · 클릭해 확인":"효소 이름 가리기 (자가 테스트)"}</button>
   ${S.hide?`<button class="toggle" id="revealAll">모두 보기</button>`:""}
   <div class="legend">${["cyto","mito","mem","er","perox","sig"].map(l=>`<span><i class="l-${l}"></i>${h(LOC[l])}</span>`).join("")}<span>⇅ 가역(glycolysis 공유) · ┆ 수송 · ⊣ 억제</span></div></div>${keyLegend()}</div><div class="segs">`;
  p.segs.forEach((sg,si)=>{
    out+=`<section class="seg"><h4>${h(sg.lab)}<small>${h(LOC[sg.l]||"")}</small></h4><div class="chain">`;
    const locOf={};let last=null;
    sg.steps.forEach((st,ti)=>{
      if(st.s!==last){const l=locOf[st.s]||st.sl||sg.l;out+=molBtn(st.s,l);}
      out+=rxBlock(p,si,ti,st);
      const pl=st.l||sg.l;locOf[st.p]=pl;out+=molBtn(st.p,pl);last=st.p;
    });
    out+=`</div>${sg.cycle?`<div class="loopnote"><b>↻ 반복</b> ${h(sg.cycle)}</div>`:""}</section>`;
  });
  out+="</div>";
  $("#canvas").innerHTML=out;
}
function regList(reg){
  if(!reg||!reg.length)return"";
  return `<div class="dsec"><h5>조절자</h5><div class="reg">${reg.map(r=>{const c=r[0]==="+"?"p":r[0]==="-"?"m":"o";const sg=r[0]==="+"?"+":r[0]==="-"?"−":"·";return `<span class="sign ${c}">${sg}</span><span>${h(r[1])} <small>${h(r[2])}</small></span>`;}).join("")}</div></div>`;
}
function stTable(st){
  const rows=STATES.filter(s=>s.id!=="none"&&st&&st[s.id]);
  if(!rows.length)return `<div class="dsec"><h5>대사 상태별 반응</h5><p class="empty-hint">강의에서 이 효소의 상태별 조절은 따로 다루지 않았습니다.</p></div>`;
  return `<div class="dsec"><h5>대사 상태별 반응</h5><table class="sttab">${rows.map(s=>{const v=st[s.id];const d=DIR[v[0]];return `<tr><td>${h(s.short)}</td><td><span class="chip ${d[0]}">${d[1]}</span> ${h(v[1])}</td></tr>`;}).join("")}</table></div>`;
}
function backBtn(){
  if(isPhone())return `<div class="sheet-bar"><span class="grip" aria-hidden="true"></span><button class="linkbtn" id="closeSheet" aria-label="카드 닫기">닫기 ✕</button></div>`;
  return S.view==="map"&&window.innerWidth<1180?`<button class="linkbtn" id="toDiagram" style="margin-bottom:8px">↑ 도식으로 돌아가기</button>`:"";
}
function renderDetail(){
  const el=detailEl();if(!el)return;const p=PBY[S.pid];
  if(S.sel&&S.sel.t==="cell"){el.innerHTML=ovCellPanel();return;}
  if(!S.sel&&S.view==="overview"){
    el.innerHTML=`<div class="eyebrow" style="color:var(--accent)">전체 지도</div><h3>Ch.22–25 대사의 연결</h3><p class="sub">효소(알약)나 분자(상자)를 누르면 여기에 카드가 열립니다. 구역 제목을 누르면 그 경로의 상세 도식으로 이동합니다.</p>
    <div class="dsec"><h5>읽는 법</h5><p class="empty-hint">화살표는 반응 방향, 양쪽 화살표는 가역 반응입니다. 상자 색은 세포 내 위치, 구역 테두리 색은 챕터(주황 22 · 분홍 23 · 파랑 24 · 초록 25)를 뜻합니다. 점선 상자는 다른 구역에 있는 분자를 다시 그려 둔 참조입니다.</p></div>
    <div class="dsec"><h5>추천 따라가기</h5><ul class="cascade" style="padding-left:18px"><li>Acetyl-CoA를 찾아 TCA · ketone · FA 합성 · cholesterol로 갈라지는 길 보기</li><li>"경로 강조"에서 Gluconeogenesis를 골라 우회 효소 4개 확인</li><li>상단 "대사 상태"를 공복으로 바꿔 켜지는(초록) 효소와 꺼지는(빨강) 효소 비교</li><li>Propionyl-CoA에서 홀수 사슬 지방산과 Val·Ile·Met 분해가 만나는 지점 보기</li></ul></div>`;
    return;
  }
  if(!S.sel){
    const rows=STATES.filter(s=>s.id!=="none"&&p.pst&&p.pst[s.id]);
    el.innerHTML=`<div class="eyebrow" style="color:var(--c${p.ch})">경로 요약</div><h3>${h(p.t)}</h3><p class="sub">효소(테두리 알약)나 분자(색 상자)를 누르면 여기에 자세한 카드가 열립니다.</p>
    ${rows.length?`<div class="dsec"><h5>상태별 경로 flux</h5><table class="sttab">${rows.map(s=>{const d=DIR[p.pst[s.id]];return `<tr><td>${h(s.short)}</td><td><span class="chip ${d[0]}">${d[1]} ${d[2]}</span></td></tr>`;}).join("")}</table></div>`:""}
    <div class="dsec"><h5>읽는 법</h5><p class="empty-hint">위→아래가 반응 방향입니다. 화살표 오른쪽의 <b>+</b>는 함께 들어가는 기질·보조인자, <b>→</b>는 함께 나오는 산물입니다. 상자 색은 세포 내 위치를 뜻합니다. 상단의 "대사 상태"를 바꾸면 효소가 활성(초록)·억제(빨강)·혼합(노랑)으로 칠해집니다.</p></div>`;
    return;
  }
  if(S.sel.t==="enz"){
    const id=S.sel.id,e=E[id]||{n:id};
    const uses=(ENZUSE[id]||[]);
    const kindLab={tr:"수송 / 이동",sig:"신호 · 조절 단백질",spont:"비효소적"}[e.kind]||"효소";
    el.innerHTML=`${backBtn()}<div class="eyebrow" style="color:var(--c${e.ch||22})">${h(CH[e.ch]||"")}</div><h3>${h(e.n)}</h3>
    <div class="meta"><span class="chip">${h(kindLab)}</span>${e.loc?`<span class="chip l-${e.loc}">${h(LOC[e.loc])}</span>`:""}${e.ab&&e.ab!==e.n?`<span class="chip">${h(e.ab)}</span>`:""}</div>
    ${e.key?`<div class="dsec keybox ${keyClass(e)}"><h5>핵심 단계 · ${h(e.key.p)}</h5><div class="kbs">${e.key.t.map(t=>`<span class="kb ${KTAG[t][1]}">${h(KTAG[t][0])}</span>`).join("")}</div><div>${h(e.key.why)}</div><small>${e.key.t.map(t=>`${h(KTAG[t][0])}: ${h(KTAG[t][2])}`).join(" ")} · 근거: ${e.key.src==="강의"?"강의 슬라이드":"교재 일반지식 (강의에 명시되지 않음)"}</small></div>`:""}
    <div class="dsec"><h5>반응 (substrate → product)</h5><div class="rxbox">${h(e.rx)}</div></div>
    ${e.co?`<div class="dsec"><h5>보조인자 · 구성</h5><div>${h(e.co)}</div></div>`:""}
    ${e.mech?`<div class="dsec"><h5>작동 방식</h5><div>${h(e.mech)}</div></div>`:""}
    ${regList(e.reg)}${stTable(e.st)}
    ${e.cl?`<div class="dsec"><h5>약물 · 질환</h5><div class="note">${h(e.cl)}</div></div>`:""}
    ${(DRUG_BY_ENZ[id]||[]).length?`<div class="dsec"><h5>관련 약물 · 질환</h5><div class="linklist">${DRUG_BY_ENZ[id].map(did=>{const d=DRUGS.find(x=>x.id===did);return `<button class="linkbtn" data-drug="${did}"><span class="dkind k-${d.kind}">${h(KIND_LAB[d.kind])}</span> ${h(d.n)}</button>`;}).join("")}</div></div>`:""}
    ${e.x?`<div class="dsec"><h5>다른 경로와의 연결</h5><div>${h(e.x)}</div></div>`:""}
    ${uses.length?`<div class="dsec"><h5>등장하는 경로</h5><div class="linklist">${uses.map(u=>`<button class="linkbtn" data-go="${u.pid}|enz|${h(id)}">${h(PBY[u.pid].short)} · ${h(PBY[u.pid].segs[u.si].lab)}</button>`).join("")}</div></div>`:""}`;
  }else{
    const m=S.sel.id,list=MOLIDX[m]||[],hb=hubFor(m);
    const roleLab={substrate:"기질",product:"산물","co-substrate":"함께 소모","co-product":"함께 생성"};
    const seen={};const items=list.filter(u=>{const k=u.pid+u.si+u.role;if(seen[k])return false;seen[k]=1;return true;});
    el.innerHTML=`${backBtn()}<div class="eyebrow">분자</div><h3>${h(S.sel.disp||m)}</h3>
    ${hb?`<div class="dsec"><div class="note">${h(hb.sum)}</div><div class="linklist" style="margin-top:8px"><button class="linkbtn" data-hub="${hb.id}">연결 지도에서 보기 →</button></div></div>`:""}
    <div class="dsec"><h5>이 분자가 등장하는 곳 (${items.length})</h5><div class="roles">${items.map(u=>`<div class="role" style="grid-template-columns:minmax(0,1fr)"><button class="linkbtn" data-go="${u.pid}|mol|${h(m)}"><b>${h(PBY[u.pid].short)}</b> · ${h(PBY[u.pid].segs[u.si].lab)} — ${h(roleLab[u.role])}</button></div>`).join("")}</div></div>`;
  }
}

/* ---------- sim view ---------- */
function renderSim(){
  const sid=S.st==="none"?"fast":S.st;
  const stObj=STATES.find(s=>s.id===sid);
  let out=`<div class="pw-head"><div class="eyebrow" style="color:var(--accent)">조절 시뮬레이터</div><h2>${h(stObj.lab)}</h2><p class="sum">대사 상태를 고르면 신호가 어떤 순서로 퍼지는지, 어떤 경로·효소가 켜지고 꺼지는지 보여줍니다. 효소를 누르면 도식에서 해당 위치로 이동합니다 (선택한 상태가 도식에도 칠해집니다).</p></div>
  <div class="states">${STATES.filter(s=>s.id!=="none").map(s=>`<button class="stcard" data-state="${s.id}" aria-pressed="${s.id===sid}"><b>${h(s.short)}</b><span>${h(s.desc)}</span></button>`).join("")}</div>
  <div class="sim-grid"><div class="panel"><h3>신호 전달 순서</h3><ol class="cascade">${CASCADE[sid].map(c=>`<li>${h(c)}</li>`).join("")}</ol></div>
  <div class="panel"><h3>경로 flux</h3>`;
  [22,23,24,25].forEach(c=>{
    const ps=P.filter(p=>p.ch===c&&p.pst&&p.pst[sid]);if(!ps.length)return;
    out+=`<div class="subh" style="color:var(--c${c})">${h(CH[c])}</div><div class="fluxgrid">${ps.map(p=>`<button class="fluxrow" data-go="${p.id}||">${h(p.short)} ${fluxChip(p.pst[sid])}</button>`).join("")}</div>`;
  });
  const groups={"+":[],"-":[],"~":[]};
  Object.keys(E).forEach(id=>{const e=E[id];if(e.st&&e.st[sid])groups[e.st[sid][0]].push(id);});
  const gl={"+":"활성화되는 효소","-":"억제되는 효소","~":"혼합 / 조건부"};
  out+=`<h3 style="margin-top:18px">효소별 변화</h3>`;
  ["+","-","~"].forEach(g=>{
    if(!groups[g].length)return;
    out+=`<div class="subh">${gl[g]} (${groups[g].length})</div><div class="enzlist">${groups[g].map(id=>{const e=E[id],u=(ENZUSE[id]||[])[0];return `<button class="enzrow" data-go="${u?u.pid:S.pid}|enz|${id}"><span class="chip ${DIR[g][0]}">${DIR[g][1]}</span><span><b>${h(e.ab||e.n)}</b><small>${h(e.st[sid][1])}</small></span></button>`;}).join("")}</div>`;
  });
  out+=`</div></div>`;
  $("#v-sim").innerHTML=out;
}

/* ---------- hub view ---------- */
function wrapLabel(t,max){const parts=t.split(/ · | → | \/ /);const lines=[];parts.forEach(pt=>{if(pt.length<=max){lines.push(pt);return;}let cur="";pt.split(" ").forEach(w=>{if((cur+" "+w).trim().length>max&&cur){lines.push(cur);cur=w;}else cur=(cur+" "+w).trim();});if(cur)lines.push(cur);});return lines.slice(0,4);}
function radial(hb){
  const W=720,H=430,cx=360,cy=215,n=hb.roles.length;
  let lines="",nodes="";
  hb.roles.forEach((r,i)=>{
    const a=-Math.PI/2+i*2*Math.PI/n,x=cx+270*Math.cos(a),y=cy+160*Math.sin(a),p=PBY[r[0]];
    lines+=`<line x1="${cx}" y1="${cy}" x2="${x.toFixed(1)}" y2="${y.toFixed(1)}" stroke="var(--c${p.ch})" stroke-width="1.6" opacity=".7"/>`;
    nodes+=`<g data-go="${p.id}||" style="cursor:pointer" tabindex="0" role="button" aria-label="${h(p.short)}"><rect x="${(x-76).toFixed(1)}" y="${(y-18).toFixed(1)}" width="152" height="36" rx="7" fill="var(--surface)" stroke="var(--c${p.ch})" stroke-width="1.6"/><text x="${x.toFixed(1)}" y="${(y+4.5).toFixed(1)}" text-anchor="middle" font-size="13" font-weight="600" fill="var(--ink)">${h(p.short)}</text></g>`;
  });
  const lab=wrapLabel(hb.n,15),lh=16,y0=cy-(lab.length-1)*lh/2+5;
  return `<svg class="radial" viewBox="0 0 ${W} ${H}" role="img" aria-label="${h(hb.n)} 연결 지도">${lines}<circle cx="${cx}" cy="${cy}" r="66" fill="var(--ink)"/>${lab.map((l,i)=>`<text x="${cx}" y="${y0+i*lh}" text-anchor="middle" font-size="13.5" font-weight="700" fill="var(--surface)">${h(l)}</text>`).join("")}${nodes}</svg>`;
}
function renderHub(){
  const hb=HUBS.find(x=>x.id===S.hub)||HUBS[0];
  const kinds=["분자","분자 · 조절자","보조인자","조절자"];
  let list="";
  kinds.forEach(k=>{const hs=HUBS.filter(x=>x.kind===k);if(!hs.length)return;list+=`<h3>${h(k)}</h3>`+hs.map(x=>`<button data-hub="${x.id}" aria-current="${x.id===hb.id}">${h(x.n)}<small>${x.roles.length}</small></button>`).join("");});
  const cmp=CMP[S.cmp];
  $("#v-hub").innerHTML=`<div class="pw-head"><div class="eyebrow" style="color:var(--accent)">연결 지도</div><h2>챕터를 잇는 분자와 보조인자</h2><p class="sum">한 분자가 여러 경로에서 어떤 역할을 하는지 봅니다. 바깥 상자(챕터 색)를 누르면 그 경로 도식으로 이동합니다.</p></div>
  <div class="hub-layout"><aside class="side hublist">${list}</aside><div style="min-width:0;display:grid;gap:18px">
   <div class="panel"><div class="eyebrow">${h(hb.kind)}</div><h3 style="font-size:22px;margin:2px 0 6px">${h(hb.n)}</h3><p style="margin:0 0 8px;max-width:75ch">${h(hb.sum)}</p>
    <div class="legend" style="margin-bottom:6px">${[22,23,24,25].map(c=>`<span><i style="background:var(--c${c})"></i>${h(CH[c])}</span>`).join("")}</div>
    <div class="radial-wrap">${radial(hb)}</div>
    <div class="roles">${hb.roles.map(r=>`<div class="role"><button class="linkbtn" data-go="${r[0]}||"><span class="chdot" style="background:var(--c${PBY[r[0]].ch})"></span> ${h(PBY[r[0]].short)}</button><div>${h(r[1])}</div></div>`).join("")}</div>
    ${hb.enz?`<div class="dsec"><h5>관련 효소</h5><div class="linklist">${hb.enz.map(id=>{const u=(ENZUSE[id]||[])[0];return u?`<button class="linkbtn" data-go="${u.pid}|enz|${id}">${h(enzName(id))}</button>`:"";}).join("")}</div></div>`:""}
   </div>
   <div class="panel"><h3>대비해서 외우기</h3><div class="cmp-tabs">${CMP.map((c,i)=>`<button class="toggle" data-cmp="${i}" aria-pressed="${i===S.cmp}">${h(c.t)}</button>`).join("")}</div>
    <div class="cmp-wrap"><table class="cmp"><thead><tr><th></th>${cmp.h.map(x=>`<th>${h(x)}</th>`).join("")}</tr></thead><tbody>${cmp.r.map(r=>`<tr>${r.map(c=>`<td>${h(c)}</td>`).join("")}</tr>`).join("")}</tbody></table></div></div>
  </div></div>`;
}

/* ---------- quiz ---------- */
const shuffle=a=>{a=a.slice();for(let i=a.length-1;i>0;i--){const j=Math.floor(Math.random()*(i+1));[a[i],a[j]]=[a[j],a[i]];}return a;};
const pick=a=>a[Math.floor(Math.random()*a.length)];
function uniqDistract(correct,pool,n){const seen=new Set([norm(correct)]);const out=[];shuffle(pool).forEach(x=>{const k=norm(x);if(out.length<n&&!seen.has(k)){seen.add(k);out.push(x);}});return out;}
const QTYPES={rx:"반응 → 효소",prod:"효소 → 산물",loc:"위치",reg:"조절자",key:"핵심 단계",drug:"약물 · 질환",state:"상태 예측",concept:"개념"};
function stepPool(){const r=[];P.forEach(p=>{if(!S.q.chs.has(p.ch))return;p.segs.forEach(sg=>sg.steps.forEach(st=>{const e=E[st.e];if(!isMulti(st.e)&&e&&!e.kind)r.push({p:p,st:st,e:e});}));});return r;}
function enzPool(f){return Object.keys(E).filter(id=>S.q.chs.has(E[id].ch)&&f(E[id]));}
function makeQ(type){
  if(type==="concept"){const c=CQ.filter(q=>S.q.chs.has(q[0]));if(!c.length)return null;const q=pick(c);const ch=shuffle(q[2]);return {type,ch:q[0],key:"c"+q[1],text:h(q[1]),choices:ch,ans:ch.indexOf(q[2][0]),expl:q[3],go:q[4]+"||"};}
  if(type==="rx"||type==="prod"){
    const pool=stepPool();if(pool.length<5)return null;const it=pick(pool);
    if(type==="rx"){
      const nm=it.e.ab||it.e.n;const others=Object.keys(E).filter(id=>!E[id].kind&&id!==it.st.e).map(id=>E[id].ab||E[id].n);
      const same=Object.keys(E).filter(id=>!E[id].kind&&id!==it.st.e&&E[id].ch===it.p.ch).map(id=>E[id].ab||E[id].n);
      const d=uniqDistract(nm,same.length>=3?same:others,3);const ch=shuffle([nm].concat(d));
      return {type,ch:it.p.ch,key:"r"+it.st.s+it.st.p,text:`다음 반응을 촉매하는 효소는?<br><span class="mono">${h(it.st.s)}${it.st.i?" + "+h(it.st.i):""} → ${h(it.st.p)}${it.st.o?" + "+h(it.st.o):""}</span>`,choices:ch,ans:ch.indexOf(nm),expl:`${it.e.n}: ${it.e.rx}. ${it.e.mech||""}`,go:it.p.id+"|enz|"+it.st.e};
    }
    const corr=it.st.p;const prods=[];P.forEach(p=>{if(p.ch===it.p.ch)p.segs.forEach(sg=>sg.steps.forEach(s=>prods.push(s.p)));});
    const d=uniqDistract(corr,prods.filter(x=>norm(x)!==norm(it.st.s)),3);if(d.length<3)return null;const ch=shuffle([corr].concat(d));
    return {type,ch:it.p.ch,key:"p"+it.st.s+it.st.p,text:`<b>${h(it.e.ab||it.e.n)}</b>이(가) <span class="mono">${h(it.st.s)}</span>에 작용해 만드는 product는?`,choices:ch,ans:ch.indexOf(corr),expl:`${it.e.rx}. ${it.e.mech||""}`,go:it.p.id+"|enz|"+it.st.e};
  }
  if(type==="loc"){
    const locs=["cyto","mito","mem","er","perox","chloro"];
    const ids=enzPool(e=>!e.kind&&locs.indexOf(e.loc)>=0);if(!ids.length)return null;const id=pick(ids),e=E[id];
    const ch=shuffle([LOC[e.loc]].concat(shuffle(locs.filter(l=>l!==e.loc)).slice(0,3).map(l=>LOC[l])));
    const u=(ENZUSE[id]||[])[0];
    return {type,ch:e.ch,key:"l"+id,text:`<b>${h(e.n)}</b>이(가) 작동하는 세포 내 위치는?`,choices:ch,ans:ch.indexOf(LOC[e.loc]),expl:`${e.n} — ${LOC[e.loc]}. ${e.mech||""}`,go:(u?u.pid:S.pid)+"|enz|"+id};
  }
  if(type==="reg"){
    const cand=[];enzPool(e=>e.reg).forEach(id=>E[id].reg.forEach(r=>{if((r[0]==="+"||r[0]==="-")&&/allosteric/.test(r[2]))cand.push([id,r]);}));
    if(!cand.length)return null;const c=pick(cand),id=c[0],r=c[1],e=E[id];
    const mine=e.reg.map(x=>norm(x[1]));
    const pool=[];Object.keys(E).forEach(k=>(E[k].reg||[]).forEach(x=>{if(/allosteric/.test(x[2])&&mine.indexOf(norm(x[1]))<0)pool.push(x[1]);}));
    const d=uniqDistract(r[1],pool,3);if(d.length<3)return null;const ch=shuffle([r[1]].concat(d));const u=(ENZUSE[id]||[])[0];
    return {type,ch:e.ch,key:"g"+id+r[1],text:`다음 중 <b>${h(e.ab||e.n)}</b>의 allosteric <b>${r[0]==="+"?"activator":"inhibitor"}</b>는?`,choices:ch,ans:ch.indexOf(r[1]),expl:`${e.ab||e.n} 조절: `+e.reg.map(x=>`${x[0]==="+"?"(+)":x[0]==="-"?"(−)":"(·)"} ${x[1]}`).join(", "),go:(u?u.pid:S.pid)+"|enz|"+id};
  }
  if(type==="drug"){
    const ds=DRUGS.filter(d=>S.q.chs.has(d.ch));if(!ds.length)return null;const d=pick(ds);
    if(d.kind!=="disease"&&d.act!=="indirect"&&Math.random()<.45){
      const opts=Array.from(new Set(Object.keys(ACT).filter(k=>k!=="defect"&&k!=="indirect").map(k=>ACT[k][0])));const right=ACT[d.act][0];
      const ch=shuffle([right].concat(shuffle(opts.filter(o=>o!==right)).slice(0,3)));
      return {type,ch:d.ch,key:"da"+d.id,text:`<b>${h(d.n)}</b>은(는) 표적에 어떤 방식으로 작용하나?`,choices:ch,ans:ch.indexOf(right),expl:d.mech,go:"|drug|"+d.id};
    }
    const tid=d.targets[0][0],nm=E[tid].ab||E[tid].n;
    const pool=Object.keys(E).filter(k=>k!==tid&&!E[k].kind&&E[k].ch===d.ch).map(k=>E[k].ab||E[k].n);
    const dd=uniqDistract(nm,pool,3);const ch=shuffle([nm].concat(dd));
    const q=d.kind==="disease"?`<b>${h(d.n)}</b>과 가장 직접 관련된 효소는?`:`<b>${h(d.n)}</b>의 표적 효소(또는 수용체)는?`;
    return {type,ch:d.ch,key:"dt"+d.id,text:q,choices:ch,ans:ch.indexOf(nm),expl:`${d.n}: ${d.mech}`,go:"|drug|"+d.id};
  }
  if(type==="key"){
    const ids=enzPool(e=>e.key&&(e.key.t.indexOf("rl")>=0||e.key.t.indexOf("cm")>=0));if(!ids.length)return null;
    const id=pick(ids),e=E[id],t=e.key.t.indexOf("rl")>=0&&(e.key.t.indexOf("cm")<0||Math.random()<.5)?"rl":"cm";
    const nm=e.ab||e.n,u=(ENZUSE[id]||[])[0];
    const pool=Object.keys(E).filter(k=>k!==id&&!E[k].kind&&!(E[k].key&&E[k].key.p===e.key.p&&E[k].key.t.indexOf(t)>=0)).map(k=>E[k].ab||E[k].n);
    const same=pool.filter(n=>Object.keys(E).some(k=>(E[k].ab||E[k].n)===n&&E[k].ch===e.ch));
    const d=uniqDistract(nm,same.length>=3?same:pool,3);const ch=shuffle([nm].concat(d));
    return {type,ch:e.ch,key:"k"+id+t,text:`<b>${h(e.key.p)}</b>의 <b>${t==="rl"?"rate-limiting step":"committed step"}</b>을 촉매하는 효소는?`,choices:ch,ans:ch.indexOf(nm),expl:`${e.n}: ${e.key.why} (근거: ${e.key.src==="강의"?"강의 슬라이드":"교재 일반지식"})`,go:(u?u.pid:S.pid)+"|enz|"+id};
  }
  if(type==="state"){
    const cand=[];enzPool(e=>e.st).forEach(id=>Object.keys(E[id].st).forEach(s=>{const v=E[id].st[s][0];if(v==="+"||v==="-")cand.push([id,s]);}));
    if(!cand.length)return null;const c=pick(cand),e=E[c[0]],v=e.st[c[1]],stl=STATES.find(s=>s.id===c[1]);
    const opts=["증가 (활성화)","감소 (억제)","큰 변화 없음"];const u=(ENZUSE[c[0]]||[])[0];
    return {type,ch:e.ch,key:"s"+c[0]+c[1],text:`<b>${h(stl.lab)}</b> 상태에서 <b>${h(e.ab||e.n)}</b>의 활성(또는 flux)은?`,choices:opts,ans:v[0]==="+"?0:1,expl:v[1],go:(u?u.pid:S.pid)+"|enz|"+c[0]};
  }
  return null;
}
function nextQ(){
  const types=shuffle(Array.from(S.q.types));let q=null;
  for(let t=0;t<30&&!q;t++){const c=makeQ(types[t%types.length]);if(c&&S.q.recent.indexOf(c.key)<0&&c.ans>=0&&new Set(c.choices).size===c.choices.length)q=c;}
  if(!q)q=makeQ(types[0]);
  S.q.cur=q;S.q.done=false;S.q.pick=-1;if(q){S.q.recent.push(q.key);if(S.q.recent.length>20)S.q.recent.shift();}
  renderQuiz();
}
function answer(i){
  const q=S.q.cur;if(!q||S.q.done)return;S.q.done=true;S.q.pick=i;const sc=S.q.score;sc.t++;
  if(i===q.ans){sc.c++;sc.streak++;sc.best=Math.max(sc.best,sc.streak);}
  else{sc.streak=0;const d=new Date();S.q.wrong.unshift({q:q.text.replace(/<[^>]+>/g," ").replace(/\s+/g," ").trim(),a:q.choices[q.ans],go:q.go,
    ch:q.choices,my:i>=0?q.choices[i]:"모름",x:q.expl||"",c:q.ch,t:q.type,d:`${d.getFullYear()}-${String(d.getMonth()+1).padStart(2,"0")}-${String(d.getDate()).padStart(2,"0")}`});
    S.q.wrong=S.q.wrong.slice(0,300);store.set("mpa.wrong",S.q.wrong);}
  store.set("mpa.score",sc);renderQuiz();
}
function renderQuiz(){
  const q=S.q.cur,sc=S.q.score;
  let card;
  if(!q)card=`<div class="qcard"><p class="qtext">선택한 범위에서 만들 수 있는 문제가 없습니다. 챕터나 유형을 더 선택하세요.</p></div>`;
  else card=`<div class="qcard"><div class="qmeta"><span class="chip" style="color:var(--c${q.ch})">${h(CH[q.ch])}</span><span class="chip">${h(QTYPES[q.type])}</span></div>
   <p class="qtext">${q.text}</p><div class="choices">${q.choices.map((c,i)=>{let cl="choice";if(S.q.done){if(i===q.ans)cl+=" right";else if(i===S.q.pick)cl+=" wrong";}return `<button class="${cl}" data-ans="${i}" ${S.q.done?"disabled":""}><span class="k">${"ABCD"[i]}</span><span>${h(c)}</span></button>`;}).join("")}<button class="choice idk${S.q.done&&S.q.pick===-2?" wrong":""}" data-ans="-2" ${S.q.done?"disabled":""}><span class="k">?</span><span>모름 <small>(찍지 않고 오답 노트에 넣기)</small></span></button></div>
   ${S.q.done?`<div class="feedback"><b>${S.q.pick===q.ans?"정답":S.q.pick===-2?"모름 → 정답: "+h(q.choices[q.ans]):"오답"}</b> — ${h(q.expl)}</div>`:""}
   <div class="qactions">${S.q.done?`<button class="btn" id="nextQ">다음 문제</button>`:`<button class="btn ghost" id="nextQ">건너뛰기</button>`}${S.q.done&&q.go?`<button class="btn ghost" data-go="${h(q.go)}">도식에서 보기</button>`:""}</div></div>`;
  $("#v-quiz").innerHTML=`<div class="pw-head"><div class="eyebrow" style="color:var(--accent)">퀴즈</div><h2>대사 경로 자가 테스트</h2><p class="sum">문제는 도식 데이터에서 자동으로 만들어지는 유형(반응·산물·위치·조절자·상태)과 강의 핵심 개념 문제로 섞여 나옵니다. 틀린 문제는 오답 노트에 쌓입니다.</p></div>
  <div class="quiz-layout"><div style="display:grid;gap:14px;min-width:0">
   <div class="panel qsettings"><div class="row"><span class="lab">챕터</span>${[22,23,24,25].map(c=>`<button class="toggle" data-qch="${c}" aria-pressed="${S.q.chs.has(c)}">Ch.${c}</button>`).join("")}</div>
   <div class="row"><span class="lab">유형</span>${Object.keys(QTYPES).map(t=>`<button class="toggle" data-qt="${t}" aria-pressed="${S.q.types.has(t)}">${h(QTYPES[t])}</button>`).join("")}</div></div>
   ${card}</div>
   <aside style="display:grid;gap:14px"><div class="panel"><h3>점수</h3><div class="score"><div><b>${sc.c}/${sc.t}</b><span>정답</span></div><div><b>${sc.streak}</b><span>연속</span></div><div><b>${sc.best}</b><span>최고 연속</span></div></div>
   <div class="qactions"><button class="btn ghost" id="resetScore">점수 초기화</button></div></div>
   <div class="panel"><h3>오답 노트 (${S.q.wrong.length})</h3>${S.q.wrong.length?`<ol class="wronglist">${S.q.wrong.map(w=>`<li>${h(w.q)}<br>${w.my?`<span class="wmy">내 답: ${h(w.my)}</span> `:""}<b>→ ${h(w.a)}</b> ${w.go?`<button class="linkbtn" data-go="${h(w.go)}">도식</button>`:""}</li>`).join("")}</ol><div class="qactions"><button class="btn ghost" id="dlWrongTxt">TXT 저장</button><button class="btn ghost" id="dlWrongDocx">Word(docx) 저장</button><button class="btn ghost" id="clearWrong">비우기</button></div>`:`<p class="empty-hint">아직 틀린 문제가 없습니다.</p>`}</div></aside></div>`;
}

/* ---------- routing & events ---------- */
const VIEWS=["overview","map","sim","hub","drugs","quiz"];
function render(){
  document.querySelectorAll("nav.tabs button").forEach(b=>b.setAttribute("aria-current",b.dataset.view===S.view?"page":"false"));
  VIEWS.forEach(v=>{$("#v-"+v).hidden=v!==S.view;});
  $(".statebar").hidden=!(S.view==="map"||S.view==="overview");
  sel.value=S.st;
  syncSheet();
  if(S.view==="map"){renderSide();renderCanvas();renderDetail();}
  else if(S.view==="overview")renderOverview();
  else if(S.view==="sim")renderSim();
  else if(S.view==="hub")renderHub();
  else if(S.view==="drugs")renderDrugs();
  else if(S.view==="quiz"){if(!S.q.cur)nextQ();else renderQuiz();}
}
function setView(v){S.view=v;if(location.hash!=="#"+v){try{history.replaceState(null,"","#"+v);}catch(e){location.hash=v;}}render();window.scrollTo(0,0);}
function go(spec){
  const a=spec.split("|");if(a[1]==="drug"){showDrug(a[2]);return;}S.pid=a[0]||S.pid;S.sel=a[1]==="enz"?{t:"enz",id:a[2]}:a[1]==="mol"?{t:"mol",id:a[2]}:null;saveUI();
  setView("map");
  if(S.sel){const t=S.sel.t==="enz"?document.querySelector(`.enz[data-enz="${CSS.escape(S.sel.id)}"]`):document.querySelector(".mol.sel");if(t)t.scrollIntoView({block:"center"});}
}
window.addEventListener("hashchange",()=>{const v=location.hash.slice(1);if(VIEWS.indexOf(v)>=0&&v!==S.view){S.view=v;render();}});
document.addEventListener("click",ev=>{
  const t=ev.target.closest("button,[data-go],[data-enz],[data-mol]");if(!t)return;
  if(ovState.dragged&&t.closest("#ovSvg")){ovState.dragged=false;return;}
  if(t.id==="ovIn"){ovZoom(1/1.4);return;}
  if(t.id==="ovOut"){ovZoom(1.4);return;}
  if(t.id==="ovFit"){ovFit();return;}
  if(t.dataset.view){setView(t.dataset.view);return;}
  if(t.dataset.go!==undefined){go(t.dataset.go);return;}
  if(t.dataset.pid){S.pid=t.dataset.pid;S.sel=null;S.rev.clear();saveUI();render();window.scrollTo(0,0);return;}
  if(t.dataset.enz||t.dataset.mol){
    if(t.dataset.enz){if(S.hide)S.rev.add(t.dataset.k);S.sel={t:"enz",id:t.dataset.enz};}
    else S.sel={t:"mol",id:splitMol(t.dataset.mol)[0],disp:t.dataset.mol};
    refreshSel();detailEl().scrollTop=0;
    if(S.view==="map"&&!isPhone()&&window.innerWidth<1180)$("#detail").scrollIntoView({behavior:"smooth",block:"start"});
    return;}
  if(t.id==="closeSheet"||t.id==="sheetScrim"){closeSheet();return;}
  if(t.id==="toDiagram"){$("#canvas").scrollIntoView({behavior:"smooth",block:"start"});return;}
  if(t.id==="hideBtn"){S.hide=!S.hide;S.rev.clear();renderCanvas();return;}
  if(t.id==="revealAll"){S.hide=false;renderCanvas();return;}
  if(t.dataset.state){S.st=t.dataset.state;saveUI();renderSim();return;}
  if(t.dataset.hub){S.hub=t.dataset.hub;if(S.view!=="hub")setView("hub");else renderHub();return;}
  if(t.dataset.cmp){S.cmp=+t.dataset.cmp;renderHub();return;}
  if(t.dataset.ans){answer(+t.dataset.ans);return;}
  if(t.id==="dlWrongTxt"){exportWrong("txt");return;}
  if(t.id==="dlWrongDocx"){exportWrong("docx");return;}
  if(t.id==="nextQ"){nextQ();return;}
  if(t.dataset.qch){const c=+t.dataset.qch;if(S.q.chs.has(c)){if(S.q.chs.size>1)S.q.chs.delete(c);}else S.q.chs.add(c);nextQ();return;}
  if(t.dataset.qt){const k=t.dataset.qt;if(S.q.types.has(k)){if(S.q.types.size>1)S.q.types.delete(k);}else S.q.types.add(k);nextQ();return;}
  if(t.id==="resetScore"){S.q.score={c:0,t:0,streak:0,best:0};store.set("mpa.score",S.q.score);renderQuiz();return;}
  if(t.id==="clearWrong"){S.q.wrong=[];store.set("mpa.wrong",[]);renderQuiz();return;}
});
document.addEventListener("change",ev=>{if(ev.target.id==="pwSel"){S.pid=ev.target.value;S.sel=null;S.rev.clear();saveUI();render();window.scrollTo(0,0);}});
window.addEventListener("resize",()=>{syncSheet();});
document.addEventListener("keydown",ev=>{if(ev.key==="Escape"&&document.body.classList.contains("sheet-open")){closeSheet();return;}if((ev.key==="Enter"||ev.key===" ")&&ev.target.matches("svg [role=button]")){ev.preventDefault();ev.target.dispatchEvent(new MouseEvent("click",{bubbles:true}));}});
document.addEventListener("DOMContentLoaded",()=>{const v=location.hash.slice(1);if(VIEWS.indexOf(v)>=0)S.view=v;render();});

/* ===== 오답 노트 내보내기 (txt · docx) ===== */
function wrongItems(){return S.q.wrong.map((w,n)=>({n:n+1,q:w.q,ch:w.ch||[],my:w.my||"(기록 없음)",a:w.a,x:w.x||"",meta:[w.c?CH[w.c]:"",w.t?QTYPES[w.t]:"",w.d||""].filter(Boolean).join(" · ")}));}
async function saveBlob(blob,name){
  /* claude.ai 페이지 안에서는 플랫폼 저장 기능을, 일반 웹·앱에서는 브라우저 다운로드를 쓴다 */
  if(window.claude&&typeof window.claude.use==="function"){
    const dl=await window.claude.use("downloads").catch(()=>null);
    if(dl){try{await dl.save({filename:name,data:blob});}catch(e){if(e&&e.code!=="declined")alert("이 화면에서는 파일을 저장할 수 없습니다. 웹 앱(GitHub Pages)에서 저장해 주세요.");}return;}
  }
  const a=document.createElement("a");a.href=URL.createObjectURL(blob);a.download=name;document.body.appendChild(a);a.click();setTimeout(()=>{URL.revokeObjectURL(a.href);a.remove();},1500);}
function exportWrong(kind){
  const items=wrongItems();if(!items.length)return;const d=new Date(),stamp=`${d.getFullYear()}${String(d.getMonth()+1).padStart(2,"0")}${String(d.getDate()).padStart(2,"0")}`;
  const title="대사 경로 아틀라스 · 오답 노트",sub=`${stamp.slice(0,4)}-${stamp.slice(4,6)}-${stamp.slice(6)} 저장 · ${items.length}문제`;
  if(kind==="txt"){
    const L=[title,sub,""];items.forEach(it=>{L.push(`[${it.n}] ${it.q}`);if(it.meta)L.push(`    (${it.meta})`);it.ch.forEach((c,i)=>L.push(`    ${"ABCD"[i]}. ${c}`));L.push(`    내 답: ${it.my}`,`    정답: ${it.a}`);if(it.x)L.push(`    해설: ${it.x}`);L.push("");});
    saveBlob(new Blob(["\ufeff"+L.join("\r\n")],{type:"text/plain;charset=utf-8"}),`오답노트_${stamp}.txt`);return;}
  saveBlob(makeDocx(title,sub,items),`오답노트_${stamp}.docx`);
}
function makeDocx(title,sub,items){
  const x=t=>String(t).replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");
  const run=(t,o)=>`<w:r><w:rPr><w:rFonts w:ascii="Malgun Gothic" w:hAnsi="Malgun Gothic" w:eastAsia="Malgun Gothic"/>${o&&o.b?"<w:b/>":""}${o&&o.c?`<w:color w:val="${o.c}"/>`:""}<w:sz w:val="${o&&o.s||21}"/></w:rPr><w:t xml:space="preserve">${x(t)}</w:t></w:r>`;
  const para=(runs,o)=>`<w:p><w:pPr>${o&&o.ind?`<w:ind w:left="${o.ind}"/>`:""}<w:spacing w:after="${o&&o.after!=null?o.after:60}"/></w:pPr>${runs}</w:p>`;
  let body=para(run(title,{b:1,s:32}),{after:80})+para(run(sub,{c:"666666"}),{after:240});
  items.forEach(it=>{
    body+=para(run(`${it.n}. `,{b:1})+run(it.q,{b:1}),{after:40});
    if(it.meta)body+=para(run(it.meta,{c:"888888",s:18}),{ind:360,after:40});
    it.ch.forEach((c,i)=>{body+=para(run(`${"ABCD"[i]}. ${c}`,c===it.a?{b:1,c:"1B7A46"}:null),{ind:360,after:20});});
    body+=para(run("내 답: ",{b:1})+run(it.my,{c:"B23D2A"}),{ind:360,after:20})+para(run("정답: ",{b:1})+run(it.a,{c:"1B7A46"}),{ind:360,after:20});
    if(it.x)body+=para(run("해설: ",{b:1})+run(it.x),{ind:360,after:20});
    body+=para("",{after:160});
  });
  const doc=`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${body}<w:sectPr><w:pgSz w:w="11906" w:h="16838"/><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134" w:header="567" w:footer="567" w:gutter="0"/></w:sectPr></w:body></w:document>`;
  const files=[["[Content_Types].xml",`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/></Types>`],
    ["_rels/.rels",`<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>`],
    ["word/document.xml",doc]];
  return new Blob([zipStore(files)],{type:"application/vnd.openxmlformats-officedocument.wordprocessingml.document"});
}
/* 압축 없는(stored) zip: docx 컨테이너용 */
function zipStore(files){
  const enc=new TextEncoder(),T=[];for(let n=0;n<256;n++){let c=n;for(let k=0;k<8;k++)c=c&1?0xEDB88320^(c>>>1):c>>>1;T[n]=c>>>0;}
  const crc=b=>{let c=0xFFFFFFFF;for(let i=0;i<b.length;i++)c=T[(c^b[i])&255]^(c>>>8);return(c^0xFFFFFFFF)>>>0;};
  const parts=[],cent=[];let off=0;
  const hdr=(n)=>{const b=new Uint8Array(n);return [b,new DataView(b.buffer)];};
  files.forEach(([name,text])=>{
    const nb=enc.encode(name),db=enc.encode(text),c=crc(db);
    const [l,lv]=hdr(30);lv.setUint32(0,0x04034b50,true);lv.setUint16(4,20,true);lv.setUint16(6,0x0800,true);lv.setUint16(8,0,true);lv.setUint32(14,c,true);lv.setUint32(18,db.length,true);lv.setUint32(22,db.length,true);lv.setUint16(26,nb.length,true);
    parts.push(l,nb,db);
    const [g,gv]=hdr(46);gv.setUint32(0,0x02014b50,true);gv.setUint16(4,20,true);gv.setUint16(6,20,true);gv.setUint16(8,0x0800,true);gv.setUint32(16,c,true);gv.setUint32(20,db.length,true);gv.setUint32(24,db.length,true);gv.setUint16(28,nb.length,true);gv.setUint32(42,off,true);
    cent.push(g,nb);off+=30+nb.length+db.length;});
  const csize=cent.reduce((a,b)=>a+b.length,0),[e,ev]=hdr(22);ev.setUint32(0,0x06054b50,true);ev.setUint16(8,files.length,true);ev.setUint16(10,files.length,true);ev.setUint32(12,csize,true);ev.setUint32(16,off,true);
  return new Blob([...parts,...cent,e]);
}
