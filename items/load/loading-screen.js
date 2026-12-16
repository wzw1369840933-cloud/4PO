/* 四PO街 full-screen loading component — self-contained runtime, no dependencies.
   setProgress accepts 0–100; runTasks report accepts a number between 0 and 1. */
(function (global) {
  'use strict';
  const W = 1672, H = 941;
  const TA = { x: 632, y: 227, w: 400, h: 376 };
  const BAR = { x: 508, y: 758, w: 654, h: 30 };
  const clamp = (n, lo, hi) => Math.max(lo, Math.min(hi, n));
  const sleep = ms => new Promise(resolve => setTimeout(resolve, ms));
  function newCanvas(w,h) {
    const c = document.createElement('canvas'); c.width = w; c.height = h; return c;
  }
  function rectPath(ctx,x,y,w,h,r) {
    r = Math.min(r,w/2,h/2);
    ctx.beginPath();
    ctx.moveTo(x+r,y); ctx.arcTo(x+w,y,x+w,y+h,r);
    ctx.arcTo(x+w,y+h,x,y+h,r); ctx.arcTo(x,y+h,x,y,r);
    ctx.arcTo(x,y,x+w,y,r); ctx.closePath();
  }

  /* Uses the original pixels; moving overlays are drawn separately over the background. */
  function createRenderer(canvas, source) {
    canvas.width = W; canvas.height = H;
    const c = canvas.getContext('2d', {alpha:false});
    const staticLayer = newCanvas(W,H), bg = staticLayer.getContext('2d');
    bg.drawImage(source, 0, 0, W, H);

    // Remove the baked-in highlight on the original static progress bar.
    const repair = newCanvas(126, 67), rc = repair.getContext('2d');
    rc.drawImage(source, 1025, 740, 126, 67, 0, 0, 126, 67);
    rc.globalCompositeOperation = 'destination-in';
    const rg = rc.createLinearGradient(0,0,126,0);
    rg.addColorStop(0,'transparent'); rg.addColorStop(.19,'#fff');
    rg.addColorStop(.78,'#fff'); rg.addColorStop(1,'transparent');
    rc.fillStyle=rg; rc.fillRect(0,0,126,67);
    const vg=rc.createLinearGradient(0,0,0,67);
    vg.addColorStop(0,'transparent'); vg.addColorStop(.24,'#fff');
    vg.addColorStop(.76,'#fff'); vg.addColorStop(1,'transparent');
    rc.fillStyle=vg; rc.fillRect(0,0,126,67);
    bg.drawImage(repair,900,740);

    // Original dark and red ink textures are sampled once and kept at fixed size.
    const empty = newCanvas(BAR.w,BAR.h), ec = empty.getContext('2d');
    ec.fillStyle='#272320'; ec.fillRect(0,0,BAR.w,BAR.h);
    ec.drawImage(source,1010,761,139,23,0,0,BAR.w,BAR.h);
    const fill = newCanvas(BAR.w,BAR.h), fc = fill.getContext('2d');
    fc.drawImage(source,532,761,364,23,0,0,BAR.w,BAR.h);
    const fshade = fc.createLinearGradient(0,0,BAR.w,0);
    fshade.addColorStop(0,'rgba(32,7,4,.34)');
    fshade.addColorStop(.75,'rgba(190,43,14,.12)');
    fshade.addColorStop(1,'rgba(244,83,23,.38)');
    fc.fillStyle=fshade; fc.fillRect(0,0,BAR.w,BAR.h);

    // Normalize the slightly elliptical original taiji, then rotate without stretching it.
    const patch = newCanvas(400,400), pc=patch.getContext('2d');
    pc.drawImage(source, TA.x,TA.y,TA.w,TA.h,0,0,400,400);
    const rotor = newCanvas(TA.w,TA.h), rr=rotor.getContext('2d');
    const mask = newCanvas(TA.w,TA.h), mc=mask.getContext('2d');
    mc.translate(200,188); mc.scale(191,180);
    const mg=mc.createRadialGradient(0,0,0,0,0,1);
    mg.addColorStop(0,'#fff'); mg.addColorStop(.93,'#fff'); mg.addColorStop(1,'transparent');
    mc.fillStyle=mg; mc.fillRect(-1.2,-1.2,2.4,2.4);

    let first=true, lastProgress=NaN;
    function draw(angle, progress) {
      if(first){c.drawImage(staticLayer,0,0);first=false;}
      else c.drawImage(staticLayer,TA.x,TA.y,TA.w,TA.h,TA.x,TA.y,TA.w,TA.h);
      rr.clearRect(0,0,TA.w,TA.h);
      rr.save(); rr.translate(200,188); rr.scale(1,376/400);
      rr.rotate(angle); rr.drawImage(patch,-200,-200); rr.restore();
      rr.globalCompositeOperation='destination-in'; rr.drawImage(mask,0,0);
      rr.globalCompositeOperation='source-over'; c.drawImage(rotor,TA.x,TA.y);
      
      if(progress===lastProgress)return;
      lastProgress=progress;
      c.drawImage(staticLayer,475,740,722,67,475,740,722,67);
      const {x,y,w,h}=BAR, px=w*clamp(progress,0,100)/100;
      c.save(); rectPath(c,x,y,w,h,h/2); c.clip();
      c.drawImage(empty,x,y);
      if(px>0) {
        c.save(); c.beginPath(); c.rect(x,y,px,h); c.clip(); c.drawImage(fill,x,y); c.restore();
        // Moving golden light, always at the actual fill end.
        const tip=x+px, glow=c.createRadialGradient(tip,y+h/2,1,tip,y+h/2,26);
        glow.addColorStop(0,'rgba(255,241,177,.95)');
        glow.addColorStop(.27,'rgba(255,178,66,.60)');
        glow.addColorStop(1,'rgba(255,153,48,0)');
        c.fillStyle=glow; c.fillRect(tip-29,y,58,h);
        c.strokeStyle='#fff2c1'; c.lineWidth=2.5; c.shadowColor='#ffad3c'; c.shadowBlur=9;
        c.beginPath(); c.moveTo(tip-4,y+1);
        c.quadraticCurveTo(tip+4,y+h/2,tip-4,y+h-1); c.stroke();
        c.shadowBlur=0;
      }
      // Keep a subtle gold inner edge and the original ornament outside the track.
      const edge=c.createLinearGradient(0,y,0,y+h);
      edge.addColorStop(0,'#ffe4ac'); edge.addColorStop(.45,'#9c632e'); edge.addColorStop(1,'#edc181');
      c.strokeStyle=edge; c.lineWidth=1.7;
      rectPath(c,x+.7,y+.7,w-1.4,h-1.4,h/2); c.stroke(); c.restore();
    }
    return {draw};
  }

  const css = `
  .sp-loading{position:fixed;inset:0;z-index:99999;display:grid;place-items:center;
    background:#28231e;opacity:1;transition:opacity var(--sp-fade,450ms) ease;
    overflow:hidden;isolation:isolate;box-sizing:border-box;}
  .sp-loading.sp-hidden{display:none!important}
  .sp-loading.sp-fading{opacity:0;pointer-events:none}
  .sp-loading canvas{display:block;width:min(100vw, 177.683vh);width:min(100vw, 177.683dvh);
    height:auto;max-height:100dvh;max-width:100vw;aspect-ratio:1672/941;}
  .sp-loading-error{position:absolute;bottom:4%;left:50%;transform:translateX(-50%);
    color:#f4ddb0;background:#38251d;padding:.7em 1.2em;border-radius:.5em;text-align:center;
    max-width:85%;font:15px/1.55 system-ui,sans-serif;}
  .sp-loading-error[hidden]{display:none}
  @media(prefers-reduced-motion:reduce){.sp-loading{transition-duration:0ms}}
  `;
  function installStyle(){
    if(document.getElementById('sp-loading-style')) return;
    const s=document.createElement('style');s.id='sp-loading-style';s.textContent=css;document.head.append(s);
  }

  class GameLoadingScreen {
    constructor({imageUrl='loading-background.png',root=document.body,rotationMs=6000,fadeMs=450}={}){
      installStyle();
      this.progress=0; this.rotationMs=Math.max(1000,rotationMs); this.fadeMs=Math.max(0,fadeMs);
      this.frame=null; this.active=false; this.generation=0;
      this.element=document.createElement('div'); this.element.className='sp-loading';
      this.element.setAttribute('role','progressbar');
      this.element.setAttribute('aria-label','四PO街載入進度');
      this.element.setAttribute('aria-valuemin','0');this.element.setAttribute('aria-valuemax','100');
      this.element.setAttribute('aria-valuenow','0');this.element.style.setProperty('--sp-fade',this.fadeMs+'ms');
      this.canvas=document.createElement('canvas');this.canvas.width=W;this.canvas.height=H;
      this.canvas.setAttribute('aria-hidden','true');
      this.error=document.createElement('div');this.error.className='sp-loading-error';this.error.hidden=true;
      this.error.setAttribute('role','alert');
      this.element.append(this.canvas,this.error);root.append(this.element);
      this.ready=new Promise((resolve,reject)=>{
        const image=new Image();
        image.onload=()=>{try{
          this.renderer=createRenderer(this.canvas,image);
          this.renderer.draw(0,this.progress); if(this.active)this._animate();
          resolve(this);
        }catch(e){this._showError(e);reject(e)}};
        image.onerror=()=>{const e=new Error('加载界面素材读取失败，请检查图片路径。');this._showError(e);reject(e)};
        image.src=imageUrl;
      });
      this.show();
    }
    _showError(e){this.error.hidden=false;this.error.textContent='載入失敗：'+(e?.message||String(e));}
    _animate(){
      if(!this.active||!this.renderer||this.frame!==null)return;
      const begin=performance.now();
      const loop=(now)=>{
        this.frame=null;if(!this.active)return;
        const reduced=global.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
        const angle=reduced?0:((now-begin)%this.rotationMs)/this.rotationMs*Math.PI*2;
        this.renderer.draw(angle,this.progress);
        this.frame=requestAnimationFrame(loop);
      };
      this.frame=requestAnimationFrame(loop);
    }
    show({reset=true}={}){
      this.generation++;
      this.element.classList.remove('sp-hidden','sp-fading');
      this.error.hidden=true;this.active=true;
      if(reset)this.setProgress(0);
      this._animate();return this;
    }
    setProgress(percent){
      if(!Number.isFinite(Number(percent)))throw new TypeError('进度必须是 0–100 的数字');
      this.progress=clamp(Number(percent),0,100);
      this.element.setAttribute('aria-valuenow',String(Math.round(this.progress*10)/10));
      return this.progress;
    }
    async finish(){
      const id=this.generation;
      this.setProgress(100);
      await this.ready; await sleep(180);
      if(id!==this.generation)return;
      this.element.classList.add('sp-fading');
      await sleep(this.fadeMs);
      if(id!==this.generation)return;
      this.element.classList.add('sp-hidden');this.active=false;
      if(this.frame!==null){cancelAnimationFrame(this.frame);this.frame=null;}
    }
    // Sequential weighted tasks. report(0..1) is optional; completing the Promise counts as 100%.
    async runTasks(tasks,{autoFinish=true}={}){
      if(!Array.isArray(tasks)||!tasks.length)throw new TypeError('至少需要一个加载任务');
      const weights=tasks.map(t=>Number(t.weight??1));
      if(weights.some(w=>!Number.isFinite(w)||w<=0)||tasks.some(t=>typeof t.run!=='function'))throw new TypeError('任务需要正权重和 run 函数');
      const total=weights.reduce((a,b)=>a+b,0);let done=0;
      this.show();const id=this.generation;
      const results=[];
      try{
        await this.ready;
        for(let i=0;i<tasks.length;i++){
          let reported=0, settled=false;
          const report=fraction=>{
            if(settled||id!==this.generation||!Number.isFinite(Number(fraction)))return;
            reported=Math.max(reported,clamp(Number(fraction),0,1));
            this.setProgress((done+weights[i]*reported)/total*100);
          };
          results.push(await tasks[i].run(report));
          settled=true;
          if(id!==this.generation)throw new Error('加载流程已被新的流程替换');
          done+=weights[i];this.setProgress(done/total*100);
        }
        if(autoFinish)await this.finish();
        return results;
      }catch(err){
        if(id===this.generation)this._showError(err);
        throw err;
      }
    }
    destroy(){
      this.generation++;this.active=false;
      if(this.frame!==null)cancelAnimationFrame(this.frame);
      this.frame=null;this.element.remove();
    }
  }
  global.GameLoadingScreen=GameLoadingScreen;
  // Expose the pure renderer for local verification and integration testing.
  global.FourPOCreateLoadingRenderer=createRenderer;
})(typeof window!=='undefined'?window:globalThis);
