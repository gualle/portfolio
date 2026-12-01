// Animated details stay in artwork coordinates, so the spread scales as one piece.
(() => {
  const button = document.querySelector('#artwork-play');
  const image = document.querySelector('#cover-image');
  const canvas = document.querySelector('#artwork-canvas');
  const hint = document.querySelector('#artwork-hint');
  const ctx = canvas.getContext('2d');
  const reduced = matchMedia('(prefers-reduced-motion: reduce)');
  let raf = 0, running = false, paused = false, visible = true;
  let last = 0, time = 0, blinkAt = 4.3, forcedBlink = -100, planetBoost = -100;
  let bubbles = [];
  let floatingStars = [], nextStar = 0;
  const W = 1536, H = 780, stageHeight = 780;
  canvas.width = W; canvas.height = H;
  function drawStatic(){ctx.clearRect(0,0,W,H);ctx.drawImage(image,0,0,W,H);canvas.hidden=false;}
  const planet = document.createElement('canvas');
  planet.width = planet.height = 244;
  const pc = planet.getContext('2d');
  let planetPixels, rotated;

  function cosmic() { return image.getAttribute('src').endsWith('/cosmic-approved.webp'); }
  function isWork() { return !document.querySelector('#work').hidden; }
  function stop() { cancelAnimationFrame(raf); raf = 0; last = 0; }
  function sync() {
    stop(); running = false; canvas.hidden = true;
    button.disabled = !cosmic(); hint.hidden = !cosmic();
    button.setAttribute('aria-pressed', String(!paused));
    button.setAttribute('aria-label', cosmic() ? 'Pause or play animated Cosmic Collage; touch the eye, planet, or coral' : 'Artwork preview');
    if (cosmic() && image.complete && image.naturalWidth) {
      pc.clearRect(0, 0, 244, 244);
      pc.drawImage(image, 478, 48, 244, 244, 0, 0, 244, 244);
      planetPixels = pc.getImageData(0, 0, 244, 244);
      rotated = pc.createImageData(244, 244);
      drawStatic(); resume();
    }
  }
  function resume() {
    if (!cosmic() || !image.complete || !planetPixels || !visible || document.hidden || !isWork() || paused || reduced.matches) return;
    running = true; canvas.hidden = false;
    if (!raf) raf = requestAnimationFrame(frame);
  }
  function rotatePlanet(angle) {
    pc.clearRect(0,0,244,244);
    pc.save();pc.translate(122,122);pc.rotate(angle*.4);
    pc.drawImage(image,478,48,244,244,-122,-122,244,244);pc.restore();
    pc.globalCompositeOperation='destination-in';
    const fade=pc.createRadialGradient(122,122,88,122,122,114);
    fade.addColorStop(0,'#000');fade.addColorStop(1,'#0000');
    pc.fillStyle=fade;pc.fillRect(0,0,244,244);pc.globalCompositeOperation='source-over';
    ctx.drawImage(planet,478,48);
  }
  function eyePath() {
    ctx.beginPath();ctx.moveTo(1100,164);
    ctx.bezierCurveTo(1220,54,1360,30,1506,112);
    ctx.bezierCurveTo(1370,232,1230,225,1100,164);ctx.closePath();
  }
  function blink(amount) {
    if(amount<.002)return;
    ctx.save();eyePath();ctx.clip();ctx.fillStyle='#191322';ctx.fillRect(1090,40,440,210);
    ctx.translate(0,140);ctx.scale(1,Math.max(.035,1-amount));ctx.translate(0,-140);
    ctx.drawImage(image,1090,40,440,210,1090,40,440,210);ctx.restore();
  }
  function releaseStars(count=1) {
    const origins=[[.619,.085],[.574,.192],[.52,.202],[.564,.293],[.586,.397]];
    for(let i=0;i<count;i++) {
      const [x,y]=origins[Math.floor(Math.random()*origins.length)];
      floatingStars.push({x:x*W,y:y*H,born:time+i*.06,life:3.5+Math.random()*1.5,r:2.5+Math.random()*2.2,speed:35+Math.random()*22,drift:(Math.random()-.5)*28,phase:Math.random()*6.28,gold:Math.random()>.4});
    }
  }
  function stars() {
    // Small printed specks lift out of the painted star clusters.
    if(time>=nextStar){releaseStars(2);nextStar=time+.24;}
    floatingStars=floatingStars.filter(s=>time-s.born<s.life);
    floatingStars.forEach(s=>{
      const age=time-s.born;if(age<0)return;
      const progress=age/s.life;
      const x=s.x+s.drift*age+Math.sin(age*1.5+s.phase)*10;
      const y=s.y-age*s.speed;
      const alpha=Math.min(1,age/.3)*Math.pow(1-progress,.65);
      const r=s.r*(.8+.2*Math.sin(age*3+s.phase));
      ctx.save();ctx.globalAlpha=alpha*.95;ctx.fillStyle=s.gold?'#f8d66c':'#fff2d3';
      if(s.r>3.5){
        ctx.beginPath();ctx.moveTo(x-r*1.6,y);ctx.lineTo(x-r*.28,y-r*.28);ctx.lineTo(x,y-r*1.6);ctx.lineTo(x+r*.28,y-r*.28);ctx.lineTo(x+r*1.6,y);ctx.lineTo(x+r*.28,y+r*.28);ctx.lineTo(x,y+r*1.6);ctx.lineTo(x-r*.28,y+r*.28);ctx.closePath();ctx.fill();
      }else{ctx.beginPath();ctx.arc(x,y,r*.65,0,Math.PI*2);ctx.fill();}
      ctx.restore();
    });
  }
  function emit(x,y,count=7) {
    for(let i=0;i<count;i++) bubbles.push({x:x+(i%3-1)*16,y:y+i*8,born:time+i*.11,r:3+(i%4)*1.6,speed:32+(i%3)*9,phase:i*1.7});
  }
  function drawBubbles() {
    bubbles=bubbles.filter(b=>time-b.born<4.8);
    bubbles.forEach(b=>{
      const age=time-b.born; if(age<0)return;
      const x=b.x+Math.sin(age*1.7+b.phase)*10, y=b.y-age*b.speed;
      ctx.save();ctx.globalAlpha=Math.min(1,age*3)*Math.max(0,1-age/4.8)*.65;
      ctx.strokeStyle='#e3e8d7';ctx.lineWidth=1.4;ctx.beginPath();ctx.arc(x,y,b.r+age*.65,0,Math.PI*2);ctx.stroke();
      ctx.fillStyle='#f9edcf';ctx.beginPath();ctx.arc(x-b.r*.3,y-b.r*.35,1,0,Math.PI*2);ctx.fill();ctx.restore();
    });
  }
  let lastBubble=0;
  function frame(now) {
    raf=0;
    if (!running) return;
    if (last && now-last<32) {raf=requestAnimationFrame(frame);return;}
    time+=last?Math.min(.08,(now-last)/1000):0; last=now;
    ctx.clearRect(0,0,W,stageHeight); ctx.drawImage(image,0,0,W,H);
    rotatePlanet(time*.17+Math.max(0,1-(time-planetBoost)/3)*1.1);
    if(time>blinkAt+.6) blinkAt=time+4.5+Math.random()*3;
    const b=Math.max(Math.exp(-Math.pow((time-blinkAt)/.115,2)),Math.exp(-Math.pow((time-forcedBlink)/.115,2)));
    blink(b); stars();
    if(time-lastBubble>3.7){emit(1410,350,3);emit(335,330,2);lastBubble=time;}
    drawBubbles(); raf=requestAnimationFrame(frame);
  }
  button.addEventListener('click', e=>{
    if(!cosmic())return;
    if(e.detail && !reduced.matches) {
      if(paused){paused=false;resume();}
      const r=button.getBoundingClientRect(), x=(e.clientX-r.left)/r.width*W,y=(e.clientY-r.top)/r.height*stageHeight;
      if(x>1050&&y<245) forcedBlink=time+.15;
      else if(x>465&&x<750&&y<320) planetBoost=time;
      else if(y<450&&(x>1200||x<460)) emit(x,y,13);
      else {releaseStars(18);forcedBlink=time+.15;emit(1410,350,9);planetBoost=time;}
    } else {
      paused=!paused; running=!paused; if(paused){stop();drawStatic();}else resume();
    }
    button.setAttribute('aria-pressed',String(!paused));
    hint.textContent=paused?'Animation paused · press to play':'Touch the eye, planet, coral, or name';
  });
  image.addEventListener('load',sync);
  new MutationObserver(sync).observe(image,{attributes:true,attributeFilter:['src']});
  new IntersectionObserver(([entry])=>{visible=entry.isIntersecting;if(visible)resume();else{running=false;stop();}},{threshold:.05}).observe(button);
  window.addEventListener('hashchange',()=>{running=false;stop();resume();});
  document.addEventListener('visibilitychange',()=>{running=false;stop();resume();});
  reduced.addEventListener('change',()=>{running=false;stop();if(image.complete&&image.naturalWidth)drawStatic();resume();});
  sync();
})();
