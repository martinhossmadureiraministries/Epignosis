# Leitura humana online — Novo Testamento

O leitor está ativado no build normal da aplicação. Em Leitura Contínua, o utilizador pode escolher qualquer livro e capítulo, ler o aviso e ativar voluntariamente um leitor. O elemento de áudio aponta diretamente para o MP3 do capítulo publicado por Eddy Lanz; nenhum MP3 é copiado para o repositório ou para o APK. Requer internet e o servidor externo recebe o pedido do dispositivo, incluindo o endereço IP. O utilizador pode fechar o leitor; ele também pára ao mudar de capítulo, iniciar voz sintética ou sair da página. Ao mudar de capítulo é necessário ativar o leitor novamente; não existe avanço automático.

## Fonte, autorização e limitações

- [Eddy Lanz: SBL Greek New Testament Audio MP3 Files](https://www.lanz.li/index.php/9-overview-article/13-sbl-greek-new-testament-audio-mp3-files) identifica o próprio como leitor, disponibiliza gratuitamente as gravações e indica que seguem o SBLGNT. O catálogo em `src/lib/eddyLanzCatalog.ts` regista as ligações por capítulo da página, cobrindo os 27 livros e 260 capítulos.
- O responsável do projeto informou nesta sessão que tem autorização para integrar as gravações. Os termos específicos dessa autorização não foram fornecidos nem verificados independentemente; antes da publicação, conservar o registo da autorização e confirmar se cobre a reprodução direta na app, eventuais condições de atribuição, acesso ao servidor e o âmbito da distribuição pretendida. A licença do texto SBLGNT não substitui a autorização relativa à gravação.
- A fonte aponta Atos 21 para `05-Acts-21a.mp3`: não foi possível confirmar se cobre o capítulo inteiro. O leitor assinala esta dúvida. As ligações podem mudar e a disponibilidade real dos ficheiros não foi verificada no sandbox.
- A app também usa SBLGNT/MorphGNT, mas não foi feita uma comparação palavra a palavra nem verificada a correspondência da versão. Não há marcação temporal nem sincronização por palavra ou versículo.
- A convenção de pronúncia empregada na gravação não foi confirmada. O [manual do autor](https://www.lanz.li/grnt/basic-nt-greek/Basic-NT-Greek.pdf) apresenta uma convenção vocal próxima do grego moderno, mas não demonstra necessariamente a convenção usada no áudio. Não o classificar como erasmiano sem verificação.
- Dependemos da disponibilidade, regras de acesso, eventual política de hotlinking e infraestrutura da fonte. O leitor mostra erro e ligação à página original se a reprodução falhar. Não envia o texto estudado ao fornecedor.

## Validação e passos antes de publicar

O sandbox tem acesso de rede limitado e **não consegue validar o carregamento real dos MP3 externos**. Os testes automatizados podem simular a resposta de áudio, mas não provam disponibilidade da fonte nem som real no aparelho. O utilizador relatou que a gravação direta de João 1 lhe agrada. Para uma versão distribuível, testar Chrome e Android WebView em dispositivos reais, confirmar termos de acesso e privacidade, disponibilidade de cada MP3, a cobertura de Atos 21 e eventuais diferenças textuais. Alinhar versículos requer trabalho e validação próprios.

A alternativa offline B1 permanece independente e a sua situação de licença permanece documentada em `docs/VOICE_B1.md`.
