/* Only local-file mode loads embedded copies; HTTP uses original assets. */
window.LAKSAM_ASSET=function(path){return window.LAKSAM_OFFLINE?.[path]||path;};
if(location.protocol==='file:'){
for(const name of ['texture-0','texture-1','texture-2','texture-3','texture-4','texture-5','audio'])document.write('<script src="assets/offline/'+name+'.js"><\/script>');
}
