(function(w){
'use strict';
var registration=null;
function notify(text){if(w.PSPWA&&w.PSPWA.toast)w.PSPWA.toast(text)}
async function check(){if(!registration)return;try{await registration.update()}catch(e){console.warn('[PWA] update check failed',e)}}
function init(reg){registration=reg;if(reg.waiting)show();reg.addEventListener('updatefound',function(){var worker=reg.installing;if(!worker)return;worker.addEventListener('statechange',function(){if(worker.state==='installed'&&navigator.serviceWorker.controller)show()})});}
function show(){if(document.getElementById('ps-pwa-update'))return;var b=document.createElement('div');b.id='ps-pwa-update';b.style.cssText='position:fixed;z-index:2147482003;bottom:90px;left:14px;right:14px;background:#fff;padding:14px;border-radius:12px;box-shadow:0 5px 25px #0003;font:14px system-ui';b.innerHTML='<strong>Application update available</strong><p style="margin:6px 0 10px;color:#667085">Install the latest version to use updated features.</p><button id="ps-pwa-update-now" style="background:#850505;color:white;border:0;border-radius:8px;padding:9px 13px">Update now</button> <button id="ps-pwa-update-later" style="border:0;padding:9px;background:#eee;border-radius:8px">Later</button>';document.body.appendChild(b);b.querySelector('#ps-pwa-update-now').onclick=function(){if(registration&&registration.waiting)registration.waiting.postMessage({type:'SKIP_WAITING'});};b.querySelector('#ps-pwa-update-later').onclick=function(){b.remove()};}
navigator.serviceWorker&&navigator.serviceWorker.addEventListener('controllerchange',function(){if(sessionStorage.getItem('ps-pwa-reloading')==='1')return;sessionStorage.setItem('ps-pwa-reloading','1');location.reload()});
w.PSPWAUpdate={init:init,check:check};
})(window);