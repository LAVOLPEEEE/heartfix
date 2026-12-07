/* heroine of chapter 05, drawn on a canvas in the site's sketch style: thick ink outline, flat fills, hatch shading */
var HFPOSE=(function(){
  var INK='#121212',SKIN='#FBFBF8',SW='#A9C7F1',PANTS='#2A2A2E',HAIR='#121212',BLUE='#2B6BF0',RED='#D8473F',PINK='#F2B8C6',PAPER='#FBFBF8',WOOD='#C89B6D';
  function seedR(s){return function(){s=(s*16807)%2147483647;return s/2147483647;};}
  function hatch(x,clip,step,lw,col){x.save();clip();x.clip();x.strokeStyle=col||'rgba(18,18,18,.55)';x.lineWidth=lw||2.6;x.beginPath();for(var k=-900;k<900;k+=step){x.moveTo(k,900);x.lineTo(k+900,0);}x.stroke();x.restore();}
  function limb(x,pts,w,col){x.lineCap='round';x.lineJoin='round';x.strokeStyle=INK;x.lineWidth=w+11;x.beginPath();x.moveTo(pts[0][0],pts[0][1]);for(var i=1;i<pts.length;i++)x.lineTo(pts[i][0],pts[i][1]);x.stroke();x.strokeStyle=col;x.lineWidth=w;x.stroke();}
  function blob(x,draw,fill,lw){x.beginPath();draw();x.fillStyle=fill;x.fill();x.lineWidth=lw||7;x.strokeStyle=INK;x.lineJoin='round';x.stroke();}
  function hand(x,p,r){blob(x,function(){x.arc(p[0],p[1],r||15,0,7);},SKIN,6);}
  function shoe(x,p,dir){blob(x,function(){x.ellipse(p[0]+(dir||1)*12,p[1]-4,26,13,0,0,7);},INK,4);}
  function head(x,c,tilt,mood,o){o=o||{};x.save();x.translate(c[0],c[1]);x.rotate(tilt||0);
    /* hair back */blob(x,function(){x.moveTo(-58,10);x.quadraticCurveTo(-66,-62,0,-66);x.quadraticCurveTo(66,-62,58,10);x.lineTo(62,52);x.quadraticCurveTo(40,60,30,40);x.lineTo(-30,40);x.quadraticCurveTo(-40,60,-62,52);x.closePath();},HAIR,6);
    blob(x,function(){x.ellipse(0,4,47,52,0,0,7);},SKIN,7);
    /* fringe */blob(x,function(){x.moveTo(-50,-6);x.quadraticCurveTo(-48,-56,0,-56);x.quadraticCurveTo(48,-56,50,-8);x.quadraticCurveTo(26,-28,4,-20);x.quadraticCurveTo(-22,-30,-50,-6);x.closePath();},HAIR,5);
    x.strokeStyle=INK;x.fillStyle=INK;x.lineWidth=5;x.lineCap='round';
    var ey=8,ex=19;
    if(mood==='sleep'||mood==='closed'){x.beginPath();x.arc(-ex,ey,9,0.2,Math.PI-0.2);x.stroke();x.beginPath();x.arc(ex,ey,9,0.2,Math.PI-0.2);x.stroke();}
    else if(mood==='happy'||mood==='laugh'||mood==='joy'){x.beginPath();x.arc(-ex,ey+6,9,Math.PI+0.3,-0.3);x.stroke();x.beginPath();x.arc(ex,ey+6,9,Math.PI+0.3,-0.3);x.stroke();}
    else {x.beginPath();x.arc(-ex,ey,5.5,0,7);x.fill();x.beginPath();x.arc(ex,ey,5.5,0,7);x.fill();}
    if(mood==='sad'||mood==='cry'||mood==='tired'){x.beginPath();x.moveTo(-ex-11,ey-16);x.lineTo(-ex+8,ey-11);x.moveTo(ex+11,ey-16);x.lineTo(ex-8,ey-11);x.stroke();}
    if(mood==='happy'||mood==='laugh'||mood==='joy'||mood==='smile'){x.fillStyle=PINK;x.beginPath();x.ellipse(-30,26,10,6,0,0,7);x.ellipse(30,26,10,6,0,0,7);x.fill();x.fillStyle=INK;}
    var my=32;
    if(mood==='laugh'||mood==='joy'){blob(x,function(){x.moveTo(-14,my-4);x.quadraticCurveTo(0,my+20,14,my-4);x.closePath();},RED,4);}
    else if(mood==='happy'||mood==='smile'){x.beginPath();x.arc(0,my-8,11,0.35,Math.PI-0.35);x.stroke();}
    else if(mood==='sad'||mood==='cry'){x.beginPath();x.arc(0,my+8,9,Math.PI+0.5,-0.5);x.stroke();}
    else if(mood==='sing'){blob(x,function(){x.ellipse(0,my,8,10,0,0,7);},RED,4);}
    else if(mood==='sleep'){x.beginPath();x.moveTo(-5,my);x.lineTo(5,my);x.stroke();}
    else if(mood==='fake'){x.beginPath();x.moveTo(-12,my);x.quadraticCurveTo(0,my+6,12,my-4);x.stroke();}
    else {x.beginPath();x.moveTo(-7,my);x.lineTo(7,my);x.stroke();}
    if(mood==='cry'){x.fillStyle='#6FA0F0';[[-ex-2,ey+20],[ex+2,ey+26]].forEach(function(p){x.beginPath();x.moveTo(p[0],p[1]-12);x.quadraticCurveTo(p[0]+8,p[1]+4,p[0],p[1]+8);x.quadraticCurveTo(p[0]-8,p[1]+4,p[0],p[1]-12);x.fill();x.lineWidth=2.5;x.stroke();});}
    if(o.phones){x.lineWidth=9;x.strokeStyle=INK;x.beginPath();x.arc(0,-6,60,Math.PI+0.2,-0.2);x.stroke();blob(x,function(){x.ellipse(-56,8,13,22,0,0,7);},BLUE,5);blob(x,function(){x.ellipse(56,8,13,22,0,0,7);},BLUE,5);}
    x.restore();}
  function torso(x,sh,hp,col){var c=col||SW;var dr=function(){x.moveTo(sh[0][0],sh[0][1]-6);x.quadraticCurveTo((sh[0][0]+sh[1][0])/2,sh[0][1]-22,sh[1][0],sh[1][1]-6);x.quadraticCurveTo(sh[1][0]-2,(sh[1][1]+hp[1][1])/2,hp[1][0]+8,hp[1][1]);x.lineTo(hp[0][0]-8,hp[0][1]);x.quadraticCurveTo(sh[0][0]+2,(sh[0][1]+hp[0][1])/2,sh[0][0],sh[0][1]-6);x.closePath();};
    blob(x,dr,c,7);hatch(x,function(){x.beginPath();dr();x.rect(Math.max(sh[1][0],hp[1][0])-26,0,0,0);},11,2.4);
    /* cover hatch except right third */ x.save();x.beginPath();dr();x.clip();x.fillStyle=c;x.fillRect(0,0,Math.min(sh[1][0],hp[1][0])-24,900);x.restore();blob(x,dr,'rgba(0,0,0,0)',7);
    x.strokeStyle=INK;x.lineWidth=4;x.beginPath();x.moveTo(hp[0][0]+4,hp[1][1]-22);x.lineTo(hp[1][0]-4,hp[1][1]-22);x.stroke();}
  function arm(x,a,b,c,col){limb(x,[a,b,c],21,col);var dx=c[0]-b[0],dy=c[1]-b[1],L=Math.hypot(dx,dy)||1;var q=[c[0]-dx/L*16,c[1]-dy/L*16];x.strokeStyle=INK;x.lineWidth=4;x.beginPath();x.moveTo(q[0]-dy/L*15,q[1]+dx/L*15);x.lineTo(q[0]+dy/L*15,q[1]-dx/L*15);x.stroke();}
  function neck(x,J){var hb=[J.head[0]+Math.sin(J.tilt||0)*-40,J.head[1]+44];var sm=[(J.sh[0][0]+J.sh[1][0])/2,(J.sh[0][1]+J.sh[1][1])/2-8];limb(x,[hb,sm],22,SKIN);}
  function collar(x,J){var m=[(J.sh[0][0]+J.sh[1][0])/2,(J.sh[0][1]+J.sh[1][1])/2];blob(x,function(){x.ellipse(m[0],m[1]-10,30,12,0,0,7);},SW,5);blob(x,function(){x.ellipse(m[0],m[1]-12,18,7,0,0,7);},SKIN,3);}
  function figure(x,J,mood,o){o=o||{};
    if(o.backArm)limb(x,J.armB,22,SW);
    limb(x,[J.hip[0],J.kn[0],J.ft[0]],30,PANTS);limb(x,[J.hip[1],J.kn[1],J.ft[1]],30,PANTS);if(!o.noShoes){shoe(x,J.ft[0],-1);shoe(x,J.ft[1],1);}
    neck(x,J);torso(x,J.sh,J.hip,o.top);collar(x,J);
    if(o.beforeArms)o.beforeArms(x);
    arm(x,J.sh[0],J.el[0],J.ha[0],o.top||SW);arm(x,J.sh[1],J.el[1],J.ha[1],o.top||SW);
    head(x,J.head,J.tilt||0,mood,o);
    if(!o.noHands){hand(x,J.ha[0]);hand(x,J.ha[1]);}}
  /* props */
  function phone(x,p,a,glow){x.save();x.translate(p[0],p[1]);x.rotate(a||0);if(glow){x.fillStyle='rgba(244,211,94,.35)';x.beginPath();x.arc(0,0,60,0,7);x.fill();}blob(x,function(){x.roundRect(-14,-26,28,52,6);},INK,4);x.fillStyle=glow?'#F4D35E':'#6FA0F0';x.fillRect(-9,-19,18,34);x.restore();}
  function mug(x,p,steam){blob(x,function(){x.roundRect(p[0]-20,p[1]-26,40,46,6);},'#FBFBF8',6);x.strokeStyle=INK;x.lineWidth=6;x.beginPath();x.arc(p[0]+22,p[1]-4,11,-1.4,1.4);x.stroke();x.fillStyle=BLUE;x.fillRect(p[0]-17,p[1]-8,34,8);if(steam){x.lineWidth=4;for(var i=-1;i<=1;i++){x.beginPath();x.moveTo(p[0]+i*10,p[1]-34);x.quadraticCurveTo(p[0]+i*10+8,p[1]-48,p[0]+i*10,p[1]-60);x.stroke();}}}
  function book(x,p,a,col){x.save();x.translate(p[0],p[1]);x.rotate(a||0);blob(x,function(){x.moveTo(-60,-30);x.lineTo(0,-22);x.lineTo(60,-30);x.lineTo(60,30);x.lineTo(0,38);x.lineTo(-60,30);x.closePath();},col||PAPER,6);x.strokeStyle=INK;x.lineWidth=3;for(var i=0;i<4;i++){x.beginPath();x.moveTo(-50,-14+i*11);x.lineTo(-12,-9+i*11);x.moveTo(12,-9+i*11);x.lineTo(50,-14+i*11);x.stroke();}x.lineWidth=5;x.beginPath();x.moveTo(0,-22);x.lineTo(0,38);x.stroke();x.restore();}
  function stool(x,cx,top){blob(x,function(){x.roundRect(cx-80,top,160,26,8);},WOOD,6);limb(x,[[cx-60,top+26],[cx-70,740]],10,INK);limb(x,[[cx+60,top+26],[cx+70,740]],10,INK);}
  function chair(x,cx,top){blob(x,function(){x.roundRect(cx-104,top-190,34,220,10);},BLUE,6);blob(x,function(){x.roundRect(cx-104,top,200,36,10);},BLUE,6);limb(x,[[cx-80,top+36],[cx-84,740]],10,INK);limb(x,[[cx+76,top+36],[cx+80,740]],10,INK);}
  function zz(x,p){x.fillStyle=BLUE;x.font='900 54px Rubik, Arial Black, sans-serif';x.fillText('z',p[0],p[1]);x.font='900 38px Rubik, Arial Black, sans-serif';x.fillText('z',p[0]+40,p[1]-40);x.font='900 26px Rubik, Arial Black, sans-serif';x.fillText('z',p[0]+70,p[1]-74);}
  function part(x,p){blob(x,function(){for(var i=0;i<16;i++){var a=i/16*Math.PI*2,r=i%2?18:26;i?x.lineTo(p[0]+Math.cos(a)*r,p[1]+Math.sin(a)*r):x.moveTo(p[0]+Math.cos(a)*r,p[1]+Math.sin(a)*r);}x.closePath();},BLUE,5);blob(x,function(){x.arc(p[0],p[1],8,0,7);},PAPER,4);}
  function heartS(x,p,s,col){x.save();x.translate(p[0],p[1]);x.scale(s,s);blob(x,function(){x.moveTo(0,30);x.bezierCurveTo(-46,0,-40,-34,-16,-34);x.bezierCurveTo(-6,-34,0,-26,0,-18);x.bezierCurveTo(0,-26,6,-34,16,-34);x.bezierCurveTo(40,-34,46,0,0,30);x.closePath();},col||RED,6/s);x.restore();}
  function shadow(x,cx,w){x.save();x.beginPath();x.ellipse(cx,742,w,16,0,0,7);x.clip();x.strokeStyle='rgba(18,18,18,.55)';x.lineWidth=2.4;x.beginPath();for(var k=-200;k<900;k+=9){x.moveTo(k,760);x.lineTo(k+30,724);}x.stroke();x.restore();}
  function sbubble(x,X,Y,W,H,tail,txt,fs){x.save();x.beginPath();x.roundRect(X+8,Y+9,W,H,18);x.clip();x.strokeStyle=INK;x.lineWidth=2.4;x.beginPath();for(var k=-200;k<900;k+=9){x.moveTo(k,Y+H+40);x.lineTo(k+H+60,Y-20);}x.stroke();x.restore();
    blob(x,function(){x.roundRect(X,Y,W,H,18);},PAPER,6);blob(x,function(){x.moveTo(tail[0]-14,Y+H-3);x.lineTo(tail[2],tail[3]);x.lineTo(tail[0]+14,Y+H-3);},PAPER,6);x.fillStyle=PAPER;x.fillRect(tail[0]-11,Y+H-8,22,9);
    x.fillStyle=INK;x.font='800 '+(fs||30)+'px Rubik, Arial, sans-serif';x.textAlign='center';x.textBaseline='middle';x.fillText(txt,X+W/2,Y+H/2+2);x.textAlign='left';x.textBaseline='alphabetic';}
  function cloud(x,cx,cy,w,h){var n=9;x.beginPath();for(var i=0;i<n;i++){var a=i/n*Math.PI*2,a2=(i+1)/n*Math.PI*2;var p1=[cx+Math.cos(a)*w,cy+Math.sin(a)*h],p2=[cx+Math.cos(a2)*w,cy+Math.sin(a2)*h];var m=[(p1[0]+p2[0])/2,(p1[1]+p2[1])/2];var am=(a+a2)/2;if(!i)x.moveTo(p1[0],p1[1]);x.quadraticCurveTo(m[0]+Math.cos(am)*w*0.32,m[1]+Math.sin(am)*h*0.42,p2[0],p2[1]);}x.closePath();}
  /* skeletons */
  var C=384;
  function stand(o){o=o||{};var lean=o.lean||0;return {head:[C+lean,172],tilt:o.tilt||0,sh:[[C-60+lean*0.7,264],[C+60+lean*0.7,264]],hip:[[C-44,452],[C+44,452]],kn:[[C-46+(o.kx||0),592],[C+46+(o.kx||0),592]],ft:[[C-50+(o.fx0||0),728],[C+50+(o.fx1||0),728]],el:o.el,ha:o.ha};}
  function sitStool(o){o=o||{};return {head:[C+(o.lean||0),214],tilt:o.tilt||0,sh:[[C-62,306],[C+62,306]],hip:[[C-40,486],[C+40,486]],kn:[[C+96,500],[C+130,506]],ft:[[C+92,728],[C+134,728]],el:o.el,ha:o.ha};}
  var P={
    stand_part:function(x){shadow(x,C,120);var J=stand({lean:8,el:[[C-80,360],[C+130,318]],ha:[[C-74,440],[C+196,286]]});figure(x,J,'calm');part(x,[C+214,270]);return {hand:[C+214,270]};},
    floor_knees:function(x){shadow(x,C,170);var J={head:[C+6,392],tilt:0.32,sh:[[C-86,452],[C+34,446]],hip:[[C-76,676],[C+4,676]],kn:[[C+58,520],[C+92,528]],ft:[[C+126,716],[C+160,716]],el:[[C-40,580],[C+110,600]],ha:[[C+66,548],[C+104,560]]};
      neck(x,J);torso(x,J.sh,J.hip);collar(x,J);head(x,J.head,J.tilt,'tired');limb(x,[J.hip[0],J.kn[0],J.ft[0]],30,PANTS);limb(x,[J.hip[1],J.kn[1],J.ft[1]],30,PANTS);shoe(x,J.ft[0],1);shoe(x,J.ft[1],1);limb(x,[J.sh[0],J.el[0],J.ha[0]],22,SW);limb(x,[J.sh[1],J.el[1],J.ha[1]],22,SW);hand(x,J.ha[0]);hand(x,J.ha[1]);return {hand:J.ha[1]};},
    text_night:function(x){shadow(x,C,140);stool(x,C,500);var J=sitStool({el:[[C-40,420],[C+52,420]],ha:[[C-4,380],[C+18,384]],tilt:0.1});figure(x,J,'calm');phone(x,[C+8,370],0.2,true);sbubble(x,C+60,60,280,84,[C+110,60,C+70,190],'ты не спишь?',32);return {hand:J.ha[1]};},
    smile_bag:function(x){shadow(x,C,120);var J=stand({el:[[C-92,362],[C+86,360]],ha:[[C-96,452],[C+92,452]]});blob(x,function(){x.roundRect(C+50,440,100,110,10);},PAPER,6);x.strokeStyle=INK;x.lineWidth=5;x.beginPath();x.arc(C+100,446,26,Math.PI,0);x.stroke();figure(x,J,'smile');x.fillStyle=WOOD;x.beginPath();x.arc(C+80,436,14,0,7);x.fill();return {hand:J.ha[1]};},
    headphones_cry:function(x){shadow(x,C,140);stool(x,C,500);var J=sitStool({el:[[C-80,420],[C+80,420]],ha:[[C-60,486],[C+60,486]],tilt:-0.08});figure(x,J,'cry',{phones:1});return {hand:J.ha[1]};},
    sleep:function(x){/* sofa with a blanket */blob(x,function(){x.roundRect(60,520,650,190,26);},BLUE,7);blob(x,function(){x.roundRect(40,430,90,280,30);},BLUE,7);blob(x,function(){x.roundRect(640,470,90,240,30);},BLUE,7);
      limb(x,[[90,710],[90,742]],12,INK);limb(x,[[680,710],[680,742]],12,INK);blob(x,function(){x.roundRect(110,430,120,90,40);},PAPER,6);
      head(x,[200,436],-1.3,'sleep');blob(x,function(){x.moveTo(230,440);x.quadraticCurveTo(420,380,660,470);x.lineTo(660,560);x.quadraticCurveTo(420,600,220,560);x.closePath();},'#F2B8C6',7);
      hatch(x,function(){x.beginPath();x.moveTo(230,440);x.quadraticCurveTo(420,380,660,470);x.lineTo(660,560);x.quadraticCurveTo(420,600,220,560);x.closePath();},14,2.4,'rgba(18,18,18,.35)');zz(x,[250,330]);return {hand:[560,470],sleep:1};},
    bake:function(x){shadow(x,C,120);var J=stand({el:[[C-96,340],[C+96,340]],ha:[[C-82,410],[C+82,410]]});figure(x,J,'happy',{beforeArms:function(x){}});blob(x,function(){x.roundRect(C-130,396,260,22,6);},'#9AA3AE',6);
      for(var i=0;i<5;i++){blob(x,function(){x.ellipse(C-96+i*48,384,18,10,0,0,7);},WOOD,4);}x.strokeStyle=INK;x.lineWidth=4;for(var j=-1;j<=1;j++){x.beginPath();x.moveTo(C+j*40,356);x.quadraticCurveTo(C+j*40+10,340,C+j*40,322);x.stroke();}hand(x,J.ha[0]);hand(x,J.ha[1]);return {hand:J.ha[1]};},
    call:function(x){shadow(x,C,120);var J=stand({tilt:0.12,el:[[C+96,330],[C-92,370]],ha:[[C+52,186],[C-90,452]]});figure(x,J,'happy');phone(x,[C+58,190],0.3);hand(x,J.ha[0]);sbubble(x,C+90,40,260,84,[C+150,40,C+110,166],'мам, привет!',30);return {hand:J.ha[1]};},
    fake_ok:function(x){shadow(x,C,120);var J=stand({el:[[C-92,362],[C+108,320]],ha:[[C-90,452],[C+150,262]]});figure(x,J,'fake');blob(x,function(){x.roundRect(C+142,206,18,46,8);},SKIN,5);sbubble(x,C-260,30,300,84,[C-120,30,C-70,160],'я в порядке',32);return {hand:J.ha[0]};},
    write:function(x){shadow(x,C,140);stool(x,C,500);var J=sitStool({el:[[C-60,430],[C+70,430]],ha:[[C-10,450],[C+40,446]],tilt:0.18});figure(x,J,'calm');book(x,[C+14,470],0.05);limb(x,[[C+40,446],[C+70,410]],5,INK);hand(x,J.ha[1]);return {hand:J.ha[1]};},
    stretch:function(x){shadow(x,C,120);var J=stand({el:[[C-110,200],[C+110,200]],ha:[[C-90,110],[C+90,110]]});figure(x,J,'happy');x.strokeStyle='#F4D35E';x.lineWidth=7;for(var i=0;i<7;i++){var a=-Math.PI*0.9+i*0.3;x.beginPath();x.moveTo(C+Math.cos(a)*150,150+Math.sin(a)*150);x.lineTo(C+Math.cos(a)*190,150+Math.sin(a)*190);x.stroke();}return {hand:J.ha[1]};},
    sing:function(x){shadow(x,C,120);var J=stand({lean:-10,tilt:-0.15,el:[[C-84,330],[C+90,360]],ha:[[C-28,214],[C+120,440]],fx1:30});figure(x,J,'sing',{phones:1});limb(x,[[C-28,214],[C-30,262]],12,INK);blob(x,function(){x.arc(C-28,200,16,0,7);},'#9AA3AE',5);
      x.fillStyle=BLUE;x.font='900 54px Rubik, Arial Black, sans-serif';x.fillText('♪',C+80,120);x.fillText('♫',C+140,190);return {hand:J.ha[1]};},
    laugh:function(x){shadow(x,C,120);var J=stand({tilt:-0.1,el:[[C-80,370],[C+96,340]],ha:[[C-20,400],[C+120,250]]});figure(x,J,'laugh');phone(x,[C+124,236],-0.3);sbubble(x,C-300,40,240,84,[C-130,40,C-80,164],'ха-ха-ха',32);return {hand:J.ha[1]};},
    read_candle:function(x){shadow(x,C,150);chair(x,C,500);var J=sitStool({el:[[C-70,430],[C+70,430]],ha:[[C-40,456],[C+40,456]],tilt:0.15});figure(x,J,'calm');book(x,[C,430],0,'#F4D35E');
      blob(x,function(){x.roundRect(C+190,620,36,110,6);},PAPER,6);x.fillStyle='#F4D35E';x.beginPath();x.moveTo(C+208,580);x.quadraticCurveTo(C+226,610,C+208,618);x.quadraticCurveTo(C+190,610,C+208,580);x.fill();x.lineWidth=4;x.stroke();return {hand:J.ha[1]};},
    walk:function(x){shadow(x,C,130);var J=stand({lean:10,el:[[C-96,350],[C+70,370]],ha:[[C-120,430],[C+110,450]],kx:-10,fx0:-60,fx1:70});J.kn=[[C-74,590],[C+70,586]];figure(x,J,'smile');blob(x,function(){x.moveTo(C-60,250);x.lineTo(C+66,250);x.lineTo(C+50,290);x.lineTo(C-44,290);x.closePath();},RED,5);blob(x,function(){x.roundRect(C+30,280,26,90,6);},RED,5);
      x.strokeStyle=INK;x.lineWidth=4;x.setLineDash([12,10]);x.beginPath();x.moveTo(C-330,742);x.lineTo(C-180,742);x.stroke();x.setLineDash([]);return {hand:J.ha[1]};},
    dream:function(x){shadow(x,C,140);stool(x,C,500);var J=sitStool({el:[[C-80,420],[C+70,390]],ha:[[C-60,486],[C+26,272]],tilt:0.2});figure(x,J,'smile');
      x.save();cloud(x,C+196,104,150,84);x.translate(8,9);x.clip();x.strokeStyle=INK;x.lineWidth=2.4;x.beginPath();for(var k=-100;k<900;k+=9){x.moveTo(k,260);x.lineTo(k+240,-20);}x.stroke();x.restore();
      cloud(x,C+196,104,150,84);x.fillStyle=PAPER;x.fill();x.lineWidth=6;x.strokeStyle=INK;x.stroke();[[C+76,196,17],[C+54,236,10]].forEach(function(c){blob(x,function(){x.arc(c[0],c[1],c[2],0,7);},PAPER,5);});
      x.save();cloud(x,C+196,104,118,60);x.clip();x.fillStyle='#CFE0F9';x.fillRect(C+60,30,280,150);x.fillStyle='#2B6BF0';x.fillRect(C+60,124,280,60);x.strokeStyle=PAPER;x.lineWidth=4;for(var i=0;i<5;i++){x.beginPath();x.moveTo(C+80+i*50,138);x.quadraticCurveTo(C+92+i*50,130,C+104+i*50,138);x.stroke();}x.restore();
      blob(x,function(){x.arc(C+150,84,24,0,7);},'#F4D35E',5);x.strokeStyle=INK;x.lineWidth=5;x.beginPath();x.moveTo(C+250,130);x.lineTo(C+262,58);x.stroke();blob(x,function(){x.moveTo(C+222,68);x.quadraticCurveTo(C+262,30,C+302,68);x.closePath();},RED,5);return {hand:J.ha[1]};},
    hold_cart:function(x){shadow(x,C,120);var J=stand({lean:6,el:[[C-92,340],[C+96,340]],ha:[[C-60,404],[C+70,404]]});figure(x,J,'calm',{noHands:1});blob(x,function(){x.roundRect(C-90,376,190,54,8);},SW,6);blob(x,function(){x.roundRect(C-90,374,24,58,6);},BLUE,5);
      for(var i=0;i<5;i++)x.fillRect(C-56+i*30,388,20,20);hand(x,J.ha[0]);hand(x,J.ha[1]);return {hand:[C+90,390]};},
    tea:function(x){shadow(x,C,140);stool(x,C,500);var J=sitStool({el:[[C-80,420],[C+80,420]],ha:[[C-20,400],[C+20,400]],tilt:0.1});figure(x,J,'tired',{noHands:1});mug(x,[C,410],true);hand(x,J.ha[0]);hand(x,J.ha[1]);return {hand:J.ha[1]};},
    calm_window:function(x){shadow(x,C,120);var J=stand({el:[[C-60,370],[C+60,370]],ha:[[C-12,440],[C+12,440]]});figure(x,J,'smile');return {hand:J.ha[1]};},
    wave:function(x){shadow(x,C,120);var J=stand({el:[[C-92,362],[C+120,250]],ha:[[C-90,452],[C+150,150]]});figure(x,J,'happy');x.strokeStyle=INK;x.lineWidth=5;[0,1].forEach(function(i){x.beginPath();x.arc(C+150,150,40+i*18,-1.2,-0.3);x.stroke();});return {hand:J.ha[0]};},
    kneel_fix:function(x){shadow(x,C,150);var J={head:[C+20,300],tilt:0.15,sh:[[C-40,410],[C+80,410]],hip:[[C-40,600],[C+44,600]],kn:[[C-60,720],[C+130,600]],ft:[[C-200,724],[C+140,724]],el:[[C+40,500],[C+160,470]],ha:[[C+130,470],[C+220,430]]};figure(x,J,'calm');limb(x,[[C+220,430],[C+270,400]],8,'#9AA3AE');part(x,[C+150,450]);return {hand:J.ha[1]};},
    coffee_walk:function(x){shadow(x,C,130);var J=stand({lean:10,el:[[C-96,350],[C+96,330]],ha:[[C-120,430],[C+90,270]],fx0:-50,fx1:60});J.kn=[[C-70,590],[C+66,586]];figure(x,J,'happy',{noHands:1});blob(x,function(){x.moveTo(C+70,226);x.lineTo(C+112,226);x.lineTo(C+106,290);x.lineTo(C+76,290);x.closePath();},PAPER,5);x.fillStyle=WOOD;x.fillRect(C+73,246,36,18);hand(x,J.ha[0]);hand(x,J.ha[1]);return {hand:J.ha[1]};},
    joy:function(x){shadow(x,C,120);var J=stand({el:[[C-120,190],[C+120,190]],ha:[[C-110,96],[C+110,96]]});figure(x,J,'joy');heartS(x,[C,40],1.1);[[C-200,120],[C+200,130],[C-170,260],[C+190,270]].forEach(function(p,i){heartS(x,p,0.45,i%2?BLUE:RED);});return {hand:J.ha[1]};}
  };
  var DAY=['stand_part','floor_knees','text_night','smile_bag','headphones_cry','sleep','bake','call','fake_ok','write','stretch','sing','laugh','read_candle','walk','dream','hold_cart','tea','calm_window','wave','kneel_fix','coffee_walk','smile_bag','write','stand_part','joy'];
  function draw(c,key){var x=c.getContext('2d');x.clearRect(0,0,c.width,c.height);x.save();x.scale(c.width/768,c.height/768);var r=(P[key]||P.stand_part)(x)||{};x.restore();r.hand=r.hand?[r.hand[0]/768,r.hand[1]/768]:[0.6,0.4];return r;}
  return {draw:draw,DAY:DAY,keys:Object.keys(P)};
})();
