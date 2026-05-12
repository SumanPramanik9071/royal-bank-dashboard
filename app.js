'use strict';
// ── DATA ─────────────────────────────────────────────────────────────────────
const TX = [
  {id:1,name:'Salary Deposit',   date:'May 10 2026',amount:+87500,type:'income', icon:'💼',ibg:'rgba(52,211,153,.15)', cat:'Salary',    cc:'#34d399'},
  {id:2,name:'Netflix',          date:'May 9 2026', amount:-1599, type:'expense',icon:'🎬',ibg:'rgba(248,113,113,.15)',cat:'Subscriptions',cc:'#f87171'},
  {id:3,name:'Amazon Purchase',  date:'May 8 2026', amount:-24900,type:'expense',icon:'🛒',ibg:'rgba(251,146,60,.15)', cat:'Shopping',  cc:'#fb923c'},
  {id:4,name:'Freelance Payment',date:'May 7 2026', amount:+24500,type:'income', icon:'💻',ibg:'rgba(52,211,153,.15)', cat:'Freelance', cc:'#34d399'},
  {id:5,name:'Starbucks',        date:'May 7 2026', amount:-850,  type:'expense',icon:'☕',ibg:'rgba(167,139,250,.15)',cat:'Food',      cc:'#a78bfa'},
  {id:6,name:'Spotify',          date:'May 6 2026', amount:-999,  type:'expense',icon:'🎵',ibg:'rgba(96,165,250,.15)', cat:'Subscriptions',cc:'#60a5fa'},
  {id:7,name:'Uber Ride',        date:'May 5 2026', amount:-2440, type:'expense',icon:'🚗',ibg:'rgba(244,114,182,.15)',cat:'Transport', cc:'#f472b6'},
  {id:8,name:'Interest Income',  date:'May 4 2026', amount:+12850,type:'income', icon:'🏦',ibg:'rgba(52,211,153,.15)', cat:'Interest',  cc:'#34d399'},
];
const fmt = v => '₹'+Math.abs(v/100).toLocaleString('en-IN',{minimumFractionDigits:2});

// ── ROUTER ────────────────────────────────────────────────────────────────────
const titles = {dashboard:['Dashboard','Welcome back, Alex 👋'],accounts:['Accounts','Manage your accounts'],transactions:['Transactions','Deposits, withdrawals & more'],analytics:['Analytics','Insights & spending trends'],cards:['Cards','Credit & Debit cards'],investments:['Investments','Your portfolio'],settings:['Settings','Account preferences']};

function showView(id){
  document.querySelectorAll('.view').forEach(v=>v.classList.remove('active'));
  document.querySelectorAll('.nav-item').forEach(n=>n.classList.remove('active'));
  const view = document.getElementById('view-'+id);
  if(view) view.classList.add('active');
  const nav = document.querySelector(`[data-view="${id}"]`);
  if(nav) nav.classList.add('active');
  const [h,s]=titles[id]||['Dashboard',''];
  document.getElementById('page-heading').textContent=h;
  document.getElementById('page-subtitle').textContent=s;
  if(id==='analytics') initAnalytics();
  if(id==='cards') renderCards('credit');
  if(id==='investments') initInvestments();
  if(id==='accounts') renderAccounts();
}

document.querySelectorAll('[data-view]').forEach(el=>{
  el.addEventListener('click',e=>{e.preventDefault();showView(el.dataset.view);});
});
document.querySelectorAll('.text-btn[data-view]').forEach(el=>{
  el.addEventListener('click',()=>showView(el.dataset.view));
});

// ── SIDEBAR TOGGLE ────────────────────────────────────────────────────────────
const sidebar=document.getElementById('sidebar');
document.getElementById('menu-toggle').addEventListener('click',()=>sidebar.classList.toggle('open'));
document.addEventListener('click',e=>{if(!sidebar.contains(e.target)&&e.target!==document.getElementById('menu-toggle'))sidebar.classList.remove('open');});

// ── TOAST ─────────────────────────────────────────────────────────────────────
function toast(msg,type='success'){
  const t=document.getElementById('toast');
  t.textContent=msg; t.className='toast show '+type;
  setTimeout(()=>t.className='toast',3000);
}

