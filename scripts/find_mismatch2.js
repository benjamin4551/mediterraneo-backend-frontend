const fs = require('fs');
const path = 'c:/xampp/htdocs/backend/taller-1-mediterraneo-backend/mediterraneo frontend/js/admin.js';
const code = fs.readFileSync(path,'utf8');
let paren = 0, brace = 0, brack = 0, backtick = 0, line=1, col=0;
const braceStack = [];
for (let i=0;i<code.length;i++){
  const ch = code[i];
  col++;
  if (ch==='\n'){ line++; col=0; }
  if (ch==='`') backtick = (backtick+1)%2;
  if (backtick===0) {
    if (ch==='(') paren++;
    else if (ch===')') paren--;
    else if (ch==='{') { brace++; braceStack.push({line,col,i}); }
    else if (ch==='}') { brace--; braceStack.pop(); }
    else if (ch==='[') brack++;
    else if (ch===']') brack--;
  }
}
console.log('Final counts', {paren,brace,brack, backtick});
if (braceStack.length>0){
  const last = braceStack[braceStack.length-1];
  console.log('Last unmatched { at line', last.line, 'col', last.col);
  const contextStart = Math.max(0,last.i-200);
  const context = code.slice(contextStart, Math.min(code.length, last.i+200));
  console.log('\nContext around unmatched {:\n', context);
} else {
  console.log('No unmatched brace found in stack');
}
