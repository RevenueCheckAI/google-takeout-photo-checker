const $=id=>document.getElementById(id), el=(tag,value)=>{let e=document.createElement(tag);e.textContent=value;return e};
const local=(key,value)=>{try{if(value===undefined)return localStorage.getItem(key);localStorage.setItem(key,value)}catch{}};
let channel='unknown';
try{
 let h=new URL(document.referrer).hostname;
 channel=h===location.hostname?'internal':/(^|\.)(google|bing|duckduckgo|yahoo|ecosia|brave)\./.test(h)?'search':/(^|\.)(chatgpt|perplexity|claude|copilot)\./.test(h)?'ai':h==='github.com'?'github':/(^|\.)(reddit|facebook|pinterest|linkedin|youtube)\./.test(h)?'social':'external'
}catch{}
const qa=true||location.search.includes('qa=1')||navigator.webdriver;
function track(event){
 if(qa||local('optout')==='1'||navigator.globalPrivacyControl)return;
 fetch('/metric',{method:'POST',headers:{'content-type':'application/json'},body:JSON.stringify({channel,event}),keepalive:true,referrerPolicy:'no-referrer'}).catch(()=>{});
}
function once(event,period=new Date().toISOString().slice(0,10)){
 if(qa||local('optout')==='1'||navigator.globalPrivacyControl||local(event)===period)return;
 local(event,period);track(event)
}
$('optout').checked=local('optout')==='1'||!!navigator.globalPrivacyControl;
$('optout').onchange=e=>local('optout',e.target.checked?'1':'0');
$('source').onclick=()=>track('source');
if(location.hash==='#privacy')$('privacy').open=true;
document.querySelector('nav a[href="#privacy"]').onclick=()=>$('privacy').open=true;
if(location.pathname!=='/'){once('guide')}

let demo=false,rows=[],busy=false,chosen=[],offset=0;
function update(){if(!$('go'))return;$('go').disabled=busy||!ready();$('example').disabled=busy;document.querySelectorAll('#inputs input,#inputs select').forEach(x=>x.disabled=busy)}
function showFiles(i,list){
 if(busy)return;chosen[i]=Array.from(list);
 let pick=document.querySelectorAll('.pick')[i];
 pick.querySelector('span').textContent=list.length?list.length.toLocaleString()+' file'+(list.length===1?'':'s')+' selected':pick.dataset.hint;
 pick.querySelector('b').textContent=list.length?'Change selection':pick.dataset.cta;
 $('report').hidden=true;$('status').textContent='';update()
}
function progress(current,total,msg){$('progress').hidden=false;$('progress').max=total||1;$('progress').value=current;$('status').textContent=msg}
function render(){
 let query=$('filter').value.trim().toLowerCase(),filtered=query?rows.filter(r=>r.join(' ').toLowerCase().includes(query)):rows;
 let body=$('results');body.replaceChildren();
 for(const row of filtered.slice(offset,offset+100)){let tr=document.createElement('tr');for(const t of row)tr.append(el('td',t));body.append(tr)}
 $('count').textContent=filtered.length?(offset+1)+'–'+Math.min(offset+100,filtered.length)+' of '+filtered.length+' results':'No matches';
 for(let [s,n] of [['Previous',-100],['Next',100]])if(n<0?offset>0:offset+100<filtered.length){let btn=el('button',s);btn.className='link';btn.onclick=()=>{offset+=n;render();body.parentNode.parentNode.scrollTop=0};$('count').append(btn)}
}
let columns=[];
async function run(example){
 if(busy)return;busy=true;demo=example;update();$('report').hidden=true;$('status').textContent='Checking…';
 if(!demo)track('start');else once('demo');
 try{
 let info=await analyze(example);columns=info.columns;rows=info.rows;offset=0;$('filter').value='';
 $('rtitle').textContent=(demo?'Example · ':'')+info.title;
 $('summary').replaceChildren(...info.stats.map(([k,v])=>{let e=el('div','');e.append(el('strong',v.toLocaleString()),document.createTextNode(k));return e}));
 $('note').textContent=info.note;
 let tr=document.createElement('tr');for(let c of columns)tr.append(el('th',c));$('columns').replaceChildren(tr);render();
 $('report').hidden=false;$('status').textContent='';$('rtitle').focus();
 if(!demo){if(info.valid!==false){track('complete');let today=new Date().toISOString().slice(0,10);
 if(!qa&&!navigator.globalPrivacyControl&&local('optout')!=='1'){if(local('last')&&local('last')!==today)once('return');local('last',today)}}else track('failure')}
 }catch(e){$('status').textContent=e.message||'Could not finish. Try a smaller selection.';if(!demo)track('failure')}
 finally{busy=false;update();$('progress').hidden=true}
}
function init(){
 if(!$('go'))return;
 once('visit');
 document.querySelectorAll('.pick').forEach((label,i)=>{
 label.dataset.hint=label.querySelector('span').textContent;label.dataset.cta=label.querySelector('b').textContent;
 let input=label.querySelector('input');input.onchange=()=>showFiles(i,input.files);
 if(!input.hasAttribute('webkitdirectory')){
 label.ondragover=e=>{e.preventDefault();label.classList.add('over')};label.ondragleave=()=>label.classList.remove('over');
 label.ondrop=e=>{e.preventDefault();label.classList.remove('over');showFiles(i,e.dataTransfer.files)}
 }});
 document.querySelectorAll('select,.options input').forEach(e=>e.oninput=()=>{$('report').hidden=true;update()});
 $('filter').oninput=()=>{offset=0;render()};$('example').onclick=()=>run(true);$('go').onclick=()=>run(false);
 $('clear').onclick=()=>{chosen=[];rows=[];document.querySelectorAll('.pick input').forEach((e,i)=>{e.value='';showFiles(i,[])});$('results').replaceChildren();$('checker').scrollIntoView()};
 $('interest').onclick=()=>{once('interest','yes');$('interest').textContent='Interest noted · Thank you';$('interest').disabled=true};
 $('save').onclick=()=>{let csv=[columns,...rows].map(row=>row.map(v=>{let s=String(v);if(/^[\s]*[=+@-]/.test(s))s="'"+s;return '"'+s.replaceAll('"','""')+'"'}).join(',')).join('\r\n');
 let a=el('a','');a.download=(demo?'example-':'')+location.hostname.split('.')[0]+'.csv';a.href=URL.createObjectURL(new Blob(['\ufeff'+csv],{type:'text/csv'}));a.click();setTimeout(()=>URL.revokeObjectURL(a.href),60000);if(!demo)track('report')};update()
}

