# Business Plan Engine 🚀

Multi-agent sistema verslo planų, finansinių modelių ir validacijos generavimui.

## Greitas diegimas (Vercel) — ~10 min

### 1. GitHub
1. Eik į [github.com](https://github.com) → **New repository**
2. Pavadink `business-plan-engine` → **Create repository**
3. Įkelk visus šio projekto failus

### 2. Vercel
1. Eik į [vercel.com](https://vercel.com) → **Add New Project**
2. Prijunk savo GitHub repo
3. **Environment Variables** skiltyje pridėk:
   - `ANTHROPIC_API_KEY` = `sk-ant-...` (rasi [console.anthropic.com](https://console.anthropic.com))
4. Spausk **Deploy** ✅

Po ~2 min gausi URL, kuris veiks telefone ir kompiuteryje.

## Vietinis paleidimas

```bash
npm install
cp .env.example .env.local
# Įrašyk savo ANTHROPIC_API_KEY į .env.local
npm run dev
```

Atidaryk http://localhost:3000

## Architektūra

```
Telefonas/Naršyklė
       ↓
  Next.js frontend (pages/index.js)
       ↓ /api/agent
  Next.js API route (pages/api/agent.js)  ← API raktas čia, saugiai
       ↓
  Anthropic Claude API
       ↓
  5 agentų pipeline:
  Analyst → Planner → Finance → Validator → Decision Rulebook
```

## Agentai

| Agentas | Funkcija |
|---|---|
| Business Analyst | Rinkos analizė, konkurentai, licencijos |
| Plan Writer | Verslo planas, CAPEX, personalas |
| Financial Model | 3 metų P&L, atsipirkimas |
| Validator | Stiprybės, rizikos, verdiktas |
| Decision Rulebook | Pasikartojantys sprendimai → rašytinės taisyklės (Ray Dalio principai) |
