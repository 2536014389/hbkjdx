var fs=require('fs');
var c=fs.readFileSync('C:/Users/Administrator/.openclaw-autoclaw/agents/agent-elky/workspace/hebust-admission-predictor/index.html','utf8');
// Find the div with class="modal-overlay" then look for closing divs
var idx=c.indexOf('<div class="modal-overlay"');
// Show structure after the base64 img (find end of base64)
var b64end=c.indexOf('" style="width:180px', idx);
console.log('From img end:', c.substring(b64end+50, b64end+350));
