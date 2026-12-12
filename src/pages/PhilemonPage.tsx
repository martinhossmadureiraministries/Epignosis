import { Link } from 'react-router';
import { Card, PageHeader, Pill } from '../components/ui/primitives';

const link = 'inline-flex min-h-10 items-center font-bold underline text-burgundy dark:text-gold';
export default function PhilemonPage() {
  return <div className="space-y-5 min-w-0">
    <PageHeader backTo="/academia" eyebrow="Academia · percurso por texto" title="Ler e traduzir Filemom" subtitle="Os 25 versículos estão disponíveis em revisão, com teoria e prática em cada trecho." right={<Pill tone="gold">Em revisão</Pill>} />
    <Card className="p-4 sm:p-5 space-y-3"><h2 className="font-display text-xl font-bold">Mapa da carta</h2><p className="text-sm text-muted">Leia, relacione as formas com lições da Academia, pratique e traduza livremente. A leitura não conclui lições nem atribui XP.</p>
      <ol className="grid gap-2 text-sm sm:grid-cols-2">
        <li className="rounded-lg border border-gold p-3"><Link className={link} to="/academia/cartas/filemom/inicio">Fm 1:1–7 · Saudação e ação de graças →</Link><p>Disponível em revisão</p></li>
        <li className="rounded-lg border border-gold p-3"><Link className={link} to="/academia/cartas/filemom/apelo">Fm 1:8–16 · O apelo por Onésimo →</Link><p>Disponível em revisão</p></li>
        <li className="rounded-lg border border-gold p-3"><Link className={link} to="/academia/cartas/filemom/despedida">Fm 1:17–25 · Acolhimento e despedida →</Link><p>Disponível em revisão · perguntas abertas</p></li>
        <li className="rounded-lg border border-gold p-3"><Link className={link} to="/academia/cartas/filemom/revisao">Pausa · Desafio de revisão de Filemom →</Link><p>Opcional · prática de sessão</p></li>
      </ol><p className="text-xs text-muted">A carta aborda escravização e assimetria de poder; a tradução não deve apagar esse contexto. A interpretação e o destino de Onésimo exigem cautela.</p>
    </Card>
    <Card className="p-4 sm:p-5 space-y-2"><h2 className="font-display text-xl font-bold">Pausa de consolidação</h2><p className="text-sm">Reveja 3 João ou comece Filemom diretamente. As atividades não duplicam lições, XP ou cartões.</p><Link className={link} to="/academia/cartas/3joao/revisao">Fazer desafio de 3 João →</Link></Card>
  </div>;
}
