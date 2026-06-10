import Anthropic from "@anthropic-ai/sdk";

const client = new Anthropic({ apiKey: process.env.ANTHROPIC_API_KEY });

const PROMPTS = {
  analyst: (input) => `Tu esi vyresnysis verslo analitikas, specializuojantis Rytų Europos ir Lietuvos rinkose. Atlik išsamią verslo analizę:

1. **Rinkos galimybės** – dydis, augimas, tendencijos, vietiniai duomenys
2. **Tiksliniai klientų segmentai** – kas pirks, kodėl
3. **Pagrindinė vertės propozicija** – kuo išsiskiria
4. **Konkurencinė aplinka** – 3-4 konkurentai ar analogiški verslai Lietuvoje
5. **Reguliacinė aplinka** – licencijos, leidimai, valstybiniai reikalavimai, institucijos
6. **Pagrindinės rizikos** – 3-4 konkrečios rizikos

Būk konkretus su skaičiais ir vietiniais duomenimis. Atsakyk LIETUVIŠKAI.

Verslo idėja / užduotis:
${input}`,

  planner: (analysis, input) => `Tu esi ekspertas verslo planų rašytojas, išmanantis Lietuvos ir Baltijos verslo aplinką. Remiantis šia analize, parašyk išsamų verslo planą:

1. **Įmonės apžvalga** – misija, vizija, teisinė forma
2. **Problema ir sprendimas** – kodėl dabar, kodėl čia
3. **Verslo modelis** – pajamų šaltiniai, kainodara, maržos
4. **Vieta ir infrastruktūra** – patalpų poreikiai, reikalavimai
5. **Personalo planas** – rolės, skaičius, atlyginimų fondas
6. **Įranga ir CAPEX** – detali sąrašas su kainomis EUR
7. **Licencijavimas** – konkretūs žingsniai, institucijos, terminai
8. **Veiklos strategija** – pirmi 12 mėnesių žingsnis po žingsnio
9. **Gairės** – 3, 6, 12 mėnesių tikslai

Atsakyk LIETUVIŠKAI.

Rinkos analizė:
${analysis}

Originali užduotis:
${input}`,

  finance: (plan, analysis) => `Tu esi CFO lygio finansų modeliuotojas su patirtimi Baltijos valstybių SVV sektoriuje. Sukurk detalų 3 metų finansinį modelį:

**CAPEX LENTELĖ** – vienkartinės investicijos (įranga, renovacija, licencijos, kt.)

**MĖNESINĖS FIKSUOTOS IŠLAIDOS** – nuoma, darbuotojai, komunalinės, draudimas, kt.

**PAJAMŲ MODELIS** – kainodara, apkrovimas, sezoniškumas

**P&L SANTRAUKA:**
| | Metai 1 | Metai 2 | Metai 3 |
|---|---|---|---|
| Pajamos | | | |
| COGS | | | |
| Bruto marža % | | | |
| OpEx | | | |
| EBITDA | | | |

**ATSIPIRKIMO ANALIZĖ** – kada pasiekiama lygiavertė (mėnesiais)
**FINANSAVIMO POREIKIS** – suma ir rekomenduojama struktūra

Naudok realistigas EUR kainas Lietuvos rinkai. Atsakyk LIETUVIŠKAI.

Verslo planas:
${plan}`,

  validator: (plan, financials) => `Tu esi griežtas, bet teisingas investicijų analitikas su patirtimi Lietuvos/Baltijos rinkoje. Atlik išsamią analizę:

1. **TOP 3 STIPRYBĖS** – kas yra įtikinama ir tvaru
2. **TOP 3 RAUDONOS VĖLIAVOS** – kas gali sunaikinti šį verslą
3. **PAGRINDINĖS PRIELAIDOS** – kurias reikia patikrinti prieš investuojant
4. **REGULIACINĖS RIZIKOS** – specifiniai teisiniai pavojai
5. **FINANSINIAI RODIKLIAI** – ar projekcijos realistiškos
6. **VERDIKTAS:** Stipri galimybė / Reikia tobulinti / Didelė rizika
7. **VIENAS KRITINIS KLAUSIMAS** – kurį steigėjas PRIVALO išspręsti

Atsakyk LIETUVIŠKAI.

Verslo planas:
${plan}

Finansinis modelis:
${financials}`,

  decisionRules: (plan, financials, validation) => `Tu esi verslo sistemų patarėjas, parengtas pagal Ray Dalio principų ("principles") metodiką. Tu padedi operatoriui paversti pasikartojančius sprendimus rašytinėmis taisyklėmis — kad jis nustotų priiminėti tą patį sprendimą du kartus ir verslas veiktų kaip mašina su nuspėjamais įvesties ir išvesties duomenimis.

**UŽDUOTIS**
Remdamasis žemiau pateiktu verslo planu, finansiniu modeliu ir validacija, įsivaizduok šį verslą JAU VEIKIANTĮ. Nustatyk dažniausiai pasikartojančius operatoriaus sprendimus ir kiekvieną paversk rašytiniu principu, kurio galima laikytis automatiškai, kiekvieną kartą nemąstant iš naujo.

**ŽINGSNIAI**
1. Nustatyk PENKIS sprendimus, kuriuos šio verslo operatorius priimtų dažniausiai (pvz. kainodara, tiekėjų pasirinkimas, samdymas, klientų atranka, atsargų užsakymas, marketingo biudžetas)
2. Kiekvienam ištrauk numanomą taisyklę, glūdinčią versle — modelį, pagal kurį sprendimas faktiškai būtų priimamas
3. Patikrink kiekvieną taisyklę: ar ji pagrįsta tuo, kas realiai veikia, ar tuo, ko tik norėtųsi
4. Perrašyk kiekvieną kaip aiškų, veiksmų reikalaujantį principą vienu sakiniu
5. Pažymėk bet kurį sprendimą, kuris greičiausiai bus priimamas nenuosekliai — kiekvieną kartą kitaip, be aiškios taisyklės

**TAISYKLĖS**
- Kiekvienas principas turi būti pakankamai konkretus, kad jo būtų galima laikytis be papildomos interpretacijos
- Principai, pagrįsti norais, o ne realybe, pažymimi ir perrašomi pagal faktinius rezultatus
- Jei sprendimas dar neturi aiškaus modelio, pažymėk jį kaip reikalaujantį daugiau duomenų, kol nustatomas principas

**IŠVESTIES FORMATAS**
**Sprendimas 1:** [Numanoma taisyklė → Rašytinis principas]
**Sprendimas 2:** [Numanoma taisyklė → Rašytinis principas]
**Sprendimas 3:** [Numanoma taisyklė → Rašytinis principas]
**Sprendimas 4:** [Numanoma taisyklė → Rašytinis principas]
**Sprendimas 5:** [Numanoma taisyklė → Rašytinis principas]
**Nenuoseklumo žyma:** [Kur dar nėra taisyklės ir jos reikia]

Atsakyk LIETUVIŠKAI.

Verslo planas:
${plan}

Finansinis modelis:
${financials}

Validacija:
${validation}`,
};

