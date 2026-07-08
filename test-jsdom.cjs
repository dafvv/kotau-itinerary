const { JSDOM } = require('jsdom');

JSDOM.fromURL('http://localhost:5173', {
  runScripts: "dangerously",
  resources: "usable",
  pretendToBeVisual: true,
}).then(dom => {
  dom.window.console.log = (...args) => console.log('LOG:', ...args);
  dom.window.console.error = (...args) => console.log('ERROR:', ...args);
  dom.window.addEventListener("error", event => {
    console.error("PAGE ERROR:", event.error);
  });
  dom.window.addEventListener("unhandledrejection", event => {
    console.error("UNHANDLED REJECTION:", event.reason);
  });
  
  setTimeout(() => {
    const root = dom.window.document.getElementById('root');
    console.log('Root HTML length:', root ? root.innerHTML.length : 'No root');
    process.exit(0);
  }, 5000);
}).catch(err => {
  console.error("JSDOM error:", err);
});
