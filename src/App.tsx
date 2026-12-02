import React, { useState, useEffect } from 'react';
import {
  Pickaxe,
  Cpu,
  Play,
  Plus,
  FileCode2,
  TrendingUp,
  CheckCircle2,
  Sparkles,
  Copy,
  Trash2,
  Layers,
  Code
} from 'lucide-react';

type StepStatus = 'idle' | 'working' | 'done';

interface PipelineStep {
  id: string;
  role: 'architect' | 'coder' | 'reviewer' | 'growth';
  title: string;
  engineLabel: string;
  status: StepStatus;
  output: string;
}

interface ProjectMission {
  id: string;
  name: string;
  goal: string;
  mode: 'app_builder' | 'business_council';
  depthLayer: number;
  revenue: number;
  cost: number;
  createdAt: string;
  steps: PipelineStep[];
}

function runLocalCodeEngine(
  role: PipelineStep['role'],
  missionName: string,
  goal: string,
  previousOutput: string
): string {
  const safeSlug =
    missionName
      .toLowerCase()
      .replace(/[^a-z0-9]+/g, '-')
      .replace(/(^-|-$)/g, '') || 'meu-app';

  if (role === 'architect') {
    return [
      `// ARQUITETURA GERADA EM CÓDIGO — ${missionName.toUpperCase()}`,
      `// Objetivo: ${goal}`,
      `export const projectBlueprint = {`,
      `  slug: "${safeSlug}",`,
      `  modules: ["painel-principal", "fluxo-de-caixa", "registro-diario", "exportacao"],`,
      `  nextStep: "coder -> gera a estrutura base e lógica executável"`,
      `};`
    ].join('\n');
  }

  if (role === 'coder') {
    return [
      `// MÓDULO GERADO PELO CONSTRUTOR DE CÓDIGO`,
      previousOutput ? `// Base herdada: ${previousOutput.split('\n')[0]}` : '',
      `export function createStarterApp(title: string) {`,
      `  const state = { title, items: [] as string[], balance: 0 };`,
      `  return {`,
      `    addItem(label: string, value = 0) {`,
      `      state.items.push(label);`,
      `      state.balance += value;`,
      `      return state;`,
      `    },`,
      `    getSummary() {`,
      `      return { totalItems: state.items.length, balance: state.balance };`,
      `    }`,
      `  };`,
      `}`
    ]
      .filter(Boolean)
      .join('\n');
  }

  if (role === 'reviewer') {
    return [
      `// AUDITORIA & CONTINUIDADE DE CÓDIGO`,
      `// Verificações aplicadas: validação de entrada, tipagem e estado persistente.`,
      previousOutput ? `// Trecho revisado com sucesso (${previousOutput.length} caracteres).` : '',
      `export function validateAction(amount: number) {`,
      `  if (Number.isNaN(amount) || !Number.isFinite(amount)) return { ok: false, reason: "Valor inválido" };`,
      `  return { ok: true, amount };`,
      `}`
    ]
      .filter(Boolean)
      .join('\n');
  }

  return [
    `// PLANO DE EXECUÇÃO & DIVULGAÇÃO (ROTINA OPERACIONAL)`,
    `// Projeto: ${missionName}`,
    `// 1. Validar versão funcional com uso real.`,
    `// 2. Separar gancho curto + demonstração direta + chamada para ação no roteiro de vídeo.`,
    `// 3. Medir retorno real vs. custo antes de escalar.`
  ].join('\n');
}

