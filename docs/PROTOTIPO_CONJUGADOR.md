# Protótipo de conjugador de verbos

## Escopo e estado

A **Oficina de Verbos** inclui um protótipo local com onze lemas: λύω (G3089), ἀγαπάω (G25), λαμβάνω (G2983), εἰμί (G1510), ἔρχομαι (G2064), ἔχω (G2192), πιστεύω (G4100), λέγω (G3004), ποιέω (G4160), μένω (G3306) e γίνομαι (G1096). Uma lista de inclusão escolhe 36 combinações finitas de tempo/voz/modo e seis pessoas em cada uma. Os 261 pares de grafia e pessoa incluem variantes de uma mesma célula; não representam formas distintas necessariamente atestadas. A seleção não declara qualquer paradigma completo, universal ou validado. O aluno compara formas de referência (não uma lista completa de partes principais), pratica sem alterar progresso e pode abrir a Academia.

Cada resultado é marcado como **gerado pelo motor** ou **exceção lexical do motor**; ambos são hipóteses em revisão especializada. Não se assume que ausência de célula ou recorte denote impossibilidade. As respostas são comparadas apenas com as variantes deste protótipo, sem declarar errada qualquer alternativa externa. A escolha de recortes é uma proteção contra sobregeração, não uma verificação académica. Por exemplo, a versão testada do motor gera ἔρχω se for pedido o presente ativo de ἔρχομαι; esta combinação não está incluída no protótipo. Também gera presente e aoristo ativos para γίνομαι se forem pedidos; tais recortes não foram incluídos. Os quadros ainda precisam de revisão especializada, incluindo registo, dialeto, acento, ν móvel, variantes, formas médias e passivas, e a propriedade do verbo selecionado.

A comparação opcional com o corpus é separada do paradigma: exige a mesma associação Strong, grafia NFC sem distinguir maiúsculas/minúsculas e etiqueta completa de tempo, voz, modo, pessoa e número. Mostra a referência de um exemplo quando há correspondência. A falta de correspondência não prova inexistência: há formas ausentes do NT, grafias/acento contextuais diferentes e etiquetas morfológicas distintas. Em particular, não confundimos etiquetas médias e passivas só porque podem partilhar a mesma grafia.

A exposição GR201 1.3 foi ampliada com μένω em Jo 15:10; as exposições 1.6 e 1.9 incluem γίνομαι em Mc 2:21 e Jo 1:14. As lições GR201 1.1–1.9 oferecem uma aplicação orientada do recorte e acesso à oficina, sem adicionar lições alegadamente validadas ou alterar os seus oito blocos, avaliações, XP, SM-2 ou competências. Estes conteúdos e as ligações didáticas permanecem em revisão especializada.

## Fontes, atribuição e limites legais