// ── SPARKLINE ─────────────────────────────────────────────────────────────────
function sparkline(id,data,color){
  const ctx=document.getElementById(id); if(!ctx)return;
  new Chart(ctx,{type:'line',data:{labels:data.map((_,i)=>i),datasets:[{data,borderColor:color,borderWidth:2,fill:true,backgroundColor:(c)=>{const g=c.chart.ctx.createLinearGradient(0,0,0,40);g.addColorStop(0,color.replace('1)','0.3)'));g.addColorStop(1,color.replace('1)','0)'));return g;},tension:0.4,pointRadius:0}]},options:{responsive:false,plugins:{legend:{display:false},tooltip:{enabled:false}},scales:{x:{display:false},y:{display:false}},animation:{duration:1200}}});
}
sparkline('sp-balance',[44,45,46,46,47,48],'rgba(167,139,250,1)');
sparkline('sp-income', [62,68,72,75,81,87],'rgba(52,211,153,1)');
sparkline('sp-expense',[28,31,33,29,31,32],'rgba(248,113,113,1)');
sparkline('sp-savings',[80,92,101,108,116,125],'rgba(96,165,250,1)');

// ── COUNTER ANIMATION ─────────────────────────────────────────────────────────
function counter(el,target,prefix='₹'){
  const dur=1400,start=performance.now();
  const tick=now=>{const t=Math.min((now-start)/dur,1),e=1-Math.pow(1-t,3);el.textContent=prefix+(target*e).toLocaleString('en-IN',{minimumFractionDigits:2,maximumFractionDigits:2});if(t<1)requestAnimationFrame(tick);};
  requestAnimationFrame(tick);
}
setTimeout(()=>{
  counter(document.getElementById('s-balance'),48291.50);
  counter(document.getElementById('s-income'),8750.00);
  counter(document.getElementById('s-expense'),3240.80);
  counter(document.getElementById('s-savings'),12500.00);
},300);

// ── CASH FLOW CHART ───────────────────────────────────────────────────────────
const cfData={
  '6m':{labels:['Dec','Jan','Feb','Mar','Apr','May'],income:[52,61,74,68,79,87],expense:[31,35,29,32,38,32]},
  '1y':{labels:['Jun','Jul','Aug','Sep','Oct','Nov','Dec','Jan','Feb','Mar','Apr','May'],income:[42,48,51,55,59,61,52,61,74,68,79,87],expense:[28,31,27,30,32,35,31,35,29,32,38,32]},
  'all':{labels:['2023','2024','2025','2026'],income:[480,620,780,350],expense:[320,410,480,160]},
};
let cfChart;
function renderCF(p){
  const d=cfData[p]; if(cfChart)cfChart.destroy();
  const ctx=document.getElementById('cashflow-chart').getContext('2d');
  const ig=ctx.createLinearGradient(0,0,0,220); ig.addColorStop(0,'rgba(52,211,153,.35)'); ig.addColorStop(1,'rgba(52,211,153,.02)');
  const eg=ctx.createLinearGradient(0,0,0,220); eg.addColorStop(0,'rgba(167,139,250,.35)'); eg.addColorStop(1,'rgba(167,139,250,.02)');
  cfChart=new Chart(ctx,{type:'line',data:{labels:d.labels,datasets:[
    {label:'Income',data:d.income,borderColor:'#34d399',backgroundColor:ig,borderWidth:2.5,tension:0.45,fill:true,pointRadius:4,pointBackgroundColor:'#34d399',pointBorderColor:'#07080f',pointBorderWidth:2},
    {label:'Expenses',data:d.expense,borderColor:'#a78bfa',backgroundColor:eg,borderWidth:2.5,tension:0.45,fill:true,pointRadius:4,pointBackgroundColor:'#a78bfa',pointBorderColor:'#07080f',pointBorderWidth:2},
  ]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false},tooltip:{backgroundColor:'rgba(13,15,30,.95)',borderColor:'rgba(167,139,250,.3)',borderWidth:1,titleColor:'#94a3b8',bodyColor:'#f1f5f9',padding:12}},scales:{x:{grid:{color:'rgba(255,255,255,.04)'},ticks:{color:'#475569',font:{size:12}}},y:{grid:{color:'rgba(255,255,255,.04)'},ticks:{color:'#475569',font:{size:12},callback:v=>v+'k'}}},animation:{duration:800}}});
}
renderCF('6m');
document.querySelectorAll('.tab-group .tab-btn').forEach(btn=>{
  btn.addEventListener('click',()=>{
    const grp=btn.closest('.tab-group');
    grp.querySelectorAll('.tab-btn').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active');
    if(btn.dataset.period) renderCF(btn.dataset.period);
  });
});

