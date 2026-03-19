import { ConfigManager } from "./config.js";

const editor = document.getElementById("editor");
const statusBox = document.getElementById("status");
const lineNumbers = document.getElementById("lineNumbers");

const importInput = document.getElementById("importFile");
const errorState = { line: null };

function showMessage(msg, type="success"){
  statusBox.textContent = msg;
  statusBox.className = type;
}

function getCurrentLine(){
  return editor.value.slice(0, editor.selectionStart).split("\n").length;
}

function renderLines(){

  const lines = editor.value.split("\n");
  const current = getCurrentLine();

  lineNumbers.innerHTML = lines
    .map((_,i)=>{

      const n = i+1;
      let cls = "";

      if(n===current) cls="current-line";
      if(errorState.line===n) cls="error-line";

      return `<div class="${cls}">${n}</div>`;
    })
    .join("");
}

function highlight(line){

  const lines = editor.value.split("\n");
  let pos = 0;

  for(let i=0;i<line-1;i++) pos += lines[i].length+1;

  editor.focus();
  editor.setSelectionRange(pos, pos+lines[line-1].length);
}

async function load(){
  editor.value = await ConfigManager.getRaw();
  renderLines();
}

async function save(){

  errorState.line = null;

  try{
    await ConfigManager.save(editor.value);
    showMessage("Configuration saved.");
    renderLines();
  }
  catch(err){
    errorState.line = err.line;
    showMessage(`Line ${err.line}: ${err.message}`, "error");
    highlight(err.line);
    renderLines();
  }
}

function exportConfig(){

  const blob = new Blob([editor.value],{type:"text/plain"});
  const url = URL.createObjectURL(blob);

  const a=document.createElement("a");
  a.href=url;
  a.download="mappings.txt";
  a.click();

  URL.revokeObjectURL(url);

  showMessage("Configuration exported.");
}

function importConfig(e){

  const file=e.target.files[0];
  if(!file) return;

  if(!file.name.endsWith(".txt")){
    showMessage("Only .txt files allowed.","error");
    return;
  }

  const reader=new FileReader();

  reader.onload=ev=>{
    editor.value=ev.target.result;
    renderLines();
    showMessage("File imported. Click Save.");
  };

  reader.readAsText(file);
  e.target.value="";
}

editor.addEventListener("input",renderLines);
editor.addEventListener("keyup",renderLines);
editor.addEventListener("click",renderLines);

editor.addEventListener("scroll",()=>{
  lineNumbers.scrollTop=editor.scrollTop;
});

document.getElementById("save").onclick=save;
document.getElementById("export").onclick=exportConfig;

document.getElementById("importBtn").onclick=()=>importInput.click();
importInput.onchange=importConfig;

load();