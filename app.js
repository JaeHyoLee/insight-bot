const lecturePlan=[
  {id:1,title:"뇌 네트워크: 집중과 기본모드의 전환",minutes:10,script:"오늘의 목표는 창의성과 몰입을 뇌의 작동 관점으로 이해하고, 일상 루틴으로 설계하는 것입니다. 첫 번째는 집중 네트워크와 기본모드 네트워크 전환입니다. 두 체계는 경쟁만 하는 것이 아니라, 번갈아 켜질 때 아이디어가 나오고 해결책이 보입니다. 회의 전 60초 호흡, 업무 블록 사이의 짧은 산책 같은 전환 의식은 두 네트워크의 리듬을 맞춥니다."},
  {id:2,title:"감정과 실행기능: 명명과 재평가",minutes:10,script:"감정은 방해가 아니라 신호입니다. 불안을 '불안'이라고 정확히 이름 붙이는 것만으로도 편도체 반응이 줄고, 전전두엽이 다시 일을 시작합니다. 오늘은 60초 감정 명명 루틴을 연습합니다. 팀 채널에 하루 한 번 '기분 한 줄'을 공유하는 것도 협업에 도움이 됩니다."},
  {id:3,title:"의도적 멍 때리기: 마이크로브레이크",minutes:10,script:"아이디어는 종종 집중을 살짝 풀었을 때 등장합니다. 의도적인 마이크로브레이크—예: 3분 창밖 보기, 90초 스트레칭—는 기본모드 네트워크를 활성화하여 연결을 돕습니다. 집중 블록 45~60분 후 5분 휴식을 설계하세요."},
  {id:4,title:"기억과 학습: 수면, 간격 반복, 회복",minutes:10,script:"기억은 반복과 휴식에서 고정됩니다. 짧은 간격 반복과 충분한 수면은 새로운 연결을 강화합니다. 릴리즈 주간일수록 수면과 가벼운 운동을 우선시하세요. 팀 학습은 매주 30분 '요약 회의'로 리듬을 만드세요."},
  {id:5,title:"공감과 연결: 성과를 높이는 사회적 뇌",minutes:10,script:"성과는 개인 기술만으로 나오지 않습니다. 서로의 관점을 이해하고 연결을 만드는 '사회적 뇌'가 필요합니다. 5분 대화 프로토콜—상대의 목표, 제약, 다음 행동을 묻는 짧은 질문—을 회의 시작 전에 시도해 보세요."},
  {id:6,title:"30일 실천 계획: 일하는 뇌 루틴",minutes:10,script:"마지막으로 30일 플랜입니다. 1) 업무 시작 전 60초 전환 의식, 2) 45~60분 집중 후 5분 의도적 휴식, 3) 회의 후 2분 회고, 4) 하루 마감 전 감정 라벨 1줄, 5) 수면 위생 체크."},
];

let corpus=[];
fetch('./data/corpus.json').then(r=>r.json()).then(j=>{corpus=j;init();});

function init(){
  const sel=document.getElementById('section');
  lecturePlan.forEach((s,i)=>{const o=document.createElement('option');o.value=i;o.textContent=`${i+1}. ${s.title} (${s.minutes}분)`;sel.appendChild(o);});
  const script=document.getElementById('script');
  const ttsOn=document.getElementById('ttsOn');
  const synth=window.speechSynthesis;
  let speaking=false,u=null;

  function speak(text){
    if(!ttsOn.checked||!text) return;
    if(speaking){ synth.cancel(); speaking=false; }
    u=new SpeechSynthesisUtterance(text);
    const vs=synth.getVoices(); const ko=vs.find(v=>v.lang&&v.lang.toLowerCase().startsWith('ko'));
    if(ko) u.voice=ko; u.rate=1.0; u.pitch=1.0;
    u.onend=()=>speaking=false; u.onerror=()=>speaking=false;
    synth.speak(u); speaking=true;
  }
  function loadSection(){ const idx=parseInt(sel.value,10); const s=lecturePlan[idx]; script.value=s.script; }
  sel.onchange=loadSection; loadSection();
  document.getElementById('play').onclick=()=>speak(script.value);
  document.getElementById('pause').onclick=()=>{ if(speaking){ synth.pause(); speaking=false; } };
  document.getElementById('stop').onclick=()=>{ synth.cancel(); speaking=false; };

  // Build lunr index
  const idx=lunr(function(){ this.ref('id'); this.field('title',{boost:2}); this.field('summary'); this.field('topics'); corpus.forEach(d=>this.add(d)); });

  const chat=document.getElementById('chat');
  function addMsg(role,html){ const d=document.createElement('div'); d.className='msg '+(role==='user'?'user':''); d.innerHTML=html; chat.appendChild(d); chat.scrollTop=chat.scrollHeight; }

  document.getElementById('ask').onclick=()=>{
    const q=document.getElementById('q').value.trim(); if(!q) return;
    addMsg('user','질문: '+q);
    const results=idx.search(q).slice(0,5);
    if(results.length===0){ addMsg('bot','관련 자료를 찾지 못했습니다. 질문을 더 구체화해 주세요.'); return; }
    const hits=results.map(r=>corpus.find(c=>c.id==r.ref));
    const bullets=hits.map(h=>`<li><b>${h.title}</b> — <a href="${h.url}" target="_blank">${h.source}</a> (${h.date||'n.d.'})<br/><span class="small">${h.summary}</span></li>`).join('');
    const topics=[...new Set(hits.flatMap(h=>(h.topics||'').split(',').map(s=>s.trim())).filter(Boolean))].slice(0,6);
    const answer=`요점: 질문과 관련된 공개 자료를 바탕으로, <b>${topics.join(', ')}</b> 주제가 핵심으로 보입니다.<br/>
    실천 팁:<ul><li>짧은 전환 의식(60초 호흡)</li><li>하루 1회 감정 라벨링</li><li>45~60분 집중 후 5분 마이크로브레이크</li></ul>
    <div class="refs"><b>출처</b>: 관련 자료 상위 3–5개</div><ol>${bullets}</ol>`;
    addMsg('bot',answer);
    if(ttsOn.checked){ speak(answer.replace(/<[^>]+>/g,'')); }
  };
}