// ── QUICK TRANSFER ────────────────────────────────────────────────────────────
const people=[{n:'Raj',c:'#a78bfa'},{n:'Priya',c:'#34d399'},{n:'Sam',c:'#60a5fa'},{n:'Mia',c:'#f472b6'}];
const taEl=document.getElementById('transfer-avatars');
if(taEl){people.forEach(p=>{const d=document.createElement('div');d.className='t-avatar';d.innerHTML=`<div class="t-avatar-img" style="background:${p.c}">${p.n[0]}</div><span>${p.n}</span>`;d.addEventListener('click',()=>{document.querySelectorAll('.t-avatar').forEach(a=>a.classList.remove('selected'));d.classList.add('selected');});taEl.appendChild(d);});}
document.getElementById('qt-send')?.addEventListener('click',()=>{const a=document.getElementById('qt-amount')?.value;if(!a||+a<=0)return toast('Enter a valid amount','error');toast(`₹${parseFloat(a).toLocaleString()} sent successfully! 🎉`);document.getElementById('qt-amount').value='';document.getElementById('qt-note').value='';});

// ── DASHBOARD TX LIST ─────────────────────────────────────────────────────────
function txItem(tx){return`<li class="tx-item"><div class="tx-icon" style="background:${tx.ibg}">${tx.icon}</div><div class="tx-info"><div class="tx-name">${tx.name}</div><div class="tx-date">${tx.date}</div></div><span class="tx-category" style="background:${tx.cc}22;color:${tx.cc}">${tx.cat}</span><div class="tx-amount ${tx.amount>0?'credit':'debit'}">${tx.amount>0?'+':''}${fmt(tx.amount)}</div></li>`;}
document.getElementById('dash-tx-list').innerHTML=TX.slice(0,5).map(txItem).join('');

// ── FULL TX LIST ──────────────────────────────────────────────────────────────
function renderFullTx(filter='all'){
  const list=TX.filter(t=>filter==='all'||t.type===filter);
  document.getElementById('full-tx-list').innerHTML=list.map(txItem).join('');
}
renderFullTx();
document.querySelectorAll('[data-filter]').forEach(btn=>{
  btn.addEventListener('click',()=>{
    btn.closest('.tab-group').querySelectorAll('.tab-btn').forEach(b=>b.classList.remove('active'));
    btn.classList.add('active'); renderFullTx(btn.dataset.filter);
  });
});

// ── MODALS ────────────────────────────────────────────────────────────────────
function openModal(id){document.getElementById(id).classList.add('open');}
function closeModal(id){document.getElementById(id).classList.remove('open');}
['deposit','withdraw','transfer','pay'].forEach(k=>{
  document.getElementById('open-'+k)?.addEventListener('click',()=>openModal('modal-'+k));
});
document.querySelectorAll('.modal-close').forEach(btn=>{
  btn.addEventListener('click',()=>closeModal(btn.dataset.modal));
});
document.querySelectorAll('.modal-overlay').forEach(ov=>{
  ov.addEventListener('click',e=>{if(e.target===ov)ov.classList.remove('open');});
});
document.getElementById('confirm-deposit')?.addEventListener('click',()=>{
  const a=document.getElementById('dep-amount')?.value;
  if(!a||+a<=0)return toast('Enter a valid amount','error');
  closeModal('modal-deposit'); toast(`Deposited ₹${parseFloat(a).toLocaleString()} successfully! ✅`);
  document.getElementById('dep-amount').value='';
});
document.getElementById('confirm-withdraw')?.addEventListener('click',()=>{
  const a=document.getElementById('wd-amount')?.value;
  if(!a||+a<=0)return toast('Enter a valid amount','error');
  closeModal('modal-withdraw'); toast(`Withdrawn ₹${parseFloat(a).toLocaleString()} successfully! ✅`);
  document.getElementById('wd-amount').value='';
});

