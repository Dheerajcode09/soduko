const cloneGrid = g => g.map(r => [...r]);

const shuffle = arr => {

  for(let i=arr.length-1;i>0;i--){

    const j=Math.floor(Math.random()*(i+1));

    [arr[i],arr[j]]=[arr[j],arr[i]];
  }

  return arr;
};

function isValid(grid,row,col,num){

  for(let i=0;i<9;i++){

    if(grid[row][i]===num) return false;

    if(grid[i][col]===num) return false;
  }

  const boxRow=Math.floor(row/3)*3;
  const boxCol=Math.floor(col/3)*3;

  for(let r=0;r<3;r++){

    for(let c=0;c<3;c++){

      if(grid[boxRow+r][boxCol+c]===num){
        return false;
      }

    }

  }

  return true;
}

function solve(grid){

  for(let row=0;row<9;row++){

    for(let col=0;col<9;col++){

      if(grid[row][col]===0){

        for(const num of shuffle([1,2,3,4,5,6,7,8,9])){

          if(isValid(grid,row,col,num)){

            grid[row][col]=num;

            if(solve(grid)) return true;

            grid[row][col]=0;
          }

        }

        return false;
      }

    }

  }

  return true;
}

function generatePuzzle(diff){

  const solution=Array.from(
    {length:9},
    ()=>Array(9).fill(0)
  );

  solve(solution);

  const puzzle=cloneGrid(solution);

  const removals={
    easy:35,
    medium:45,
    hard:55
  }[diff];

  const cells=shuffle(
    Array.from({length:81},(_,i)=>i)
  );

  for(let i=0;i<removals;i++){

    const row=Math.floor(cells[i]/9);
    const col=cells[i]%9;

    puzzle[row][col]=0;
  }

  return {
    puzzle,
    solution
  };
}

const state={
  puzzle:null,
  solution:null,
  userGrid:null,
  given:null,
  selected:null,
  mistakes:0,
  seconds:0,
  timer:null,
  difficulty:'easy'
};

function initGame(diff){

  clearInterval(state.timer);

  state.difficulty=diff;
  state.mistakes=0;
  state.seconds=0;

  const {puzzle,solution}=generatePuzzle(diff);

  state.puzzle=puzzle;
  state.solution=solution;

  state.userGrid=cloneGrid(puzzle);

  state.given=puzzle.map(
    row => row.map(v => v!==0)
  );

  renderGrid();

  updateStats();

  updateTimer();

  state.timer=setInterval(()=>{

    state.seconds++;

    updateTimer();

  },1000);
}

function renderGrid(){

  const grid=document.getElementById('sudoku-grid');

  grid.innerHTML='';

  for(let row=0;row<9;row++){

    for(let col=0;col<9;col++){

      const cell=document.createElement('div');

      cell.className='cell';

      cell.dataset.row=row;
      cell.dataset.col=col;

      const value=state.userGrid[row][col];

      if(value!==0){

        cell.textContent=value;

        if(state.given[row][col]){
          cell.classList.add('given');
        }else{
          cell.classList.add('user');
        }

      }

      if(col===2 || col===5){
        cell.style.borderRight='3px solid black';
      }

      if(row===2 || row===5){
        cell.style.borderBottom='3px solid black';
      }

      cell.addEventListener('click',()=>{

        selectCell(row,col);

      });

      grid.appendChild(cell);
    }
  }
}

function selectCell(row,col){

  state.selected={row,col};

  document.querySelectorAll('.cell')
    .forEach(cell => {

      cell.classList.remove('selected');

    });

  const selected=document.querySelector(
    `.cell[data-row="${row}"][data-col="${col}"]`
  );

  selected.classList.add('selected');
}

function inputNumber(num){

  if(!state.selected) return;

  const {row,col}=state.selected;

  if(state.given[row][col]) return;

  state.userGrid[row][col]=num;

  if(num!==0 && num!==state.solution[row][col]){
    state.mistakes++;
  }

  renderGrid();

  selectCell(row,col);

  updateStats();

  checkWin();
}

function updateStats(){

  document.getElementById('mistakes-count')
    .textContent=state.mistakes;

  let filled=0;

  for(let row=0;row<9;row++){

    for(let col=0;col<9;col++){

      if(state.userGrid[row][col]!==0){
        filled++;
      }

    }

  }

  document.getElementById('filled-count')
    .textContent=`${filled}/81`;
}

function updateTimer(){

  const mins=Math.floor(state.seconds/60)
    .toString()
    .padStart(2,'0');

  const secs=(state.seconds%60)
    .toString()
    .padStart(2,'0');

  document.getElementById('timer-display')
    .textContent=`${mins}:${secs}`;
}

function checkWin(){

  for(let row=0;row<9;row++){

    for(let col=0;col<9;col++){

      if(state.userGrid[row][col]!==state.solution[row][col]){
        return;
      }

    }

  }

  clearInterval(state.timer);

  document.getElementById('win-time')
    .textContent=document.getElementById('timer-display').textContent;

  document.getElementById('win-mistakes')
    .textContent=state.mistakes;

  document.getElementById('win-overlay')
    .classList.add('show');
}

function autoSolve(){

  state.userGrid=cloneGrid(state.solution);

  renderGrid();

  checkWin();
}

function resetGame(){

  state.userGrid=cloneGrid(state.puzzle);

  state.mistakes=0;

  renderGrid();

  updateStats();
}

document.getElementById('numpad')
.addEventListener('click',e=>{

  const btn=e.target.closest('button');

  if(!btn) return;

  inputNumber(+btn.dataset.num);
});

document.querySelectorAll('.diff-tab')
.forEach(tab=>{

  tab.addEventListener('click',()=>{

    document.querySelectorAll('.diff-tab')
      .forEach(t=>t.classList.remove('active'));

    tab.classList.add('active');

    initGame(tab.dataset.diff);

  });

});

document.getElementById('new-game-btn')
.addEventListener('click',()=>{

  const diff=document.querySelector('.diff-tab.active')
    .dataset.diff;

  initGame(diff);
});

document.getElementById('solve-btn')
.addEventListener('click',autoSolve);

document.getElementById('reset-btn')
.addEventListener('click',resetGame);

document.getElementById('play-again-btn')
.addEventListener('click',()=>{

  document.getElementById('win-overlay')
    .classList.remove('show');

  initGame(state.difficulty);
});

document.addEventListener('keydown',e=>{

  if(e.key>='1' && e.key<='9'){

    inputNumber(+e.key);
  }

  if(
    e.key==='Backspace' ||
    e.key==='Delete' ||
    e.key==='0'
  ){
    inputNumber(0);
  }
});

initGame('easy');