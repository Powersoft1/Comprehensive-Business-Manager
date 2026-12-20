(function(w){
'use strict';
var deferred=null,config=null,brand={};
function installed(){return window.matchMedia('(display-mode: standalone)').matches||navigator.standalone===true}
function show(){if(!config||!config.installPrompt||installed()||!deferred)return;if(document.getElementById('ps-pwa-install'))return;
var mode=config.showMenu||'not',box=document.createElement('div');box.id='ps-pwa-install';box.className='ps-pwa-overlay';
var safe=function(s){return String(s||'').replace(/[&<>"']/g,function(c){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]})};
box.innerHTML='<section class="ps-pwa-dialog" role="dialog" aria-modal="true"><div class="ps-pwa-brand"><img id="ps-pwa-brand-logo" alt=""><div><strong id="ps-pwa-brand-name"></strong><small>Install application</small></div></div><p>Add this application to your device for a convenient app-like experience and offline access to downloaded pages.</p>'+(mode==='optional'?'<label class="ps-pwa-check"><input id="ps-pwa-menu-choice" type="checkbox" checked> Include Application Menu</label>':'')+'<div class="ps-pwa-actions"><button class="ps-pwa-btn ps-pwa-primary" id="ps-pwa-install-now">Install</button><button class="ps-pwa-btn ps-pwa-secondary" id="ps-pwa-install-later">Not now</button></div></section>';
document.body.appendChild(box);box.querySelector('#ps-pwa-brand-name').textContent=brand.businessName||document.title;var img=box.querySelector('#ps-pwa-brand-logo');if(brand.logo){img.src=brand.logo}else{img.style.display='none'}
box.querySelector('#ps-pwa-install-later').onclick=function(){box.remove()};
box.querySelector('#ps-pwa-install-now').onclick=async function(){var choice=mode==='required'?true:mode==='not'?false:!!box.querySelector('#ps-pwa-menu-choice').checked;try{localStorage.setItem('ps-pwa-menu-choice',String(choice))}catch(e){};w.PSPWAMenu.configure(config,choice);deferred.prompt();await deferred.userChoice;deferred=null;box.remove()};
}
window.addEventListener('beforeinstallprompt',function(e){e.preventDefault();deferred=e;show()});
window.addEventListener('appinstalled',function(){deferred=null;var el=document.getElementById('ps-pwa-install');if(el)el.remove();});
w.PSPWAInstall={configure:function(c,b){config=c||{};brand=b||{};if(config.showMenu==='required')try{localStorage.setItem('ps-pwa-menu-choice','true')}catch(e){};if(config.showMenu==='not')try{localStorage.setItem('ps-pwa-menu-choice','false')}catch(e){};show()},isInstalled:installed};
})(window);