// ── ACCOUNTS VIEW ─────────────────────────────────────────────────────────────
const ACCOUNTS=[
  {type:'Savings Account',name:'Primary Savings',num:'••••  ••••  4521',bal:'₹1,28,450.00',change:'+3.2%',color:'#a78bfa',positive:true},
  {type:'Current Account',name:'Business Current',num:'••••  ••••  8812',bal:'₹84,200.00',change:'+1.1%',color:'#60a5fa',positive:true},
  {type:'Fixed Deposit',name:'FD — 12 Months',num:'••••  ••••  3309',bal:'₹2,50,000.00',change:'7.5% p.a.',color:'#34d399',positive:true},
];
function renderAccounts(){
  const g=document.getElementById('accounts-grid'); if(!g)return;
  g.innerHTML=ACCOUNTS.map(a=>`<div class="account-card"><div class="acc-type">${a.type}</div><div class="acc-name">${a.name}</div><div class="acc-number">${a.num}</div><div class="acc-balance" style="color:${a.color}">${a.bal}</div><div class="acc-change ${a.positive?'stat-change positive':'stat-change negative'}">▲ ${a.change}</div><div class="acc-actions"><button class="acc-btn">Deposit</button><button class="acc-btn">Withdraw</button><button class="acc-btn">Statement</button></div></div>`).join('');
  const ctx=document.getElementById('account-chart'); if(!ctx)return;
  if(ctx._chart)ctx._chart.destroy();
  ctx._chart=new Chart(ctx,{type:'bar',data:{labels:['Jan','Feb','Mar','Apr','May'],datasets:[{label:'Savings',data:[115,120,118,125,128],backgroundColor:'rgba(167,139,250,.7)',borderRadius:6},{label:'Current',data:[70,75,80,82,84],backgroundColor:'rgba(96,165,250,.7)',borderRadius:6}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{labels:{color:'#94a3b8',font:{size:12}}}},scales:{x:{grid:{color:'rgba(255,255,255,.04)'},ticks:{color:'#475569'}},y:{grid:{color:'rgba(255,255,255,.04)'},ticks:{color:'#475569',callback:v=>'₹'+v+'k'}}}}});
}

// ── ANALYTICS VIEW ────────────────────────────────────────────────────────────
let analyticsInited=false;
function initAnalytics(){
  if(analyticsInited)return; analyticsInited=true;
  const bCtx=document.getElementById('bar-chart').getContext('2d');
  new Chart(bCtx,{type:'bar',data:{labels:['Jan','Feb','Mar','Apr','May'],datasets:[{label:'Income',data:[61,74,68,79,87],backgroundColor:'rgba(52,211,153,.7)',borderRadius:6},{label:'Expenses',data:[35,29,32,38,32],backgroundColor:'rgba(248,113,113,.7)',borderRadius:6}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{labels:{color:'#94a3b8'}}},scales:{x:{grid:{color:'rgba(255,255,255,.04)'},ticks:{color:'#475569'}},y:{grid:{color:'rgba(255,255,255,.04)'},ticks:{color:'#475569',callback:v=>v+'k'}}}}});
  const dCtx=document.getElementById('donut-chart').getContext('2d');
  new Chart(dCtx,{type:'doughnut',data:{labels:['Housing','Food','Transport','Shopping','Others'],datasets:[{data:[1200,680,340,520,501],backgroundColor:['#a78bfa','#34d399','#60a5fa','#f472b6','#fb923c'],borderWidth:0,hoverOffset:8}]},options:{cutout:'72%',responsive:true,plugins:{legend:{display:false},tooltip:{backgroundColor:'rgba(13,15,30,.95)',borderColor:'rgba(167,139,250,.3)',borderWidth:1,callbacks:{label:c=>' ₹'+c.parsed.toLocaleString()}}},animation:{animateRotate:true,duration:1200}}});
  const cats=[['Housing','#a78bfa',62,1200],['Food','#34d399',38,680],['Transport','#60a5fa',22,340],['Shopping','#f472b6',28,520],['Others','#fb923c',15,501]];
  document.getElementById('budget-list').innerHTML=cats.map(([n,c,w,a])=>`<li class="budget-item"><span class="budget-color" style="background:${c}"></span><span class="budget-name">${n}</span><div class="budget-bar-wrap"><div class="budget-bar" style="width:${w}%;background:${c}"></div></div><span class="budget-amount">₹${a}</span></li>`).join('');
  const tCtx=document.getElementById('trend-chart').getContext('2d');
  const tg=tCtx.createLinearGradient(0,0,0,220); tg.addColorStop(0,'rgba(96,165,250,.35)'); tg.addColorStop(1,'rgba(96,165,250,.02)');
  new Chart(tCtx,{type:'line',data:{labels:['Jan','Feb','Mar','Apr','May'],datasets:[{label:'Net Savings',data:[26,45,36,41,55],borderColor:'#60a5fa',backgroundColor:tg,borderWidth:2.5,tension:0.45,fill:true,pointRadius:4,pointBackgroundColor:'#60a5fa'}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false}},scales:{x:{grid:{color:'rgba(255,255,255,.04)'},ticks:{color:'#475569'}},y:{grid:{color:'rgba(255,255,255,.04)'},ticks:{color:'#475569',callback:v=>'₹'+v+'k'}}}}});
}

