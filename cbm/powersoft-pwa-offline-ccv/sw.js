/* PowerSoft static PWA service worker. Served from /sw.js; no Worker runtime required. */
'use strict';
var VERSION='powersoft-pwa-v1';
var STATIC_CACHE=VERSION+'-static';
var RUNTIME_CACHE='ps-pwa-runtime-v1';
var PRECACHE=['/','/index.html','/offline.html','/manifest.webmanifest','/css/pwa.css','/pwa/pwa.js','/pwa/offline-manager.js','/pwa/install-manager.js','/pwa/menu-manager.js','/pwa/update-manager.js','/pwa/device-manager.js','/pwa/storage-manager.js'];
self.addEventListener('install',function(event){event.waitUntil((async function(){var c=await caches.open(STATIC_CACHE);await Promise.all(PRECACHE.map(async function(url){try{var r=await fetch(url,{cache:'reload'});if(r.ok)await c.put(url,r)}catch(e){}}));})());});
self.addEventListener('activate',function(event){event.waitUntil((async function(){var keys=await caches.keys();await Promise.all(keys.filter(function(k){return k.indexOf('powersoft-pwa-')===0&&k!==STATIC_CACHE||k.indexOf('ps-pwa-runtime-')===0&&k!==RUNTIME_CACHE}).map(function(k){return caches.delete(k)}));await self.clients.claim()})())});
self.addEventListener('message',function(event){if(event.data&&event.data.type==='SKIP_WAITING')self.skipWaiting()});
self.addEventListener('fetch',function(event){var req=event.request;if(req.method!=='GET')return;var url=new URL(req.url);if(url.origin!==self.location.origin)return;
if(req.mode==='navigate'){event.respondWith((async function(){try{var response=await fetch(req);if(response&&response.ok){var c=await caches.open(RUNTIME_CACHE);c.put(req,response.clone()).catch(function(){});}return response}catch(e){var cached=await caches.match(req,{ignoreSearch:true});if(cached)return cached;return (await caches.match('/offline.html'))||new Response('Offline',{status:503,headers:{'Content-Type':'text/plain'}})}})());return}
event.respondWith((async function(){var cached=await caches.match(req);var fetchPromise=fetch(req).then(function(response){if(response&&response.ok){var copy=response.clone();caches.open(RUNTIME_CACHE).then(function(c){c.put(req,copy)}).catch(function(){})}return response}).catch(function(){return cached});return cached||fetchPromise})())});
