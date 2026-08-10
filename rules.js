const Rules={
  dirs:{w:[[-1,-1],[-1,1]],b:[[1,-1],[1,1]]},

  hasAnyCapture(color){
    for(let r=0;r<8;r++)for(let c=0;c<8;c++){
      const p=Game.board[r][c];
      if(p&&p.color===color&&this.canCapture(r,c))return true;
    }
    return false;
  },

  canCapture(r,c){
    const p=Game.board[r][c];
    const dirs=p.king?[[-1,-1],[-1,1],[1,-1],[1,1]]:this.dirs[p.color];
    for(const d of dirs){
      const jr=r+2*d[0],jc=c+2*d[1],mr=r+d[0],mc=c+d[1];
      if(jr>=0&&jr<8&&jc>=0&&jc<8){
        if(!Game.board[jr][jc]&&Game.board[mr][mc]&&Game.board[mr][mc].color!==p.color)
          return true;
      }
    }
    return false;
  },

  promote(r,c){
    const p=Game.board[r][c];
    if(!p.king&&((p.color==='w'&&r===0)||(p.color==='b'&&r===7)))p.king=true;
  },

  move(r1,c1,r2,c2){
    const p=Game.board[r1][c1];
    if(!p||Game.board[r2][c2]||(r2+c2)%2===0)return false;

    if(!Game.mustContinue&&this.hasAnyCapture(p.color)){
      if(Math.abs(r2-r1)!==2)return false;
    }

    const dr=r2-r1,dc=c2-c1;
    const dirs=p.king?[[-1,-1],[-1,1],[1,-1],[1,1]]:this.dirs[p.color];

    for(const d of dirs){
      if(dr===d[0]&&dc===d[1]&&!Game.mustContinue){
        Game.board[r2][c2]=p;Game.board[r1][c1]=null;
        this.promote(r2,c2);return true;
      }
      if(dr===2*d[0]&&dc===2*d[1]){
        const mr=r1+d[0],mc=c1+d[1];
        if(Game.board[mr][mc]&&Game.board[mr][mc].color!==p.color){
          Game.board[r2][c2]=p;Game.board[r1][c1]=null;Game.board[mr][mc]=null;
          this.promote(r2,c2);
          Game.mustContinue=this.canCapture(r2,c2);
          return true;
        }
      }
    }
    return false;
  },

  hasMove(color){
    for(let r=0;r<8;r++)for(let c=0;c<8;c++){
      const p=Game.board[r][c];
      if(p&&p.color===color){
        if(this.canCapture(r,c))return true;
        const dirs=p.king?[[-1,-1],[-1,1],[1,-1],[1,1]]:this.dirs[color];
        for(const d of dirs){
          const nr=r+d[0],nc=c+d[1];
          if(nr>=0&&nr<8&&nc>=0&&nc<8&&!Game.board[nr][nc])return true;
        }
      }
    }
    return false;
  }
};
