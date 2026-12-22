# Proposta para o `firestore.rules`: guardar a história na nuvem

**Nada disto está publicado.** Quem publica é o Vitor, pelo console do Firebase. O arquivo `firestore.rules` da branch não foi mudado e a constante `HIST_NUVEM` (`index.html`) continua `false`: o progresso da história fica no aparelho.

**Ordem obrigatória:** primeiro publicar a regra, depois trocar `HIST_NUVEM` para `true`. Na ordem contrária a nuvem recusa a gravação inteira, e o jogador perde também XP, caixas e skins.

## 1. Função nova, junto de `mapaArmasOk`

```
// hist: progresso do modo história (js/historia/estado.js, histNovo). O cliente limpa tudo de novo ao ler (histLimpa).
function histOk(h) {
  return h is map
    && h.keys().hasOnly(['v', 'criado', 'nome', 'sexo', 'av', 'cores', 'dificuldade', 'parte', 'vencidas', 'recorde', 'checkpoint', 'cpAto', 'mortesCp',
      'escolha', 'aldeoes', 'maoAbenhata', 'corujaViva', 'marretaLivre', 'vespaLivre', 'casos', 'resolvidos', 'cartoes', 'fitas', 'pistas', 'falas',
      'vistas', 'medalhas', 'pago', 'deducao', 'tentativas', 'kdTeste', 'testeAberto', 'nivelTeste', 'pisoTeste', 'bonusTeste', 'desempenho',
      'trajes', 'ngPlus', 'tempo', 'visto', 'livre', 'conforto'])
    && h.keys().hasAll(['v', 'parte', 'vencidas', 'recorde'])
    && h.v == 1
    && inteiro(h.recorde) && h.recorde <= 12 && inteiro(h.vencidas) && h.vencidas <= h.recorde
    && h.parte is int && h.parte >= 1 && h.parte <= 12
    && h.get('nome', '').size() <= 16
    && h.get('av', '').size() <= 240 && h.get('av', '').matches('^[a-z0-9.+]*$')
    && h.get('escolha', '') in ['', 'A', 'B', 'C']
    && h.get('cartoes', '').matches('^A?B?C?D?E?F?G?H?$')
    && h.get('resolvidos', []).size() <= 60 && h.get('fitas', []).size() <= 8 && h.get('pistas', []).size() <= 300
    && h.get('falas', []).size() <= 4000 && h.get('vistas', []).size() <= 200 && h.get('trajes', []).size() <= 40 && h.get('deducao', []).size() <= 12
    && h.get('casos', {}).size() <= 40 && h.get('medalhas', {}).size() <= 40 && h.get('pago', {}).size() <= 80 && h.get('tempo', {}).size() <= 400;
}
```

## 2. Em `formaOk`

- pôr `'hist'` na lista de `hasOnly`;
- somar a linha `&& (!('hist' in d()) || histOk(d().hist))`.

## 3. Em `saltoOk` (o progresso só avança)

```
&& (!('hist' in antes()) || ('hist' in d() && d().hist.recorde >= antes().hist.recorde ))
```

Sem teto de avanço: quem vence duas partes sem internet seria recusado para sempre, junto com XP e caixas. Quem avança é `recorde`: "Recomeçar a partir da Parte N" baixa `vencidas` de propósito, e uma regra sobre `vencidas` recusaria essa gravação inteira. Na criação da conta, `hist` pode trazer o que o convidado já jogou.

## 4. O que conferir antes de publicar

- **Não testei esta regra no emulador do Firebase**: ele não está instalado, e dependência nova precisa do ok do Caio. Testar no Playground do console: gravar com e sem `hist`, com uma chave a mais, com `recorde` caindo e subindo 2, e com `vencidas` caindo depois de um recomeço.
- **Falta no jogo antes de ligar** (achado da revisão): `profOnUser` hoje joga fora o `hist` que vem da nuvem. Sem juntar nuvem e aparelho (maior `recorde`, união de `pago`, medalhas, cartões e fitas, checkpoint mais recente), um segundo aparelho com `recorde` menor teria toda gravação recusada.
- **Falta também**: mandar sempre o resultado do `histLimpa`, porque a regra exige `v`, `parte`, `vencidas` e `recorde`, e o `{ livre: true }` das contas antigas não tem.
- O jogo grava com `merge`: chaves apagadas de um mapa (por exemplo `casos`) continuam na nuvem. Antes de ligar, `profSave` precisa gravar o `hist` inteiro no lugar do antigo (`mergeFields`).
- `falas` é a lista mais comprida (até 4000 ids). O documento tem teto de 1 MB; no pior caso, `falas` ocupa perto de 200 KB.
- A regra só confere forma e avanço. Quem editar o próprio aparelho consegue adiantar a própria história; isso não dá vantagem nos outros modos além do que cada parte paga, uma vez só.