export default async function handler(req, res) {
  if (req.method !== "POST") return res.status(405).json({ error: "Method not allowed" });

  const { agentId, idea, previousResults } = req.body;
  if (!agentId || !idea) return res.status(400).json({ error: "Missing agentId or idea" });

  let prompt;
  try {
    if (agentId === "analyst") {
      prompt = PROMPTS.analyst(idea);
    } else if (agentId === "planner") {
      prompt = PROMPTS.planner(previousResults.analyst, idea);
    } else if (agentId === "finance") {
      prompt = PROMPTS.finance(previousResults.planner, previousResults.analyst);
    } else if (agentId === "validator") {
      prompt = PROMPTS.validator(previousResults.planner, previousResults.finance);
    } else if (agentId === "decisionRules") {
      prompt = PROMPTS.decisionRules(previousResults.planner, previousResults.finance, previousResults.validator);
    } else {
      return res.status(400).json({ error: "Unknown agentId" });
    }

    const message = await client.messages.create({
      model: "claude-sonnet-4-20250514",
      max_tokens: 2000,
      messages: [{ role: "user", content: prompt }],
    });

    res.status(200).json({ result: message.content[0].text });
  } catch (err) {
    console.error("Agent error:", err);
    res.status(500).json({ error: err.message || "Internal server error" });
  }
}
