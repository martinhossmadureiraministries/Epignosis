// Relatório determinístico em stdout; não modifica corpus, paradigmas nem progresso.
import corpus from '../src/data/generated/ntCompactCorpus.json' with { type: 'json' };
import { CONJUGATION_PILOT } from '../src/lib/conjugationPilot';
import { auditPilotCorpus } from '../src/lib/conjugationAudit';
import type { CompactVerse } from '../src/lib/declension';

const rows = auditPilotCorpus(CONJUGATION_PILOT.verbs, corpus as unknown as CompactVerse[]);
const sum = (f: (typeof rows)[number], field: 'generatedVariants' | 'generatedMatched' | 'observedVariants' | 'observedMatched') => f[field];
console.log('# Auditoria do conjugador piloto\n');
console.log('Comparação exata por Strong, grafia NFC (sem distinção de maiúsculas/minúsculas), tempo, voz, modo, pessoa e número no SBLGNT/MorphGNT.');
console.log('São pares distintos de grafia e etiqueta, não contagens de ocorrências. Uma correspondência textual não é validação filológica; a sua ausência não demonstra erro ou impossibilidade.');
console.log('As formas no corpus podem ter outras variantes e análises fora deste recorte. Dados e paradigmas mantêm-se em revisão.\n');
console.log('| Verbo | Etiqueta | Geradas com correspondência | Observadas cobertas | Pessoas geradas / observadas |');
console.log('| --- | --- | ---: | ---: | ---: |');
for (const row of rows) console.log(`| ${row.lemma} (${row.strongs}) | ${row.group} | ${row.generatedMatched}/${row.generatedVariants} | ${row.observedMatched}/${row.observedVariants} | ${row.generatedCells}/6 · ${row.observedCells}/6 |`);
console.log(`| **Total** | **${rows.length} recortes** | **${rows.reduce((n,r) => n + sum(r,'generatedMatched'),0)}/${rows.reduce((n,r) => n + sum(r,'generatedVariants'),0)}** | **${rows.reduce((n,r) => n + sum(r,'observedMatched'),0)}/${rows.reduce((n,r) => n + sum(r,'observedVariants'),0)}** | — |`);
console.log('\n## Exemplos sem correspondência exata\n');
for (const row of rows) {
  if (row.unmatchedGenerated.length || row.unmatchedObserved.length) {
    console.log(`- **${row.lemma} ${row.group}** · geradas não encontradas: ${row.unmatchedGenerated.slice(0, 2).join('; ') || 'nenhuma'} · observadas não geradas: ${row.unmatchedObserved.slice(0, 2).join('; ') || 'nenhuma'}.`);
  }
}
console.log('\nAmostras limitadas a duas por categoria. A ausência ou divergência exige investigação de acento, variantes, associação Strong, regras e fontes; não resolve a validade da forma.');
