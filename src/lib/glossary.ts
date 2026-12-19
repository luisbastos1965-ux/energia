export interface GlossaryEntry {
  term: string;
  definition: string;
  pageRef?: string;
}

export const MB1_ENERGIA_GLOSSARY: Record<string, GlossaryEntry> = {
  combustiveis_fosseis: {
    term: "Combustíveis fósseis",
    definition:
      "Fontes de energia não renováveis (carvão, petróleo e gás natural) resultantes da decomposição de matéria orgânica há milhões de anos.",
    pageRef: "MB1, p. 38",
  },
  energia_primaria: {
    term: "Energia primária",
    definition:
      "Energia obtida da transformação direta das fontes energéticas (ex.: carvão, petróleo, geotermia).",
    pageRef: "MB1, p. 40",
  },
  energia_secundaria: {
    term: "Energia secundária",
    definition:
      "Energia obtida pela transformação das fontes primárias (ex.: eletricidade, gasolina, gasóleo).",
    pageRef: "MB1, p. 40",
  },
  geotermia: {
    term: "Geotermia",
    definition:
      "Energia renovável que aproveita o calor do interior da Terra. Nos Açores produz eletricidade 24h/dia, mas não pode ser transportada para o continente.",
    pageRef: "MB1, p. 44",
  },
  recursos_exogenos: {
    term: "Recursos exógenos",
    definition:
      "Bens ou recursos disponíveis noutro país ou região que têm de ser importados (ex.: petróleo e gás natural consumidos em Portugal).",
    pageRef: "MB1, p. 57",
  },
  fer: {
    term: "Fontes de Energia Renovável (FER)",
    definition:
      "Fontes sustentáveis e essencialmente inesgotáveis na Natureza (solar, eólica, hídrica, biomassa e geotérmica).",
    pageRef: "MB1, p. 44 e 57",
  },
};
