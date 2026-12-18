'use strict';
const $ = id => document.getElementById(id);
const esc = v => String(v ?? '').replace(/[&<>"']/g, c => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const fmt = (v, suffix = '', digits = 2) => v == null ? '정보 없음' : Number(v).toLocaleString('ko-KR', {maximumFractionDigits:digits}) + suffix;
const FIELDS = [
 ['💻 컴퓨터·AI','컴퓨터 소프트웨어 데이터 인공지능 AI 정보보안 정보통신 IT 사이버'],
 ['🤖 기계·전자','기계 전자 전기 로봇 반도체 자동차 메카트로닉스 모빌리티'],
 ['🏗️ 건축·환경','건축 환경 토목 도시 조경 건설 에너지'],
 ['🌊 해양·물류','해양 물류 해사 항해 항만 해운 선박 조선 수산'],
 ['🩺 의료·건강','의예 의학 간호 보건 약학 약과학 한의 치의 물리치료 작업치료 응급 재활 방사선 임상병리 치위생 안경 건강'],
 ['🧑‍🏫 교육','교육 사범 교직'],['💰 경영·경제','경영 경제 회계 세무 금융 무역 창업 비즈니스'],
 ['🎨 디자인·미술','디자인 미술 회화 조형 시각 패션 공예'],['🎬 미디어·방송','미디어 방송 영상 영화 언론 광고 콘텐츠 애니메이션'],
 ['🌏 외국어·국제','영어 영문 중국 중어 일어 일본 독어 독일 불어 프랑스 외국어 국제 글로벌 통번역'],
 ['🧬 생명·식품','생명 바이오 식품 영양 생물 농학 원예 축산 동물'],['⚖️ 사회·행정·법','사회 행정 법학 법무 경찰 복지 정치 외교 공공'],
 ['⚽ 체육·스포츠','체육 스포츠 운동 태권도 레저'],['🔬 수학·과학','수학 통계 물리 화학 과학 천문 지질 지구'],
 ['📚 인문·역사','인문 역사 사학 철학 국어 국문 문학 고고 문화'],['🎵 음악·공연','음악 공연 연극 성악 작곡 실용음악 무용 연기 기악']
].map(([name, words]) => ({name, words:words.split(' ')}));
const SUBJECTS = {
 '국어':'국어 국문 문학 언론 미디어 교육','수학':'수학 통계 데이터 금융 컴퓨터 공학','영어':'영어 영문 국제 글로벌 무역 통번역',
 '사회':'사회 행정 법학 정치 경제 경영 복지','역사':'역사 사학 고고 문화 인문','물리':'물리 기계 전자 전기 항공 해양 공학',
 '화학':'화학 화공 신소재 약학 에너지','생명과학':'생명 바이오 생물 간호 의예 식품 보건','지구과학':'지구 지질 환경 해양 천문 기상',
 '정보':'컴퓨터 소프트웨어 데이터 인공지능 정보 AI','미술':'미술 디자인 회화 조형 건축','음악':'음악 공연 성악 작곡 기악','체육':'체육 스포츠 운동 재활 레저'
};
const EXPERIENCES = [
 ['코딩 프로그래밍 개발 앱 컴퓨터 해킹','컴퓨터 소프트웨어 데이터 인공지능 정보'],['AI 인공지능 데이터 분석','데이터 인공지능 컴퓨터 통계'],
 ['봉사 돌봄 멘토링','복지 간호 교육 보건 사회'],['로봇 메이커 전자 발명','로봇 기계 전자 전기 공학'],['과학 실험 탐구 연구','과학 물리 화학 생명 바이오'],
 ['그림 디자인 미술 드로잉','미술 디자인 회화 조형'],['영상 유튜브 방송 영화 사진 편집','영상 미디어 방송 영화 콘텐츠'],['독서 글쓰기 토론 신문 문학','국어 국문 문학 인문 언론 법학'],
 ['환경 생태 기후 재활용','환경 에너지 생물 지구'],['운동 축구 야구 스포츠 체육','체육 스포츠 운동 재활'],['밴드 합창 악기 음악 공연 연극','음악 공연 연극 성악 기악'],
 ['영어 외국어 국제 번역 여행','영어 국제 관광 글로벌 통번역'],['창업 경제 주식 경영 마케팅','경영 경제 금융 회계 광고'],['요리 식품 영양 제과','식품 영양 조리'],['배 선박 바다 해양 물류','해양 항해 선박 물류 해사'],['건축 집 모형','건축 도시 토목']
].map(([terms,words])=>({terms:terms.split(' '),words:words.split(' ')}));
const regions = [...new Set(ADMISSIONS.map(r=>r.지역))].sort((a,b)=>a.localeCompare(b,'ko'));
const defaults = {grade:'3.5',scale:'9',regions:[],fields:[],subjects:[],experience:'',ownership:'all',department:'',sort:'fit'};
function readStore(key, fallback) {try {return JSON.parse(localStorage.getItem(key)) ?? fallback;}catch{return fallback;}}
let state = {...defaults,...readStore('dream-university-inputs-v1',{})};
for(const key of ['regions','fields','subjects']) if(!Array.isArray(state[key]))state[key]=[];
let saved = readStore('dream-university-saved-v1',{departments:[],universities:[]});
if(!Array.isArray(saved.departments)||!Array.isArray(saved.universities))saved={departments:[],universities:[]};
saved.departments=saved.departments.filter(i=>Number.isInteger(i)&&ADMISSIONS[i]);
saved.universities=saved.universities.filter(n=>typeof n==='string');
let compared = [], universityScope = '', browseRegions = ['부산'], limits={안정:10,적정:10,도전:10}, browseLimit=18;
let activeTab='recommend', storageWarning=false, lastResults=[];
const universities = [...new Set(ADMISSIONS.map(r=>r.대학명))].map(name=>{
 const rows=ADMISSIONS.filter(r=>r.대학명===name);return {name,region:rows[0].지역,ownership:rows[0].설립,departments:new Set(rows.map(r=>r.모집단위)).size,info:UNIV_INFO[name]||{}};
});
function toast(message){$('toast').textContent=message;$('toast').hidden=false;clearTimeout(toast.timer);toast.timer=setTimeout(()=>$('toast').hidden=true,3200);}
function writeStore(key,value){try{localStorage.setItem(key,JSON.stringify(value));}catch{if(!storageWarning){toast('브라우저가 저장을 허용하지 않아 이번 화면에서만 유지돼요.');storageWarning=true;}}}
function saveInputs(){writeStore('dream-university-inputs-v1',state);}
function saveFavorites(){writeStore('dream-university-saved-v1',saved);$('fav-count').textContent=saved.departments.length+saved.universities.length;}
function renderChips(id,options,selected){$(id).innerHTML=options.map((n,i)=>`<button type="button" class="chip" data-chip="${esc(id)}" data-value="${esc(n)}" aria-pressed="${selected.includes(n)}">${esc(n)}</button>`).join('');}
function syncForm(){for(const [id,key] of [['grade','grade'],['scale','scale'],['experience','experience'],['ownership','ownership'],['department','department'],['rec-sort','sort']])$(id).value=state[key];$('grade').max=state.scale==='5'?'5':'9';renderChips('rec-regions',regions,state.regions);renderChips('fields',FIELDS.map(f=>f.name),state.fields);renderChips('subjects',Object.keys(SUBJECTS),state.subjects);}
function interpolate(value,x,y){if(value<=x[0])return y[0];for(let i=1;i<x.length;i++)if(value<=x[i])return y[i-1]+(value-x[i-1])/(x[i]-x[i-1])*(y[i]-y[i-1]);return y[y.length-1];}
function convertGrade(grade){return interpolate(interpolate(grade,[1,2,3,4,5],[5,22,50,78,95]),[2,7.5,17,31.5,50,68.5,83,92.5,98],[1,2,3,4,5,6,7,8,9]);}
function classify(grade,cut){if(cut==null)return null;const gap=cut-grade;return gap>=.5-1e-9?'안정':gap>=-.5-1e-9?'적정':gap>=-1-1e-9?'도전':null;}
function includesWord(name,words){return words.some(w=>name.toLowerCase().includes(w.toLowerCase()));}
function fit(row){let points=0,reasons=[];const name=row.모집단위;
 const field=FIELDS.filter(f=>state.fields.includes(f.name)&&includesWord(name,f.words));if(field.length){points+=3;reasons.push('관심 '+field.map(f=>f.name.replace(/^\S+\s/, '')).join('·')+' +3');}
 const subjects=state.subjects.filter(s=>SUBJECTS[s]&&includesWord(name,SUBJECTS[s].split(' ')));if(subjects.length){points+=2;reasons.push('과목 '+subjects.join('·')+' +2');}
 const activity=state.experience.trim().toLowerCase();const matches=EXPERIENCES.filter(e=>e.terms.some(t=>activity.includes(t.toLowerCase()))&&includesWord(name,e.words));
 const direct=activity.split(/[\s,，·/]+/).filter(w=>w.length>=2&&!['동아리','활동','경험','대회','참여','프로젝트'].includes(w)).filter(w=>name.toLowerCase().includes(w));
 if(matches.length||direct.length){points+=1.5;const terms=[...new Set([...matches.flatMap(m=>m.terms.filter(t=>activity.includes(t.toLowerCase()))),...direct])];reasons.push('경험 '+terms.join('·')+' +1.5');}
 return {percent:Math.round(points/6.5*100),reasons};
}
function ownershipMatches(value,selection){return selection==='all'||(selection==='private'?value==='사립':value!=='사립');}
function compareNumbers(a,b,ascending=true){if(a==null&&b==null)return 0;if(a==null)return 1;if(b==null)return -1;return ascending?a-b:b-a;}
function calculate(){const input=Number(state.grade);if(!Number.isFinite(input)||input<1||input>(state.scale==='5'?5:9))return [];
 const grade=state.scale==='5'?convertGrade(input):input;const hasInterest=state.fields.length||state.subjects.length||state.experience.trim();
 return ADMISSIONS.map((row,id)=>({row,id})).filter(({row})=>(!universityScope||row.대학명===universityScope)&&(!state.regions.length||state.regions.includes(row.지역))&&ownershipMatches(row.설립,state.ownership)&&row.모집단위.toLowerCase().includes(state.department.trim().toLowerCase())).map(o=>({...o,...fit(o.row),bucket:classify(grade,o.row.컷70),distance:Math.abs(grade-o.row.컷70)})).filter(o=>o.bucket&&(!hasInterest||o.percent>0)).sort((a,b)=>{
  if(state.sort==='distance')return a.distance-b.distance||b.percent-a.percent;
  if(state.sort==='competition')return compareNumbers(a.row.경쟁률,b.row.경쟁률)||b.percent-a.percent;
  if(state.sort==='capacity')return compareNumbers(a.row.모집인원,b.row.모집인원,false)||b.percent-a.percent;
  return b.percent-a.percent||a.distance-b.distance||a.id-b.id;
 });
}
function star(id,isUniversity=false){const active=isUniversity?saved.universities.includes(id):saved.departments.includes(id);return `<button type="button" class="star ${active?'active':''}" data-${isUniversity?'univ-star':'star'}="${esc(id)}" aria-label="${active?'관심 해제':'관심 저장'}: ${esc(isUniversity?id:ADMISSIONS[id].대학명+' '+ADMISSIONS[id].모집단위)}" aria-pressed="${active}">${active?'⭐':'☆'}</button>`;}
function admissionCard(o){const r=o.row;return `<article class="admission-card"><div class="card-top"><h3>${esc(r.대학명)}</h3>${star(o.id)}</div><div class="department">${esc(r.모집단위)}</div><div class="meta">${esc(r.전형명)}</div><div class="tags"><span class="tag">${esc(r.지역)}</span><span class="tag">${esc(r.설립)}</span><span class="tag">${esc(r.계열)}</span>${state.scale==='5'?'<span class="tag convert">환산 비교</span>':''}</div><div class="numbers"><div><span>70% 컷</span><b>${fmt(r.컷70,'등급')}</b></div><div><span>경쟁률</span><b>${fmt(r.경쟁률,':1')}</b></div><div><span>모집인원</span><b>${fmt(r.모집인원,'명',0)}</b></div></div><div class="fit-label"><span>나와의 어울림</span><b>${o.percent}%</b></div><div class="track" role="meter" aria-label="어울림" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${o.percent}"><div class="fill" style="width:${o.percent}%"></div></div><div class="reasons">${o.reasons.length?esc(o.reasons.join(' · ')):'관심 분야·과목·경험을 입력하면 어울림을 계산해요.'}</div>${r.모집인원==null||r.컷50>r.컷70?'<div class="warning">ⓘ 원본 확인 필요: '+(r.모집인원==null?'모집인원 정보 없음':'50·70% 컷 순서')+'</div>':''}</article>`;}
function renderResults(){lastResults=calculate();let html='<div class="notice">⚠️ 합격 가능/불가능이 아니라 2026학년도 70% 컷과 비교한 참고치예요. 환산등급은 대학마다 계산 방식이 달라요.</div>';
 if(universityScope)html+=`<div class="scope"><b>${esc(universityScope)} 학과만 보고 있어요</b><button data-clear-scope>✕ 전체 대학 보기</button></div>`;
 if(state.scale==='5'&&Number(state.grade)>=1&&Number(state.grade)<=5)html+=`<div class="notice conversion">내 5등급제 ${esc(state.grade)}등급을 9등급제 ${convertGrade(Number(state.grade)).toFixed(2)}등급으로 바꿔 비교했어요. 대략적인 환산이라 참고만 해요.</div>`;
 if(!$('grade').checkValidity()){html+='<p class="empty">등급 범위에 맞는 내신 평균을 입력해 주세요.</p>';$('results').innerHTML=html;return;}
 const groups=new Map();for(const o of lastResults){if(!groups.has(o.row.모집단위))groups.set(o.row.모집단위,{percent:o.percent,names:new Set()});groups.get(o.row.모집단위).names.add(o.row.대학명);}
 const top=[...groups].sort((a,b)=>b[1].percent-a[1].percent||b[1].names.size-a[1].names.size||a[0].localeCompare(b[0],'ko')).slice(0,5);
 html+=`<div class="top-five"><h3>🎯 나와 어울리는 학과 TOP 5</h3><div class="chips">${top.map(([name,g])=>`<button class="chip" data-top="${esc(name)}">${esc(name)} · ${g.percent}% · ${g.names.size}곳</button>`).join('')||'<span class="muted">현재 조건에 맞는 학과가 없어요.</span>'}</div></div><div class="list-heading"><h3>나의 탐색 결과 <span class="muted">${lastResults.length.toLocaleString()}건</span></h3><span>전형별 표시 · 관심 조건을 바꾸며 살펴보세요</span></div><div class="results-grid">`;
 for(const [bucket,color,caption] of [['안정','#218365','컷보다 여유 있어요'],['적정','#1686bc','컷과 가까워요'],['도전','#ab6b14','조금 더 도전해요']]){const list=lastResults.filter(o=>o.bucket===bucket);html+=`<section class="bucket" style="--bucket:${color}"><div class="bucket-title"><h3>${bucket}</h3><span>${list.length.toLocaleString()}건</span><p>${caption}</p></div>${list.slice(0,limits[bucket]).map(admissionCard).join('')||'<div class="empty">이 조건에 맞는 결과가 없어요.<br>등급이나 관심 조건을 바꿔 보세요.</div>'}${list.length>limits[bucket]?`<button class="more" data-more="${bucket}">더 보기 +10 (${Math.min(limits[bucket],list.length)} / ${list.length})</button>`:''}</section>`;}
 $('results').innerHTML=html+'</div>';
}
const METRICS=[['신입생경쟁률','신입생 경쟁률',20,':1','#3099cb'],['취업률','취업률 · 2025',100,'%','#37a58e'],['등록금','연 평균 등록금',1000,'만원','#b294dc'],['장학금','학생 1인당 연간 장학금',800,'만원','#e3ad4b'],['기숙사','기숙사 수용률',100,'%','#5cacc0']];
function metric(info,m){const [key,label,max,suffix,color]=m,v=info[key];return `<div class="metric"><div class="metric-head"><span>${label}</span><b>${fmt(v,suffix)}</b></div>${v==null?'':`<div class="track" role="meter" aria-label="${label}" aria-valuemin="0" aria-valuemax="${max}" aria-valuenow="${Math.min(v,max)}" aria-valuetext="${fmt(v,suffix)}"><div class="fill" style="width:${Math.min(100,Math.max(0,v/max*100))}%;background:${color}"></div></div>`}</div>`;}
function renderBrowse(){const query=$('univ-search').value.trim().toLowerCase();const only=$('only-favorites').checked;const interestNames=new Set([...saved.universities,...saved.departments.map(id=>ADMISSIONS[id].대학명)]);const sort=$('browse-sort').value;
 const list=universities.filter(u=>u.name.toLowerCase().includes(query)&&(!browseRegions.length||browseRegions.includes(u.region))&&ownershipMatches(u.ownership,$('browse-ownership').value)&&(!only||interestNames.has(u.name)));
 const sortKeys={competition:['신입생경쟁률',false],employment:['취업률',false],tuition:['등록금',true],scholarship:['장학금',false],dorm:['기숙사',false]};
 list.sort((a,b)=>{const k=sortKeys[sort];return (k?compareNumbers(a.info[k[0]],b.info[k[0]],k[1]):0)||a.name.localeCompare(b.name,'ko');});
 $('univ-count').textContent=`🎓 ${list.length}개 대학`;
 $('univ-cards').innerHTML=list.slice(0,browseLimit).map(u=>`<article class="univ-card"><div class="card-top"><h3>${esc(u.name)}</h3>${star(u.name,true)}</div><div class="tags"><span class="tag">${esc(u.region)}</span><span class="tag">${esc(u.ownership)}</span><span class="tag">재학생 ${fmt(u.info.재학생,'명',0)}</span><span class="tag">모집단위 ${u.departments}개</span></div>${METRICS.map(m=>metric(u.info,m)).join('')}<button class="recommend-univ" data-recommend="${esc(u.name)}">🎯 이 대학 학과 추천</button></article>`).join('')+(list.length>browseLimit?'<button class="more" data-browse-more>대학 더 보기 +18</button>':'')||( '<div class="empty">조건에 맞는 대학이 없어요.</div>');
}
function renderFavorites(){const unique=[...new Set(saved.universities)];$('saved-universities').innerHTML='<h3>⭐ 관심 대학</h3><div class="chips">'+(unique.map(n=>`<span class="chip">${esc(n)} <button data-univ-star="${esc(n)}" aria-label="${esc(n)} 관심 해제">✕</button><button data-recommend="${esc(n)}">학과 보기 ↗</button></span>`).join('')||'<p class="muted">대학 둘러보기에서 별을 눌러 관심 대학을 모아 보세요.</p>')+'</div>';
 $('saved-departments').innerHTML='<div class="list-heading"><h3>관심 학과 '+saved.departments.length+'개</h3><span>체크해서 최대 3개 비교 · '+compared.length+'/3 선택</span></div>'+(saved.departments.map(id=>{const r=ADMISSIONS[id];return `<div class="saved-row"><input type="checkbox" data-compare="${id}" ${compared.includes(id)?'checked':''} aria-label="${esc(r.대학명+' '+r.모집단위+' '+r.전형명)} 비교 선택"><div class="saved-content"><b>${esc(r.대학명)} · ${esc(r.모집단위)}</b><span class="meta">${esc(r.전형명)} · ${esc(r.지역)} · 70% 컷 ${fmt(r.컷70,'등급')}</span></div>${star(id)}</div>`;}).join('')||'<div class="empty">아직 저장한 학과가 없어요.<br>추천받기에서 학과 카드의 ☆을 눌러 주세요.</div>');renderComparison();
}
function renderComparison(){if(!compared.length){$('comparison').innerHTML='';return;}
 const columns=compared.map(id=>({row:ADMISSIONS[id],info:UNIV_INFO[ADMISSIONS[id].대학명]||{}}));
 const specs=[['모집인원','모집인원','명','row',null],['경쟁률','경쟁률',':1','row','min'],['50% 컷','컷50','등급','row',null],['70% 컷','컷70','등급','row',null],['취업률 · 2025','취업률','%','info','max'],['연 등록금','등록금','만원','info','min'],['1인 연간 장학금','장학금','만원','info','max'],['기숙사 수용률','기숙사','%','info','max']];
 $('comparison').innerHTML='<table><caption>나란히 보는 관심 학과 <small>👑 비교 대상 중 유리한 값 · 동점은 함께 표시</small></caption><thead><tr><th scope="col">비교 항목</th>'+columns.map(c=>`<th scope="col">${esc(c.row.대학명)}<br>${esc(c.row.모집단위)}<br><span class="muted">${esc(c.row.전형명)}</span></th>`).join('')+'</tr></thead><tbody>'+specs.map(([label,key,suffix,source,direction])=>{const values=columns.map(c=>c[source][key]??null),valid=values.filter(v=>v!=null);const best=direction&&valid.length>1?Math[direction](...valid):null;return `<tr><th scope="row">${label}</th>`+values.map(v=>`<td class="${best!=null&&v===best?'best':''}">${best!=null&&v===best?'👑 ':''}${fmt(v,suffix)}</td>`).join('')+'</tr>';}).join('')+'</tbody></table>';
}
function switchTab(tab){activeTab=tab;for(const name of ['recommend','browse','favorites']){$(name).hidden=name!==tab;$('tab-'+name).setAttribute('aria-selected',String(name===tab));$('tab-'+name).tabIndex=name===tab?0:-1;}if(tab==='browse')renderBrowse();if(tab==='favorites')renderFavorites();}
function resetLimits(){limits={안정:10,적정:10,도전:10};}
document.addEventListener('click',event=>{const b=event.target.closest('button');if(!b)return;
 if(b.dataset.tab){switchTab(b.dataset.tab);return;}
 if(b.dataset.chip){const group=b.dataset.chip,value=b.dataset.value;const key={'rec-regions':'regions',fields:'fields',subjects:'subjects'}[group];let values=key?state[key]:browseRegions;values=values.includes(value)?values.filter(v=>v!==value):[...values,value];if(key){state[key]=values;saveInputs();syncForm();resetLimits();renderResults();}else{browseRegions=values;renderChips(group,regions,values);browseLimit=18;renderBrowse();}return;}
 if(b.hasAttribute('data-star')){const id=Number(b.dataset.star);saved.departments=saved.departments.includes(id)?saved.departments.filter(v=>v!==id):[...saved.departments,id];compared=compared.filter(v=>saved.departments.includes(v));saveFavorites();renderResults();if(activeTab==='favorites')renderFavorites();return;}
 if(b.hasAttribute('data-univ-star')){const n=b.dataset.univStar;saved.universities=saved.universities.includes(n)?saved.universities.filter(v=>v!==n):[...saved.universities,n];saveFavorites();if(activeTab==='browse')renderBrowse();if(activeTab==='favorites')renderFavorites();return;}
 if(b.dataset.more){limits[b.dataset.more]+=10;renderResults();return;}
 if(b.hasAttribute('data-browse-more')){browseLimit+=18;renderBrowse();return;}
 if(b.dataset.top){state.department=b.dataset.top;syncForm();saveInputs();resetLimits();renderResults();return;}
 if(b.dataset.recommend){universityScope=b.dataset.recommend;state.regions=[];state.ownership='all';state.department='';saveInputs();syncForm();resetLimits();renderResults();switchTab('recommend');$('results').scrollIntoView({behavior:'smooth',block:'start'});return;}
 if(b.hasAttribute('data-clear-scope')){universityScope='';resetLimits();renderResults();return;}
 if(b.id==='reset'){state={...defaults,regions:[],fields:[],subjects:[]};universityScope='';syncForm();saveInputs();resetLimits();renderResults();}
});
$('recommend-form').addEventListener('submit',e=>{e.preventDefault();resetLimits();renderResults();$('results').scrollIntoView({behavior:'smooth',block:'start'});});
const inputKeys={grade:'grade',scale:'scale',experience:'experience',ownership:'ownership',department:'department','rec-sort':'sort'};
for(const [id,key] of Object.entries(inputKeys))$(id).addEventListener(['scale','ownership','rec-sort'].includes(id)?'change':'input',()=>{state[key]=$(id).value;if(id==='scale'){$('grade').max=state.scale==='5'?'5':'9';}saveInputs();resetLimits();renderResults();});
for(const id of ['univ-search','browse-ownership','browse-sort','only-favorites'])$(id).addEventListener(id==='univ-search'?'input':'change',()=>{browseLimit=18;renderBrowse();});
document.addEventListener('change',e=>{if(e.target.matches('[data-compare]')){const id=Number(e.target.dataset.compare);if(e.target.checked){if(compared.length===3){e.target.checked=false;toast('비교는 최대 3곳까지 선택할 수 있어요.');return;}compared.push(id);}else compared=compared.filter(v=>v!==id);renderFavorites();}});
document.querySelector('[role=tablist]').addEventListener('keydown',e=>{if(!['ArrowLeft','ArrowRight','Home','End'].includes(e.key))return;e.preventDefault();const tabs=['recommend','browse','favorites'];let i=tabs.indexOf(activeTab);i=e.key==='Home'?0:e.key==='End'?2:(i+(e.key==='ArrowRight'?1:2))%3;switchTab(tabs[i]);$('tab-'+tabs[i]).focus();});
syncForm();renderChips('browse-regions',regions,browseRegions);saveFavorites();renderResults();
$('link-audit').innerHTML=`<p>입결의 ${universities.length}개 대학·캠퍼스 중 ${universities.length-UNLINKED_UNIVERSITIES.length}개 연결 · 미연결 ${UNLINKED_UNIVERSITIES.length}개${UNLINKED_UNIVERSITIES.length?': '+UNLINKED_UNIVERSITIES.map(esc).join(', '):' (없음)'}</p><p>동일 이름은 본교, 제N캠퍼스는 해당 캠퍼스, 이름에 지역명이 붙은 본교는 괄호 앞 이름으로 연결했습니다. 글로컬·세종·WISE·미래·ERICA는 엑셀의 동일 이름 분교입니다. 아래 표에서 실제 연결 행을 확인할 수 있습니다. 0·빈값·-는 정보 없음입니다.</p><div style="overflow-x:auto;max-height:420px"><table><thead><tr><th>입결 대학명</th><th>엑셀 학교명</th><th>캠퍼스</th><th>Sheet1 행</th></tr></thead><tbody>${universities.map(u=>`<tr><td>${esc(u.name)}</td><td>${esc(u.info.학교명||'미연결')}</td><td>${esc(u.info.캠퍼스||'정보 없음')}</td><td>${fmt(u.info.엑셀행,'',0)}</td></tr>`).join('')}</tbody></table></div>`;
