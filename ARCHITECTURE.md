# Arquitetura

Aplicação web HTML/CSS/JavaScript. index.html é a entrada; style.css trata apresentação; app.js integra a interface; engine.js contém a simulação; data.js contém dados; narrative.js trata narrativa; scenes.js e visuals.js tratam apresentação visual. assets contém recursos. build.py gera a distribuição standalone. Consulte o código para contratos específicos.

Testes existentes: test.js, test-smoke.js, test-battles.js, test-bonds.js, test-connected.js, test-ecology.js, test-growth.js, test-league.js, test-narrative.js, test-visuals.js, test-world.js e test-browser-v21.py. Validar requisitos e execução antes de cada entrega.

## V2.2

pacing.js agrupa índices sem editar eventos. O módulo app.js usa o último evento revelado como cursor e limita as cenas exibidas a esse ponto, inclusive ao mudar o ritmo. O plano é recriado ao gerar, carregar ou trocar de modo.

## V2.3

bonds.js depende de data.js e é carregado antes de engine.js. Os retratos históricos guardam o nível e a estrela por evento. A simulação usa sorteio próprio para a revisão de equipe. A seed original permanece estável. O campo legacy mantém regras anteriores de escalação e decisões em salvamentos importados. Os campos visíveis de nascimento em app.js convertem DD/MM/AAAA para ISO antes da simulação.

## V2.3.1

O campo gold registra o titular por simulação. O nível visível é copiado em cada evento. A marca edition 231 diferencia os novos salvamentos. O modo classic23 reproduz as decisões antigas mantendo a exibição de ouro único. test-gold.js compara os eventos e estados de equipe em 100 perfis individuais e cinco duplas com o motor anterior.
