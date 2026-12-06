# Arquivo Firebase (legado AI Studio)

Estes ficheiros pertenciam à primeira versão PWA do Koiné Studio (gerada no Google AI Studio).
Na **v1.0.0 local-first** do **Epignósis Koiné**, o Firebase foi retirado do caminho de execução:
não há chamadas de rede no arranque, nem `signInWithPopup` (incompatível com WebView Android).

O progresso passa a viver localmente (Dexie/IndexedDB v3 + `@capacitor/preferences`) com
exportação/importação de backup `.json`. A especificação de segurança e as regras ficam aqui
preservadas como referência histórica; a sincronização em nuvem futura será desenhada sobre
a camada `ProgressRepository` (candidato: Supabase `Projeto Epignósis Portal`).
