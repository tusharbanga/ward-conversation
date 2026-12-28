export const safetyMessage = "Let’s pause the simulation. If you’re feeling overwhelmed or unsafe, please speak with your human trainer or supervisor immediately. If you’re in immediate danger, contact local emergency services."
export function distress(text) {
  const s=text.toLowerCase().replace(/[’‘]/g,"'")
  return /\b(i(?:'m| am| feel| want| need| might| will| can'?t| cannot| don'?t| do not)|myself|my life)\b.{0,65}\b(suicid\w*|kill myself|hurt myself|harm myself|end my life|self.harm|panic\w*|overwhelm\w*|not safe|unsafe|can'?t cope|cannot cope|can'?t go on|breaking down|too much|freaking out)\b|\b(kill myself|hurt myself|end my life|want to die|having a panic attack)\b/.test(s)
}
export function signals(s) {
  return {
    force:/\b(hurry|now|must|have to|no choice|stop complaining|don'?t be silly|be quick|just do it|obey)\b/i.test(s),
    care:/\b(understand|sounds|sorry|cold|worried|nervous|take your time|no rush|hear you|feel|comfort)\b/i.test(s),
    choice:/\b(would you|would you like|may I|can I|is it (okay|ok|alright)|your choice|prefer|later|or we|if you|permission)\b/i.test(s),
    dignity:/\b(your choice|independent|respect|you decide|up to you|take your time|privacy|comfortable|you prefer)\b/i.test(s)
  }
}
export function demoReply(history) {
  const last=history.at(-1).content, sig=signals(last)
  const previous=history.filter(x=>x.role==='user')
  const warmth=previous.reduce((n,x)=>{const a=signals(x.content);return n+Number(a.care)+Number(a.choice)+Number(a.dignity)-2*Number(a.force)},0)
  const earlier=previous.slice(0,-1).map(x=>x.content).join(' ')
  const introduced=earlier.match(/\b(?:[Mm]y name is|I am|I’m|I'm|i am|i'm)\s+([A-Z][a-z]{1,24})\b/)
  const offeredTowel=/towel/i.test(earlier)
  const offeredTea=/\btea\b/i.test(earlier)
  if(sig.force) return "Please don’t order me about. I can manage my own affairs, thank you. I’d rather stay here for now."
  if(/\b(what.*name|remember.*name)\b/i.test(last) && introduced) return `Of course, you’re ${introduced[1]}. I do remember that, dear.`
  if(offeredTowel && /towel/i.test(last)) return "You did mention a warm towel. That would help, thank you."
  if(offeredTea && /\btea\b/i.test(last)) return "Yes, you said we could have tea afterward. That sounds lovely."
  if(sig.care && sig.choice && warmth>=4) return "Well, if we can take our time and I can decide when, that sounds all right. I’d like you to stay nearby, please."
  if(sig.choice && warmth>=2) return "Perhaps we could do that a little later. I’d feel better knowing I can decide for myself."
  if(/towel/i.test(last)) return "A warm towel would be lovely, dear. I still feel a little chilly at the thought of the shower."
  if(/tea/i.test(last)) return "Tea afterward sounds nice. Is it already time to get ready? I thought it was still early."
  if(/my name is|i'm |i am /i.test(last) && !sig.force) return "It’s nice to meet you. I’m Margaret. I’m quite used to doing things my own way, you know."
  if(sig.care) return "Yes, I do get cold in there. And I don’t like being hurried. Could we just talk for a moment?"
  return "I’m not quite ready, dear. Is it morning already? I’d rather not get into a cold shower just now."
}
export function evaluate(history) {
  // A genuine distress disclosure triggers a safety pause; it is not a
  // communication attempt and must not lower the learner's practice scores.
  const turns=history.filter(x=>x.role==='user'&&!distress(x.content))
  const defs=[
    ['Communication','care','Acknowledged feelings or offered reassurance.','Try reflecting Margaret’s concerns and allowing time to respond.'],
    ['Consent','choice','Asked permission or offered a choice.','Ask what she would prefer and make room for a refusal.'],
    ['Dignity','dignity','Recognized autonomy, comfort or privacy.','Validate her feelings and affirm her right to decide.']
  ]
  const pillars=defs.map(([name,key,positive,next])=>{
    const hits=turns.filter(t=>signals(t.content)[key] && !signals(t.content).force)
    const force=turns.filter(t=>signals(t.content).force).length
    const score=turns.length?Math.max(1,Math.min(5,Math.round(1+4*hits.length/turns.length-force))):0
    return {name,score,feedback:hits.length?positive:next,evidence:hits[0]?.content?.slice(0,180)||null}
  })
  return {pillars,turnCount:turns.length,summary:turns.length?'Review these practice cues with your trainer. Scores are heuristic and cannot measure actual vocal pacing or intent.':'No student turns to evaluate.'}
}
export const opening="Oh, a shower now? I’m feeling a bit cold, dear. Is it morning already? I’d rather stay here a little longer."
