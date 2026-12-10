# Lista curta — validação Android 1.4.0

Estado: preparação local; **não foi gerado APK 1.4.0 nesta sessão**, não há validação em dispositivo real nem autorização para publicar sem resolver os pontos de licença. O leitor online usa internet; as funções locais e a voz B1 não precisam dela depois de instaladas.

## Caminho futuro de compilação

A configuração alternativa de serviço externo foi retirada. Quando o proprietário decidir pedir um APK, poderá tornar o repositório público temporariamente e pedir a compilação pelo caminho adequado então disponível. Não há garantia de que a alteração de visibilidade resolva a disponibilidade ou faturação do GitHub Actions: confirmar permissões, quota e o commit escolhido antes de executar. Tornar o repositório público expõe o histórico e os ficheiros aos quais outros poderão ter acesso, copiar ou criar forks; voltar a privado não revoga cópias. Verificar histórico, dados sensíveis, direitos e licenças antes de mudar a visibilidade. A visibilidade não é alterada pela app nem por esta preparação.

Um APK debug é apenas para testes e usa outro application ID; não substitui um release assinado com o certificado original. Nenhum APK é compilado ou publicado automaticamente por esta decisão.

## Antes de compilar e distribuir

1. Resolver as obrigações GPL relativas ao WASM eSpeak B1, incluindo fonte correspondente exata e scripts (`docs/VOICE_B1.md`). Não distribuir B1 enquanto este ponto estiver pendente.
2. O responsável comunicou ter autorização para as gravações de Eddy Lanz. Guardar o respetivo registo e confirmar o âmbito, atribuição, acesso direto ao servidor e distribuição (`docs/AUDIO_HUMANO_PILOTO.md`).
3. Regularizar GitHub Actions. O run de CI `48065926866` é de outro commit; um re-run não incluirá estas alterações locais. Primeiro integrar o código aprovado e depois executar um build de teste do commit pretendido, sem publicar automaticamente.
4. Não criar chave nova: usar o certificado anterior SHA-256 `76:07:4C:FE:33:FA:50:83:3D:91:2B:C6:3F:09:20:9E:26:D5:0B:53:B2:47:24:91:D2:73:A7:BB:47:05:AB:3D`. O workflow preparado verifica o certificado de cada APK e do AAB. Conferir também application ID `ao.martinhossmadureira.epignosiskoine`, `versionName` 1.4.0, versionCode e integridade SHA-256 do ficheiro.
5. Acesso aos secrets GitHub não pôde ser confirmado nesta sessão (API devolveu 403); testar no workflow aprovado sem expor segredos.

## No telemóvel

1. Na 1.3.1, exportar um backup, confirmar que o ficheiro foi guardado fora da app e anotar progresso e cartões. Não desinstalar a app para forçar a atualização.
2. Instalar o APK **release assinado pelo certificado anterior** por cima da 1.3.1; o debug usa application ID diferente e não valida o percurso de atualização. Confirmar que o Android aceita a atualização, que a versão é 1.4.0 e que progresso, cartões e notas persistem.
3. Abrir algumas lições GR102, ler capítulos, usar o léxico e restaurar um backup de teste conforme `docs/GUIA_TESTE_LICOES.md`.
4. Sem internet: abrir a app e ouvir palavras, versículos e um texto mais longo com B1. Verificar qualidade, falhas, interrupção ao iniciar outra leitura, rotação e regresso da app em segundo plano. A pronúncia de θ/φ/χ não corresponde à convenção ensinada; validar auditivamente com especialista.
5. Com internet: em Leitura Contínua, ativar o áudio humano em João 1 e noutros livros; verificar som, pausa, mudança de capítulo e paragem ao iniciar voz da app. Não devem surgir pedidos até o utilizador escolher ouvir. Desligar a rede e verificar a mensagem de erro e o regresso à voz offline.
6. Verificar, em especial, Atos 21 (a fonte indica ficheiro `21a`) e recolher eventuais ligações quebradas; não presumir que todos os ficheiros estejam completos.
7. Repetir pelo menos num Android recente e num dispositivo mais antigo suportado, quando possível. Registar modelo, versão Android/WebView, variante do APK, rede e resultado. Só após aprovação, publicar a versão efetivamente testada.
