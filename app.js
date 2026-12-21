(function(){var d=document,$=function(i){return d.getElementById(i)},WA='919024362605',SUPABASE_FUNCTION_URL='https://ciilpnuqirkbtvxgtjdj.supabase.co/functions/v1/submit-enquiry',SUPABASE_PUBLIC_KEY='sb_publishable_nAqvnpCs9dKi1n-ZRzuqGg_6ivc6Kwu',TURNSTILE_SITE_KEY='0x4AAAAAAGos8bpMuU-FE-qB';
function wa(t){return'https://wa.me/'+WA+'?text='+encodeURIComponent(t)}
function ck(n){return[].slice.call(d.querySelectorAll('input[name='+n+']:checked'))}
var header=d.querySelector('header'),lastScrollY=window.scrollY,scrollTick=false;
function syncHeaderSpace(){if(header)d.body.style.paddingTop=header.offsetHeight+'px'}
function updateHeader(){var y=window.scrollY;if(y<24||y<lastScrollY-4){header&&header.classList.remove('header-hidden')}else if(y>lastScrollY+6&&y>header.offsetHeight){header&&header.classList.add('header-hidden')}lastScrollY=y;scrollTick=false}
if(header){syncHeaderSpace();window.addEventListener('resize',syncHeaderSpace,{passive:true});window.addEventListener('scroll',function(){if(!scrollTick){window.requestAnimationFrame(updateHeader);scrollTick=true}},{passive:true})}
var rv=d.querySelectorAll('.rv');if('IntersectionObserver'in window){var io=new IntersectionObserver(function(e){e.forEach(function(x){if(x.isIntersecting){x.target.classList.add('in');io.unobserve(x.target)}})},{threshold:.12});rv.forEach(function(n){io.observe(n)})}else rv.forEach(function(n){n.classList.add('in')});
var xr=$('xr');if(xr){var xw=$('xw');xr.oninput=function(){xw.style.setProperty('--x',xr.value+'%')}}
var rd=$('rd');if(rd){rd.onchange=function(){var s=0,t=[],hot=0;ck('r').forEach(function(x){var w=+x.value;s+=w;if(w>=3)hot=1;t.push(x.nextSibling.textContent)});
var p=Math.min(100,Math.round(s/15*100)),L=s>=8||hot&&s>=5?['High','#b91c1c','Several warning signs are present. Book an inspection soon, because active termites keep damaging wood while you wait.']:s>=4?['Medium','#b45309','A few risk factors are present. An inspection will show whether termites are active and where they could enter.']:s>0?['Low','#15803d','Few risk factors, but termites can work out of sight. If the building has never been treated, an inspection is still sensible.']:['None flagged','#15803d','Tick what applies to your property to see its attention level.'];
$('gb').style.width=p+'%';$('gb').style.background=L[1];
var h='<h3 style="color:'+L[1]+'">Attention level: '+L[0]+'</h3><p>'+L[2]+'</p><p><small>A guide only, not a diagnosis. Only an inspection can confirm termites.</small></p>';
if(s)h+='<a class="btn dk" href="'+wa('Termite inspection enquiry\nAttention level: '+L[0]+'\nNoticed: '+t.join('; '))+'">Send this to us on WhatsApp</a>';$('ro').innerHTML=h}}
var ia=$('ia');if(ia){ia.onchange=function(){var v=[$('i1').value,$('i2').value,$('i3').value],t=0,a=0;v.forEach(function(x){if(x=='t')t++;if(x=='a')a++});var o=$('io');
if(t+a<3){o.textContent='Answer all three questions to see the result.';return}
o.innerHTML=t==3?'<strong>Looks like a termite.</strong> Winged termites shed their wings, and swarms often appear after heavy rain. Treat it as a warning sign for your building. <a href="/contact/">Request an inspection</a>.':a==3?'<strong>Looks like a flying ant.</strong> Ants are not termites, but an inspection is still worthwhile if you keep seeing winged insects indoors.':'<strong>Mixed result.</strong> It is hard to tell. Send a clear photo on <a href="'+wa('Is this a termite? (photo attached)')+'">WhatsApp</a> and we will take a look.'}}
var q=$('q');if(q){
var status=$('enquiry-status'),button=q.querySelector('button[type="submit"]'),token='',widgetId=null,captcha=d.createElement('div');
captcha.className='enquiry-captcha';captcha.id='enquiry-turnstile';q.insertBefore(captcha,button);
var turnstileScript=d.createElement('script');turnstileScript.src='https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';turnstileScript.async=true;turnstileScript.defer=true;
turnstileScript.onload=function(){if(!window.turnstile){status.hidden=false;status.textContent='The security check could not be loaded. Please try again later.';return}
widgetId=window.turnstile.render(captcha,{sitekey:TURNSTILE_SITE_KEY,callback:function(value){token=value},'expired-callback':function(){token=''},'error-callback':function(){token='';status.hidden=false;status.textContent='The security check encountered an error. Please try again.'}})};
turnstileScript.onerror=function(){status.hidden=false;status.textContent='The security check could not be loaded. Please try again later.'};d.head.appendChild(turnstileScript);
q.onsubmit=async function(e){e.preventDefault();if(!q.reportValidity())return;if(!token){status.hidden=false;status.textContent='Complete the security check before submitting.';return}
var f=new FormData(q);status.hidden=false;status.textContent='Sending your enquiry…';button.disabled=true;
try{var r=await fetch(SUPABASE_FUNCTION_URL,{method:'POST',headers:{'Content-Type':'application/json','apikey':SUPABASE_PUBLIC_KEY},body:JSON.stringify({name:f.get('name'),phone:f.get('phone'),email:f.get('email'),customer_address:f.get('customer_address'),property_type:f.get('property_type'),turnstile_token:token})}),data=await r.json();if(!r.ok||!data.ok)throw new Error(data.error||'We could not submit your enquiry. Please try again.');status.textContent=data.emailSent?'Thank you. Your enquiry has been sent successfully.':'Your enquiry was saved, but the email notification could not be sent. Please call us at +91 90243 62605.';q.reset()}
catch(err){status.textContent=err.message||'We could not submit your enquiry. Please try again.'}
finally{button.disabled=false;token='';if(window.turnstile&&widgetId!==null)window.turnstile.reset(widgetId)}}}
var cv=$('gc');if(cv){var c=cv.getContext('2d'),W=320,H=420,T=[],sc=0,lv=3,run=0,best=0,last=0,sp=0,Z=2;cv.width=W*Z;cv.height=H*Z;c.scale(Z,Z);try{best=+localStorage.pdBest||0}catch(e){}
function say(m){$('gs').textContent=m}
function over(){run=0;try{if(sc>best)localStorage.pdBest=best=sc}catch(e){}say('Game over. Score '+sc+'. Best '+best+'. Tap the board to play again.');draw()}
function draw(){var g=c.createLinearGradient(0,60,0,H);g.addColorStop(0,'#5a3a1f');g.addColorStop(1,'#2a1608');c.fillStyle=g;c.fillRect(0,0,W,H);c.fillStyle='#b45309';c.fillRect(0,0,W,60);c.fillStyle='#fde68a';c.font='700 15px system-ui';c.textAlign='center';c.fillText('YOUR HOME (wooden beams)',W/2,36);
T.forEach(function(t){c.save();c.translate(t.x,t.y);c.fillStyle='#f59e0b';c.beginPath();c.ellipse(0,0,6,10,0,0,7);c.fill();c.fillStyle='#fff7e0';c.beginPath();c.arc(0,-11,5,0,7);c.fill();c.strokeStyle='#fde68a';c.lineWidth=1.5;for(var i=-1;i<2;i++){c.beginPath();c.moveTo(-5,i*5);c.lineTo(-10,i*5+3);c.moveTo(5,i*5);c.lineTo(10,i*5+3);c.stroke()}c.restore()});
c.fillStyle='#fff';c.textAlign='left';c.font='700 14px system-ui';c.fillText('Score '+sc+'   Best '+best,10,H-12);c.textAlign='right';c.fillText('♥'.repeat(Math.max(lv,0)),W-10,H-12);
if(!run){c.fillStyle='#000b';c.fillRect(40,150,240,110);c.fillStyle='#fff';c.textAlign='center';c.font='800 20px system-ui';c.fillText(lv<=0?'Game over':'Termite Rush',W/2,190);c.font='14px system-ui';c.fillText(lv<=0?'Score '+sc+' · tap to retry':'Tap here to start',W/2,220);c.fillText('Squash them before the beams!',W/2,242)}}
function loop(t){if(!run)return;var dt=Math.min(t-last,50);last=t;sp-=dt;if(sp<=0&&T.length<40){T.push({x:20+Math.random()*280,y:H+8,v:.035+Math.min(sc,60)*.0016+Math.random()*.03,p:Math.random()*6});sp=Math.max(320,900-sc*14)}
for(var i=T.length-1;i>=0;i--){var o=T[i];o.y-=o.v*dt;o.x+=Math.sin(o.y/14+o.p)*.35;if(o.y<62){T.splice(i,1);if(--lv<=0){over();return}}}draw();requestAnimationFrame(loop)}
function start(){T=[];sc=0;lv=3;sp=0;run=1;say('Playing. Tap the termites.');last=performance.now();requestAnimationFrame(loop)}
cv.onpointerdown=function(e){e.preventDefault();if(!run){start();return}var r=cv.getBoundingClientRect(),x=(e.clientX-r.left)*W/r.width,y=(e.clientY-r.top)*H/r.height;for(var i=T.length-1;i>=0;i--){if(Math.abs(T[i].x-x)<24&&Math.abs(T[i].y-y)<26){T.splice(i,1);sc++;break}}};
draw()}
})();