export default function App() {
  const [tab, setTab] = useState<'mine' | 'factory' | 'vault'>('mine');

  const [missions, setMissions] = useState<ProjectMission[]>(() => {
    const saved = localStorage.getItem('aiminer_local_missions_v1');
    if (saved) return JSON.parse(saved);
    return [
      {
        id: 'clube-docie-base',
        name: 'Clube Dociê — Operação & Lucro',
        goal: 'Organizar margem por tamanho, estimular recompra e testar combos com foco no lucro real.',
        mode: 'business_council',
        depthLayer: 1,
        revenue: 0,
        cost: 0,
        createdAt: new Date().toLocaleDateString('pt-BR'),
        steps: [
          {
            id: 'st-1',
            role: 'architect',
            title: 'Chefe / Arquitetura',
            engineLabel: 'Motor Código v1',
            status: 'idle',
            output: ''
          },
          {
            id: 'st-2',
            role: 'coder',
            title: 'Construtor de Código',
            engineLabel: 'Gerador Local',
            status: 'idle',
            output: ''
          },
          {
            id: 'st-3',
            role: 'reviewer',
            title: 'Auditor de Lógica',
            engineLabel: 'Validador Local',
            status: 'idle',
            output: ''
          },
          {
            id: 'st-4',
            role: 'growth',
            title: 'Roteiro & Execução',
            engineLabel: 'Playbook Local',
            status: 'idle',
            output: ''
          }
        ]
      }
    ];
  });

  const [activeId, setActiveId] = useState<string>(missions[0]?.id || '');
  const [isRunning, setIsRunning] = useState(false);
  const [newName, setNewName] = useState('');
  const [newGoal, setNewGoal] = useState('');
  const [newMode, setNewMode] = useState<'app_builder' | 'business_council'>('app_builder');
  const [copiedId, setCopiedId] = useState<string | null>(null);

  useEffect(() => {
    localStorage.setItem('aiminer_local_missions_v1', JSON.stringify(missions));
  }, [missions]);

  const activeMission = missions.find((m) => m.id === activeId) || missions[0];

  const addAgentStep = () => {
    if (!activeMission || isRunning) return;
    const idx = activeMission.steps.length + 1;
    const extraStep: PipelineStep = {
      id: `step-${Date.now()}`,
      role: 'coder',
      title: `Agente de Código #${idx}`,
      engineLabel: 'Gerador Local',
      status: 'idle',
      output: ''
    };
    setMissions((prev) =>
      prev.map((m) => (m.id === activeMission.id ? { ...m, steps: [...m.steps, extraStep] } : m))
    );
  };

  const runRelay = async () => {
    if (!activeMission || isRunning) return;
    setIsRunning(true);

    let lastOutput = '';

    for (let i = 0; i < activeMission.steps.length; i++) {
      setMissions((prev) =>
        prev.map((m) =>
          m.id !== activeMission.id
            ? m
            : {
                ...m,
                steps: m.steps.map((s, idx) =>
                  idx === i ? { ...s, status: 'working', output: 'Executando bloco de código...' } : s
                )
              }
        )
      );

      await new Promise((resolve) => setTimeout(resolve, 650));

      const generated = runLocalCodeEngine(
        activeMission.steps[i].role,
        activeMission.name,
        activeMission.goal,
        lastOutput
      );
      lastOutput = generated;

      setMissions((prev) =>
        prev.map((m) =>
          m.id !== activeMission.id
            ? m
            : {
                ...m,
                depthLayer: Math.min(
                  4,
                  m.depthLayer + (i === activeMission.steps.length - 1 ? 1 : 0)
                ),
                steps: m.steps.map((s, idx) =>
                  idx === i ? { ...s, status: 'done', output: generated } : s
                )
              }
        )
      );
    }

    setIsRunning(false);
  };

  const createMission = () => {
    if (!newName.trim() || !newGoal.trim()) return;
    const item: ProjectMission = {
      id: `proj-${Date.now()}`,
      name: newName.trim(),
      goal: newGoal.trim(),
      mode: newMode,
      depthLayer: 1,
      revenue: 0,
      cost: 0,
      createdAt: new Date().toLocaleDateString('pt-BR'),
      steps: [
        {
          id: `a-${Date.now()}-1`,
          role: 'architect',
          title: 'Arquiteto (Estrutura)',
          engineLabel: 'Motor Código v1',
          status: 'idle',
          output: ''
        },
        {
          id: `a-${Date.now()}-2`,
          role: 'coder',
          title: 'Gerador de Código',
          engineLabel: 'Gerador Local',
          status: 'idle',
          output: ''
        },
        {
          id: `a-${Date.now()}-3`,
          role: 'reviewer',
          title: 'Revisor de Fluxo',
          engineLabel: 'Validador Local',
          status: 'idle',
          output: ''
        },
        {
          id: `a-${Date.now()}-4`,
          role: 'growth',
          title: 'Roteiro & Lançamento',
          engineLabel: 'Playbook Local',
          status: 'idle',
          output: ''
        }
      ]
    };
    setMissions((prev) => [item, ...prev]);
    setActiveId(item.id);
    setNewName('');
    setNewGoal('');
    setTab('mine');
  };

  const adjustMoney = (field: 'revenue' | 'cost', delta: number) => {
    if (!activeMission) return;
    setMissions((prev) =>
      prev.map((m) =>
        m.id === activeMission.id ? { ...m, [field]: Math.max(0, m[field] + delta) } : m
      )
    );
  };

  const copyCode = (id: string, text: string) => {
    navigator.clipboard.writeText(text);
    setCopiedId(id);
    setTimeout(() => setCopiedId(null), 1400);
  };

  const netProfit = missions.reduce((sum, m) => sum + (m.revenue - m.cost), 0);

  return (
    <div className="min-h-screen bg-slate-950 text-slate-100 font-mono pb-24">
      <header className="bg-slate-900 border-b-2 border-amber-500/40 px-4 py-3 sticky top-0 z-20">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-2">
            <div className="bg-amber-500 text-slate-950 p-1.5 rounded font-bold">
              <Pickaxe size={20} />
            </div>
            <div>
              <h1 className="text-sm font-bold tracking-wider text-amber-400">AI MINER FACTORY</h1>
              <p className="text-[11px] text-slate-400">Modo Código Local (Sem API externa)</p>
            </div>
          </div>
          <div className="text-right">
            <span className="text-[10px] uppercase text-slate-400 block">Saldo Líquido</span>
            <span className={`text-sm font-bold ${netProfit >= 0 ? 'text-emerald-400' : 'text-rose-400'}`}>
              R$ {netProfit.toFixed(2)}
            </span>
          </div>
        </div>
      </header>

      <main className="p-4 max-w-xl mx-auto space-y-4">
        {tab === 'mine' && activeMission && (
          <>
            <div className="bg-slate-900 p-3 rounded pixel-card space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-xs text-amber-400 font-bold flex items-center gap-1">
                  <Layers size={14} /> CAMADA {activeMission.depthLayer}/4
                </span>
                <span className="text-[11px] px-2 py-0.5 rounded bg-slate-800 text-slate-300">
                  {activeMission.mode === 'app_builder' ? 'APP / CÓDIGO' : 'NEGÓCIO'}
                </span>
              </div>

              <select
                value={activeMission.id}
                onChange={(e) => setActiveId(e.target.value)}
                className="w-full bg-slate-950 border border-slate-700 rounded px-2.5 py-2 text-xs text-white"
              >
                {missions.map((m) => (
                  <option key={m.id} value={m.id}>
                    {m.name} (Camada {m.depthLayer})
                  </option>
                ))}
              </select>

              <p className="text-xs text-slate-300 bg-slate-950/70 p-2 rounded border border-slate-800">
                <strong className="text-amber-400">Foco:</strong> {activeMission.goal}
              </p>

              <div className="grid grid-cols-2 gap-2 pt-1">
                <div className="bg-slate-950 p-2 rounded border border-emerald-500/30">
                  <span className="text-[10px] text-slate-400 block">RECEITA</span>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-xs font-bold text-emerald-400">R$ {activeMission.revenue}</span>
                    <button
                      onClick={() => adjustMoney('revenue', 20)}
                      className="text-[11px] bg-emerald-600/30 text-emerald-300 px-2 py-0.5 rounded"
                    >
                      +20
                    </button>
                  </div>
                </div>
                <div className="bg-slate-950 p-2 rounded border border-rose-500/30">
                  <span className="text-[10px] text-slate-400 block">CUSTO</span>
                  <div className="flex items-center justify-between mt-1">
                    <span className="text-xs font-bold text-rose-400">R$ {activeMission.cost}</span>
                    <button
                      onClick={() => adjustMoney('cost', 5)}
                      className="text-[11px] bg-rose-600/30 text-rose-300 px-2 py-0.5 rounded"
                    >
                      +5
                    </button>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <h2 className="text-xs font-bold uppercase text-slate-300 flex items-center gap-1.5">
                  <Cpu size={15} className="text-amber-400" /> Esteira em Código
                </h2>
                <button
                  onClick={addAgentStep}
                  className="text-[11px] bg-slate-800 hover:bg-slate-700 text-amber-300 px-2.5 py-1 rounded flex items-center gap-1 border border-slate-700"
                >
                  <Plus size={13} /> Novo Agente
                </button>
              </div>

              {activeMission.steps.map((step, index) => (
                <div
                  key={step.id}
                  className={`bg-slate-900 p-3 rounded pixel-card transition-all ${
                    step.status === 'working' ? 'active-miner' : ''
                  }`}
                >
                  <div className="flex items-center justify-between gap-2 mb-1">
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
                            ? '⛏️ Gerando bloco e passando adiante...'
                            : step.status === 'done'
                            ? '✅ Concluído'
                            : '⏳ Pronto'}
                        </span>
                      </div>
                    </div>
                    <span className="text-[10px] bg-slate-950 border border-slate-800 px-2 py-1 rounded text-amber-300 flex items-center gap-1">
                      <Code size={11} /> {step.engineLabel}
                    </span>
                  </div>

                  {step.output && (
                    <div className="mt-2 bg-slate-950 border border-slate-800 rounded p-2.5">
                      <div className="flex justify-between items-center mb-1">
                        <span className="text-[10px] text-slate-400 uppercase">Saída em Código</span>
                        <button
                          onClick={() => copyCode(step.id, step.output)}
                          className="text-[10px] text-amber-400 flex items-center gap-1"
                        >
                          <Copy size={11} /> {copiedId === step.id ? 'Copiado!' : 'Copiar'}
                        </button>
                      </div>
                      <pre className="text-[11px] text-slate-200 whitespace-pre-wrap max-h-48 overflow-y-auto font-mono">
                        {step.output}
                      </pre>
                    </div>
                  )}
                </div>
              ))}

              <button
                onClick={runRelay}
                disabled={isRunning}
                className="w-full py-3.5 rounded bg-amber-500 hover:bg-amber-400 disabled:opacity-50 text-slate-950 font-bold text-sm flex items-center justify-center gap-2 shadow-lg"
              >
                <Play size={18} fill="currentColor" />
                {isRunning ? 'EXECUTANDO CADEIA...' : 'RODAR FLUXO EM CÓDIGO'}
              </button>
            </div>
          </>
        )}

        {tab === 'factory' && (
          <div className="bg-slate-900 p-4 rounded pixel-card space-y-3">
            <h2 className="text-sm font-bold text-amber-400 flex items-center gap-2">
              <Sparkles size={16} /> Novo Projeto na Mina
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
                Gerador de App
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
                Gestão de Negócio
              </button>
            </div>

            <div>
              <label className="text-[11px] text-slate-400 block mb-1">Nome</label>
              <input
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                placeholder="Ex: App Pedidos Rápidos / Empresa 2"
                className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2 text-xs text-white"
              />
            </div>

            <div>
              <label className="text-[11px] text-slate-400 block mb-1">Objetivo</label>
              <textarea
                rows={4}
                value={newGoal}
                onChange={(e) => setNewGoal(e.target.value)}
                placeholder="O que este projeto deve estruturar e gerar..."
                className="w-full bg-slate-950 border border-slate-700 rounded px-3 py-2 text-xs text-white"
              />
            </div>

            <button
              onClick={createMission}
              className="w-full py-3 rounded bg-emerald-500 text-slate-950 font-bold text-xs flex items-center justify-center gap-2"
            >
              <Plus size={16} /> CRIAR NA MINA
            </button>
          </div>
        )}

        {tab === 'vault' && (
          <div className="space-y-3">
            <h2 className="text-sm font-bold text-amber-400">Projetos Salvos</h2>
            {missions.map((m) => (
              <div key={m.id} className="bg-slate-900 p-3 rounded pixel-card space-y-2">
                <div className="flex justify-between items-start">
                  <div>
                    <h3 className="text-xs font-bold text-white">{m.name}</h3>
                    <span className="text-[10px] text-slate-400">
                      {m.createdAt} • Lucro: R$ {(m.revenue - m.cost).toFixed(2)}
                    </span>
                  </div>
                  {missions.length > 1 && (
                    <button
                      onClick={() => setMissions((prev) => prev.filter((item) => item.id !== m.id))}
                      className="text-rose-400 p-1"
                    >
                      <Trash2 size={14} />
                    </button>
                  )}
                </div>
                <p className="text-[11px] text-slate-300">{m.goal}</p>
                <div className="flex items-center gap-2 text-[10px] text-emerald-400">
                  <CheckCircle2 size={12} />
                  {m.steps.filter((s) => s.status === 'done').length} de {m.steps.length} etapas concluídas
                </div>
              </div>
            ))}
          </div>
        )}
      </main>

      <nav className="fixed bottom-0 inset-x-0 bg-slate-900 border-t-2 border-slate-800 grid grid-cols-3 py-2 text-[11px]">
        <button
          onClick={() => setTab('mine')}
          className={`flex flex-col items-center gap-1 ${tab === 'mine' ? 'text-amber-400 font-bold' : 'text-slate-400'}`}
        >
          <Pickaxe size={18} />
          <span>Mina</span>
        </button>
        <button
          onClick={() => setTab('factory')}
          className={`flex flex-col items-center gap-1 ${tab === 'factory' ? 'text-amber-400 font-bold' : 'text-slate-400'}`}
        >
          <Plus size={18} />
          <span>Novo</span>
        </button>
        <button
          onClick={() => setTab('vault')}
          className={`flex flex-col items-center gap-1 ${tab === 'vault' ? 'text-amber-400 font-bold' : 'text-slate-400'}`}
        >
          <FileCode2 size={18} />
          <span>Cofre</span>
        </button>
      </nav>
    </div>
  );
}
