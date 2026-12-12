import { Link } from 'react-router';
import { Card, PageHeader, Pill } from '../components/ui/primitives';

const link = 'inline-flex min-h-10 items-center font-bold underline text-burgundy dark:text-gold';
export default function JudePage() {
  return <div className="space-y-5 min-w-0">
    <PageHeader backTo="/academia" eyebrow="Academia · percurso por texto" title="Ler e traduzir Judas" subtitle="Judas 1:1–25 disponível em revisão, com leitura, prática e tradução." right={<Pill tone="gold">Em revisão</Pill>} />
    <Card className="p-4 sm:p-5 space-y-3"><h2 className="font-display text-xl font-bold">Mapa da carta</h2><p className="text-sm text-muted">Acompanhe teoria, prática e tradução. As lições são as mesmas da Academia; ler e guardar rascunhos não atribui XP nem conclui lições.</p>
      <ol className="grid gap-2 text-sm sm:grid-cols-2">
        <li className="rounded-lg border border-gold p-3"><Link className={link} to="/academia/cartas/judas/inicio">Jd 1:1–4 · Saudação e apelo →</Link><p>Disponível em revisão</p></li>
        <li className="rounded-lg border border-gold p-3"><Link className={link} to="/academia/cartas/judas/lembrete">Jd 1:5–7 · Lembrar e interpretar →</Link><p>Disponível em revisão</p></li>
        <li className="rounded-lg border border-gold p-3"><Link className={link} to="/academia/cartas/judas/contraste">Jd 1:8–10 · Contraste e linguagem →</Link><p>Disponível em revisão</p></li>
        <li className="rounded-lg border border-gold p-3"><Link className={link} to="/academia/cartas/judas/imagens">Jd 1:11–13 · Exemplos e imagens →</Link><p>Disponível em revisão</p></li>
        <li className="rounded-lg border border-gold p-3"><Link className={link} to="/academia/cartas/judas/profecia">Jd 1:14–16 · Profecia e discurso →</Link><p>Disponível em revisão</p></li>
        <li className="rounded-lg border border-gold p-3"><Link className={link} to="/academia/cartas/judas/apostolos">Jd 1:17–19 · Recordar as palavras →</Link><p>Disponível em revisão</p></li>
        <li className="rounded-lg border border-gold p-3"><Link className={link} to="/academia/cartas/judas/misericordia">Jd 1:20–23 · Guardar e ter misericórdia →</Link><p>Disponível em revisão</p></li>
        <li className="rounded-lg border border-gold p-3"><Link className={link} to="/academia/cartas/judas/louvor">Jd 1:24–25 · Louvor final →</Link><p>Disponível em revisão · revisão aberta da carta</p></li>
      </ol><p className="text-xs text-muted">Há variantes textuais e questões interpretativas, incluindo 1:5 e 1:22–25. O conteúdo aguarda revisão filológica.</p>
    </Card>
    <Card className="p-4 sm:p-5 space-y-2"><h2 className="font-display text-xl font-bold">Pausa de consolidação</h2><p className="text-sm">Reveja Filemom ou avance diretamente. As atividades reutilizam lições e cartões existentes.</p><Link className={link} to="/academia/cartas/filemom/revisao">Fazer desafio de Filemom →</Link><br /><Link className={link} to="/academia/cartas/2pedro">Prosseguir para 2 Pedro 1:1–4 →</Link></Card>
  </div>;
}
