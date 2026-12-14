import {pathToFileURL} from "node:url";
import {mkdir, writeFile} from "node:fs/promises";
import assert from "node:assert/strict";

const {chromium}=await import(process.env.PLAYWRIGHT_PATH ? pathToFileURL(process.env.PLAYWRIGHT_PATH) : "playwright-core");
const dir="reports/welcome-garden";
await mkdir(dir,{recursive:true});
const browser=await chromium.launch({channel:"chrome",args:["--enable-unsafe-swiftshader"]});
const report={samples:[],errors:[]};
try {
  const page=await browser.newPage({viewport:{width:1280,height:800}});
  page.on("pageerror",error=>report.errors.push(error.message));
  page.on("console",m=>{if(m.type()==="error")report.errors.push(m.text())});
  const wait=state=>page.waitForFunction(state=>document.querySelector(".hub-stage")?.dataset.houseState===state,state);
  const snap=name=>page.screenshot({path:dir+"/"+name+".jpg",quality:94});
  await page.addInitScript(()=>{
    let count=0;
    const original=WebGL2RenderingContext.prototype.clear;
    WebGL2RenderingContext.prototype.clear=function(mask){
      if(mask & this.COLOR_BUFFER_BIT && this.canvas.closest(".hub-surface")&&!this.getParameter(this.FRAMEBUFFER_BINDING))count++;
      return original.call(this,mask);
    };
    window.draws=()=>count;
  });
  await page.goto("http://127.0.0.1:4173/?houseStats=1");
  await wait("WELCOME_GATE");
  for(const [width,height] of [[1280,800],[1920,900],[820,1180],[390,844],[844,390]]) {
    await page.setViewportSize({width,height});
    await page.waitForTimeout(1100);
    await snap("trees-"+width);
    const sample=await page.evaluate(async()=>{
      const gl=document.querySelector(".hub-surface canvas").getContext("webgl2");
      const debug=gl.getExtension("WEBGL_debug_renderer_info");
      const renderer=debug?gl.getParameter(debug.UNMASKED_RENDERER_WEBGL):gl.getParameter(gl.RENDERER);
      const start=performance.now(), initial=window.draws();
      while(performance.now()-start<2000)await new Promise(requestAnimationFrame);
      return {renderer,width:innerWidth,height:innerHeight,fps:+((window.draws()-initial)*1000/(performance.now()-start)).toFixed(1),
        overflow:document.documentElement.scrollWidth>innerWidth,canvases:document.querySelectorAll(".hub-surface canvas").length,...window.houseStats()};
    });
    report.samples.push(sample);
    assert.equal(sample.overflow,false);
    assert.equal(sample.canvases,1);
    console.log(width, sample.renderer, sample.fps,sample.calls,sample.triangles);
    const near=Math.max(14.6,16.7*height/width);
    const playY=height*(.5+1.735/(near*.705));
    await page.mouse.click(width/2,playY);
    await wait("HOUSE_OVERVIEW");
    if(width===1280)await snap("home");
    await page.locator(".hub-home").click();
    await wait("WELCOME_GATE");
    await page.waitForTimeout(250);
    if(width===1280)await snap("returned");
    sample.roundTrip=true;
  }
  assert.deepEqual(report.errors,[]);
} finally {
  await writeFile(dir+"/results.json",JSON.stringify(report,null,2));
  await browser.close();
}
