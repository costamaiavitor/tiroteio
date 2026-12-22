# Parte NOVE: testes (testador)

Em andamento. O autor está na segunda passada de `p09.js` e `textos/p09.js`: daqui em diante o testador só descreve consertos.

## Para o autor: duas edições que o testador já tinha feito em `p09.js` antes do aviso
Conferir se continuam no arquivo; se a segunda passada partiu de uma cópia anterior, refazer.

1. **`apanha` (baixo)**. O que se via: com pouco colete (ex.: 3 pontos), um golpe forte matava de verdade e abria a tela de morte, em vez de custar só a rodada. Causa: a conta supunha que o colete sempre corta metade do dano, mas `danoJog` corta no máximo o colete que resta.
   - Antes: `p.hp - d * (p.armor > 0 ? .5 : 1) <= 1`
   - Agora: `p.hp - (d - Math.min(p.armor || 0, d * .5)) <= 1`
2. **`arquivos` (médio)**. O que se via: quem lia parte das seis gavetas na chegada e entrava na cidade, ou saía do jogo, recomeçava a contagem do zero. Causa: `lido` e `n` só existiam dentro da tarefa.
   - Antes: `lido = {}; let n = 0;` e `lido[i] = 1; n++; }`
   - Agora: `lido = v.arL ||= {}; let n = Object.keys(lido).length;` e `lido[i] = 1; n++; h.guarda(); }`

As duas passaram em `node --check` e em `historia-textos` (7 de 7). Nenhuma foi provada no navegador ainda.
