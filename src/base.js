"use strict";
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";"),clean=s=>String(s??"").replace(/\s+/g," ").trim().slice(0,14);
const app=$("app");const VERSION=21;let G=null,V=null,mode="",seen=-1,me="",off="";try{me=localStorage.getItem("ls-name")||""}catch{}
/* No zoom: iPhones ignore the page setting, so two-finger gestures are stopped here too */
for(const t of["gesturestart","gesturechange","gestureend"])document.addEventListener(t,e=>e.preventDefault(),{passive:false});
document.addEventListener("touchmove",e=>{if(e.touches.length>1)e.preventDefault()},{passive:false});
