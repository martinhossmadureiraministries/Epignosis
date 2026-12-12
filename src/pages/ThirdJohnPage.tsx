import { Link } from 'react-router';
import { Card, PageHeader, Pill } from '../components/ui/primitives';

const link = 'inline-flex min-h-10 items-center font-bold underline text-burgundy dark:text-gold';
export default function ThirdJohnPage() {
  return <div className="space-y-5 min-w-0">
    <PageHeader backTo="/academia" eyebrow="Academia · percurso por texto" title="Ler e traduzir 3 João" subtitle="Os 15 versículos desta edição estão disponíveis em revisão." right={<Pill tone="gold">Em revisão</Pill>} />
    <Card className="p-4 sm:p-5 space-y-3"><h2 className="font-display text-xl font-bold">Mapa da carta</h2><p className="text-sm text-muted">Leia os trechos, pratique e guarde traduções abertas. As lições são as mesmas da Academia; a leitura não atribui XP nem conclui lições.</p>
      <ol className="grid gap-2 text-sm sm:grid-cols-2">
        <li className="rounded-lg border border-gold p-3"><Link className={link} to="/academia/cartas/3joao/inicio">3 Jo 1:1–4 · Saudação e verdade →</Link><p>Disponível em revisão</p></li>
        <li className="rounded-lg border border-gold p-3"><Link className={link} to="/academia/cartas/3joao/hospitalidade">3 Jo 1:5–8 · Hospitalidade e cooperação →</Link><p>Disponível em revisão</p></li>
        <li className="rounded-lg border border-gold p-3"><Link className={link} to="/academia/cartas/3joao/despedida">3 Jo 1:9–15 · Exemplos e despedida →</Link><p>Disponível em revisão · perguntas abertas para rever a carta</p></li>
        <li className="rounded-lg border border-gold p-3"><Link className={link} to="/academia/cartas/3joao/revisao">Pausa · Desafio de revisão de 3 João →</Link><p>Opcional · prática de sessão</p></li>
      </ol><p className="text-xs text-muted">A divisão dos versículos finais varia entre edições. Texto e interpretações aguardam revisão filológica.</p>
    </Card>
    <Card className="p-4 sm:p-5 space-y-2"><h2 className="font-display text-xl font-bold">Entre as cartas</h2><p className="text-sm">Compare verdade, amor e hospitalidade em cada carta, atendendo a destinatários e contextos diferentes.</p><div className="flex flex-wrap gap-x-5"><Link className={link} to="/academia/cartas/1joao/revisao6">Rever 1 João 5 →</Link><Link className={link} to="/academia/cartas/2joao">Rever 2 João →</Link></div></Card>
  </div>;
}
