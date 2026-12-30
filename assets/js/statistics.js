/* Nur auf beiden Startseiten laden. Ohne gültige Zieladresse bleibt alles inaktiv. */
(()=>{
 'use strict';
 const endpoint='https://hh-website-statistik.mario-wintersteller.chatgpt.site';
 if(!/^https:\/\/[a-z0-9.-]+$/.test(endpoint))return;
 const en=document.documentElement.lang.startsWith('en');
 const pick=(de,eng)=>en?eng:de;
 const settings='hh_stats_choice_1',visitor='hh_stats_day_1';
 const day=()=>new Intl.DateTimeFormat('sv-SE',{timeZone:'Europe/Vienna'}).format(Date.now());
 let counted=false;
 function source(){
  const utm=new URL(location.href).searchParams.get('utm_source')?.toLowerCase();
  const names=new Map([['ig','Instagram'],['instagram','Instagram'],['facebook','Facebook'],['fb','Facebook'],['google','Google'],['bing','Bing'],['linkedin','LinkedIn'],['pinterest','Pinterest'],['tiktok','TikTok'],['newsletter','Newsletter'],['qr','QR-Code']]);
  if(utm&&names.has(utm))return names.get(utm);
  if(!document.referrer)return 'Direkt / unbekannt';
  try{
   const host=new URL(document.referrer).hostname.toLowerCase();
   if(host===location.hostname)return 'Direkt / unbekannt';
   for(const name of ['google','bing','instagram','facebook','pinterest','tiktok','linkedin'])if(new RegExp('(^|[.])'+name+'[.](com|at|de|ch|it|fr|co[.]uk|es|nl|ca|net|be|pl|pt|co[.]in)$').test(host))return names.get(name);
   return 'Sonstige Verweise';
  }catch{return 'Direkt / unbekannt'}
 }
 async function submit(){
  if(choice()!=='yes')return;
  const d=day(),first=localStorage.getItem(visitor)!==d;
  const response=await fetch(endpoint+'/count',{method:'POST',credentials:'omit',referrerPolicy:'no-referrer',redirect:'error',keepalive:true,headers:{'Content-Type':'text/plain'},body:JSON.stringify({first,source:first?source():'Direkt / unbekannt',consent:true})});
  if(response.ok&&await response.text()==='counted'&&choice()==='yes')localStorage.setItem(visitor,d);
 }
 function record(){
  if(counted||document.visibilityState!=='visible'||choice()!=='yes')return;
  counted=true;
  const job=navigator.locks?.request?navigator.locks.request('hh_stats_count',submit):submit();
  job.catch(()=>{});
 }
 function choice(){
  try{const c=JSON.parse(localStorage.getItem(settings)||'null');if(c?.expires>Date.now()&&['yes','no'].includes(c.value))return c.value}catch{}return null;
 }
 const pane=document.createElement('div'),button=document.createElement('button');
 const label=pick('Statistik-Einstellungen','Analytics settings');
 pane.setAttribute('role','region');pane.setAttribute('aria-label',label);
 pane.style.cssText='position:fixed;left:16px;bottom:calc(16px + env(safe-area-inset-bottom));box-sizing:border-box;width:min(420px,calc(100vw - 32px));max-height:80vh;overflow:auto;z-index:2000;padding:20px 22px;background:#1b1c17fa;color:#eee9df;border:1px solid #706451;border-radius:6px;box-shadow:0 12px 40px #0005;font:15px/1.46 "Nunito Sans",sans-serif;text-align:left;';
 const intro=document.createElement('p');intro.style.cssText='color:inherit;margin:0 0 12px;font:inherit';
 const headline=document.createElement('div');headline.style.cssText='font:400 27px/1.2 var(--font-headline,serif);margin-bottom:8px;color:#dfcdb5';headline.textContent=pick('Ein kleiner Beitrag für uns','A little help from you');pane.append(headline);
 intro.textContent=pick('Dürfen wir zählen, wie oft unsere Startseite besucht wird und über welche Links und aus welchen Ländern Sie zu uns finden? Mit Ihrer Zustimmung merken wir uns lokal den Besuchstag. Ihre Wahl können Sie jederzeit unten unter „Statistik-Einstellungen“ ändern. ','May we count home page views, referral sources and countries? With your permission, we remember the day of your visit locally. Change your choice anytime under “Analytics settings” in the footer. ');
 const policy=document.createElement('a');policy.href=pick('datenschutz.html#statistik','privacy.html#statistics');policy.style.cssText='color:inherit;text-decoration:underline';policy.textContent=pick('Datenschutz','Privacy policy');intro.append(policy);pane.append(intro);
 const actions=document.createElement('div');actions.style.cssText='display:flex;gap:12px';pane.append(actions);
 for(const value of ['no','yes']){
  const b=document.createElement('button');b.type='button';b.textContent=value==='yes'?pick('Zustimmen','Accept'):pick('Ablehnen','Decline');
  b.style.cssText='flex:1;font:inherit;padding:10px 6px;border:1px solid #a79883;background:#24241d;color:inherit;cursor:pointer;border-radius:3px;margin:0';
  b.onclick=()=>{try{localStorage.setItem(settings,JSON.stringify({value,expires:Date.now()+90*86400000}));if(value==='no')localStorage.removeItem(visitor)}catch{}pane.hidden=true;if(value==='yes')record();else counted=false};
  actions.append(b);
 }
 const host=document.querySelector('.footer-links a[href*="datenschutz"], .footer-links a[href*="privacy"]')?.parentElement;
 if(!host)return;
 button.type='button';button.textContent=label;button.style.cssText='font:inherit;text-align:left;color:inherit;padding:0;background:none;border:0;cursor:pointer;text-decoration:underline';
 button.onclick=()=>{pane.hidden=false;pane.querySelector('button').focus()};host.append(button);
 window.addEventListener('storage',e=>{if(e.key===settings)pane.hidden=!!choice()});pane.hidden=!!choice();document.body.append(pane);document.addEventListener('visibilitychange',record);record();
})();
