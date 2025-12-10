const fs = require('fs');
const path = 'c:/xampp/htdocs/backend/taller-1-mediterraneo-backend/mediterraneo frontend/js/admin.js';
const code = fs.readFileSync(path,'utf8');
let paren = 0, brace = 0, brack = 0, backtick = 0, line=1, col=0;
for (let i=0;i<code.length;i++){
  const ch = code[i];
  col++;
  if (ch==='\n'){ line++; col=0; }
  if (ch==='`') backtick = (backtick+1)%2;
  if (backtick===0) {
    if (ch==='(') paren++;
    else if (ch===')') paren--;
    else if (ch==='{') brace++;
    else if (ch==='}') brace--;
    else if (ch==='[') brack++;
    else if (ch===']') brack--;
  }
  if (paren<0 || brace<0 || brack<0){
    console.log('Mismatch at', line, col, 'char', ch, 'counts', {paren,brace,brack});
    console.log('Context:', code.slice(Math.max(0,i-40), i+40));
    process.exit(0);
  }
}
console.log('Final counts', {paren,brace,brack, backtick});
if (paren!==0||brace!==0||brack!==0||backtick!==0) {
  console.log('Unbalanced.');
} else {
  console.log('All balanced.');
}
