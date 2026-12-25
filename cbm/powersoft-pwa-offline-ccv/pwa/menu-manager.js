(function(w){
'use strict';
var panel=null,button=null,config=null,installedChoice=null;
function enabled(){var mode=config&&config.showMenu;if(mode==='required')return true;if(mode==='not')return false;if(mode==='optional')return installedChoice===true;return false}
function action(label,fn){var b=document.createElement('button');b.className='ps-pwa-menu-item';b.type='button';b.textContent=label;b.addEventListener('click',function(){panel.hidden=true;fn()});panel.appendChild(b)}
function render(){if(!config)return;var mode=config.showMenu;if(mode==='required')installedChoice=true;else if(mode==='not')installedChoice=false;
try{var saved=localStorage.getItem('ps-pwa-menu-choice');if(mode==='optional'&&saved!==null)installedChoice=saved==='true'}catch(e){}
if(!enabled()){if(button)button.remove();if(panel)panel.remove();return}
if(!button){button=document.createElement('button');button.id='ps-pwa-menu-button';button.type='button';button.setAttribute('aria-label','Open Application Menu');button.textContent='⋮';document.body.appendChild(button);panel=document.createElement('div');panel.id='ps-pwa-menu-panel';panel.hidden=true;document.body.appendChild(panel);button.onclick=function(){panel.hidden=!panel.hidden};document.addEventListener('click',function(e){if(panel&&!panel.contains(e.target)&&e.target!==button)panel.hidden=true})}
panel.innerHTML='';var title=document.createElement('div');title.className='ps-pwa-menu-title';title.textContent='Application Menu';panel.appendChild(title);
action('Refresh application',function(){location.reload()});
action('Open in browser',function(){w.open(location.href,'_blank','noopener')});
action('Copy page address',function(){navigator.clipboard&&navigator.clipboard.writeText(location.href).then(function(){w.PSPWA.toast('Address copied')})});
action('Share application',function(){w.PSPWADevice.share({title:document.title,url:location.href}).catch(function(){})});
action('Download website for offline use',function(){w.PSPWAOffline.downloadAll()});
action('Check for updates',function(){w.PSPWAUpdate.check()});
action('Application information',function(){alert((w.PSPWA.brand.businessName||'Application')+'\n'+(w.PSPWA.brand.shortName||'')+'\nOffline support: '+(navigator.onLine?'Online':'Offline'))});
}
w.PSPWAMenu={configure:function(c,choice){config=c||{};if(typeof choice==='boolean')installedChoice=choice;render()},refresh:render};
})(window);