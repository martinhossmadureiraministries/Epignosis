import { Link } from 'react-router';
import { Card, PageHeader, Pill } from '../components/ui/primitives';

const link = 'inline-flex min-h-10 items-center font-bold underline text-burgundy dark:text-gold';
export default function FirstJohnPage() {
  return <div className="space-y-5 min-w-0">
    <PageHeader backTo="/academia" eyebrow="Academia · percurso por texto" title="Ler e traduzir 1 João" subtitle="Disponíveis em revisão: capítulo 1 e 2:1–11; o restante está planeado." right={<Pill tone="gold">Em revisão</Pill>} />
    <Card className="p-4 sm:p-5 space-y-3"><h2 className="font-display text-xl font-bold">Mapa da carta</h2><p className="text-sm text-muted">O percurso partilha as lições por assunto e os seus registos na Academia. A leitura e os rascunhos não concluem lições nem atribuem XP.</p>
      <ol className="grid gap-2 text-sm sm:grid-cols-2">
        <li className="rounded-lg border border-gold p-3"><Link className={link} to="/academia/cartas/1joao/inicio">1 Jo 1:1–4 · Vida e comunhão →</Link><p>Disponível em revisão</p></li>
        <li className="rounded-lg border border-gold p-3"><Link className={link} to="/academia/cartas/1joao/luz">1 Jo 1:5–7 · A mensagem e a luz →</Link><p>Disponível em revisão</p></li>
        <li className="rounded-lg border border-gold p-3"><Link className={link} to="/academia/cartas/1joao/confissao">1 Jo 1:8–10 · Verdade e confissão →</Link><p>Disponível em revisão</p></li>
        <li className="rounded-lg border border-gold p-3"><Link className={link} to="/academia/cartas/1joao/revisao1">Pausa · Desafio de revisão do capítulo 1 →</Link><p>Opcional · prática de sessão</p></li>
        <li className="rounded-lg border border-gold p-3"><Link className={link} to="/academia/cartas/1joao/conhecer">1 Jo 2:1–6 · Conhecer e permanecer →</Link><p>Disponível em revisão</p></li>
        <li className="rounded-lg border border-gold p-3"><Link className={link} to="/academia/cartas/1joao/mandamento">1 Jo 2:7–11 · Mandamento e luz →</Link><p>Disponível em revisão</p></li>
        <li className="rounded-lg border border-line p-3 text-muted">1 Jo 2:12–29 · Planeado</li>
        {[3, 4, 5].map(chapter => <li key={chapter} className="rounded-lg border border-line p-3 text-muted">Capítulo {chapter} · Planeado</li>)}
      </ol>
    </Card>
    <Card className="p-4 sm:p-5 space-y-2"><h2 className="font-display text-xl font-bold">De 2 João para 1 João</h2><p className="text-sm">A verdade, o amor, a comunhão e a linguagem de andar reaparecem em contextos distintos. Compare as cartas sem pressupor que cada expressão tenha a mesma função.</p><Link className={link} to="/academia/cartas/2joao">Rever 2 João →</Link></Card>
  </div>;
}