// ── CARDS VIEW ────────────────────────────────────────────────────────────────
const CARDS={
  credit:[
    {gradient:'linear-gradient(135deg,#1e1b4b,#312e81,#4c1d95)',num:'4782 •••• •••• 9341',holder:'ALEX MORGAN',exp:'09/28',type:'VISA',limit:'₹5,00,000',used:'₹1,24,500',due:'₹8,240',dueDate:'May 15'},
    {gradient:'linear-gradient(135deg,#1a1a2e,#16213e,#0f3460)',num:'5391 •••• •••• 2078',holder:'ALEX MORGAN',exp:'12/27',type:'MC',limit:'₹2,00,000',used:'₹45,200',due:'₹3,100',dueDate:'May 20'},
  ],
  debit:[
    {gradient:'linear-gradient(135deg,#064e3b,#065f46,#047857)',num:'6214 •••• •••• 7741',holder:'ALEX MORGAN',exp:'03/29',type:'RuPay',limit:'₹1,28,450',used:'Savings A/C',due:'—',dueDate:'—'},
    {gradient:'linear-gradient(135deg,#1e3a5f,#1d4ed8,#1e40af)',num:'3710 •••• •••• 6523',holder:'ALEX MORGAN',exp:'07/26',type:'VISA',limit:'₹84,200',used:'Current A/C',due:'—',dueDate:'—'},
  ],
};
let activeCardTab='credit';
function renderCards(tab){
  activeCardTab=tab;
  document.querySelectorAll('.cards-tabs .tab-btn').forEach(b=>b.classList.toggle('active',b.dataset.cardTab===tab));
  const el=document.getElementById('cards-content'); if(!el)return;
  el.innerHTML=CARDS[tab].map(c=>`<div class="card-item">
    <div class="credit-card" style="background:${c.gradient}">
      <div class="cc-top"><div class="cc-bank">Royal Bank of India</div><div class="cc-type">${c.type}</div></div>
      <div class="cc-chip"><div class="chip-line"></div><div class="chip-line"></div></div>
      <div class="cc-number">${c.num}</div>
      <div class="cc-bottom"><div><div class="cc-label">CARD HOLDER</div><div class="cc-value">${c.holder}</div></div><div><div class="cc-label">EXPIRES</div><div class="cc-value">${c.exp}</div></div></div>
      <div class="cc-glow"></div>
    </div>
    <div class="card-info"><div><div class="card-info-label">${tab==='credit'?'Credit Limit':'Linked Account'}</div><div class="card-info-value">${c.limit}</div></div><div><div class="card-info-label">${tab==='credit'?'Amount Used':'Balance'}</div><div class="card-info-value">${c.used}</div></div></div>
    ${tab==='credit'?`<div class="card-info" style="margin-bottom:16px"><div><div class="card-info-label">Amount Due</div><div class="card-info-value" style="color:#f87171">${c.due}</div></div><div><div class="card-info-label">Due Date</div><div class="card-info-value">${c.dueDate}</div></div></div>`:''}
    <div class="card-actions-row"><button class="card-act-btn">❄ Freeze</button><button class="card-act-btn">⊕ Limit</button>${tab==='credit'?'<button class="card-act-btn">💳 Pay Bill</button>':'<button class="card-act-btn">🔒 Block</button>'}</div>
  </div>`).join('');
}
document.querySelectorAll('[data-card-tab]').forEach(btn=>{
  btn.addEventListener('click',()=>renderCards(btn.dataset.cardTab));
});