function ready(){return !!(chosen[0]?.length&&chosen[1]?.length)}
const media=/\.(jpe?g|jfif|heic|heif|png|tiff?|gif|mp4|mov|avi|m4v|3gp|webp|webm|mpg|mpeg|mkv|m2ts|mts|dng|cr[23]|arw|raw|nef|raf|orf|rw2|pef|avif|bmp)$/i;
async function digest(f){
 if(!f.size)throw Error('Empty');
 let chunks=[];
 for(let pos=0;pos<f.size;pos+=8388608){
 const bytes=await f.slice(pos,pos+8388608).arrayBuffer();
 let hash=await crypto.subtle.digest('SHA-256',bytes);
 chunks.push(Array.from(new Uint8Array(hash),x=>x.toString(16).padStart(2,'0')).join(''))}
 return f.size+'-'+chunks.join('')
}
async function compare(pair,notify){
 const [src,dst]=pair.map(a=>a.filter(f=>media.test(f.name)&&!f.name.startsWith('._')));
 if(!src.length||!dst.length)throw Error('Choose folders with supported photos or videos on both sides. Unzip archives first.');
 let index=new Map(),rows=[],n=0,unread=0,matched=0,missing=0,dup=0,total=src.length+dst.length;
 const path=f=>f.webkitRelativePath||f.name;
 for(const f of dst){
 notify(++n,total);
 try{let k=await digest(f);if(!index.has(k))index.set(k,[]);index.get(k).push(f)}
 catch{unread++;rows.push(['Unreadable','—',path(f),'Destination file is empty or unavailable.'])}}
 for(const f of src){
 notify(++n,total);
 try{let k=await digest(f),group=index.get(k),g=group?.pop();
 if(g){matched++;rows.push(['Matched',path(f),path(g),f.name===g.name?'Same contents':'Same contents, different name'])}
 else if(group){dup++;rows.push(['Fewer copies',path(f),'—','Content found, but fewer identical copies.'])}
 else{missing++;rows.push(['No match',path(f),'—','Check for conversion, edits or a missing file.'])}}
 catch{unread++;rows.push(['Unreadable',path(f),'—','Original file is empty or unavailable.'])}}
 let extra=0;for(let group of index.values())for(let f of group){extra++;rows.push(['Extra','—',path(f),'Only in the destination or an extra copy.'])}
 rows.sort((a,b)=>Number(a[0]==='Matched')-Number(b[0]==='Matched'));
 return {title:'Folder comparison',columns:['Status','Original','Destination','Details'],stats:[['Matched',matched],['No match',missing],['Fewer copies',dup],['Unreadable',unread]],valid:unread===0,note:src.length+' originals · '+dst.length+' destination files · '+extra+' extra · '+(pair[0].length+pair[1].length-total)+' unsupported or sidecar files skipped. '+(unread?'Incomplete check. ':'')+'Only identical file contents match. Review differences before making changes.',rows}
}
function analyze(example){
 if(!crypto.subtle)throw Error('Use an up-to-date browser with a secure connection.');
 const list=(...names)=>names.map(([name,data])=>new File([data],name));
 let pair=example?[list(['Lake.jpg','L'],['Lake copy.jpg','L'],['Sunset.heic','S'],['Forest.png','F']),list(['Forest.png','F'],['Lake 2.jpg','L'],['Trip.mov','T'])]:chosen;
 return compare(pair,(n,t)=>progress(n,t,'Reading file '+n+' of '+t))
}
init();
