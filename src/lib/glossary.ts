export interface GlossaryEntry {
  term: string;
  definition: string;
  pageRef?: string;
}

export const MB1_T2_GLOSSARY: Record<
  | "fontes_renovaveis"
  | "combustiveis_fosseis"
  | "energia_geotermica"
  | "intermitencia"
  | "dependencia_energetica"
  | "neutralidade_carbonica",
  GlossaryEntry
> = {
  fontes_renovaveis: {
    term: "Fontes de Energia Renovável (FER)",
    definition:
      "Fontes sustentáveis que a Natureza repõe continuamente (sol, vento, água e calor da Terra). Reduzem as emissões de GEE e a dependência energética externa.",
    pageRef: "MB1 · p. 28 e 44",
  },
  combustiveis_fosseis: {
    term: "Combustíveis Fósseis",
    definition:
      "Recursos energéticos não renováveis (carvão, petróleo e gás natural) formados há milhões de anos. Em Portugal, o carvão foi encerrado e o petróleo/gás são importados.",
    pageRef: "MB1 · p. 38 e 40",
  },
  energia_geotermica: {
    term: "Energia Geotérmica",
    definition:
      "Energia renovável endógena que aproveita o calor do interior da Terra. Nos Açores (Ribeira Grande, Pico Vermelho e Pico Alto), produz eletricidade limpa 24h/dia.",
    pageRef: "MB1 · p. 26 e 43",
  },
  intermitencia: {
    term: "Intermitência",
    definition:
      "Variação natural da produção solar (só de dia) e eólica (depende do vento). Exige fontes despacháveis como a hídrica ou armazenamento para evitar falhas na rede.",
    pageRef: "MB1 · p. 44",
  },
  dependencia_energetica: {
    term: "Dependência Energética Externa",
    definition:
      "Peso dos recursos energéticos importados (exógenos) no consumo nacional. Em Portugal tem oscilado entre 70% e 90%, tornando a economia vulnerável aos preços externos.",
    pageRef: "MB1 · p. 45 e 52",
  },
  neutralidade_carbonica: {
    term: "Neutralidade Carbónica (2050)",
    definition:
      "Compromisso de equilibrar as emissões de gases com efeito de estufa (GEE) com a sua absorção, acelerando a transição energética para renováveis e eficiência.",
    pageRef: "MB1 · p. 45",
  },
};

export const MB1_ENERGIA_GLOSSARY = MB1_T2_GLOSSARY;
