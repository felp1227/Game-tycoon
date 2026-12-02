import React, { useState, useEffect } from 'react';
import {
  Pickaxe,
  Cpu,
  Play,
  Plus,
  Settings,
  FileCode2,
  TrendingUp,
  CheckCircle2,
  AlertTriangle,
  Sparkles,
  Copy,
  Trash2,
  Layers,
  Video
} from 'lucide-react';
import { AIProvider, APIKeys, PipelineStep, ProjectMission, executeAgentStep } from './aiEngine';

const DEFAULT_KEYS: APIKeys = {
  gemini: '',
  openai: '',
  claude: ''
};

const ROLE_PROMPTS: Record<string, string> = {
  architect:
    'Você é o Arquiteto-Chefe (CEO/Planejador). Pense como dono focado em lucro real, velocidade e custo baixo. Quebre o pedido em arquitetura técnica clara, modelo de monetização e lista exata de arquivos/etapas para o próximo agente codar.',
  coder:
    'Você é o Engenheiro Construtor (Full-Stack Coder). Leia o plano do Arquiteto e escreva código funcional, limpo e completo, pronto para uso, sem placeholders preguiçosos.',
  reviewer:
    'Você é o Auditor de Código & Risco. Revise o que foi gerado anteriormente, corrija bugs, falhas de lógica ou margens furadas, e entregue a versão consolidada e melhorada.',
  growth_video:
    'Você é o Diretor de Crescimento & Conteúdo. Crie roteiros curtos de vídeo (Reels/TikTok/Shorts) com gancho forte, oferta irresistível e plano de execução manual para gerar vendas e validar rápido.'
};

