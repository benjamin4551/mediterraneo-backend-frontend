// Frontend silent console — overrides console.log and console.debug in the browser
(function(){
  try {
    if (typeof window !== 'undefined' && window.console) {
      window.console.log = function(){};
      window.console.debug = function(){};
    }
  } catch (e) {
    // ignore
  }
})();
