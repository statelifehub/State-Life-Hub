/* State Life Hub – tiny offline PDF writer (no external libraries).
   Builds the A4 "Personal Payment Record" PDF entirely in the browser.
   Uses the standard PDF fonts (Helvetica) – Latin text only. */
(function(G){
'use strict';
const W=595.28,H=841.89,M=40;
// Helvetica / Helvetica-Bold character widths for ASCII 32..126 (1/1000 em)
const HW=[278,278,355,556,556,889,667,191,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,278,278,584,584,584,556,1015,667,667,722,722,667,611,778,722,278,500,667,556,833,722,778,667,778,722,667,611,722,667,944,667,667,611,278,278,278,469,556,333,556,556,500,556,556,278,556,556,222,222,500,222,833,556,556,556,556,333,500,278,556,500,722,500,500,500,334,260,334,584];
const BW=[278,333,474,556,556,889,722,238,333,333,389,584,278,333,278,278,556,556,556,556,556,556,556,556,556,556,333,333,584,584,584,611,975,722,722,722,722,667,611,778,722,278,556,722,611,833,722,778,667,778,722,667,611,722,667,944,667,667,611,333,278,333,584,556,333,556,611,556,611,556,333,611,611,278,278,556,278,889,611,611,611,611,389,556,333,611,556,778,556,556,500,389,280,389,584];
const FONTS={F1:{n:'Helvetica',w:HW},F2:{n:'Helvetica-Bold',w:BW},F3:{n:'Helvetica-Oblique',w:HW}};
const MAP={'–':'-','—':'-','‘':"'",'’':"'",'“':'"','”':'"','…':'...',' ':' ','₨':'Rs'};
const clean=s=>String(s==null?'':s).replace(/[^\x00-\xff]/g,c=>MAP[c]||'?').replace(/[\x00-\x1f]/g,' ');
const sw=(s,sz,f)=>{const w=FONTS[f].w;let t=0;for(const ch of clean(s)){const c=ch.charCodeAt(0);t+=(c>=32&&c<=126?w[c-32]:556)}return t*sz/1000};
const esc=s=>clean(s).replace(/[\\()]/g,'\\$&');
const f2=n=>(Math.round(n*100)/100).toString();
const hex=h=>{h=h.replace('#','');return[0,2,4].map(i=>f2(parseInt(h.substr(i,2),16)/255)).join(' ')};
function wrap(s,width,sz,f){const out=[];for(const para of clean(s).split('\n')){let line='';for(const w of para.split(' ')){const t=line?line+' '+w:w;if(sw(t,sz,f)>width&&line){out.push(line);line=w}else line=t}out.push(line)}return out}

class Page{constructor(){this.o=[];this.links=[]}
 fill(c){this.o.push(hex(c)+' rg')}stroke(c){this.o.push(hex(c)+' RG')}lw(w){this.o.push(f2(w)+' w')}
 rect(x,y,w,h,mode){this.o.push(`${f2(x)} ${f2(H-y-h)} ${f2(w)} ${f2(h)} re ${mode||'f'}`)}
 line(x1,y1,x2,y2){this.o.push(`${f2(x1)} ${f2(H-y1)} m ${f2(x2)} ${f2(H-y2)} l S`)}
 text(x,y,s,sz,f,c,al){s=clean(s);const w=sw(s,sz,f);if(al==='r')x-=w;else if(al==='c')x-=w/2;
  this.o.push(`BT ${hex(c||'#000000')} rg /${f} ${sz} Tf ${f2(x)} ${f2(H-y)} Td (${esc(s)}) Tj ET`)}
 path(d,mode){this.o.push(d+' '+(mode||'f'))}
 // rounded rect path (top-left origin)
 rrect(x,y,w,h,r,mode){const k=.5523*r,X=a=>f2(a),Y=a=>f2(H-a);
  this.o.push(`${X(x+r)} ${Y(y)} m ${X(x+w-r)} ${Y(y)} l ${X(x+w-r+k)} ${Y(y)} ${X(x+w)} ${Y(y+r-k)} ${X(x+w)} ${Y(y+r)} c ${X(x+w)} ${Y(y+h-r)} l ${X(x+w)} ${Y(y+h-r+k)} ${X(x+w-r+k)} ${Y(y+h)} ${X(x+w-r)} ${Y(y+h)} c ${X(x+r)} ${Y(y+h)} l ${X(x+r-k)} ${Y(y+h)} ${X(x)} ${Y(y+h-r+k)} ${X(x)} ${Y(y+h-r)} c ${X(x)} ${Y(y+r)} l ${X(x)} ${Y(y+r-k)} ${X(x+r-k)} ${Y(y)} ${X(x+r)} ${Y(y)} c h ${mode||'f'}`)}
 circle(cx,cy,r,mode){const k=.5523*r,X=a=>f2(a),Y=a=>f2(H-a);
  this.o.push(`${X(cx+r)} ${Y(cy)} m ${X(cx+r)} ${Y(cy-k)} ${X(cx+k)} ${Y(cy-r)} ${X(cx)} ${Y(cy-r)} c ${X(cx-k)} ${Y(cy-r)} ${X(cx-r)} ${Y(cy-k)} ${X(cx-r)} ${Y(cy)} c ${X(cx-r)} ${Y(cy+k)} ${X(cx-k)} ${Y(cy+r)} ${X(cx)} ${Y(cy+r)} c ${X(cx+k)} ${Y(cy+r)} ${X(cx+r)} ${Y(cy+k)} ${X(cx+r)} ${Y(cy)} c h ${mode||'f'}`)}
 image(x,y,w,h){this.o.push(`q ${f2(w)} 0 0 ${f2(h)} ${f2(x)} ${f2(H-y-h)} cm /Im1 Do Q`)}
 link(x,y,w,h,uri){this.links.push([x,H-y-h,x+w,H-y,uri])}
}
// social icons (vector, 16pt)
function icoFB(p,x,y){p.fill('#1877F2');p.circle(x+8,y+8,8);p.text(x+9.3,y+13.2,'f',13,'F2','#ffffff','c')}
function icoIG(p,x,y){p.fill('#C13584');p.rrect(x,y,16,16,4.5);p.stroke('#ffffff');p.lw(1.1);p.rrect(x+3.2,y+3.2,9.6,9.6,3,'S');p.circle(x+8,y+8,2.4,'S');p.fill('#ffffff');p.circle(x+11.6,y+4.4,.8)}
function icoWA(p,x,y){p.fill('#25D366');p.circle(x+8,y+8,8);p.stroke('#ffffff');p.lw(1.2);p.circle(x+8,y+7.6,4.6,'S');
 p.fill('#25D366');p.path(`${f2(x+3.2)} ${f2(H-(y+11))} m ${f2(x+2.2)} ${f2(H-(y+14.6))} l ${f2(x+6)} ${f2(H-(y+13))} l h f`);
 p.stroke('#ffffff');p.lw(1.5);p.path(`${f2(x+6.2)} ${f2(H-(y+5.6))} m ${f2(x+6.6)} ${f2(H-(y+8.8))} ${f2(x+9.2)} ${f2(H-(y+10.6))} ${f2(x+10.8)} ${f2(H-(y+10.2))} c S`)}

/* d = { id,date,name,no,cell,prem,status?,pay:[{date,mode,amt}],paid,pend,
         loans:[{date,amt,rec,out}], loanTotal,loanOut, disclaimer, contact:{...}, title }  (all values pre-formatted strings) */
function build(d,logo){
 const pages=[];let p,y;
 const BL='#0b5cad',DB='#083e78',GO='#c9a227',GR='#5b6b80',LT='#eef4fb',TX='#16263a';
 const head=first=>{p=new Page();pages.push(p);
  if(first){const lw=150,lh=lw*logo.h/logo.w;p.image(M,34,lw,lh);
   p.text(W-M,52,'PERSONAL PAYMENT RECORD',15,'F2',DB,'r');
   p.text(W-M,70,'Summary of payments recorded by State Life Hub',8.5,'F3',GR,'r');
   p.fill(LT);p.rrect(W-M-170,82,170,44,5);
   p.text(W-M-160,98,'Record No.',8,'F1',GR);p.text(W-M-10,98,d.id,10,'F2',DB,'r');
   p.text(W-M-160,115,'Date',8,'F1',GR);p.text(W-M-10,115,d.date,10,'F2',TX,'r');
   const by=34+lh+10;p.fill(GO);p.rect(M,by,W-2*M,2.2);p.fill(BL);p.rect(M,by+3.2,W-2*M,.8);y=by+20}
  else{p.text(M,M+8,'State Life Hub - Personal Payment Record',9,'F2',DB);p.text(W-M,M+8,d.id+'  (continued)',9,'F1',GR,'r');p.fill(GO);p.rect(M,M+14,W-2*M,1.5);y=M+34}};
 const need=h=>{if(y+h>H-M-FOOT){head(false)}};
 const FOOT=150;
 head(true);
 // info box
 const cw=(W-2*M)/2,fld=(x,yy,l,v,bold)=>{p.text(x,yy,l,8,'F1',GR);p.text(x,yy+14,v||'-',bold?12:11,'F2',TX)};
 p.fill(LT);p.rrect(M,y,W-2*M,78,6);p.fill(GO);p.rect(M,y+8,3,62);
 fld(M+16,y+18,'POLICYHOLDER',d.name,true);fld(M+16+cw,y+18,'POLICY NUMBER',d.no);
 fld(M+16,y+50,'CELL NUMBER',d.cell);fld(M+16+cw,y+50,'ANNUAL PREMIUM (FIRST YEAR)',d.prem,true);
 y+=98;
 const title=(t,sub)=>{need(70);p.text(M,y+10,t,11.5,'F2',DB);p.fill(GO);p.rect(M,y+16,60,2);if(sub){p.text(M,y+30,sub,8,'F3',GR);y+=14}y+=30};
 const thead=cols=>{p.fill(BL);p.rrect(M,y,W-2*M,20,3);cols.forEach(c=>p.text(c.x,y+13.5,c.t,8.5,'F2','#ffffff',c.al));y+=20};
 // payments
 title('Premium Received - Payment History');
 const pc=[{x:M+10,t:'#'},{x:M+40,t:'DATE'},{x:M+170,t:'PAYMENT METHOD'},{x:W-M-10,t:'AMOUNT (RS)',al:'r'}];
 thead(pc);
 if(!d.pay.length){p.text(M+10,y+14,'No payments recorded yet.',9.5,'F3',GR);y+=24}
 d.pay.forEach((r,i)=>{if(y+22>H-M-FOOT){head(false);thead(pc)}
  if(i%2===0){p.fill('#f6f9fd');p.rect(M,y,W-2*M,21)}
  p.text(M+10,y+14,String(i+1),9.5,'F1',GR);p.text(M+40,y+14,r.date,9.5,'F1',TX);p.text(M+170,y+14,r.mode,9.5,'F1',TX);p.text(W-M-10,y+14,r.amt,9.5,'F2',TX,'r');y+=21});
 p.stroke('#d5e0ee');p.lw(.6);p.line(M,y,W-M,y);y+=12;
 // summary
 need(90);const sx=W-M-250;p.fill(LT);p.rrect(sx,y,250,d.pendRaw>0?72:52,5);
 const sr=(yy,l,v,f,c)=>{p.text(sx+12,yy,l,9.5,f,c||TX);p.text(sx+238,yy,v,f==='F2'?11:9.5,f,c||TX,'r')};
 sr(y+19,'Annual premium (first year)',d.prem,'F1');
 sr(y+38,'Total premium received',d.paid,'F2','#1b7a3d');
 if(d.pendRaw>0)sr(y+58,'Remaining amount',d.pend,'F2','#b3261e');
 y+=(d.pendRaw>0?72:52)+8;
 if(!(d.pendRaw>0)){p.text(sx+238,y-4,'Premium fully received',8.5,'F3','#1b7a3d','r');y+=10}
 y+=6;
 // loan (only when applicable)
 if(d.loans&&d.loans.length){
  title('Recoverable Loan - Provided by Haji Ahmad Raza','Recorded separately. This is not part of the premium received and is not a payment to State Life.');
  const lc=[{x:M+10,t:'#'},{x:M+40,t:'LOAN DATE'},{x:W-M-190,t:'LOAN (RS)',al:'r'},{x:W-M-100,t:'RECOVERED (RS)',al:'r'},{x:W-M-10,t:'OUTSTANDING (RS)',al:'r'}];
  thead(lc);
  d.loans.forEach((r,i)=>{if(y+22>H-M-FOOT){head(false);thead(lc)}
   if(i%2===0){p.fill('#fbf6e4');p.rect(M,y,W-2*M,21)}
   p.text(M+10,y+14,String(i+1),9.5,'F1',GR);p.text(M+40,y+14,r.date,9.5,'F1',TX);p.text(W-M-190,y+14,r.amt,9.5,'F1',TX,'r');p.text(W-M-100,y+14,r.rec,9.5,'F1',TX,'r');p.text(W-M-10,y+14,r.out,9.5,'F2','#8a6d00','r');y+=21});
  p.stroke('#d5e0ee');p.lw(.6);p.line(M,y,W-M,y);y+=6;
  need(30);p.text(W-M-10,y+14,'Total outstanding loan:  '+d.loanOut,10.5,'F2','#8a6d00','r');y+=26}
 // footer on last page
 const fy=H-M-FOOT+6;
 p.fill(GO);p.rect(M,fy,W-2*M,2.2);p.fill(BL);p.rect(M,fy+3.2,W-2*M,.8);
 p.text(M,fy+24,'Haji Ahmad Raza',11.5,'F2',DB);p.text(M,fy+37,'State Life Hub  |  Secure Today... Prosper Tomorrow',8.5,'F3',GR);
 const cx=W-M-200,rows=[[icoWA,'WhatsApp: 0313-8888252','https://wa.me/923138888252'],[icoFB,'facebook.com/statelifehub','https://www.facebook.com/statelifehub'],[icoIG,'instagram.com/statelifehub','https://www.instagram.com/statelifehub/']];
 // WhatsApp / Facebook / Instagram in one tidy column block
 rows.forEach((r,i)=>{const yy=fy+14+i*20;r[0](p,cx,yy);p.text(cx+24,yy+11.5,r[1],9.5,'F1',BL);p.link(cx,yy,24+sw(r[1],9.5,'F1'),16,r[2])});
 const dl=wrap(d.disclaimer,W-2*M,7.6,'F1');let dy=fy+82;p.fill('#f6f9fd');p.rect(M,dy-10,W-2*M,dl.length*9.6+12);
 dl.forEach((l,i)=>p.text(M+6,dy+i*9.6,l,7.6,'F1','#4a5a70'));
 return emit(pages,logo,d)}

function emit(pages,logo,d){
 const parts=[],enc=s=>{const a=new Uint8Array(s.length);for(let i=0;i<s.length;i++)a[i]=s.charCodeAt(i)&255;return a};
 let len=0;const offs=[];const push=u=>{parts.push(u);len+=u.length};
 const objs=[];// each: function returning array of Uint8Array
 const catalog=1,pagesN=2,F1=3,F2=4,F3=5,IM=6,INFO=7;let n=8;const pageObjs=[];
 pages.forEach(pg=>{const c=n++,pn=n++,an=pg.links.map(()=>n++);pageObjs.push({c,pn,an,pg})});
 const total=n-1;
 const sObj=(num,body)=>{offs[num]=len;push(enc(num+' 0 obj\n'));push(typeof body==='string'?enc(body):body);push(enc('\nendobj\n'))};
 push(enc('%PDF-1.4\n%\xe2\xe3\xcf\xd3\n'));
 sObj(catalog,`<< /Type /Catalog /Pages ${pagesN} 0 R >>`);
 sObj(pagesN,`<< /Type /Pages /Count ${pages.length} /Kids [${pageObjs.map(o=>o.pn+' 0 R').join(' ')}] >>`);
 ['F1','F2','F3'].forEach((k,i)=>sObj(3+i,`<< /Type /Font /Subtype /Type1 /BaseFont /${FONTS[k].n} /Encoding /WinAnsiEncoding >>`));
 offs[IM]=len;push(enc(`${IM} 0 obj\n<< /Type /XObject /Subtype /Image /Width ${logo.w} /Height ${logo.h} /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length ${logo.bytes.length} >>\nstream\n`));push(logo.bytes);push(enc('\nendstream\nendobj\n'));
 sObj(INFO,`<< /Title (${esc('Personal Payment Record '+d.id)}) /Author (State Life Hub) /Creator (State Life Hub app) /Subject (Personal record-keeping summary - not an official State Life receipt) >>`);
 pageObjs.forEach(o=>{const s=o.pg.o.join('\n');
  sObj(o.c,`<< /Length ${s.length} >>\nstream\n${s}\nendstream`);
  sObj(o.pn,`<< /Type /Page /Parent ${pagesN} 0 R /MediaBox [0 0 ${W} ${H}] /Resources << /Font << /F1 ${F1} 0 R /F2 ${F2} 0 R /F3 ${F3} 0 R >> /XObject << /Im1 ${IM} 0 R >> >> /Contents ${o.c} 0 R${o.an.length?` /Annots [${o.an.map(a=>a+' 0 R').join(' ')}]`:''} >>`);
  o.pg.links.forEach((l,i)=>sObj(o.an[i],`<< /Type /Annot /Subtype /Link /Rect [${l.slice(0,4).map(f2).join(' ')}] /Border [0 0 0] /A << /S /URI /URI (${esc(l[4])}) >> >>`))});
 const xr=len;let x=`xref\n0 ${total+1}\n0000000000 65535 f \n`;for(let i=1;i<=total;i++)x+=String(offs[i]).padStart(10,'0')+' 00000 n \n';
 x+=`trailer\n<< /Size ${total+1} /Root ${catalog} 0 R /Info ${INFO} 0 R >>\nstartxref\n${xr}\n%%EOF\n`;push(enc(x));
 const out=new Uint8Array(len);let o=0;parts.forEach(u=>{out.set(u,o);o+=u.length});return out}

// read width/height from JPEG bytes
function jpegInfo(b){let i=2;while(i<b.length){if(b[i]!==0xFF){i++;continue}const m=b[i+1];if(m>=0xC0&&m<=0xC3)return{h:(b[i+5]<<8)|b[i+6],w:(b[i+7]<<8)|b[i+8],bytes:b};i+=2+((b[i+2]<<8)|b[i+3])}throw new Error('bad jpeg')}
G.SLHPDF={build,jpegInfo,textWidth:sw};
})(typeof window!=='undefined'?window:globalThis);
