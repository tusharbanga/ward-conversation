import React,{useState,useEffect,useRef} from 'react'
import {createRoot} from 'react-dom/client'
import Portrait from './Portrait'
import {Icon,Brand} from './Icons'
import './style.css'

const initial="Oh, a shower now? I’m feeling a bit cold, dear. Is it morning already? I’d rather stay here a little longer."
const openingMessage=content=>({role:'assistant',content})
const time=()=>new Date().toLocaleTimeString([],{hour:'numeric',minute:'2-digit'})
const isForceful=text=>/\b(hurry|now|must|have to|no choice|stop complaining|don't be silly|be quick|just do it|obey)\b/i.test(text)
async function api(url,body){
 const r=await fetch('/api/'+url,{method:body?'POST':'GET',headers:body?{'Content-Type':'application/json'}:undefined,body:body?JSON.stringify(body):undefined})
 const data=await r.json()
 if(!r.ok)throw new Error(data.error||'Something went wrong. Please try again.')
 return data
}
function Wave({active=false}){return <div aria-hidden="true" className={'wave '+(active?'active':'')}>{[10,17,25,14,32,22,38,24,30,17,10].map((h,i)=><i key={i} style={{height:h,animationDelay:(i*.07)+'s'}}/>)}</div>}
function App(){
 const [messages,setMessages]=useState([openingMessage(initial)])
 const [mode,setMode]=useState('demo'),[ready,setReady]=useState(false)
 const [tts,setTts]=useState(true),[transcript,setTranscript]=useState(true)
 const [listening,setListening]=useState(false),[speaking,setSpeaking]=useState(false),[busy,setBusy]=useState(false)
 const [draft,setDraft]=useState(''),[interim,setInterim]=useState(''),[error,setError]=useState('')
 const [paused,setPaused]=useState(false),[feedback,setFeedback]=useState(null),[ended,setEnded]=useState(false)
 const recognition=useRef(null),ttsRef=useRef(true),session=useRef(0),bottom=useRef(null),first=useRef(true),pending=useRef(false)
 useEffect(()=>{api('config').then(c=>{setMode(c.mode);setMessages([openingMessage(c.opening)]);setReady(true)}).catch(()=>setError('Cannot connect to the training server. Refresh after starting it.'));return()=>{session.current++;recognition.current?.abort();window.speechSynthesis?.cancel()}},[])
 useEffect(()=>{ttsRef.current=tts;if(!tts){window.speechSynthesis?.cancel();setSpeaking(false)}},[tts])
 useEffect(()=>{if(first.current){first.current=false;return}bottom.current?.scrollIntoView({block:'nearest',behavior:'smooth'})},[messages,interim,transcript])
 function speak(content,forceful=false){
  if(!ttsRef.current||!('speechSynthesis' in window))return
  const synth=window.speechSynthesis
  synth.cancel()
  const u=new SpeechSynthesisUtterance(content)
  const voices=synth.getVoices().filter(v=>v.lang.startsWith('en'))
  const voice=voices.find(v=>/Samantha|Karen|Moira|Fiona|Serena|Victoria|Google UK English Female/i.test(v.name))||voices.find(v=>/female|zira|susan/i.test(v.name))||voices[0]
  if(voice)u.voice=voice
  u.rate=forceful ? 0.74 : 0.9;u.pitch=forceful ? 0.68 : 1.08
  u.onstart=()=>setSpeaking(true);u.onend=u.onerror=()=>setSpeaking(false)
  synth.speak(u)
 }
 function stopAudio(){
  recognition.current?.abort();recognition.current=null;setListening(false);setInterim('')
  window.speechSynthesis?.cancel();setSpeaking(false)
 }
 async function send(text){
  const clean=text.trim()
  if(!clean||pending.current||paused||ended||!ready||messages.length>=201)return
  pending.current=true;stopAudio();setError('');setDraft('')
  const h=[...messages,{role:'user',content:clean,time:time()}]
  setMessages(h);setBusy(true)
  const id=session.current
  try{
   const result=await api('turn',{history:h})
   if(id!==session.current)return
   if(result.paused){setPaused(true);setError(result.message)}
   else{setMessages([...h,{role:'assistant',content:result.reply,time:time()}]);speak(result.reply,isForceful(clean))}
  }catch(e){if(id===session.current){setError(e.message+' Your message was not processed.');setMessages(messages);setDraft(clean)}}
  finally{if(id===session.current){setBusy(false);pending.current=false}}
 }
 function toggleMic(){
  if(listening){recognition.current?.stop();return}
  const SR=window.SpeechRecognition||window.webkitSpeechRecognition
  if(!SR){setError('Speech recognition is unavailable in this browser. Please type your response or use Chrome.');return}
  window.speechSynthesis?.cancel();setSpeaking(false);setError('')
  const r=new SR();recognition.current=r;r.lang='en-US';r.interimResults=true;r.continuous=true
  let finalText='',failed=false
  r.onresult=e=>{let partial='';for(let i=e.resultIndex;i<e.results.length;i++){if(e.results[i].isFinal)finalText+=e.results[i][0].transcript+' ';else partial+=e.results[i][0].transcript}setInterim(finalText+partial)}
  r.onerror=e=>{failed=true;setError('Microphone unavailable ('+e.error+'). You can type instead.')}
  r.onend=()=>{if(recognition.current!==r)return;recognition.current=null;setListening(false);setInterim('');if(!failed&&finalText.trim())send(finalText)}
  try{r.start();setListening(true)}catch{setError('Could not start the microphone. Please type instead.')}
 }
 async function endSession(){
  if(busy||ended)return
  stopAudio();setBusy(true);setError('')
  try{const result=await api('evaluate',{history:messages});setFeedback(result);setEnded(true)}
  catch(e){setError(e.message)}
  finally{setBusy(false)}
 }
 function reset(){
  session.current++;pending.current=false;stopAudio();setMessages([openingMessage(initial)]);setDraft('');setError('');setPaused(false);setEnded(false);setFeedback(null);setBusy(false)
 }
 return <div className="app">
  <header className="topbar"><div className="nav-inner flex items-center justify-between"><div className="brand"><Brand/><div><strong>Care Practice</strong><span>Simulation Studio</span></div></div><div className="nav-right"><span className="nav-divider"/><span className="avatar"><Icon name="person" size={18}/></span><span className="student-label">Student workspace</span></div></div></header>
  <main className="main">
   <div className="intro"><div className="eyebrow"><span className="eyeline"/> COMMUNICATION SIMULATION</div><h1>Practice with Margaret</h1><p>Build trust through a respectful, person-centred conversation.</p></div>
   <div className="workspace grid">
    <aside className="sidebar">
     <section className="profile card">
      <div className="portrait"><Portrait/><span className="portrait-tag"><span/> Resident profile</span></div>
      <div className="profile-body"><div className="profile-title"><h2>Margaret</h2><span className="age">82 years</span></div>
      <p className="profile-desc">A fictional aged-care resident</p>
      <div className="rule"/>
      <div className="section-label">ABOUT MARGARET</div>
      <p className="bio">Gentle and independent, Margaret experiences mild memory loss. She feels cold and anxious about showering and values having a say.</p>
      <div className="tags"><span>Independent</span><span>Memory changes</span></div>
      </div>
     </section>
     <section className="scenario card"><div className="scenario-icon"><Icon name="heart" size={21}/></div><div><div className="section-label">YOUR SCENARIO</div><h3>Shower reluctance</h3><p>Help Margaret feel heard and safe while respecting her choice to decline.</p></div></section>
    </aside>
    <section className="conversation card">
     <div className="conv-header"><div className="heading-icon"><Icon name="chat" size={23}/></div><div className="conv-title"><h2>Conversation</h2><div className="status"><span className={paused||ended?'dot muted':'dot'}/>{paused?'Session paused':ended?'Session complete':'Session active'}</div></div><div className="mode">{mode==='demo'?'Demo mode':'AI mode'}</div></div>
     <div className="settings"><button className={'setting '+(tts?'selected':'')} aria-pressed={tts} onClick={()=>setTts(!tts)}><Icon name="volume" size={17}/> Voice output <span className="switch"/></button><button className={'setting '+(transcript?'selected':'')} aria-pressed={transcript} onClick={()=>setTranscript(!transcript)}><Icon name="chat" size={17}/> Transcript <span className="switch"/></button></div>
     <div className="transcript-area" aria-label="Conversation transcript">
      {transcript?<><div className="date-divider"><span/> SESSION TRANSCRIPT <span/></div>
       <div className="messages" role="log" aria-live="polite">{messages.map((m,i)=><div key={i} className={'message '+(m.role==='user'?'user':'')}>
        <div className="message-avatar">{m.role==='assistant'?'M':<Icon name="person" size={17}/>}</div>
        <div className="message-content"><div className="message-meta"><strong>{m.role==='assistant'?'Margaret':'You'}</strong>{m.time&&<span>{m.time}</span>}</div><div className="bubble">{m.content}</div></div>
       </div>)}{busy&&!ended&&<div className="thinking">Margaret is responding…</div>}<div ref={bottom}/></div>
      </>:<div className="hidden-transcript"><Icon name="chat"/> Transcript hidden</div>}
     </div>
     {paused&&<div className="safety" role="alert"><Icon name="shield"/><div><strong>Simulation paused · Safety support</strong><p>{error}</p></div></div>}
     {error&&!paused&&<div className="error" role="alert">{error}</div>}
     {feedback?<div className="feedback"><div className="section-label">SESSION REVIEW</div><h3>Your feedback</h3><p>{feedback.summary}</p><div className="scores">{feedback.pillars.map(p=><div className="score" key={p.name}><strong>{p.name}</strong><b>{p.score}/5</b><p>{p.feedback}</p>{p.evidence&&<blockquote>“{p.evidence}”</blockquote>}</div>)}</div><button className="primary" onClick={reset}><Icon name="reset" size={17}/> Start new session</button></div>
     :paused?<div className="paused-actions"><button className="primary" onClick={reset}><Icon name="reset" size={17}/> Start a new session</button><button className="secondary" onClick={endSession}>Get feedback</button></div>
     :<div className="compose">
      {messages.length>=201&&<p className="error">Session limit reached. End the session to get feedback.</p>}
      <div className="compose-head"><div><div className="section-label">YOUR TURN</div><h3>Respond to Margaret</h3></div><Wave active={listening||speaking}/></div>
      <div className="voice-row"><button className={'talk '+(listening?'recording':'')} onClick={toggleMic} disabled={busy||!ready||messages.length>=201}><Icon name="mic" size={22}/>{listening?'Stop speaking':'Start speaking'}</button><span className="voice-hint">{listening?'Listening… tap to stop':speaking?'Margaret is speaking':'Tap to use your microphone'}</span></div>
      {listening&&interim&&<p className="interim" aria-live="polite">{interim}</p>}
      <form onSubmit={e=>{e.preventDefault();send(draft)}} className="type-form"><label htmlFor="draft">Or type a response</label><div className="input-row"><input id="draft" value={draft} onChange={e=>setDraft(e.target.value)} placeholder="Type what you would say…" maxLength={4000} disabled={busy||listening||messages.length>=201}/><button className="send" type="submit" aria-label="Send response" disabled={!draft.trim()||busy||listening||!ready||messages.length>=201}><Icon name="send" size={19}/></button></div></form>
     </div>}
     <div className="conv-footer"><div className="privacy"><Icon name="shield" size={16}/> Training environment</div>{!ended&&<button className="end" onClick={endSession} disabled={busy||!ready}><Icon name="end" size={17}/> End session &amp; get feedback</button>}</div>
    </section>
   </div>
   <div className="tip"><span className="tip-icon"><Icon name="bulb" size={19}/></span><p><strong>Practice tip</strong> Listen to her concerns, offer choices, and ask permission before suggesting the next step.</p></div>
   <footer className="page-footer">Care Practice <span>·</span> Simulation Studio</footer>
  </main>
 </div>
}
createRoot(document.getElementById('root')).render(<App/>)
