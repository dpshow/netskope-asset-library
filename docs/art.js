/* Fictional event details and illustrative status data for the field marketing demo. */
const groups = [
 [4,'Event flyer with QR code','Flyers','High','Approved','Security Summit','architect'],
 [11,'Happy hour invitation','Flyers','High','Approved','Happy hour','martini'],
 [21,'Live webinar','Social posts','High','Approved','The future of AI','team'],
 [1,'Raffle giveaway','Raffle signs','High','Approved','Win a pair of headphones','headphones'],
 [17,'Event registration','Social posts','High','Approved','Cloud Security Forum','yes'],
 [8,'Two-speaker session','Flyers','Medium','In review','Inside zero trust','team'],
 [5,'Venue spotlight','Flyers','Low','Approved','Meet us in Seattle','venue'],
 [15,'Campaign ad','Flyer backs','High','Approved','For the Architects of YES.','yes'],
 [3,'Event flyer','Flyers','High','Approved','Security Summit','architect'],
 [18,'Speaker spotlight','Social posts','High','Approved','The AI playbook','portrait'],
 [2,'Raffle with QR code','Raffle signs','High','Approved','Win a pair of headphones','headphones'],
 [10,'Happy hour without QR','Flyers','High','Approved','Happy hour','martini'],
 [7,'Single-speaker session','Flyers','Medium','Approved','Cloud conversations','portrait'],
 [16,'Resource with QR code','Flyer backs','Medium','In review','Your guide to secure AI','blueprint'],
 [19,'Speaker duo','Social posts','High','Approved','Beyond the perimeter','team'],
 [6,'Venue with QR code','Flyers','Low','In review','Meet us in Seattle','venue'],
 [20,'Panel discussion','Social posts','High','Approved','The cloud roundtable','team'],
 [9,'Three-speaker panel','Flyers','Medium','In review','The security panel','team'],
 [12,'Logo only','Flyer backs','High','Approved','Netskope','brand'],
 [13,'Company overview','Flyer backs','High','Approved','About Netskope','copy'],
 [14,'Editable description','Flyer backs','High','In review','About the event','copy'],
 [22,'Personal attendance','Social posts','Medium','Approved','See you there!','portrait']
].map(([id,name,type,priority,status,headline,art])=>({id,name,type,priority,status,headline,art}));
const sizeBook={'A4':[595.28,841.89],'A5':[419.53,595.28],'4 × 6 in':[288,432],'5.5 × 8.5 in':[396,612],'8.5 × 11 in':[612,792],'A3':[841.89,1190.55],'1080 × 1080 px':[1080,1080]};
const sizes=Object.keys(sizeBook), colors=['Navy','Light blue','Sunset'], brands=['With partner','Netskope only'], qrOptions=['With QR code','No QR code'];
const byID=n=>groups.find(g=>g.id===n);
for(const g of groups){
  const i=g.id, many=[3,4,17,18,19,20,21].includes(i);
  const dims=i<3?[0,3,4,5]:[10,11].includes(i)?[0,1,2,3]:i>=17?[6]:[0,1,2,3,4];
  const palettes=many?([3,19,21].includes(i)?[1,0]:[0,1]):[10,11].includes(i)?[2]:[1,2,5,6,15].includes(i)?[1]:[0];
  g.variants=[];
  for(const size of dims)for(const col of palettes)for(const mark of many?(i===4?[0,1]:[1,0]):[1]){
    const qr=[2,4,6,11,16].includes(i)?0:1;
    g.variants.push({id:i,key:[i,size,col,mark].join('-'),size:sizes[size],color:colors[col],brand:brands[mark],qr:qrOptions[qr],priority:g.priority,status:g.status})
  }
}
const media={};
const ready=Promise.all([
  ...['yes','logo','team','architect','blueprint','qr'].map(async key=>{
    const img=new Image(); img.src='img/'+key+'.png';await img.decode();media[key]=img
  }),
  document.fonts.load('500 32px Inter'), document.fonts.load('600 32px Inter'),document.fonts.load('500 32px Lora')
]).then(()=>{
 const img=media.logo, c=document.createElement('canvas');c.width=img.width;c.height=img.height;
 const ctx=c.getContext('2d');ctx.drawImage(img,0,0);ctx.globalCompositeOperation='source-in';ctx.fillStyle='#fff';ctx.fillRect(0,0,img.width,img.height);media.white=c;
});
const eventDate='May 14   /   4:00 PM', locationText='Seattle, WA';
const people=[['Alex Morgan','Security architect'],['Taylor Brooks','Cloud strategist'],['Casey Ellis','Data specialist']];
function draw(canvas,v,width=650,custom={}){
  const g=byID(v.id),i=g.id,[pw,ph]=sizeBook[v.size], social=i>=17, dark=v.color==='Navy',happy=v.color==='Sunset', qr=v.qr===qrOptions[0];
  const W=600,H=W*ph/pw, navy='#081A59',blue='#00A9CE',ice='#D9FAFF',lime='#AFF198',orange='#FF8200',ink=dark?'#fff':navy,accent=dark?lime:'#036572';
  canvas.width=width;canvas.height=Math.round(width*ph/pw);
  const c=canvas.getContext('2d');c.scale(width/W,width/W);c.imageSmoothingQuality='high';
  const box=(x,y,w,h,fill,r=0)=>{c.fillStyle=fill;c.beginPath();c.roundRect(x,y,w,h,r);c.fill()};
  const dot=(x,y,r,fill)=>{c.fillStyle=fill;c.beginPath();c.arc(x,y,r,0,2*Math.PI);c.fill()};
  function text(s,x,y,size,color=ink,weight=500,font='Inter',max=520,align='left'){
    c.fillStyle=color;c.textAlign=align;
    c.font=weight+' '+size+'px '+font;
    const len=c.measureText(s).width;
    if(len>max)c.font=weight+' '+(size*max/len)+'px '+font;
    c.fillText(s,x,y);c.textAlign='left'
  }
  function stroke(points,col,lw){
    c.beginPath();for(const [x,y] of points)c.lineTo(x,y);c.strokeStyle=col;c.lineWidth=lw;c.stroke();
  }
  function img(k,x,y,w,h){const a=media[k],r=Math.min(w/a.width,h/a.height);c.drawImage(a,x+(w-a.width*r)/2,y+(h-a.height*r)/2,a.width*r,a.height*r)}
  function gradient(x,y,x1,y1,...cs){const gr=c.createLinearGradient(x,y,x1,y1);cs.forEach((s,j)=>gr.addColorStop(j/(cs.length-1),s));return gr}
  const bg=happy?gradient(0,0,680,H,'#80DAF8','#F0FCFF','#FFB164'):dark?gradient(40,H*.28,560,H,navy,'#0B3580','#00678A'):gradient(5,H*.23,630,H,'#D9FAFF','#B7EDF9','#F2FEFF');
  box(0,0,W,H,bg);
  c.save();c.globalAlpha=happy?.11:.13;
  for(let k=0;k<15;k++){const y=H*.24+k*28;stroke([[640,y-85],[419,y],[419,H+10]],dark?ice:blue,1.5);stroke([[620-k*25,H+10],[620-k*25,H*.65+k*10],[720,H*.46]],dark?ice:blue,1.5)}
  c.restore();
  function signature(){
    const y=H-45;
    box(37,y-21,235,30,dark?'#FFFFFF':'#fff');
    text('For the Architects of',45,y,16,navy,550,'Inter',166);
    text('YES.',213,y,17,'#CD5400',700,'Inter',49);
    stroke([[37,y-30],[37,y-21],[25,y-21]],orange,3);
  }
  function logo(){
    img(dark?'white':'logo',35,29,163,32);
    if(v.brand==='With partner'){
      box(420,24,144,43,'#fff',4);box(432,36,18,18,blue,5);dot(450,39,5,orange);
      text('PARTNER',464,52,16,navy,650,'Inter',92)
    }
  }
  function qrBlock(){
    if(!qr)return;
    box(449,H-158,115,115,'#fff',6);img('qr',455,H-152,103,103);
    text(i===16?'Read guide':i<3?'Enter raffle':'Scan to register',506,H-21,14,ink,550,'Inter',123,'center')
  }
  function lines(str,x,y,sz,w){
    let line='';c.font='420 '+sz+'px Inter';
    for(const word of str.split(' ')){
      if(c.measureText(line+' '+word).width>w){text(line,x,y,sz,ink,420,'Inter',w);line=word;y+=sz*1.43}
      else line+=(line?' ':'')+word
    }
    if(line)text(line,x,y,sz,ink,420,'Inter',w)
  }
  function portrait(x,y,r,k){
    c.save();c.translate(x,y);c.scale(r/60,r/60);dot(0,0,60,[ice,lime,'#FFE2BF'][k]);c.clip();
    const skin=['#B86D46','#E0A47B','#935339'][k];
    if(k===1){dot(-10,-8,39,navy);box(-43,-12,72,57,navy,16)}else if(k===2){dot(2,-17,34,navy);for(let x=-23;x<=27;x+=10)dot(x,-35+Math.abs(x)*.4,10,navy)}
    dot(0,74,54,[blue,'#078C95','#1D4F9A'][k]);box(-10,3,23,33,skin,8);box(-22,-32,46,49,skin,17);
    if(k!==2)box(-27,-41,55,19,navy,10);
    dot(-20,-19,9,navy);if(k===1)dot(-10,-27,12,navy);dot(-7,-8,1.65,navy);dot(14,-8,1.65,navy);
    stroke([[-1,5],[6,7],[11,4]],navy,1.6);c.restore()
  }
  function cocktail(){
    c.save();c.translate(414,H*.55);c.rotate(.22);c.lineJoin='round';c.lineCap='round';
    stroke([[0,60],[0,156]],navy,8);stroke([[-58,158],[58,158]],navy,8);
    c.beginPath();c.moveTo(-114,-50);c.lineTo(0,68);c.lineTo(114,-50);c.closePath();c.fillStyle='#fff';c.fill();c.strokeStyle=navy;c.lineWidth=7;c.stroke();
    c.beginPath();c.moveTo(-79,-24);c.lineTo(0,56);c.lineTo(79,-24);c.fillStyle=orange;c.fill();
    stroke([[26,10],[100,-114]],navy,5);dot(50,-31,19,'#16867D');dot(55,-39,7,lime);
    for(const [x,y] of [[-110,40],[127,29],[-61,-114]]){stroke([[x-12,y],[x+12,y]],blue,5);stroke([[x,y-12],[x,y+12]],blue,5)}
    c.restore()
  }
  function headphones(){
    c.save();c.translate(304,H*.482+26);c.rotate(.24);c.lineCap='round';
    dot(-5,0,145,'#fff');c.beginPath();c.arc(0,5,100,Math.PI-.19,Math.PI*2+.19);c.lineWidth=24;c.strokeStyle=navy;c.stroke();
    for(const d of [-1,1]){box(d*103-20,0,40,74,blue,15);box(d*83-21,-17,42,107,navy,19);box(d*78-12,-3,24,74,'#214F8D',11)}
    c.restore()
  }
  function city(){
    const y=H*.40,h=H*.26;box(40,y,520,h,gradient(0,y,0,y+h,blue,ice,'#FFE1AB'),5);
    dot(429,y+h*.42,40,'#FFF3D0');for(let j=0;j<18;j++){const hh=(.26+.08*((j*7)%6))*h;box(40+j*28,y+h-hh,25,hh,j%3?'#0B4880':'#176397');for(let a=5;a<hh;a+=11)box(46+j*28,y+h-hh+a,9,2,ice)}
    box(153,y+29,9,h-29,navy);box(127,y+35,61,13,navy,5);box(156,y+8,3,29,navy);box(40,y+h-28,520,28,navy)
  }
  function heading(a,b,y,sz){
    if(custom.title&&!b){a=custom.title.trim()}else if(custom.title){
      const words=custom.title.trim().split(/\s+/),m=Math.ceil(words.length/2);
      a=words.slice(0,m).join(' ');b=words.slice(m).join(' ')
    }
    text(a,38,y,sz,ink,510,'Inter',522);if(b)text(b,38,y+sz*1.03,sz,ink,500,'Lora',522)
  }
  const when=custom.date||eventDate,place=custom.place||locationText;
  if(i===12){img('white',93,H/2-45,414,90);return}
  logo();
  if(social){
    text(i===21?'LIVE WEBINAR':i===17?'FIELD EVENT':i===22?'JOIN ME AT':'SPEAKER SERIES',38,119,17,accent,670);
    if(i===17||i===22){
      heading(i===17?'Cloud Security':'See you',i===22?'in Seattle!':'Forum',191,65);
      text(when,41,326,22,ink,500,'Inter',232);text(place,41,361,22,ink,500,'Inter',232);
      if(i===17)img('yes',238,267,348,285);else portrait(441,404,100,0);
      box(39,411,170,47,dark?lime:navy,24);text('Join us  →',124,442,19,dark?navy:ice,560,'Inter',140,'center')
    }else{
      const num=Math.min(3,i-17);
      heading(g.headline,'',193,52);text(i===21?when+' PT   /   Online':when+'   /   '+place,40,242,20);
      for(let k=0;k<num;k++){
        const x=300+(k-(num-1)/2)*184;
        portrait(x,361,62,k);text(people[k][0],x,466,19,ink,600,'Inter',173,'center');text(people[k][1],x,493,15.4,ink,450,'Inter',173,'center')
      }
    }
  }else if(i<3){
    text('EVENT RAFFLE',40,115,18,accent,650);
    heading('Win a pair of','headphones',177,61);
    headphones();
    text('Enter to win',40,H*.735,31,navy,600);
    lines(qr?'Scan the code to enter the draw.':'Visit our booth to enter the draw.',40,H*.79,21,370);
    text('Sample giveaway. No entries accepted.',40,H-104,15,navy,430,'Inter',370);
  }else if(i===3||i===4){
    text('FIELD EVENT',40,121,19,accent,620);
    heading('Security','Summit',201,78);
    text(when,40,353,22,ink,540,'Inter',320);text(place,40,389,22,ink,540,'Inter',280);
    img(i===4?'architect':'blueprint',i===4?161:133,H*.425,441,H*.365);
    lines('Join us for an afternoon of fresh perspectives on cloud and AI security.',40,H-157,18,360)
  }else if(i===5||i===6){
    text('REGIONAL EVENT',40,122,18,accent,650);heading('Meet us in','Seattle',202,69);city();
    text(when,40,H*.725,24);text(place,40,H*.77,21);
    lines('An evening with local security leaders.',40,H-123,18,368)
  }else if(i>=7&&i<=9){
    const count=i-6;
    text('SPEAKER SESSION',40,124,19,accent,650);heading(...[['Cloud','conversations'],['Inside','zero trust'],['The security','panel']][count-1],199,68);
    text(when+'   /   '+place,40,327,21);
    for(let k=0;k<count;k++){
      const y=H*.625+(k-(count-1)/2)*H*.134;
      portrait(92,y,44,k);text(people[k][0],162,y-4,26);text(people[k][1],162,y+27,20,ice,420)
    }
    if(count<3)lines('Explore new ideas with the people shaping cloud security.',40,H-161,22,470)
  }else if(happy){
    text('YOU’RE INVITED',40,126,18,accent,660);heading('Happy','hour',225,92);
    text(when,40,H*.53,24,navy,540,'Inter',255);text(place,40,H*.58,24,navy,500,'Inter',248);
    cocktail();lines('Connect with your peers over drinks and conversation.',40,H-180,23,365)
  }else if(i===13||i===14){
    text(g.headline,41,H*.39,46,ink,500,'Lora');box(42,H*.43,67,5,blue);
    lines(i===13?'Netskope helps organizations protect data and connect people to the applications they need, wherever they work.':'Meet your local community of technology leaders. Compare notes, share questions and discover new ways to work together.',41,H*.50,25,492)
  }else{
    heading(i===15?'For the Architects':'Your guide to',i===15?'of YES.':'secure AI',196,59);
    img(i===15?'yes':'blueprint',65,H*.32,480,H*.435);
    lines(i===15?'Make it possible for people to work securely from anywhere.':'Explore the next steps for your AI security program.',40,H-155,22,360)
  }
  if(qr)qrBlock();
  if(i!==15)signature()
}
