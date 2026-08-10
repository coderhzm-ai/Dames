const boardEl=document.getElementById("board");
const statusEl=document.getElementById("status");
const menu=document.getElementById("menu");
const game=document.getElementById("game");

function start2P(){Game.mode='2p';start();}
function startAI(l){Game.mode='ai';Game.aiLevel=l;start();}

function start(){
  menu.hidden=true;game.hidden=false;
  Game.turn='w';Game.selected=null;Game.mustContinue=false;
  init();
}

function backMenu(){game.hidden=true;menu.hidden=false;}

function init(){
  Game.board=Array.from({length:8},()=>Array(8).fill(null));
  boardEl.innerHTML="";
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){
    const cell=document.createElement("div");
    cell.className="cell "+((r+c)%2===0?"light":"dark");
    cell.onclick=()=>clickCell(r,c);
    boardEl.appendChild(cell);
    if((r+c)%2!==0&&r<3)Game.board[r][c]={color:'b',king:false};
    if((r+c)%2!==0&&r>4)Game.board[r][c]={color:'w',king:false};
  }
  draw();
}

function draw(){
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){
    const cell=boardEl.children[r*8+c];
    cell.innerHTML="";
    cell.classList.toggle("selected",Game.selected&&Game.selected[0]===r&&Game.selected[1]===c);
    const p=Game.board[r][c];
    if(p){
      const d=document.createElement("div");
      d.className="piece "+(p.color==='w'?'white':'black');
      if(p.king)d.classList.add("king");
      cell.appendChild(d);
    }
  }
  statusEl.textContent="Tour : "+(Game.turn==='w'?"Blanc":"Noir");

  if(!Rules.hasMove(Game.turn)){
    alert((Game.turn==='w'?'Noirs':'Blancs')+" ont gagné !");
    backMenu();
  }
}

function clickCell(r,c){
  if(Game.selected){
    if(Rules.move(Game.selected[0],Game.selected[1],r,c)){
      if(!Game.mustContinue){
        Game.turn=Game.turn==='w'?'b':'w';
        Game.selected=null;
      }else Game.selected=[r,c];
    }else Game.selected=null;
    draw();
    if(Game.mode==='ai'&&Game.turn==='b')setTimeout(aiPlay,300);
    return;
  }

  const p=Game.board[r][c];
  if(p&&p.color===Game.turn){
    if(Rules.hasAnyCapture(Game.turn)&&!Rules.canCapture(r,c))return;
    Game.selected=[r,c];
    draw();
  }
}

function aiPlay(){
  let moves=[];
  for(let r=0;r<8;r++)for(let c=0;c<8;c++){
    const p=Game.board[r][c];
    if(p&&p.color==='b'){
      for(let dr=-2;dr<=2;dr++)for(let dc=-2;dc<=2;dc++){
        const nr=r+dr,nc=c+dc;
        if(nr>=0&&nr<8&&nc>=0&&nc<8){
          const backup=JSON.stringify(Game.board);
          if(Rules.move(r,c,nr,nc)){
            moves.push([[r,c],[nr,nc]]);
          }
          Game.board=JSON.parse(backup);
          Game.mustContinue=false;
        }
      }
    }
  }
  if(!moves.length)return;
  let move;
  if(Game.aiLevel==='easy') move=moves[Math.floor(Math.random()*moves.length)];
  else if(Game.aiLevel==='medium'){
    const caps=moves.filter(m=>Math.abs(m[1][0]-m[0][0])===2);
    move=caps.length?caps[Math.floor(Math.random()*caps.length)]:moves[Math.floor(Math.random()*moves.length)];
  }else{
    move=moves.sort((a,b)=>Math.abs(b[1][0]-b[0][0])-Math.abs(a[1][0]-a[0][0]))[0];
  }
  Rules.move(move[0][0],move[0][1],move[1][0],move[1][1]);
  Game.turn='w';
  draw();
}
