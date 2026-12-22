# Parte DEZ: testador (jogador sem robô)

Situação: **provas no navegador ainda na fila**; nada abaixo foi jogado, só lido no código.

## Consertos para o autor (segunda passada)
**Atenção:** antes do aviso de parar, o testador já tinha gravado os quatro consertos abaixo em `partes/p10.js` e `textos/p10.js`. Confira se continuam no arquivo; se a sua versão partiu de uma cópia anterior, refaça-os.

1. **Alto (trava até recarregar o checkpoint)**, `menino`, `v.m < 2`: a porta da frente abre para os médicos entrarem. Quem sai por ela fica trancado do lado de fora quando `frente.fecha()` roda, e "Volte para a cama" fica impossível (a dos fundos também está fechada). Conserto: antes desse `frente.fecha()`, `yield h.ate(() => h.pos.x > 18.9);`.
2. **Médio**, `aperto` com "Sem pressa": o aviso diz "ou não faça nada, para recusar", mas nesse modo o prazo não existe e nada acontece. Conserto: com `h.hist.conforto.semPressa`, usar o cartão `p10.ap.como2` ("Segure {tecla:use} para apertar a mão dele. Para recusar, comece a segurar e solte antes do fim. Ele espera."), por 60 s.
3. **Médio**, `aperto` com "segurar vira alternar": um toque a mais em usar, ao fechar a última fala, liga a tecla por 12 s e aperta a mão sozinho em 2,4 s. Conserto: no laço, `if (t < .6) h.M.liga.use = 0;` antes de ler a tecla.
4. **Baixo**, `volta` e `cerco` retomados do checkpoint: Abenhata e aliados nascem numa distância fixa do Dan, que pode cair dentro de uma parede. Conserto: `aoLado(h, dx, dz)`, que gira a posição até achar chão livre e à vista (`h.livre` + `h.ve`), ou usa a do Dan.
