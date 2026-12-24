# Roteiros da banca final (individual)

Prontos em 24/12/2026, **ainda não rodados**. Condições: até 3 agentes, limite de 5 horas abaixo de 80% e aviso da orquestração. O chefe confere cada crítico e alto antes de aceitar.

**Alvo comum:** `C:\dev\tiroteio-historia`, branch `modo-historia`, `git diff c5757d1...HEAD -- js index.html historia_config.js`. Dividir por área; o diff inteiro não cabe numa leitura. Só leitura: não editar, não commitar, não abrir sala. Navegador só pela fila `node docs/historia/suites/t.mjs <arquivo>`. Regras do projeto: `ESTADO.md`, `ganchos.md` e §2 do pedido original. Partes já revistas em duas ondas (`1.md` a `12.md`): não repetir achado de lá.
**Saída:** `[CRÍTICO|ALTO|MÉDIO|BAIXO] arquivo:linha: problema`, prova concreta e correção em uma frase. Sem prova, não entra.

## 1. Hacker e saves
Foco: `js/historia/estado.js`, `motor.js` (`carrega` a `recibos`), ganchos do `index.html`.
- Save editado à mão, gigante, com `__proto__`, NaN, HTML no nome ou no lugar salvo: algo quebra o menu ou vira código na página?
- Prêmio pago duas vezes: duas campanhas, duas abas ao mesmo tempo, convidado copiado, apagar e refazer, Nova História+.
- `hist` ou nome da campanha vaza para sala, lobby ou nuvem com `HIST_NUVEM` falso?
- Trocar de conta com a história aberta grava na conta errada?

## 2. Usuário confuso
Foco: menu, campanhas, pausa, pontos salvos, partes UM e ONZE.
- Clicar duas vezes em Começar, Apagar e Copiar; fechar a aba durante o salvamento; cinco campanhas cheias; armazenamento do navegador cheio (hoje `save` falha calado: a pessoa fica sabendo?).
- 320 e 375 px, só teclado, leitor de tela, movimento reduzido.
- Voltar em cada ponto novo da UM (`prologo`, `aquece`, `dia48`) e no ramal errado da `galeria` da ONZE.

## 3. Sênior e testador
Foco: ganchos do `index.html`, `motor.js`, `contexto.js`, testes novos.
- Algum outro modo muda com a história desligada? O código da história carrega sem entrar nela?
- Código morto, duplicado, número fora do `HIST`, comentário que mente.
- Teste que passa sem provar nada (robô pulando o que deveria provar, limite frouxo).
- Escrever no temporário, fora do repositório, um teste que quebre algo, e mostrar a saída.
