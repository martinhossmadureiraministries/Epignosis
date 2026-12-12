import { Link } from 'react-router';
import { Card, PageHeader, Pill } from '../components/ui/primitives';

export default function SecondPeterPage() {
  return <div className="space-y-5"><PageHeader backTo="/academia" eyebrow="Academia · percurso por texto" title="Ler e traduzir 2 Pedro" subtitle="Leia 2 Pedro 1:1–21, articulando leitura, análise e tradução. Os capítulos seguintes ainda não estão preparados." right={<Pill tone="gold">Em revisão</Pill>} />
    <Card className="p-4 sm:p-5 space-y-3"><h2 className="font-display text-2xl font-bold">Primeiro trecho · 1:1–4</h2><p className="text-sm">Leia a saudação e as promessas, compare formas com Judas e exercite a tradução sem avaliação automática. Texto e interpretações exigem revisão filológica.</p><Link className="inline-flex min-h-11 items-center font-bold underline text-burgundy dark:text-gold" to="/academia/cartas/2pedro/inicio">Abrir 2 Pedro 1:1–4 →</Link></Card>
    <Card className="p-4 sm:p-5 space-y-3"><h2 className="font-display text-2xl font-bold">Segundo trecho · 1:5–11</h2><p className="text-sm">Acompanhe a sequência de virtudes, distinga imperativo, particípio e futuro passivo; guarde um rascunho separado.</p><Link className="inline-flex min-h-11 items-center font-bold underline text-burgundy dark:text-gold" to="/academia/cartas/2pedro/crescimento">Abrir 2 Pedro 1:5–11 →</Link></Card>
    <Card className="p-4 sm:p-5 space-y-3"><h2 className="font-display text-2xl font-bold">Terceiro trecho · 1:12–21</h2><p className="text-sm">Leia o testemunho, a recordação e a palavra profética; estude voz, concordância e tradução com outro rascunho independente.</p><Link className="inline-flex min-h-11 items-center font-bold underline text-burgundy dark:text-gold" to="/academia/cartas/2pedro/testemunho">Abrir 2 Pedro 1:12–21 →</Link></Card>
    <p className="text-sm text-muted">A carta completa ainda não tem percurso guiado. O capítulo integral está disponível no leitor do NT.</p><Link className="inline-flex min-h-11 items-center font-bold underline text-burgundy dark:text-gold" to="/leitura?verso=2PE.1.1">Abrir capítulo no leitor →</Link>
  </div>;
}
