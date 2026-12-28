"use strict";
const $=i=>document.getElementById(i),esc=s=>String(s).replace(/[&<>"']/g,c=>"&#"+c.charCodeAt(0)+";"),clean=s=>String(s??"").replace(/\s+/g," ").trim().slice(0,14);
const app=$("app");const VERSION=19;let G=null,V=null,mode="",seen=-1,me="",off="";try{me=localStorage.getItem("ls-name")||""}catch{}