// ── INVESTMENTS VIEW ──────────────────────────────────────────────────────────
let invInited=false;
function initInvestments(){
  if(invInited)return; invInited=true;
  document.getElementById('inv-stats').innerHTML=[
    {label:'Portfolio Value',val:'₹4,82,350',change:'+18.4%',pos:true,color:'primary'},
    {label:'Today\'s Gain',val:'₹2,840',change:'+0.59%',pos:true,color:''},
    {label:'Total Invested',val:'₹3,50,000',change:'',pos:true,color:''},
    {label:'Total Returns',val:'₹1,32,350',change:'+37.8%',pos:true,color:''},
  ].map(s=>`<div class="stat-card ${s.color}"><div class="stat-label">${s.label}</div><div class="stat-value">${s.val}</div>${s.change?`<div class="stat-change ${s.pos?'positive':'negative'}">${s.pos?'▲':'▼'} ${s.change}</div>`:''}</div>`).join('');

  const holdings=[
    {n:'Reliance Ind.',qty:'50 shares',price:'₹2,940',chg:'+1.2%',pos:true,c:'#f87171'},
    {n:'TCS',qty:'30 shares',price:'₹3,820',chg:'+0.8%',pos:true,c:'#60a5fa'},
    {n:'HDFC Bank',qty:'80 shares',price:'₹1,640',chg:'-0.4%',pos:false,c:'#a78bfa'},
    {n:'Infosys',qty:'45 shares',price:'₹1,490',chg:'+2.1%',pos:true,c:'#34d399'},
  ];
  document.getElementById('holdings-list').innerHTML=holdings.map(h=>`<li class="holding-item"><div class="holding-logo" style="background:${h.c}22;color:${h.c}">${h.n[0]}</div><div class="holding-info"><div class="holding-name">${h.n}</div><div class="holding-qty">${h.qty}</div></div><div class="holding-val"><div class="holding-price">${h.price}</div><div class="holding-change ${h.pos?'stat-change positive':'stat-change negative'}">${h.chg}</div></div></li>`).join('');

  const market=[
    {n:'NIFTY 50',price:'22,450',chg:'+0.72%',pos:true},{n:'SENSEX',price:'73,850',chg:'+0.68%',pos:true},
    {n:'NIFTY IT',price:'34,200',chg:'+1.2%',pos:true},{n:'NIFTY Bank',price:'48,100',chg:'-0.3%',pos:false},
  ];
  document.getElementById('market-grid').innerHTML=market.map(m=>`<div class="market-card"><div class="market-name">${m.n}</div><div class="market-price">${m.price}</div><div class="market-change ${m.pos?'stat-change positive':'stat-change negative'}">${m.pos?'▲':'▼'} ${m.chg}</div></div>`).join('');

  const ic=document.getElementById('inv-chart').getContext('2d');
  const ig=ic.createLinearGradient(0,0,0,240); ig.addColorStop(0,'rgba(52,211,153,.4)'); ig.addColorStop(1,'rgba(52,211,153,.02)');
  new Chart(ic,{type:'line',data:{labels:['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec'],datasets:[{label:'Portfolio',data:[350,365,358,380,395,402,415,430,422,448,465,482],borderColor:'#34d399',backgroundColor:ig,borderWidth:2.5,tension:0.45,fill:true,pointRadius:4,pointBackgroundColor:'#34d399',pointBorderColor:'#07080f',pointBorderWidth:2}]},options:{responsive:true,maintainAspectRatio:false,plugins:{legend:{display:false},tooltip:{backgroundColor:'rgba(13,15,30,.95)',borderColor:'rgba(52,211,153,.3)',borderWidth:1,callbacks:{label:c=>' ₹'+c.parsed.y+'k'}}},scales:{x:{grid:{color:'rgba(255,255,255,.04)'},ticks:{color:'#475569'}},y:{grid:{color:'rgba(255,255,255,.04)'},ticks:{color:'#475569',callback:v=>'₹'+v+'k'}}}}});
}

// ── SEARCH ────────────────────────────────────────────────────────────────────
document.getElementById('search-input').addEventListener('input',e=>{
  const q=e.target.value.toLowerCase();
  document.querySelectorAll('.tx-item').forEach(item=>{item.style.display=item.querySelector('.tx-name').textContent.toLowerCase().includes(q)?'':'none';});
});

// ── GREETING ─────────────────────────────────────────────────────────────────
const hr=new Date().getHours();
const greet=hr<12?'Good Morning':hr<17?'Good Afternoon':'Good Evening';
document.getElementById('page-subtitle').textContent=`${greet}, Alex 👋`;
