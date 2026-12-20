(function(w,d){
'use strict';
var defaults={enabled:true,installPrompt:true,offlineMode:true,offlineDownload:true,autoUpdate:true,deviceFeatures:true,showMenu:'optional',offline:{strategy:'all-pages',discoverPages:true,downloadAllPages:true,maxPages:0,maxFileSize:0,includeAssets:true,includeCss:true,includeJavaScript:true,includeImages:true,includeFonts:true,exclude:[]}};
function selectedSoftwareId(){try{if(typeof w.getSelectedSoftwareId==='function')return w.getSelectedSoftwareId();if(w.dbjsConfig&&w.dbjsConfig.softwareId)return w.dbjsConfig.softwareId}catch(e){}return null}
function softwareConfig(){var all=w.FIREBASE_CONFIGS||w.firebaseConfigs||w.FIREBASE_CONFIG||{};var id=selectedSoftwareId();return id&&all[id]?all[id]:null}
function merge(a,b){var out=Object.assign({},a||{});Object.keys(b||{}).forEach(function(k){if(b[k]&&typeof b[k]==='object'&&!Array.isArray(b[k]))out[k]=merge(out[k],b[k]);else out[k]=b[k]});return out}
function toast(s){var el=document.createElement('div');el.textContent=s;el.style.cssText='position:fixed;z-index:2147483001;bottom:20px;left:50%;transform:translateX(-50%);background:#222;color:white;padding:11px 16px;border-radius:9px;font:14px system-ui;max-width:90vw';document.body.appendChild(el);setTimeout(function(){el.remove()},3200)}
function setup(){var source=softwareConfig();if(!source){return false}var cfg=merge(defaults,source.pwa||{});if(!cfg.enabled)return false;var brand={businessName:source.businessName||d.title,shortName:source.shortName||source.businessName||'App',logo:source.logo||'',themeColor:cfg.themeColor||'#850505'};w.PSPWA={config:cfg,brand:brand,toast:toast};
try{localStorage.setItem('ps-pwa-brand',JSON.stringify(brand))}catch(e){}
var link=d.querySelector('link[rel="manifest"]');if(!link){link=d.createElement('link');link.rel='manifest';link.href='/manifest.webmanifest';d.head.appendChild(link)}
var theme=d.querySelector('meta[name="theme-color"]');if(!theme){theme=d.createElement('meta');theme.name='theme-color';d.head.appendChild(theme)}theme.content=brand.themeColor;
w.PSPWAInstall.configure(cfg,brand);w.PSPWAMenu.configure(cfg);
w.PSPWAOffline.configure(Object.assign({},cfg.offline||{},{offlineMode:cfg.offlineMode,offlineDownload:cfg.offlineDownload}));
if('serviceWorker'in navigator){navigator.serviceWorker.register('/sw.js',{scope:'/'}).then(function(reg){if(w.PSPWAUpdate)w.PSPWAUpdate.init(reg);if(cfg.autoUpdate&&w.PSPWAUpdate)w.PSPWAUpdate.check()}).catch(function(e){console.error('[PWA] Service worker registration failed',e)})}
return true}
function boot(){if(setup())return;var tries=0,t=setInterval(function(){tries++;if(setup()||tries>80)clearInterval(t)},250)}
if(d.readyState==='loading')d.addEventListener('DOMContentLoaded',boot,{once:true});else boot();
w.addEventListener('focus',function(){var s=softwareConfig();if(!s)return;var c=merge(defaults,s.pwa||{});if(w.PSPWAMenu)w.PSPWAMenu.configure(c);if(c.showMenu==='required'&&w.PSPWAMenu)w.PSPWAMenu.refresh();if(c.autoUpdate&&w.PSPWAUpdate)w.PSPWAUpdate.check()});
w.addEventListener('pageshow',function(){var s=softwareConfig();if(!s)return;var c=merge(defaults,s.pwa||{});if(w.PSPWAMenu)w.PSPWAMenu.configure(c)});
})(window,document);