export default function App() {
  const [tab, setTab] = useState<'mine' | 'factory' | 'vault' | 'apis'>('mine');
  const [keys, setKeys] = useState<APIKeys>(() => {
    const saved = localStorage.getItem('aiminer_keys');
    return saved ? JSON.parse(saved) : DEFAULT_KEYS;
  });

  const [missions, setMissions] = useState<ProjectMission[]>(() => {
    const saved = localStorage.getItem('aiminer_missions');
    if (saved) return JSON.parse(saved);
    return [
      {
        id: 'clube-docie-1',
        name: 'Clube Dociê — Operação & Lucro',
        goal: 'Aumentar recompra semanal, otimizar margem por tamanho de pote e criar combo de maior ticket médio sem travar o preparo.',
        mode: 'business_council',
        depthLayer: 1,
        revenue: 0,
        cost: 0,
        createdAt: new Date().toLocaleDateString('pt-BR'),
        steps: [
          {
            id: 's1',
            role: 'architect',
            title: 'Chefe / Estratégia & Margem',
            provider: 'gemini',
            status: 'idle',
            output: ''
          },
          {
            id: 's2',
            role: 'reviewer',
            title: 'Auditor de Risco & Gargalo',
            provider: 'claude',
            status: 'idle',
            output: ''
          },
          {
            id: 's3',
            role: 'growth_video',
            title: 'Oferta & Roteiro de Vendas',
            provider: 'openai',
            status: 'idle',
            output: ''
          }
        ]
      }
    ];
  });

  const [activeMissionId, setActiveMissionId] = useState<string>(missions[0]?.id || '');
  const [isRunning, setIsRunning] = useState(false);
  const [newName, setNewName] = useState('');
  const [newGoal, setNewGoal] = useState('');
  const [newMode, setNewMode] = useState<'app_builder' | 'business_council'>('app_builder');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem('aiminer_keys', JSON.stringify(keys));
  }, [keys]);

  useEffect(() => {
    localStorage.setItem('aiminer_missions', JSON.stringify(missions));
  }, [missions]);

  const activeMission = missions.find((m) => m.id === activeMissionId) || missions[0];

  const updateStepProvider = (stepId: string, provider: AIProvider) => {
    setMissions((prev) =>
      prev.map((m) =>
        m.id !== activeMission.id
          ? m
          : {
              ...m,
              steps: m.steps.map((s) => (s.id === stepId ? { ...s, provider } : s))
            }
      )
    );
  };

  const addCustomSpecialist = () => {
    if (!activeMission) return;
    const nextNum = activeMission.steps.length + 1;
    const newStep: PipelineStep = {
      id: `custom-${Date.now()}`,
      role: 'coder',
      title: `Especialista #${nextNum} (Continuidade)`,
      provider: 'gemini',
      status: 'idle',
      output: ''
    };
    setMissions((prev) =>
      prev.map((m) => (m.id === activeMission.id ? { ...m, steps: [...m.steps, newStep] } : m))
    );
  };

  const runRelayPipeline = async () => {
    if (!activeMission || isRunning) return;
    setIsRunning(true);

    let accumulatedContext = '';

    for (let i = 0; i < activeMission.steps.length; i++) {
      const step = activeMission.steps[i];

      setMissions((prev) =>
        prev.map((m) =>
          m.id !== activeMission.id
            ? m
            : {
                ...m,
                steps: m.steps.map((s, idx) =>
                  idx === i ? { ...s, status: 'working', output: 'Minerando solução e lendo etapa anterior...' } : s
                )
              }
        )
      );

      try {
        const result = await executeAgentStep(
          step.provider,
          keys,
          step.title,
          ROLE_PROMPTS[step.role] || ROLE_PROMPTS.coder,
          activeMission.goal,
          accumulatedContext
        );

        accumulatedContext += `\n\n--- ENTREGA DE: ${step.title} (${step.provider.toUpperCase()}) ---\n${result}`;

        setMissions((prev) =>
          prev.map((m) =>
            m.id !== activeMission.id
              ? m
              : {
                  ...m,
                  depthLayer: Math.min(4, m.depthLayer + (i === activeMission.steps.length - 1 ? 1 : 0)),
                  steps: m.steps.map((s, idx) =>
                    idx === i ? { ...s, status: 'done', output: result } : s
                  )
                }
          )
        );
      } catch (err: any) {
        setMissions((prev) =>
          prev.map((m) =>
            m.id !== activeMission.id
              ? m
              : {
                  ...m,
                  steps: m.steps.map((s, idx) =>
                    idx === i ? { ...s, status: 'error', output: err?.message || 'Erro na execução' } : s
                  )
                }
          )
        );
        break;
      }
    }

    setIsRunning(false);
  };

  const createMission = () => {
    if (!newName.trim() || !newGoal.trim()) return;
    const created: ProjectMission = {
      id: `mission-${Date.now()}`,
      name: newName.trim(),
      goal: newGoal.trim(),
      mode: newMode,
      depthLayer: 1,
      revenue: 0,
      cost: 0,
      createdAt: new Date().toLocaleDateString('pt-BR'),
      steps:
        newMode === 'app_builder'
          ? [
              { id: 'a1', role: 'architect', title: 'Arquiteto (Plano & Monetização)', provider: 'gemini', status: 'idle', output: '' },
              { id: 'a2', role: 'coder', title: 'Coder 1 (Código Principal)', provider: 'claude', status: 'idle', output: '' },
              { id: 'a3', role: 'reviewer', title: 'Auditor (Bugfix & Continuidade)', provider: 'openai', status: 'idle', output: '' },
              { id: 'a4', role: 'growth_video', title: 'Roteiros & Lançamento', provider: 'gemini', status: 'idle', output: '' }
            ]
          : [
              { id: 'b1', role: 'architect', title: 'Chefe / Sócio-Dono', provider: 'gemini', status: 'idle', output: '' },
              { id: 'b2', role: 'reviewer', title: 'Financeiro & Risco', provider: 'claude', status: 'idle', output: '' },
              { id: 'b3', role: 'growth_video', title: 'Vendas & Conteúdo', provider: 'openai', status: 'idle', output: '' }
            ]
    };

    setMissions((prev) => [created, ...prev]);
    setActiveMissionId(created.id);
    setNewName('');
    setNewGoal('');
    setTab('mine');
  };

  const updateMoney = (field: 'revenue' | 'cost', delta: number) => {
    if (!activeMission) return;
    setMissions((prev) =>
      prev.map((m) =>
        m.id === activeMission.id ? { ...m, [field]: Math.max(0, m[field] + delta) } : m
      )
    );
  };

  const copyText = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1500);
  };

  const totalProfit = missions.reduce((acc, m) => acc + (m.revenue - m.cost), 0);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-mono pb-24">
      {/* TOP BAR TYCOON */}
      <header className="bg-slate-900 border-b-2 border-amber-500/40 px-4 py-3 sticky top-0 z-20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-amber-500 text-slate-950 p-1.5 rounded font-bold">
              <Pickaxe size={20} />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-wider text-amber-400">AI MINER FACTORY</h1>
              <p className="text-[11px] text-slate-400">Holding & Fábrica Autônoma</p>
            </div>
          </div>
          <div className="text-right">
            <span className="text-[10px] uppercase text-slate-400 block">Lucro Líquido Global</span>
            <span className={`text-sm font-bold ${totalProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              R$ {totalProfit.toFixed(2)}
            </span>
          </div>
        </div>
      </header>

      {/* CONTEÚDO PRINCIPAL */}
      <main className="p-4 max-w-xl mx-auto space-y-4">
        {tab === 'mine' && activeMission && (
          <>
            {/* SELETOR DE EMPRESA / PROJETO ATIVO */}
            <div className="bg-slate-900 p-3 rounded pixel-card space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-amber-400 font-bold flex items-center gap-1">
                  <Layers size={14} /> MINA ATIVA (CAMADA {activeMission.depthLayer}/4)
                </span>
                <span className="text-[11px] px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                  {activeMission.mode === 'app_builder' ? 'FÁBRICA DE APP' : 'CONSELHO EMPRESA'}
                </span>
              </div>

              <select
                value={activeMission.id}
                onChange={(e) => setActiveMissionId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-2 text-xs text-white"
              >
                {missions.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} (Camada {m.depthLayer})
                  </option>
                ))}
              </select>

              <p className="text-xs text-slate-300 bg-slate-950/70 p-2 rounded border border-slate-800">
                <strong className="text-amber-400">Missão:</strong> {activeMission.goal}
              </p>

              {/* CONTROLE RÁPIDO DE CAIXA REAL */}
              <div className="grid grid-cols-2 gap-2 pt-1">
                <div className="bg-slate-950 p-2 rounded border border-emerald-500/30">
                  <span className="text-[10px] text-slate-400 block">RECEITA REAL</span>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-xs font-bold text-emerald-400">R$ {activeMission.revenue}</span>
                    <button
                      onClick={() => updateMoney('revenue', 20)}
                      className="text-[11px] bg-emerald-600/30 text-emerald-300 px-2 py-0.5 rounded"
                    >
                      +20
                    </button>
                  </div>
                </div>
                <div className="bg-slate-950 p-2 rounded border border-rose-500/30">
                  <span className="text-[10px] text-slate-400 block">CUSTO / API</span>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-xs font-bold text-rose-400">R$ {activeMission.cost}</span>
                    <button
                      onClick={() => updateMoney('cost', 5)}
                      className="text-[11px] bg-rose-600/30 text-rose-300 px-2 py-0.5 rounded"
                    >
                      +5
                    </button>
                  </div>
                </div>
              </div>
            </div>

            {/* ESTEIRA PIXEL DE REVEZAMENTO DAS IAS */}
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold uppercase text-slate-300 flex items-center gap-1.5">
                  <Cpu size={15} className="text-amber-400" /> Mineradores em Revezamento
                </h2>
                <button
                  onClick={addCustomSpecialist}
                  className="text-[11px] bg-slate-800 hover:bg-slate-700 text-amber-300 px-2.5 py-1 rounded flex items-center gap-1 border border-slate-700"
                >
                  <Plus size={13} /> Criar Agente
                </button>
              </div>

              {activeMission.steps.map((step, index) => (
                <div
                  key={step.id}
                  className={`bg-slate-900 p-3 rounded pixel-card transition-all ${
                    step.status === 'working' ? 'active-miner' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-2">
                    <div className="flex items-center gap-2">
                      <div
                        className={`w-8 h-8 rounded flex items-center justify-center font-bold text-xs ${
                          step.status === 'working'
                            ? 'bg-amber-500 text-slate-950 pixel-bob'
                            : step.status === 'done'
                            ? 'bg-emerald-500/20 text-emerald-400 border border-emerald-500/40'
                            : 'bg-slate-800 text-slate-300'
                        }`}
                      >
                        #{index + 1}
                      </div>
                      <div>
                        <h3 className="text-xs font-bold text-white">{step.title}</h3>
                        <span className="text-[10px] text-slate-400">
                          {step.status === 'working'
                            ? '⛏️ Escavando e continuando missão...'
                            : step.status === 'done'
                            ? '✅ Etapa concluída e passada adiante'
                            : step.status === 'error'
                            ? '⚠️ Falha na etapa'
                            : '⏳ Aguardando turno'}
                        </span>
                      </div>
                    </div>

                    <select
                      value={step.provider}
                      onChange={(e) => updateStepProvider(step.id, e.target.value as AIProvider)}
                      className="bg-slate-950 border border-slate-700 rounded px-2 py-1 text-[11px] text-amber-300"
                    >
                      <option value="gemini">Gemini</option>
                      <option value="openai">GPT</option>
                      <option value="claude">Claude</option>
                      <option value="offline">Simulador</option>
                    </select>
                  </div>

                  {step.output && (
                    <div className="mt-2 bg-slate-950 border border-slate-800 rounded p-2.5">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-[10px] text-slate-400 uppercase">Saída da Etapa</span>
                        <button
                          onClick={() => copyText(step.id, step.output)}
                          className="text-[10px] text-amber-400 flex items-center gap-1"
                        >
                          <Copy size={11} /> {copiedId === step.id ? 'Copiado!' : 'Copiar'}
                        </button>
                      </div>
                      <pre className="text-[11px] text-slate-200 whitespace-pre-wrap max-h-52 overflow-y-auto font-mono">
                        {step.output}
                      </pre>
                    </div>
                  )}
                </div>
              ))}

              {/* BOTÃO PRINCIPAL DE INICIAR FLUXO CONTÍNUO */}
              <button
                onClick={runRelayPipeline}
                disabled={isRunning}
                className="w-full py-3.5 rounded bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 shadow-lg"
              >
                <Play size={18} fill="currentColor" />
                {isRunning ? 'REVEZAMENTO EM ANDAMENTO...' : 'INICIAR REVEZAMENTO AUTOMÁTICO'}
              </button>
            </div>
          </>
        )}

        {/* ABA 2: CRIAR NOVO APP OU NOVA EMPRESA */}
        {tab === 'factory' && (
          <div className="bg-slate-900 p-4 rounded pixel-card space-y-3">
            <h2 className="text-sm font-bold text-amber-400 flex items-center gap-2">
              <Sparkles size={16} /> Nova Mina (App ou Empresa)
            </h2>

            <div className="grid grid-cols-2 gap-2">
              <button
                onClick={() => setNewMode('app_builder')}
                className={`p-2.5 rounded border text-xs font-bold flex flex-col items-center gap-1 ${
                  newMode === 'app_builder'
                    ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                    : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}
              >
                <FileCode2 size={18} />
                Criar App + Código
              </button>
              <button
                onClick={() => setNewMode('business_council')}
                className={`p-2.5 rounded border text-xs font-bold flex flex-col items-center gap-1 ${
                  newMode === 'business_council'
                    ? 'bg-amber-500/20 border-amber-400 text-amber-300'
                    : 'bg-slate-950 border-slate-800 text-slate-400'
                }`}
              >
                <TrendingUp size={18} />
                Conselho Empresa
              </button>
            </div>

            <div>
              <label className="text-[11px] text-slate-400 block mb-1">Nome do Projeto / Empresa</label>
              <input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Ex: App Calculadora de Frete Moto / Empresa 2"
                className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2 text-xs text-white"
              />
            </div>

            <div>
              <label className="text-[11px] text-slate-400 block mb-1">
                O que as IAs devem construir/resolver em cadeia?
              </label>
              <textarea
                rows={4}
                value={newGoal}
                onChange={(e) => setNewGoal(e.target.value)}
                placeholder="Descreva o app para gerar código + monetização + roteiro de vídeo..."
                className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2 text-xs text-white"
              />
            </div>

            <button
              onClick={createMission}
              className="w-full py-3 rounded bg-emerald-500 text-slate-950 font-bold text-xs flex items-center justify-center gap-2"
            >
              <Plus size={16} /> FUNDAR PROJETO NA MINA
            </button>
          </div>
        )}

        {/* ABA 3: COFRE DE RELATÓRIOS & CÓDIGOS */}
        {tab === 'vault' && (
          <div className="space-y-3">
            <h2 className="text-sm font-bold text-amber-400 flex items-center gap-2">
              <Video size={16} /> Cofre de Entregas & Projetos
            </h2>
            {missions.map((m) => (
              <div key={m.id} className="bg-slate-900 p-3 rounded pixel-card space-y-2
