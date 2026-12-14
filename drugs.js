/* ================= 약물 · 질환 ================= */
const DS = { cat: "all", q: "", hl: "" };
const KIND_LAB = { drug: "약물", modulator: "조절 물질", disease: "질환", toxin: "독성 · 억제제", tracer: "진단 추적자" };
function drugMatches(d) {
  if (DS.cat !== "all" && d.cat !== DS.cat) return false;
  if (!DS.q) return true;
  const hay = [d.n, (d.alias || []).join(" "), d.use, d.mech, d.targets.map(t => (E[t[0]] ? E[t[0]].n + " " + (E[t[0]].ab || "") : t[0])).join(" ")].join(" ").toLowerCase();
  return hay.indexOf(DS.q.toLowerCase()) >= 0;
}
function drugChain(c) {
  return `<div class="dchain">${c.map((s, i) => `${i ? '<span class="dar" aria-hidden="true">→</span>' : ""}<span class="dstep${s.charAt(0) === "⊣" ? " blk" : ""}">${h(s)}</span>`).join("")}</div>`;
}
function drugCard(d) {
  const a = ACT[d.act], first = d.targets[0], u = first && (ENZUSE[first[0]] || [])[0];
  return `<article class="dcard${DS.hl === d.id ? " hl" : ""}" id="drug-${d.id}">
   <div class="dtop"><span class="dkind k-${d.kind}">${h(KIND_LAB[d.kind])}</span><span class="chip" style="color:var(--c${d.ch})">Ch.${d.ch}</span><span class="abadge ${a[1]}">${h(a[0])}</span></div>
   <h3>${h(d.n)}</h3>
   ${d.alias ? `<div class="dalias">${d.alias.map(x => `<span class="chip">${h(x)}</span>`).join("")}</div>` : ""}
   ${drugChain(d.chain)}
   <div class="dsec"><h5>${d.kind === "disease" ? "관련 효소" : "표적"}</h5><div class="linklist">${d.targets.map(t => { const uu = (ENZUSE[t[0]] || [])[0]; const e = E[t[0]]; return `<button class="linkbtn" data-go="${uu ? uu.pid : d.pid}|enz|${h(t[0])}"><b>${h(e ? (e.ab || e.n) : t[0])}</b> · ${h(t[1])}</button>`; }).join("")}</div></div>
   <div class="dsec"><h5>${d.kind === "disease" ? "원인" : "작용 기전"}</h5><div>${h(d.mech)}</div></div>
   <div class="dsec"><h5>${d.kind === "disease" ? "결과 · 관련 약물" : "효과"}</h5><div>${h(d.effect)}</div></div>
   <div class="dsec"><h5>${d.kind === "disease" ? "치료" : "적응증 · 용도"}</h5><div>${h(d.use)}</div></div>
   <div class="dfoot"><small>근거: ${d.src === "강의" ? "강의 슬라이드" : "교재 일반지식"}</small><span class="linklist"><button class="linkbtn" data-go="${d.pid}||">경로 도식</button>${first && OV_E.some(e => e[2] === first[0]) ? `<button class="linkbtn" data-ovgo="${h(first[0])}">전체 지도</button>` : ""}</span></div>
  </article>`;
}
function renderDrugList() {
  const list = DRUGS.filter(drugMatches), el = $("#drugGrid");
  if (!el) return;
  const groups = DS.cat === "all" ? Object.keys(DCAT) : [DS.cat];
  let out = "";
  groups.forEach(c => { const ds = list.filter(d => d.cat === c); if (ds.length) out += `<h3 class="dgh">${h(DCAT[c])} <small>${ds.length}</small></h3><div class="dgrid">${ds.map(drugCard).join("")}</div>`; });
  el.innerHTML = out || `<p class="empty-hint">"${h(DS.q)}"에 맞는 약물·질환이 없습니다. 효소 이름(예: HMG-CoA reductase, COX)이나 약 이름으로 찾아보세요.</p>`;
}
function renderDrugs() {
  const counts = {}; DRUGS.forEach(d => counts[d.cat] = (counts[d.cat] || 0) + 1);
  $("#v-drugs").innerHTML = `<div class="pw-head"><div class="eyebrow" style="color:var(--accent)">약물 · 질환</div><h2>어떤 효소를 어떻게 건드리나</h2>
   <p class="sum">강의에 나온 약물·조절 물질·유전 대사 질환을 표적 효소 기준으로 모았습니다. 흐름 줄의 <b class="blkt">⊣</b>는 막히는 지점입니다. 표적 효소를 누르면 그 효소 카드가 있는 경로 도식으로 이동합니다.</p></div>
   <div class="dbar"><div class="cmp-tabs" role="group" aria-label="분류">${[["all", "전체", DRUGS.length]].concat(Object.keys(DCAT).map(c => [c, DCAT[c], counts[c] || 0])).map(x => `<button class="toggle" data-dcat="${x[0]}" aria-pressed="${DS.cat === x[0]}">${h(x[1])} <small>${x[2]}</small></button>`).join("")}</div>
   <input id="drugSearch" type="search" placeholder="약물·효소 찾기 (예: statin, COX, PEPCK)" value="${h(DS.q)}" autocomplete="off"></div>
   <div class="legend alegend">${Object.keys(ACT).map(k => `<span><span class="abadge ${ACT[k][1]}">${h(ACT[k][0])}</span></span>`).join("")}</div>
   <div id="drugGrid"></div>`;
  renderDrugList();
  $("#drugSearch").addEventListener("input", ev => { DS.q = ev.target.value.trim(); renderDrugList(); });
  if (DS.hl) { const c = document.getElementById("drug-" + DS.hl); if (c) c.scrollIntoView({ block: "center" }); }
}
function showDrug(id) { DS.cat = "all"; DS.q = ""; DS.hl = id; if (S.view !== "drugs") setView("drugs"); else renderDrugs(); }
function ovGoEnz(id) {
  S.sel = { t: "enz", id: id }; if (S.view !== "overview") setView("overview"); else renderOverview();
  const ei = OV_E.findIndex(e => e[2] === id); if (ei >= 0) { const g = ovEdgeGeom(OV_E[ei]); ovCenterOn(g.mx, g.my, 760); }
  ovHighlight(); renderDetail(); syncSheet();
}
document.addEventListener("click", ev => {
  const t = ev.target.closest("[data-dcat],[data-drug],[data-ovgo]"); if (!t) return;
  if (t.dataset.dcat) { DS.cat = t.dataset.dcat; DS.hl = ""; renderDrugs(); return; }
  if (t.dataset.drug) { showDrug(t.dataset.drug); return; }
  if (t.dataset.ovgo) { ovGoEnz(t.dataset.ovgo); return; }
});
