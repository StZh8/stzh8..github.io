(() => {
  const tg = window.Telegram?.WebApp;
  if (tg) { tg.ready(); tg.expand(); tg.setHeaderColor?.("#000000"); tg.setBackgroundColor?.("#000000"); }
  const $ = id => document.getElementById(id);
  const quips = [
    "Gli esperti confermano: rimandare l'acquisto non installa Windows da solo.",
    "Ultim'ora: Windows 11 Pro è ancora disponibile. Anche le scuse dell'agente.",
    "Owner, l'agente ha chiesto una proroga. La richiesta è stata archiviata con un sospiro.",
    "La promessa fatta all'Owner risulta ancora in sospeso. La direzione è stata informata.",
    "Un piccolo clic per l'agente. Un grande sollievo per l'Owner.",
    "L'agente sostiene di avere tutto sotto controllo. Il dossier racconta un'altra storia.",
    "Il reparto pazienza comunica: siamo ancora in attesa. Il reparto ironia è operativo.",
    "Windows 11 Pro non busserà alla porta. L'agente dovrà fare il primo passo."
  ];
  const reactions = [
    "Rinvio approvato. L'agente desidera far sapere che ha anche una vita.",
    "Owner, anche oggi? La direzione ha già capito. Purtroppo.",
    "Un altro rinvio. L'agente ha appena inventato una nuova categoria di domani.",
    "Richiesta registrata. L'agente manda all'Owner un saluto poco convinto.",
    "Il God Mode non accelera il bonifico. L'agente ci tiene a precisarlo."
  ];
  const dailyReports = [
    "La direzione ha controllato la pratica. La promessa fatta all’Owner risulta ancora in sospeso.",
    "L’agente è operativo. L’acquisto promesso all’Owner, invece, è ancora in fase teorica.",
    "Il comitato ha esaminato le giustificazioni. Nessuna è stata ritenuta sufficientemente creativa da cambiare lo stato della missione.",
    "La direzione conferma: l’agente ricorda perfettamente la promessa. Vorrebbe solo che l’Owner smettesse di ricordargliela.",
    "Nuovo aggiornamento: la pazienza dell’agente è sotto pressione. La missione resta aperta."
  ];
  const classifiedQuips = [
    "«Owner, ho detto che lo compro. Non serve aprire un'indagine internazionale.»",
    "«Il suo God Mode non accelera il mio bonifico. E ora mi lasci lavorare.»",
    "«Sono la direttrice, non il suo reparto acquisti personale. ...Va bene, ho capito.»",
    "«Owner, se controlla il dossier un'altra volta, le mando una fattura per lo stress.»"
  ];
  const day = Math.floor(Date.now()/86400000);
  $("daily-quip").textContent = quips[day % quips.length];
  $("daily-report-text").textContent = dailyReports[day % dailyReports.length];
  $("classified-quip").textContent = classifiedQuips[day % classifiedQuips.length];
  $("report-date").textContent = new Intl.DateTimeFormat("it-IT",{day:"2-digit",month:"long",year:"numeric"}).format(new Date());
  $("buy")?.addEventListener("click",()=>tg?.HapticFeedback?.impactOccurred("light"));
  const storageKey="windows11pro-mission-v1";
  let state={delays:0,completed:false,firstSeen:new Date().toISOString().slice(0,10)};
  try { const saved=JSON.parse(localStorage.getItem(storageKey)||"null"); if(saved&&typeof saved.delays==="number") state={...state,...saved}; } catch(_){}
  if(!state.firstSeen) state.firstSeen=new Date().toISOString().slice(0,10);
  const save=()=>{try{localStorage.setItem(storageKey,JSON.stringify(state));}catch(_){}};
  const rankFor=n=>n>=20?["DIRETTRICE DEL RINVIO","V"]:n>=12?["LEGGENDA DELLA PROCRASTINAZIONE","IV"]:n>=7?["MAESTRA DELLE SCUSE","III"]:n>=3?["SPECIALISTA DEL RINVIO","II"]:["RECLUTA","I"];
  function render(){
    const progress=state.completed?100:Math.min(100,1+state.delays*5);
    $("progress-value").textContent=progress+"%"; $("progress-bar").style.width=progress+"%";
    const status=document.querySelector(".case-status");
    status.classList.toggle("completed",state.completed);
    status.innerHTML='<span class="status-dot"></span> '+(state.completed?"MISSIONE COMPLETATA":"MISSIONE NON ANCORA COMPIUTA");
    $("interaction-message").textContent=state.completed?"L’agente ha mantenuto la promessa all’Owner. Evento raro, registrato negli archivi.":state.delays?"Rinvii registrati: "+state.delays+". L’Owner ha accesso al dossier. L’agente ha accesso alle proprie opinioni.":"Agente, la situazione è stabile. Purtroppo.";
    $("defer-button").disabled=state.completed; $("complete-button").disabled=state.completed;
    if(state.completed) $("complete-button").textContent="OPERAZIONE CHIUSA";
    $("delay-count").textContent=state.delays;
    const start=new Date(state.firstSeen+"T00:00:00"); const days=Math.max(1,Math.floor((new Date()-start)/86400000)+1);
    $("service-days").textContent=days;
    const [rank,level]=rankFor(state.delays); $("agent-rank").textContent=rank; $("agent-level").textContent=level;
    $("profile-comment").textContent=state.delays>=12?"Una carriera straordinaria. La missione, invece, è ancora lì.":state.delays>=5?"L’agente ha sviluppato una competenza specialistica nel rinvio.":"Una carriera promettente. Nel rinviare.";
  }
  $("defer-button").addEventListener("click",()=>{
    if(state.completed)return; state.delays++;save();render();
    $("interaction-message").textContent=reactions[(state.delays-1)%reactions.length];
    tg?.HapticFeedback?.notificationOccurred("warning");
  });
  $("complete-button").addEventListener("click",()=>{
    if(state.completed)return;
    if(!window.confirm("Confermi che Windows 11 Pro è stato acquistato per l’Owner? La direzione attende una risposta."))return;
    state.completed=true;save();render();tg?.HapticFeedback?.notificationOccurred("success");
    $("completion-overlay").classList.add("visible");
    setTimeout(()=>$("completion-overlay").classList.remove("visible"),5200);
  });
  $("classified-toggle").addEventListener("click",()=>{
    const panel=$("classified-content"),open=panel.hidden;panel.hidden=!open;
    $("classified-toggle").setAttribute("aria-expanded",String(open));$("classified-symbol").textContent=open?"−":"＋";
    tg?.HapticFeedback?.selectionChanged();
  });
  render();
  const intro=$("intro-screen");
  if(!sessionStorage.getItem("w11-intro-seen")) {
    sessionStorage.setItem("w11-intro-seen","1");
    setTimeout(()=>intro.classList.add("intro-hidden"),1900);
    setTimeout(()=>intro.remove(),2600);
  } else intro.remove();
})();