(function(){
"use strict";
var startTime = Date.now();
function elapsedHours(){ return (Date.now()-startTime)/3600000; }
function money(n){ var s = n<0?"−":""; var a=Math.abs(n);
  return s+"$"+(Number.isInteger(a)?a.toLocaleString("en-US"):a.toLocaleString("en-US",{minimumFractionDigits:2,maximumFractionDigits:2})); }
function moneySigned(n){ return (n>0?"+":n<0?"−":"")+"$"+Math.abs(Math.round(n)).toLocaleString("en-US"); }
function esc(s){ return String(s).replace(/[&<>"']/g,function(c){return {"&":"&amp;","<":"&lt;",">":"&gt;",'"':"&quot;","'":"&#39;"}[c];}); }

var ROLES = {
  manager:{label:"Operations Manager", actor:"Maya (Ops Manager)",
    banner:"<b>Operations Manager:</b> you see every queue, every warehouse, and the SLA risk picture. You can <b>escalate</b> at-risk requests — but you can't approve or propose. Oversight stays separate from decision rights.",
    perms:[["View everything",1],["Escalate at-risk",1],["Propose changes",0],["Approve / reject",0]]},
  analyst:{label:"Pricing Analyst", actor:"Devon (Pricing Analyst)",
    banner:"<b>Pricing Analyst:</b> you can <b>propose</b> price changes with impact calculated up front, and track them in the queue. You can't approve anything — including your own requests.",
    perms:[["View queue & inventory",1],["Propose price changes",1],["Approve / reject",0],["Escalate",0]]},
  approver:{label:"Approver", actor:"Priya (Approver)",
    banner:"<b>Approver:</b> you <b>decide</b> — approve, reject, or request changes, with impact and SLA on every card. You can't propose changes, so no one marks their own homework.",
    perms:[["View queue & inventory",1],["Approve / reject",1],["Request changes",1],["Propose changes",0]]}
};

var inventory = [
  {sku:"OPS-1042", product:"Hydraulic valve, 3/4 in", warehouse:"Dallas DC", onHand:84, reorder:120, price:142.50, margin:31, status:"exception", note:"Count mismatch −36"},
  {sku:"OPS-2210", product:"HEPA filter cartridge", warehouse:"Fort Worth", onHand:412, reorder:300, price:38.20, margin:44, status:"healthy"},
  {sku:"OPS-0875", product:"Servo motor, 400W", warehouse:"Dallas DC", onHand:26, reorder:40, price:389.00, margin:27, status:"low"},
  {sku:"OPS-3318", product:"Stainless fastener kit", warehouse:"Houston", onHand:5210, reorder:4000, price:12.75, margin:52, status:"healthy"},
  {sku:"OPS-1190", product:"Pressure sensor, 0–250 psi", warehouse:"Dallas DC", onHand:158, reorder:150, price:96.40, margin:19, status:"watch", note:"Margin below 22% guardrail"},
  {sku:"OPS-2744", product:"Conveyor belt section, 10 ft", warehouse:"Fort Worth", onHand:19, reorder:25, price:264.00, margin:35, status:"low"},
  {sku:"OPS-0931", product:"Industrial lubricant, 55 gal", warehouse:"Houston", onHand:63, reorder:60, price:512.00, margin:23, status:"watch", note:"Supplier cost +8%"},
  {sku:"OPS-4027", product:"Control panel enclosure", warehouse:"Dallas DC", onHand:97, reorder:80, price:218.90, margin:38, status:"healthy"},
  {sku:"OPS-1566", product:"Pneumatic cylinder, 2 in bore", warehouse:"Fort Worth", onHand:41, reorder:75, price:167.25, margin:29, status:"exception", note:"Below reorder, no PO open"},
  {sku:"OPS-3088", product:"Safety interlock switch", warehouse:"Houston", onHand:730, reorder:500, price:54.60, margin:47, status:"healthy"}
];

var requests = [
  {id:"REQ-1048", type:"inventory", title:"Emergency replenishment — hydraulic valves", sku:"OPS-1042", requester:"Maya R. (Ops)", submitted:"Today, 6:12 AM", from:"84 on hand", to:"Order 240 units", impact:-18420, units:240, slaTotal:8, slaLeft:-1.6, age:9.6, status:"pending", escalated:false,
   why:"On hand is 36 below the system count and 36 under reorder point. Two customer orders ship Friday; without replenishment Dallas DC stocks out Thursday."},
  {id:"REQ-1047", type:"pricing", title:"Price increase — pressure sensors", sku:"OPS-1190", requester:"Devon K. (Analyst)", submitted:"Today, 7:40 AM", from:"$96.40", to:"$104.00 (+7.9%)", impact:8210, units:1080, slaTotal:24, slaLeft:2.4, age:21.6, status:"pending", escalated:false,
   why:"Margin slipped to 19%, below the 22% guardrail, after a component cost rise. Competitor equivalent lists at $109."},
  {id:"REQ-1046", type:"pricing", title:"Promo price — HEPA filter cartridges", sku:"OPS-2210", requester:"Devon K. (Analyst)", submitted:"Yesterday, 3:05 PM", from:"$38.20", to:"$34.50 (−9.7%)", impact:-5940, units:1605, slaTotal:48, slaLeft:5.1, age:42.9, status:"pending", escalated:false,
   why:"Fort Worth is 112 units over target cover ahead of a warehouse consolidation. Promo clears stock; margin stays at 39%."},
  {id:"REQ-1045", type:"inventory", title:"Reorder point raise — servo motors", sku:"OPS-0875", requester:"Sam T. (Warehouse)", submitted:"Yesterday, 11:20 AM", from:"Reorder at 40", to:"Reorder at 65", impact:-3112, units:25, slaTotal:72, slaLeft:18.5, age:53.5, status:"pending", escalated:false,
   why:"Lead time stretched from 3 to 6 weeks. Current reorder point caused two expedited shipments last quarter."},
  {id:"REQ-1044", type:"pricing", title:"Price increase — industrial lubricant", sku:"OPS-0931", requester:"Devon K. (Analyst)", submitted:"Yesterday, 9:02 AM", from:"$512.00", to:"$545.00 (+6.4%)", impact:4125, units:125, slaTotal:48, slaLeft:26.8, age:21.2, status:"pending", escalated:false,
   why:"Supplier raised cost 8% effective next month. Passing through 6.4% holds margin near 23% without matching the full increase."},
  {id:"REQ-1043", type:"inventory", title:"Cycle count + write-off review — pneumatic cylinders", sku:"OPS-1566", requester:"Maya R. (Ops)", submitted:"Mon, 4:44 PM", from:"41 on hand", to:"Count, then reorder 120", impact:-20070, units:120, slaTotal:96, slaLeft:44.2, age:51.8, status:"pending", escalated:false,
   why:"Below reorder with no open PO and a suspected receiving error. Count first so we don't reorder against phantom stock."},
  {id:"REQ-1042", type:"pricing", title:"Price decrease — fastener kits (volume tier)", sku:"OPS-3318", requester:"Devon K. (Analyst)", submitted:"Mon, 10:15 AM", from:"$12.75", to:"$11.90 (−6.7%)", impact:3380, units:9800, slaTotal:72, slaLeft:61.0, age:11.0, status:"pending", escalated:false,
   why:"A top account committed to +40% volume at the lower tier. Net impact is positive at committed volume; margin holds at 47%."},
  {id:"REQ-1041", type:"inventory", title:"Transfer — control panel enclosures, Houston → Dallas", sku:"OPS-4027", requester:"Sam T. (Warehouse)", submitted:"Mon, 8:30 AM", from:"Houston: 140", to:"Move 40 to Dallas", impact:-640, units:40, slaTotal:96, slaLeft:78.5, age:17.5, status:"pending", escalated:false,
   why:"Dallas cover is 5 weeks and falling; Houston holds 14 weeks. Transfer avoids a purchase order and a stock-out."}
];

var audit = [
  {time:"Today, 7:40 AM", dot:"", text:"<b>Devon K. (Analyst)</b> submitted <b>REQ-1047</b> — price increase, pressure sensors."},
  {time:"Today, 6:12 AM", dot:"amber", text:"<b>System</b> flagged <b>OPS-1042</b> as an inventory exception (count mismatch −36) and opened <b>REQ-1048</b>."},
  {time:"Yesterday, 5:58 PM", dot:"green", text:"<b>Priya N. (Approver)</b> approved <b>REQ-1039</b> — expedited freight for servo motors."},
  {time:"Yesterday, 2:21 PM", dot:"violet", text:"<b>Priya N. (Approver)</b> requested changes on <b>REQ-1037</b> — rationale needed volume commitment in writing."},
  {time:"Yesterday, 9:14 AM", dot:"red", text:"<b>Priya N. (Approver)</b> rejected <b>REQ-1035</b> — discount would breach the margin guardrail."}
];

var state = { role:"approver", queueFilter:"all", invFilter:"all", invQuery:"", decidedAges:[], nextReq:1049 };
var BASELINE = { count:42, avg:18.4 };

var $ = function(id){ return document.getElementById(id); };

function slaLeft(r){ return r.slaLeft - elapsedHours(); }
function fmtSla(h){
  var a = Math.abs(h), hh = Math.floor(a), mm = Math.round((a-hh)*60);
  if(mm===60){ hh++; mm=0; }
  var core = hh>0 ? hh+"h "+(mm?mm+"m":"") : mm+"m";
  return h<0 ? core+" overdue" : core+" left";
}
function slaClass(h){ return h<=0 ? "crit" : h<=4 ? "crit" : h<=12 ? "warn" : "ok"; }
function isRisk(r){ return r.status==="pending" && slaLeft(r)<=4; }

var toastTimer=null;
function toast(msg){
  var t=$("toast"); t.textContent=msg; t.classList.add("show");
  $("announcer").textContent=msg;
  clearTimeout(toastTimer);
  toastTimer=setTimeout(function(){ t.classList.remove("show"); }, 3400);
}
function nowLabel(){
  var d=new Date();
  return "Just now · "+d.toLocaleTimeString("en-US",{hour:"numeric",minute:"2-digit"});
}
function logAudit(dot,text){ audit.unshift({time:nowLabel(), dot:dot, text:text}); renderAudit(); }

/* ---------- role ---------- */
function renderRole(){
  document.querySelectorAll("[data-role]").forEach(function(b){
    b.setAttribute("aria-pressed", b.dataset.role===state.role ? "true":"false");
  });
  $("perm-text").innerHTML = ROLES[state.role].banner;
  $("perm-list").innerHTML = ROLES[state.role].perms.map(function(p){
    return '<span class="perm '+(p[1]?"yes":"no")+'">'+(p[1]?"✓ ":"✕ ")+esc(p[0])+"</span>";
  }).join("");
}

/* ---------- KPIs + aging ---------- */
function renderKpis(){
  var pending = requests.filter(function(r){return r.status==="pending";});
  var risk = pending.filter(isRisk);
  $("kpi-pending").textContent = pending.length;
  var pricing = pending.filter(function(r){return r.type==="pricing";}).length;
  $("kpi-pending-sub").textContent = pricing+" pricing · "+(pending.length-pricing)+" inventory. Oldest first by SLA urgency.";
  $("kpi-risk").textContent = risk.length;
  var total = BASELINE.count*BASELINE.avg + state.decidedAges.reduce(function(a,b){return a+b;},0);
  var avg = total/(BASELINE.count+state.decidedAges.length);
  $("kpi-decision").innerHTML = avg.toFixed(1)+"<span> hrs</span>";
  var exc = inventory.filter(function(i){return i.status==="exception"||i.status==="low";}).length;
  $("kpi-exceptions").textContent = exc;

  var buckets = [
    {label:"Overdue", cls:"crit", n:pending.filter(function(r){return slaLeft(r)<=0;}).length},
    {label:"Due within 4 hours", cls:"crit", n:pending.filter(function(r){var h=slaLeft(r);return h>0&&h<=4;}).length},
    {label:"Due in 4–24 hours", cls:"warn", n:pending.filter(function(r){var h=slaLeft(r);return h>4&&h<=24;}).length},
    {label:"Due after 24 hours", cls:"ok", n:pending.filter(function(r){return slaLeft(r)>24;}).length}
  ];
  var max = Math.max(1, Math.max.apply(null, buckets.map(function(b){return b.n;})));
  $("aging").innerHTML = buckets.map(function(b){
    return '<div class="age-row"><div class="age-top"><span>'+b.label+'</span><b>'+b.n+'</b></div>'+
      '<div class="bar"><i class="'+b.cls+'" style="width:'+Math.round(b.n/max*100)+'%"></i></div></div>';
  }).join("");
}

/* ---------- queue ---------- */
function statusTag(r){
  if(r.status==="pending") return '<span class="tag pending">Pending</span>'+(r.escalated?' <span class="tag escalated">Escalated</span>':"");
  if(r.status==="approved") return '<span class="tag approved">Approved</span>';
  if(r.status==="rejected") return '<span class="tag rejected">Rejected</span>';
  return '<span class="tag changes">Changes requested</span>';
}
function actionsHtml(r){
  if(r.status!=="pending"){
    return '<p class="locked-note">Decided this session by <b>'+esc(r.decidedBy||"")+'</b>. The decision is in the audit log and cannot be edited — a new request is the way to revisit it.</p>';
  }
  if(state.role==="approver"){
    return '<div class="req-actions">'+
      '<button type="button" class="btn approve" data-act="approve" data-id="'+r.id+'">Approve</button>'+
      '<button type="button" class="btn ghost" data-act="changes" data-id="'+r.id+'">Request changes</button>'+
      '<button type="button" class="btn danger" data-act="reject" data-id="'+r.id+'">Reject</button></div>';
  }
  if(state.role==="manager"){
    if(r.escalated) return '<p class="locked-note"><b>Escalated.</b> The approver has been notified and the escalation is audit-logged. As Manager you can watch it, not decide it.</p>';
    return '<div class="req-actions"><button type="button" class="btn ghost" data-act="escalate" data-id="'+r.id+'">Escalate to approver</button>'+
      '<span class="locked-note" style="flex:1;min-width:220px">Manager role: escalate only — approval rights sit with Finance.</span></div>';
  }
  return '<p class="locked-note"><b>Analyst role:</b> you can track this request but not decide it. Switch to <b>Approver</b> to see the decision controls.</p>';
}
function reqHtml(r){
  var left = slaLeft(r), cls = slaClass(left);
  var pct = Math.max(0, Math.min(100, left/r.slaTotal*100));
  return '<article class="req'+(r.status!=="pending"?" decided":"")+'" aria-label="'+esc(r.title)+'">'+
    '<div class="req-head"><div><h4 class="req-title">'+esc(r.title)+'</h4>'+
    '<p class="req-meta"><span class="rid">'+r.id+'</span> · '+esc(r.sku)+' · '+esc(r.requester)+' · '+esc(r.submitted)+'</p></div>'+
    '<div style="display:flex;gap:8px;flex-wrap:wrap"><span class="tag '+r.type+'">'+(r.type==="pricing"?"Pricing":"Inventory")+'</span>'+statusTag(r)+'</div></div>'+
    '<div class="req-grid">'+
      '<div class="cell"><span>Change</span><b>'+esc(r.from)+' → '+esc(r.to)+'</b></div>'+
      '<div class="cell"><span>Est. monthly impact</span><b class="'+(r.impact>0?"pos":r.impact<0?"neg":"")+'">'+moneySigned(r.impact)+'</b></div>'+
      '<div class="cell"><span>Units affected</span><b>'+r.units.toLocaleString("en-US")+'</b></div>'+
      '<div class="cell"><span>SLA ('+r.slaTotal+'h tier)</span><span class="sla-text '+cls+'" data-sla="'+r.id+'">'+fmtSla(left)+'</span>'+
      '<div class="sla-bar"><i class="'+(cls==="ok"?"":cls)+'" style="width:'+pct+'%"></i></div></div>'+
    '</div>'+
    '<p class="req-why"><b>Why:</b> '+esc(r.why)+'</p>'+
    actionsHtml(r)+
  '</article>';
}
function filteredRequests(){
  var f=state.queueFilter;
  return requests.filter(function(r){
    if(f==="all") return true;
    if(f==="pending") return r.status==="pending";
    if(f==="decided") return r.status!=="pending";
    if(f==="risk") return isRisk(r);
    return r.type===f;
  }).sort(function(a,b){
    var ap=a.status==="pending"?0:1, bp=b.status==="pending"?0:1;
    if(ap!==bp) return ap-bp;
    return slaLeft(a)-slaLeft(b);
  });
}
function renderQueue(){
  var counts={
    all:requests.length,
    pending:requests.filter(function(r){return r.status==="pending";}).length,
    pricing:requests.filter(function(r){return r.type==="pricing";}).length,
    inventory:requests.filter(function(r){return r.type==="inventory";}).length,
    risk:requests.filter(isRisk).length,
    decided:requests.filter(function(r){return r.status!=="pending";}).length
  };
  document.querySelectorAll("[data-count]").forEach(function(el){ el.textContent="("+counts[el.dataset.count]+")"; });
  document.querySelectorAll("#queue-filters .chip").forEach(function(b){
    b.setAttribute("aria-pressed", b.dataset.filter===state.queueFilter?"true":"false");
  });
  var list=filteredRequests();
  $("queue-list").innerHTML = list.length ? list.map(reqHtml).join("") :
    '<div class="empty"><b>Nothing here.</b>No requests match this filter right now. Try “All” — or propose one as the Analyst.</div>';
}

function decide(id, act){
  var r=null;
  requests.forEach(function(x){ if(x.id===id) r=x; });
  if(!r || r.status!=="pending") return;
  var actor=ROLES[state.role].actor;
  if(act==="escalate"){
    r.escalated=true;
    logAudit("amber","<b>"+esc(actor)+"</b> escalated <b>"+r.id+"</b> — "+esc(r.title)+". Approver notified.");
    toast(r.id+" escalated to the approver.");
  } else {
    r.status = act==="approve" ? "approved" : act==="reject" ? "rejected" : "changes";
    r.decidedBy = actor;
    state.decidedAges.push(r.age);
    var verb = act==="approve" ? "approved" : act==="reject" ? "rejected" : "requested changes on";
    var dot = act==="approve" ? "green" : act==="reject" ? "red" : "violet";
    logAudit(dot,"<b>"+esc(actor)+"</b> "+verb+" <b>"+r.id+"</b> — "+esc(r.title)+" ("+moneySigned(r.impact)+"/mo est.).");
    toast(r.id+" "+(act==="changes"?"sent back for changes":verb)+". KPIs and audit log updated.");
  }
  renderQueue(); renderKpis();
}

/* ---------- audit ---------- */
function renderAudit(){
  $("audit-list").innerHTML = audit.map(function(a){
    return '<li><span class="dot '+a.dot+'" aria-hidden="true"></span><div>'+a.text+'<time>'+esc(a.time)+'</time></div></li>';
  }).join("");
}

/* ---------- propose ---------- */
function renderPropose(prefillSku){
  var panel=$("propose-panel");
  if(state.role!=="analyst"){
    panel.innerHTML='<h3>Locked for the '+ROLES[state.role].label+' role</h3>'+
      '<p class="sub" style="margin-bottom:0">Only the <b style="color:var(--ink)">Pricing Analyst</b> can propose changes — that separation is what makes the approval meaningful. Switch roles at the top to try the analyst flow.</p>';
    return;
  }
  var options=inventory.map(function(i){
    return '<option value="'+i.sku+'"'+(i.sku===prefillSku?" selected":"")+'>'+i.sku+" — "+esc(i.product)+" ("+money(i.price)+")</option>";
  }).join("");
  panel.innerHTML=
    '<h3>New price-change request</h3>'+
    '<p class="sub">Impact is estimated as price delta × monthly units. It lands in the queue as Pending with a 48-hour SLA tier.</p>'+
    '<form id="propose-form" novalidate><div class="form-grid">'+
      '<div class="field"><label for="pf-sku">SKU</label><select id="pf-sku">'+options+'</select></div>'+
      '<div class="field"><label for="pf-price">Proposed price ($)</label><input id="pf-price" type="number" min="0.01" step="0.01" inputmode="decimal" placeholder="e.g. 104.00"></div>'+
      '<div class="field"><label for="pf-units">Monthly units at this price</label><input id="pf-units" type="number" min="1" step="1" inputmode="numeric" placeholder="e.g. 1080"></div>'+
      '<div class="field"><label for="pf-why">Rationale</label><input id="pf-why" type="text" placeholder="Why now? Cost change, guardrail, volume deal…"><p class="hint">At least 20 characters — approvers decide on the “why.”</p></div>'+
    '</div>'+
    '<div class="impact-preview" id="pf-preview" aria-live="polite">Pick a SKU and enter a price to see the estimated monthly impact before you submit.</div>'+
    '<div class="form-actions"><button type="submit" class="btn">Submit for approval</button><span class="form-error" id="pf-error" role="alert"></span></div></form>';
  ["pf-sku","pf-price","pf-units"].forEach(function(id){
    $(id).addEventListener("input", updatePreview);
    $(id).addEventListener("change", updatePreview);
  });
  updatePreview();
  $("propose-form").addEventListener("submit", submitProposal);
}
function currentItem(){
  var sku=$("pf-sku") ? $("pf-sku").value : null;
  var found=null;
  inventory.forEach(function(i){ if(i.sku===sku) found=i; });
  return found;
}
function updatePreview(){
  var item=currentItem(); if(!item) return;
  var price=parseFloat($("pf-price").value), units=parseInt($("pf-units").value,10);
  var box=$("pf-preview");
  if(!(price>0) || !(units>0)){
    box.innerHTML="Current price for <b>"+item.sku+"</b> is <b>"+money(item.price)+"</b> at "+item.margin+"% margin. Enter a proposed price and monthly units to preview impact.";
    return;
  }
  var delta=price-item.price, impact=delta*units;
  var pct=(delta/item.price*100);
  box.innerHTML="<b>"+item.sku+"</b>: "+money(item.price)+" → <b>"+money(price)+"</b> ("+(pct>0?"+":"")+pct.toFixed(1)+"%) × "+units.toLocaleString("en-US")+" units/mo = <b>"+moneySigned(impact)+"/month</b> estimated impact."+
    (Math.abs(impact)>=10000 ? " Impact over $10k/mo — this would route to a senior approver in production." : "");
}
function submitProposal(ev){
  ev.preventDefault();
  var item=currentItem();
  var price=parseFloat($("pf-price").value), units=parseInt($("pf-units").value,10);
  var why=$("pf-why").value.trim();
  var err=$("pf-error");
  if(!(price>0)){ err.textContent="Enter a proposed price above $0."; $("pf-price").focus(); return; }
  if(price===item.price){ err.textContent="That's the current price — propose an actual change."; $("pf-price").focus(); return; }
  if(!(units>0)){ err.textContent="Enter monthly units so impact can be calculated."; $("pf-units").focus(); return; }
  if(why.length<20){ err.textContent="Rationale needs at least 20 characters — give the approver the “why.”"; $("pf-why").focus(); return; }
  err.textContent="";
  var id="REQ-"+(state.nextReq++);
  var impact=(price-item.price)*units;
  requests.unshift({
    id:id, type:"pricing", title:"Price change — "+item.product, sku:item.sku,
    requester:"Devon K. (Analyst)", submitted:"Just now",
    from:money(item.price), to:money(price)+" ("+((price-item.price)/item.price*100).toFixed(1)+"%)",
    impact:Math.round(impact), units:units, slaTotal:48, slaLeft:48, age:0.1,
    status:"pending", escalated:false, why:why
  });
  state.queueFilter="pending";
  logAudit("", "<b>Devon K. (Analyst)</b> submitted <b>"+id+"</b> — "+esc(item.product)+" to "+money(price)+" ("+moneySigned(impact)+"/mo est.).");
  renderQueue(); renderKpis();
  toast(id+" submitted — it's now pending in the queue. Switch to Approver to decide it.");
  document.getElementById("queue").scrollIntoView({behavior:"smooth"});
}

/* ---------- inventory ---------- */
var STATUS_LABEL={healthy:"Healthy",low:"Low stock",exception:"Exception",watch:"Price watch"};
function renderInventory(){
  document.querySelectorAll("#inv-filters .chip").forEach(function(b){
    b.setAttribute("aria-pressed", b.dataset.inv===state.invFilter?"true":"false");
  });
  var q=state.invQuery.toLowerCase();
  var rows=inventory.filter(function(i){
    if(state.invFilter!=="all" && i.status!==state.invFilter) return false;
    if(q && (i.sku+" "+i.product+" "+i.warehouse).toLowerCase().indexOf(q)===-1) return false;
    return true;
  });
  if(!rows.length){
    $("inv-table").innerHTML='<div class="empty"><b>No SKUs match.</b>Clear the search or pick a different filter.</div>';
  } else {
    $("inv-table").innerHTML='<table><thead><tr>'+
      '<th scope="col">SKU</th><th scope="col">Warehouse</th><th scope="col" class="num">On hand</th>'+
      '<th scope="col" class="num">Reorder point</th><th scope="col" class="num">Price</th><th scope="col" class="num">Margin</th>'+
      '<th scope="col">Status</th><th scope="col"><span class="sr-only">Action</span></th></tr></thead><tbody>'+
      rows.map(function(i){
        var act = state.role==="analyst"
          ? '<button type="button" class="btn ghost small" data-propose="'+i.sku+'">Propose change</button>'
          : '<span class="prod">—</span>';
        return '<tr class="'+(i.status==="exception"?"exception":"")+'">'+
          '<td data-label="SKU"><span class="sku">'+i.sku+'</span><br><span class="prod">'+esc(i.product)+'</span></td>'+
          '<td data-label="Warehouse">'+esc(i.warehouse)+'</td>'+
          '<td data-label="On hand" class="num"><b>'+i.onHand.toLocaleString("en-US")+'</b></td>'+
          '<td data-label="Reorder point" class="num">'+i.reorder.toLocaleString("en-US")+'</td>'+
          '<td data-label="Price" class="num">'+money(i.price)+'</td>'+
          '<td data-label="Margin" class="num">'+i.margin+'%</td>'+
          '<td data-label="Status"><span class="status '+i.status+'">'+STATUS_LABEL[i.status]+'</span>'+(i.note?'<br><span class="prod">'+esc(i.note)+'</span>':"")+'</td>'+
          '<td data-label="Action">'+act+'</td></tr>';
      }).join("")+"</tbody></table>";
  }
  $("inv-count").textContent="Showing "+rows.length+" of "+inventory.length+" SKUs (sample data)."+
    (state.role!=="analyst" ? " Switch to Pricing Analyst to propose changes from a row." : "");
}

/* ---------- wiring ---------- */
document.querySelectorAll("[data-role]").forEach(function(b){
  b.addEventListener("click", function(){
    if(state.role===b.dataset.role) return;
    state.role=b.dataset.role;
    renderRole(); renderQueue(); renderPropose(); renderInventory();
    toast("Now viewing as "+ROLES[state.role].label+". Permissions updated.");
  });
});
$("queue-filters").addEventListener("click", function(ev){
  var b=ev.target.closest("[data-filter]"); if(!b) return;
  state.queueFilter=b.dataset.filter; renderQueue();
});
$("queue-list").addEventListener("click", function(ev){
  var b=ev.target.closest("[data-act]"); if(!b) return;
  decide(b.dataset.id, b.dataset.act);
});
$("inv-filters").addEventListener("click", function(ev){
  var b=ev.target.closest("[data-inv]"); if(!b) return;
  state.invFilter=b.dataset.inv; renderInventory();
});
$("inv-search").addEventListener("input", function(ev){
  state.invQuery=ev.target.value; renderInventory();
});
$("inv-table").addEventListener("click", function(ev){
  var b=ev.target.closest("[data-propose]"); if(!b) return;
  renderPropose(b.dataset.propose);
  document.getElementById("propose").scrollIntoView({behavior:"smooth"});
  var price=$("pf-price"); if(price) price.focus({preventScroll:true});
});
$("copy-audit").addEventListener("click", function(){
  var text=audit.map(function(a){
    var tmp=document.createElement("div"); tmp.innerHTML=a.text;
    return "["+a.time+"] "+tmp.textContent;
  }).join("\n");
  function done(){ toast("Audit log copied — "+audit.length+" entries."); }
  if(navigator.clipboard && navigator.clipboard.writeText){
    navigator.clipboard.writeText(text).then(done, function(){ toast("Copy isn't available here — the log is on screen above."); });
  } else { toast("Copy isn't available here — the log is on screen above."); }
});

/* SLA clocks tick without stealing focus */
setInterval(function(){
  document.querySelectorAll("[data-sla]").forEach(function(el){
    var r=null;
    requests.forEach(function(x){ if(x.id===el.dataset.sla) r=x; });
    if(r) el.textContent=fmtSla(slaLeft(r));
  });
}, 30000);

renderRole(); renderKpis(); renderQueue(); renderAudit(); renderPropose(); renderInventory();
})();
