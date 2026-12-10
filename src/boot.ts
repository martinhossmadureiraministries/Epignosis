/** Pequeno ponto de entrada: permite que o HTML continue responsivo enquanto o módulo principal carrega. */
void import('./main').catch((error: unknown) => {
  const report = (window as unknown as { __EK_REPORT_BOOT_FAILURE__?: (error: unknown) => void }).__EK_REPORT_BOOT_FAILURE__;
  if (report) report(error);
  else console.error('Não foi possível carregar a aplicação.', error);
});