- Ficheiro derivado `src/data/verb/conjugationPilot.json`: gerado com **greek-inflexion-eee 3.2.1**, léxico `morphgnt`; projeto [EEE-project/greek-inflexion-eee](https://github.com/EEE-project/greek-inflexion-eee), derivado de [James Tauber e colaboradores / greek-inflexion](https://github.com/jtauber/greek-inflexion). O código do motor indica licença MIT; o aviso integral consta de `docs/licenses/greek-inflexion-eee-MIT.txt`. O motor usa também `greek-accentuation`, `inflexion` e `PyYAML` na etapa de geração; não são incluídos como código Python na app.
- O léxico `morphgnt` é construído a partir de análises MorphGNT; tratamos os dados derivados de forma conservadora como **CC BY-SA 3.0**, com atribuição ao [MorphGNT](https://github.com/morphgnt/sblgnt). A comparação usa o corpus SBLGNT/MorphGNT já distribuído pela aplicação, com as atribuições e condições registadas no README. Verificar as condições e a compatibilidade de distribuição dos dados derivados antes de um lançamento; a licença MIT do código não é automaticamente licença dos dados.
- Não foi importado Wiktionary, LXX, corpora patrísticos nem os léxicos dos manuais comerciais. Não se utiliza um serviço remoto para gerar as formas no dispositivo.

## Reprodução e auditoria

Com Python **3.12 ou superior** (requisito declarado pelo motor):

```sh
python3 -m venv .venv
.venv/bin/pip install -r scripts/requirements-verb-pilot.txt
.venv/bin/python scripts/build-verb-pilot.py
```

O script fixa as versões das quatro dependências e falha se divergem. A distribuição PyPI `greek_inflexion_eee-3.2.1-py3-none-any.whl` usada no ensaio tem SHA-256 `cb0007cfb59c994cf144962c6ac14a896dba7466411e27fbde9f9507dd852384`; verificar a proveniência e os hashes das restantes dependências antes de um processo de release. O script limita lemas e combinações explicitamente, usa a tag do motor para ν móvel em AAI 3.ª singular, expande `(ν)` nas duas grafias e normaliza NFC. Alterar essa lista requer nova avaliação, não apenas ampliar automaticamente o inventário.

A geração inicial foi feita em Python 3.11.2, não suportado pelo motor. Posteriormente, reproduziu-se o mesmo ficheiro com **CPython 3.12.12** no sandbox, compilado do código-fonte do tag `v3.12.12` do repositório CPython; não foi verificada independentemente uma assinatura da origem do compilador. As quatro wheels Linux x86_64 foram descarregadas do PyPI e verificadas pelo pip com os SHA-256 registados em `scripts/requirements-verb-pilot-linux-py312.lock`; foram extraídas num diretório temporário e carregadas pelo Python 3.12 (PyYAML com LibYAML). Ambas as gerações iniciais produziram o SHA-256 `3aa35a7840afd32ec4881c1a998025302d9b3c5f6a308f3ab3292e4599150edf` para cinco verbos. A expansão para nove verbos foi gerada e reproduzida em CPython 3.12.12, com SHA-256 `ecd45bb34a921ce72417678ea838f7eb26b9f598dcf622e68b1bcca84921f314`; os cinco registos anteriores foram preservados. A expansão para dez verbos foi gerada em CPython 3.12.12, preservando os nove registos anteriores; o SHA-256 é `6a56c0e4b9d6d2e1f73793c7b12f6c377b8af364d6289d0329355f24d1aa7c31`. A expansão para onze verbos preserva os dez registos anteriores, foi gerada em CPython 3.12.12 e tem SHA-256 `7c3b772ad9d6d7c422e8204028872fc06d5b551f6c4299e694d35758387a6ca8`. Isto demonstra reprodução neste ambiente, não valida a qualidade filológica ou a licença dos dados.

Para Linux x86_64 e CPython 3.12, a instalação com hashes e comparação não destrutiva podem ser executadas assim:

```sh
python3.12 -m venv .venv
.venv/bin/pip install --require-hashes --only-binary=:all: -r scripts/requirements-verb-pilot-linux-py312.lock
.venv/bin/python scripts/build-verb-pilot.py --check
```

O lock limita-se às wheels especificadas, pelo que outras plataformas requerem hashes e testes próprios. `--check` não altera o JSON e falha se o resultado divergir; a execução sem `--check` escreve o ficheiro. Testes automáticos cobrem as ligações, os limites do recorte, variantes e a comparação estrita com ocorrências do corpus, mas não substituem revisão filológica. O ficheiro está incluído na aplicação; não há download em tempo de execução para o quadro piloto. O carregamento do corpus para comparação é opcional. O empacotamento e funcionamento offline Android ainda não foram testados em dispositivo.

## Auditoria independente do recorte

`npm run --silent verb:audit` produz o relatório determinístico `docs/AUDITORIA_CONJUGADOR.md` a partir do JSON do piloto e do corpus local. Compara **em ambos os sentidos** pares distintos de grafia e etiqueta, incluindo pessoas: formas geradas com correspondência no NT e formas observadas que aparecem no recorte gerado. Os dados de cada Strong, voz e pessoa permanecem separados. Diferenças de acento, variantes ou associação lexical podem explicar divergências; não se trata de um teste de exatidão da gramática e não prova impossibilidade. O relatório apresenta exemplos limitados e requer exame especializado antes de alterar um paradigma.

Para reproduzir o relatório sem o modificar: `npm run --silent verb:audit | cmp - docs/AUDITORIA_CONJUGADOR.md`. Para o atualizar após mudança de dados: `npm run --silent verb:audit > docs/AUDITORIA_CONJUGADOR.md` e rever a diferença.
