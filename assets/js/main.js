// main.js: small helpers to set year and background from data attribute
document.addEventListener('DOMContentLoaded',function(){
  var year = new Date().getFullYear();
  ['year','year-vol','year-don','year-con','year-about','year-gal'].forEach(function(id){
    var el = document.getElementById(id); if(el) el.textContent = year;
  });

  // Set background from body data attribute (change this value or edit CSS variable)
  var bg = document.body.dataset.bg;
  if(bg){
    try{document.documentElement.style.setProperty('--bg-image','url("'+bg+'")');}catch(e){}
  }
});
