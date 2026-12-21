export function browserGame(title, type) {
  if (typeof title !== 'string' || !title.trim() || title.length > 100 || !['clicker', 'dodge'].includes(type)) {
    throw new Error('Informe um título de até 100 caracteres e um tipo válido.');
  }
  const escaped = title.replace(/[&<>"']/g, c => ({'&':'&amp;', '<':'&lt;', '>':'&gt;', '"':'&quot;', "'":'&#39;'}[c]));
  const script = [
    'const mode = ' + JSON.stringify(type) + ';',
    `const canvas=document.querySelector('canvas'), ctx=canvas.getContext('2d');
    const status=document.querySelector('#status'); let score=0, running=false, player=200, hazards=[], last=0, spawn=0, elapsed=0;
    const keys=new Set();
    function move(e){const r=canvas.getBoundingClientRect(); player=Math.max(15,Math.min(385,(e.clientX-r.left)*400/r.width));}
    canvas.addEventListener('pointermove',move);
    canvas.addEventListener('pointerdown',e=>{move(e); if(running && mode==='clicker'){score++; status.textContent='Pontos: '+score;}});
    addEventListener('keydown',e=>{keys.add(e.key); if(['ArrowLeft','ArrowRight'].includes(e.key))e.preventDefault();});
    addEventListener('keyup',e=>keys.delete(e.key));
    document.querySelector('button').onclick=()=>{score=0; elapsed=0; spawn=0; hazards=[]; player=200; running=true; status.textContent='Pontos: 0';};
    function frame(t){let dt=Math.min(.05,(t-last)/1000||0); last=t; ctx.fillStyle='#111c33'; ctx.fillRect(0,0,400,400);
      if(running){elapsed+=dt;
        if(mode==='clicker'){ctx.fillStyle='#55e6c1'; ctx.beginPath(); ctx.arc(200+130*Math.sin(elapsed*2),200+100*Math.cos(elapsed*3),24,0,Math.PI*2); ctx.fill();}
        else {player=Math.max(15,Math.min(385,player+((keys.has('ArrowRight')?1:0)-(keys.has('ArrowLeft')?1:0))*250*dt));
          spawn+=dt; if(spawn>.65){spawn=0; hazards.push({x:20+Math.random()*360,y:-20});}
          for(const h of hazards){h.y+=150*dt; ctx.fillStyle='#ff657a'; ctx.fillRect(h.x-12,h.y-12,24,24);
            if(Math.abs(h.x-player)<24 && Math.abs(h.y-365)<23){running=false; status.textContent='Fim de jogo · '+score+' pontos';}}
          hazards=hazards.filter(h=>{if(h.y>420){score++; return false;} return true;});
          if(running)status.textContent='Pontos: '+score;
          ctx.fillStyle='#55e6c1'; ctx.fillRect(player-15,350,30,30);
        }
      } else {ctx.fillStyle='white'; ctx.font='20px system-ui'; ctx.textAlign='center'; ctx.fillText('Pressione iniciar',200,200);}
      requestAnimationFrame(frame);
    } requestAnimationFrame(frame);`
  ].join('\n');
  const instructions = type === 'clicker' ? 'Clique na área do jogo para ganhar pontos.' : 'Mova o jogador com o ponteiro, toque ou setas para desviar dos obstáculos.';
  return '<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>' + escaped + '</title><style>body{font:16px system-ui;background:#0b1223;color:white;text-align:center;margin:20px}canvas{width:min(90vw,400px);border:2px solid #55e6c1;border-radius:16px;touch-action:none}button{padding:12px 24px;border:0;border-radius:12px;background:#55e6c1;font:inherit;cursor:pointer}</style></head><body><h1>' + escaped + '</h1><p>' + instructions + '</p><p id="status">Pontos: 0</p><canvas width="400" height="400"></canvas><p><button>Iniciar / reiniciar</button></p><script>' + script + '</script></body></html>';
}

