(function(w){
'use strict';
var DB='powersoft-pwa', VERSION=1, STORE='meta';
function open(){return new Promise(function(resolve,reject){if(!w.indexedDB)return reject(Error('IndexedDB unavailable'));var r=indexedDB.open(DB,VERSION);r.onupgradeneeded=function(){if(!r.result.objectStoreNames.contains(STORE))r.result.createObjectStore(STORE)};r.onsuccess=function(){resolve(r.result)};r.onerror=function(){reject(r.error)}})}
async function set(k,v){var db=await open();return new Promise(function(resolve,reject){var tx=db.transaction(STORE,'readwrite');tx.objectStore(STORE).put(v,k);tx.oncomplete=function(){db.close();resolve(true)};tx.onerror=function(){db.close();reject(tx.error)}})}
async function get(k){var db=await open();return new Promise(function(resolve,reject){var r=db.transaction(STORE).objectStore(STORE).get(k);r.onsuccess=function(){db.close();resolve(r.result)};r.onerror=function(){db.close();reject(r.error)}})}
w.PSPWAStorage={set:set,get:get};
})(window);