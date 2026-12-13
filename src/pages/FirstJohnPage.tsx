import { Link } from 'react-router';
import { Card, PageHeader, Pill } from '../components/ui/primitives';

const link = 'inline-flex min-h-10 items-center font-bold underline text-burgundy dark:text-gold';
export default function FirstJohnPage() {
  return <div className="space-y-5 min-w-0">
    <PageHeader backTo="/academia" eyebrow="Academia · percurso por texto" title="Ler e traduzir 1 João" subtitle="Carta completa disponível em revisão: capítulos 1–5." right={<Pill tone="gold">Em revisão</Pill>} />
    <Card className="p-4 sm:p-5 space-y-3"><h2 className="font-display text-xl font-bold">Mapa da carta</h2><p className="text-sm text-muted">O percurso partilha as lições por assunto e os seus registos na Academia. A leitura e os rascunhos não concluem lições nem atribuem XP.</p>
      <ol className="grid gap-2 text-sm sm:grid-cols-2">
        <li className="rounded-lg border border-gold p-3"><Link className={link} to="/academia/cartas/1joao/inicio">1 Jo 1:1–4 · Vida e comunhão →</Link><p>Disponível em revisão</p></li>
        <li className="rounded-lg border border-gold p-3"><Link className={link} to="/academia/cartas/1joao/luz">1 Jo 1:5–7 · A mensagem e a luz →</Link><p>Disponível em revisão</p></li>
        <li className="rounded-lg border border-gold p-3"><Link className={link} to="/academia/cartas/1joao/confissao">1 Jo 1:8–10 · Verdade e confissão →</Link><p>Disponível em revisão</p></li>
        <li className="rounded-lg border border-gold p-3"><Link className={link} to="/academia/cartas/1joao/revisao1">Pausa · Desafio de revisão do capítulo 1 →</Link><p>Opcional · prática de sessão</p></li>
        <li className="rounded-lg border border-gold p-3"><Link className={link} to="/academia/cartas/1joao/conhecer">1 Jo 2:1–6 · Conhecer e permanecer →</Link><p>Disponível em revisão</p></li>
        <li className="rounded-lg border border-gold p-3"><Link className={link} to="/academia/cartas/1joao/mandamento">1 Jo 2:7–11 · Mandamento e luz →</Link><p>Disponível em revisão</p></li>
        <li className="rounded-lg border border-gold p-3"><Link className={link} to="/academia/cartas/1joao/revisao2">Pausa · Desafio de revisão de 1 Jo 2:1–11 →</Link><p>Opcional · prática de sessão</p></li>
        <li className="rounded-lg border border-gold p-3"><Link className={link} to="/academia/cartas/1joao/mundo">1 Jo 2:12–17 · Palavra, mundo e permanência →</Link><p>Disponível em revisão</p></li>
        <li className="rounded-lg border border-gold p-3"><Link className={link} to="/academia/cartas/1joao/testemunho">1 Jo 2:18–23 · Verdade e confissão →</Link><p>Disponível em revisão</p></li>
        <li className="rounded-lg border border-gold p-3"><Link className={link} to="/academia/cartas/1joao/permanecer">1 Jo 2:24–29 · Permanecer no que foi ouvido →</Link><p>Disponível em revisão</p></li>
        <li className="rounded-lg border border-gold p-3"><Link className={link} to="/academia/cartas/1joao/revisao3">Pausa · Desafio de revisão de 1 Jo 2:12–29 →</Link><p>Opcional · prática de sessão</p></li>
        <li className="rounded-lg border border-gold p-3"><Link className={link} to="/academia/cartas/1joao/filhos">1 Jo 3:1–3 · Filhos e esperança →</Link><p>Disponível em revisão</p></li>
        <li className="rounded-lg border border-gold p-3"><Link className={link} to="/academia/cartas/1joao/justica">1 Jo 3:4–10 · Pecado e justiça →</Link><p>Disponível em revisão</p></li>
        <li className="rounded-lg border border-gold p-3"><Link className={link} to="/academia/cartas/1joao/amor">1 Jo 3:11–18 · Amar em ação e verdade →</Link><p>Disponível em revisão</p></li>
        <li className="rounded-lg border border-gold p-3"><Link className={link} to="/academia/cartas/1joao/confianca">1 Jo 3:19–24 · Coração, confiança e mandamento →</Link><p>Disponível em revisão</p></li>
        <li className="rounded-lg border border-gold p-3"><Link className={link} to="/academia/cartas/1joao/revisao4">Pausa · Desafio de revisão de 1 Jo 3 →</Link><p>Opcional · prática de sessão</p></li>
        <li className="rounded-lg border border-gold p-3"><Link className={link} to="/academia/cartas/1joao/espiritos">1 Jo 4:1–6 · Discernir e confessar →</Link><p>Disponível em revisão</p></li>
        <li className="rounded-lg border border-gold p-3"><Link className={link} to="/academia/cartas/1joao/deus-amor">1 Jo 4:7–12 · Deus e o amor →</Link><p>Disponível em revisão</p></li>
        <li className="rounded-lg border border-gold p-3"><Link className={link} to="/academia/cartas/1joao/permanecer-amor">1 Jo 4:13–21 · Permanecer no amor →</Link><p>Disponível em revisão</p></li>
        <li className="rounded-lg border border-gold p-3"><Link className={link} to="/academia/cartas/1joao/revisao5">Pausa · Desafio de revisão de 1 Jo 4 →</Link><p>Opcional · prática de sessão</p></li>
        <li className="rounded-lg border border-gold p-3"><Link className={link} to="/academia/cartas/1joao/fe">1 Jo 5:1–5 · Fé, amor e vitória →</Link><p>Disponível em revisão</p></li>
        <li className="rounded-lg border border-gold p-3"><Link className={link} to="/academia/cartas/1joao/vida">1 Jo 5:6–12 · O testemunho e a vida →</Link><p>Disponível em revisão</p></li>
        <li className="rounded-lg border border-gold p-3"><Link className={link} to="/academia/cartas/1joao/final">1 Jo 5:13–21 · Confiança e conclusão →</Link><p>Disponível em revisão · perguntas abertas para rever a carta</p></li>
        <li className="rounded-lg border border-gold p-3"><Link className={link} to="/academia/cartas/1joao/revisao6">Pausa · Desafio de revisão de 1 Jo 5 →</Link><p>Opcional · prática de sessão</p></li>
      </ol>
    </Card>
    <Card className="p-4 sm:p-5 space-y-2"><h2 className="font-display text-xl font-bold">Vocabulário e prática</h2><p className="text-sm">Estude palavras dos cinco capítulos e escolha se quer adicioná-las ao SM-2; jogue sem bloquear a leitura.</p><Link className={link} to="/academia/cartas/1joao/vocabulario">Abrir vocabulário de 1 João →</Link><br /><Link className={link} to="/jogos/leituras">Jogar desafio de leitura →</Link></Card>
    <Card className="p-4 sm:p-5 space-y-2"><h2 className="font-display text-xl font-bold">De 2 João para 1 João</h2><p className="text-sm">A verdade, o amor, a comunhão e a linguagem de andar reaparecem em contextos distintos. Compare as cartas sem pressupor que cada expressão tenha a mesma função.</p><Link className={link} to="/academia/cartas/2joao">Rever 2 João →</Link></Card>
  </div>;
}
