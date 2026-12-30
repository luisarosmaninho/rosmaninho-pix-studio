/**
 * Locais das fotografias — SÓ SERVIDOR.
 *
 * Regra da Rosmaninho: o local de cada fotografia fica identificado
 * internamente (para a descrição tecer a história verdadeira), mas nunca
 * é mostrado nem entregue ao visitante. Este ficheiro é `.server.ts`:
 * o TanStack Start recusa importá-lo em código do browser, por isso os
 * locais não entram no bundle nem nos dados das páginas públicas.
 * Só o admin autenticado os recebe (getAdminPhotos em content-fns.ts).
 */
export const PHOTO_LOCATIONS: Record<string, string> = {
  "porto-street": "Rua das Flores, Porto",
  "coimbra": "Alta de Coimbra, vista do Mondego",
  "porto-bridge": "Ponte Luiz I, Porto–Gaia",
  "coimbra-skyline": "Coimbra",
  "porto-douro": "Porto, descida para o Douro",
  "arco-coimbra": "Arco de Almedina, Coimbra",
  "village-alley": "Monsanto, Idanha-a-Nova",
  "stone-village": "Monsanto, Idanha-a-Nova",
  "farol-peniche": "Forte de São Miguel Arcanjo, Nazaré",
  "arvore-calcada": "Avenida do Brasil, Figueira da Foz",
  "porto-cupula": "Baixa do Porto",
  "porto-azulejos": "Porto",
  "porto-rua-calcada": "Rua de Santa Catarina, Porto",
  "porto-ribeira": "Cais da Ribeira, Porto",
  "porto-luisi": "Ribeira, Porto",
  "sunset-beach": "Foz do Mondego, Figueira da Foz",
  "barco-douro": "Rio Douro, cais do Porto/Gaia",
  "mar-tetrapodos": "Molhe sul, Figueira da Foz",
  "rua-descida": "Novo Horizonte, Eiras/Santa Apolónia, Coimbra",
  "candeeiro-rua": "Coimbra",
  "cidade-nevoa": "Coimbra",
  "cidade-cores": "Coimbra",
  "praca-fonte": "Praça da República (Arcada), Braga",
  "exposicao-rua": "Praça da República, Coimbra",
  "coimbra-cima": "Coimbra",
  "edificio-classico": "Palácio dos Carrancas, Porto",
  "porto-ribeira-panorama": "Ribeira, Porto",
  "metro-porto": "Ponte D. Luís I, Porto",
  "mondego-figura": "Ourense, Galiza",
  "porto-douro-barca": "Ribeira, Porto",
  "dom-luis-douro": "Ponte D. Luís I, Porto–Gaia",
  "mar-panorama": "Cabo Mondego, Figueira da Foz",
  "mar-nuvens": "Cabo Mondego, Figueira da Foz",
  "mar-vasto": "Cabo Mondego, Figueira da Foz",
  "mar-calmo": "Cabo Mondego, Figueira da Foz",
  "mar-edificio": "Cabo Mondego, Figueira da Foz",
  "praia-longa": "Quiaios, Figueira da Foz",
  "costa-vila": "Praia de Quiaios, Figueira da Foz",
  "costa-floresta": "Praia de Quiaios, Figueira da Foz",
  "fabrica-cabo": "Cabo Mondego, Figueira da Foz",
  "farol-entrada": "Farol do Cabo Mondego, Figueira da Foz",
  "farol-frente": "Farol do Cabo Mondego, Figueira da Foz",
};
