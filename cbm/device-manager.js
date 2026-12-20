(function(w){
'use strict';
w.PSPWADevice={
 async requestNotification(){if(!('Notification'in w))throw Error('Notifications are not supported');return Notification.requestPermission()},
 async getLocation(options){if(!navigator.geolocation)throw Error('Location is not supported');return new Promise(function(resolve,reject){navigator.geolocation.getCurrentPosition(resolve,reject,options||{enableHighAccuracy:false,timeout:15000})})},
 async chooseFile(options){if(w.showOpenFilePicker)return w.showOpenFilePicker(options||{});return new Promise(function(resolve){var i=document.createElement('input');i.type='file';i.multiple=!!(options&&options.multiple);i.onchange=function(){resolve(Array.from(i.files||[]))};i.click()})},
 async share(data){if(navigator.share)return navigator.share(data);if(navigator.clipboard&&data&&data.url)return navigator.clipboard.writeText(data.url);throw Error('Sharing is not supported')}
};
})(window);