# APK de teste Android

Este roteiro destina-se a um teste pessoal, não a uma release de produção. O workflow `.github/workflows/android-debug.yml` valida a aplicação, sincroniza o bundle e o corpus SQLite e tenta criar um único APK universal **debug**, assinado automaticamente pelo SDK de CI. O workflow é manual (`workflow_dispatch`) e é também acionado quando o próprio ficheiro muda numa branch `arena/**`. Não cria tag, GitHub Release, AAB nem usa os segredos de assinatura de produção. O artefacto tem retenção de três dias e pode ser descarregado na página da execução por quem tiver acesso. Confirme o acesso antes de partilhar: este repositório estava público quando o fluxo foi preparado.

Uma execução só conta como bem-sucedida após o GitHub apresentar sucesso e o APK ser efetivamente descarregado e verificado; a existência deste roteiro não prova que a compilação ocorreu. A CI anterior falhou antes de iniciar devido à faturação/limite de despesas da conta. Se o problema persistir, resolver em GitHub → Settings → Billing and plans; não guardar nem pedir credenciais aqui.

## Quando o APK estiver disponível

1. Exporte primeiro um backup da instalação atual e guarde-o fora do telefone. Confirme que sabe como restaurá-lo.
2. Transfira `Epignosis-Koine-teste-debug.apk` e verifique `SHA256SUMS.txt`. O Android pode exigir autorização para instalar da origem escolhida: aceite apenas para um ficheiro que reconheça e pode revogar a autorização depois.
3. O debug usa o identificador `ao.martinhossmadureira.epignosiskoine.debug`, diferente do pacote de produção. É uma instalação separada, **não é uma atualização in-place** e não copia automaticamente dados ou rascunhos da app de produção. A assinatura é de depuração e não deve ser usada como assinatura de distribuição. Mesmo instalações debug anteriores podem ter assinatura diferente e impedir atualização; não desinstale sem antes guardar os respetivos dados.
4. Requer Android 7.0 (API 24) ou superior. Teste abertura, apresentação, leitor e consulta do corpus sem rede, áudio do dispositivo, lições, cartas, jogos, rascunhos, exportação e restauro. Alguns serviços, vozes e permissões dependem do aparelho. Anote modelo, versão Android, passos e mensagem de erro; não envie dados privados.

Para release assinada, use a pipeline própria e uma chave de produção guardada fora do Git; permissões, licenças, procedência dos dados e assinatura devem ser verificadas antes de qualquer distribuição. Os testes web não comprovam o comportamento Android nativo.
