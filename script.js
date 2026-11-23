(function(){
var PASSWORD='88888888';
var SHEET_URL=''; // paste your Google Apps Script web app URL here
var $=function(i){return document.getElementById(i)};
var gate=$('gate'),stage=$('stage'),env=$('env'),timers=[];
var calm=window.matchMedia&&matchMedia('(prefers-reduced-motion: reduce)').matches;
function at(ms,fn){timers.push(setTimeout(fn,calm?0:ms))}
function play(){
timers.forEach(clearTimeout);timers=[];
env.className='env';void env.offsetWidth;
env.classList.add('in');
at(800,function(){env.classList.add('open')});
at(1900,function(){env.classList.add('rise')});
at(3000,function(){env.classList.add('done')});
at(3900,function(){env.classList.add('unfold')});
at(5800,function(){if(!$('rf').hidden)$('fn').focus()});
$('replay').hidden=false;
}
$('gf').addEventListener('submit',function(e){
e.preventDefault();
if($('pw').value.trim()===PASSWORD){
$('err').textContent='';
gate.classList.add('leave');
setTimeout(function(){gate.hidden=true;stage.hidden=false;play()},calm?0:500);
}else{
$('err').textContent='That password isn’t right. Please try again.';
gate.classList.remove('shake');void gate.offsetWidth;gate.classList.add('shake');
}
});
function send(p){
if(!SHEET_URL)return Promise.resolve();
return fetch(SHEET_URL,{method:'POST',mode:'no-cors',headers:{'Content-Type':'text/plain;charset=utf-8'},body:JSON.stringify(p)});
}
$('rf').addEventListener('submit',function(e){e.preventDefault()});
function rsvp(att){
var fn=$('fn').value.trim(),ln=$('ln').value.trim();
var a={value:att};
if(!fn||!ln){$('msg').textContent='Please enter your first and last name to RSVP.';(fn?$('ln'):$('fn')).focus();return}
$('msg').textContent='';
var bs=[$('yes'),$('no')];bs.forEach(function(x){x.disabled=true});$(att).textContent='Sending…';
send({first:fn,last:ln,attending:att}).then(function(){
$('rf').hidden=true;
var t=$('thanks');t.hidden=false;
t.textContent=a.value==='yes'
?'Thank you, '+fn+'! We can’t wait to celebrate with you.'
:'Thank you for letting us know, '+fn+'. We’ll miss you.';
}).catch(function(){
$('msg').textContent='Sorry, that didn’t send. Please try again.';
bs.forEach(function(x){x.disabled=false});$('yes').textContent='Joyfully accept';$('no').textContent='Regretfully decline';
});
}
$('yes').addEventListener('click',function(){rsvp('yes')});
$('no').addEventListener('click',function(){rsvp('no')});
document.querySelectorAll('.bar button[data-t]').forEach(function(b){
b.addEventListener('click',function(){
document.documentElement.dataset.theme=b.dataset.t;
document.querySelectorAll('.bar button[data-t]').forEach(function(o){o.setAttribute('aria-pressed',o===b)});
});
});
$('replay').addEventListener('click',function(){
$('rf').reset();$('rf').hidden=false;$('thanks').hidden=true;$('msg').textContent='';
$('yes').disabled=false;$('no').disabled=false;$('yes').textContent='Joyfully accept';$('no').textContent='Regretfully decline';play();
});
})();
