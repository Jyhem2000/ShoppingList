import type { PaletteColor } from "@/ui/palette";

/**
 * Fausses données de la maquette : la liste (par catégorie) et le mode courses (un rayon,
 * « À placer »), tels que l'app les affiche.
 */
export interface MockItem {
  label: string;
  icon?: string;
  details?: string;
  quantity: string;
  checked?: boolean;
  inSeason?: boolean;
}

export interface MockAisle {
  label: string;
  icon?: string;
  /** Couleur d'un rayon (mode courses) ; une catégorie n'en a pas. */
  color?: PaletteColor;
  items: MockItem[];
}

/**
 * La liste, rangée par catégorie (indépendante du magasin) ; assez d'articles dans une
 * catégorie pour voir son bandeau rester collé, et des articles déjà dans le caddie.
 */
export const mockAisles: MockAisle[] = [
  {
    label: "Fruits",
    icon: "apple",
    items: [
      {
        label: "Pommes",
        icon: "pommes",
        details: "Gala ou Golden",
        quantity: "1 kg",
        inSeason: true,
      },
      { label: "Bananes", icon: "bananes", quantity: "× 6", checked: true },
      { label: "Citrons", icon: "citrons", quantity: "× 3" },
      { label: "Kiwis", icon: "kiwis", quantity: "× 4" },
      { label: "Oranges", icon: "oranges", quantity: "2 kg" },
    ],
  },
  {
    label: "Légumes",
    icon: "carrot",
    items: [{ label: "Carottes", icon: "carottes", quantity: "1 kg" }],
  },
  {
    label: "Pain & Viennoiseries",
    icon: "croissant",
    items: [
      { label: "Baguette", icon: "baguette", quantity: "× 2" },
      {
        label: "Croissants",
        icon: "croissants",
        details: "pur beurre",
        quantity: "× 4",
        checked: true,
      },
    ],
  },
  {
    label: "Autres",
    icon: "shopping-basket",
    items: [{ label: "Sauce nuoc-mâm", quantity: "× 1" }],
  },
];

/** Rayon en mode courses : lignes cochées en bas. */
export const mockShoppingAisle: MockAisle = {
  // Rayon sans nom : œufs, lait, yaourts, tous de la famille « Frais ». Bleu ciel :
  // un rayon à venir prend sa couleur, à ne pas confondre avec l'or du rayon en cours.
  label: "Frais",
  icon: "milk",
  color: "ciel",
  items: [
    { label: "Œufs", icon: "oeufs", quantity: "× 6" },
    { label: "Beurre", icon: "beurre", details: "doux", quantity: "250 g" },
    {
      label: "Lait",
      icon: "lait",
      quantity: "6 L",
      checked: true,
    },
    { label: "Comté", icon: "comte", quantity: "200 g", checked: true },
  ],
};

/** « À placer » en mode courses : un sous-groupe par catégorie. */
export const mockUnplaced: MockAisle[] = [
  {
    label: "Fruits",
    icon: "apple",
    items: [{ label: "Citrons", icon: "citrons", quantity: "× 3" }],
  },
  {
    label: "Café & Thé",
    icon: "coffee",
    items: [
      { label: "Café", icon: "cafe", details: "en grains", quantity: "× 1" },
    ],
  },
];

export const mockCatalog: {
  label: string;
  icon?: string;
  quantity?: string;
  inSeason?: boolean;
}[] = [
  {
    label: "Pommes",
    icon: "pommes",
    quantity: "1 kg",
    inSeason: true,
  },
  { label: "Tomates", icon: "tomates" },
  { label: "Avocats", icon: "avocats" },
  {
    label: "Pommes de terre",
    icon: "pommes-de-terre",
    quantity: "2 kg",
  },
  { label: "Oignons", icon: "oignons" },
  { label: "Citrons", icon: "citrons", inSeason: true },
  { label: "Fraises", icon: "fraises" },
  { label: "Ail", icon: "ail" },
  { label: "Sauce nuoc-mâm" },
];

export const mockColors: { token: string; label: string; className: string }[] =
  [
    { token: "--bg", label: "Fond 1 · app", className: "bg-bg" },
    { token: "--surface", label: "Fond 2 · cartes", className: "bg-surface" },
    { token: "--raised", label: "Fond 3 · surélevé", className: "bg-raised" },
    { token: "--border", label: "Séparateurs", className: "bg-border" },
    { token: "--text", label: "Texte", className: "bg-text" },
    {
      token: "--text-muted",
      label: "Texte secondaire",
      className: "bg-text-muted",
    },
    {
      token: "--text-faint",
      label: "Texte discret · onglets",
      className: "bg-text-faint",
    },
    {
      token: "--outline",
      label: "Contour des champs",
      className: "bg-outline",
    },
    {
      token: "--primary",
      label: "Violet · ce qui s'actionne",
      className: "bg-primary",
    },
    {
      token: "--primary-fill",
      label: "Violet plein · bouton principal",
      className: "bg-primary-fill",
    },
    {
      token: "--gold",
      label: "Or · aplats",
      className: "bg-gold",
    },
    {
      token: "--gold-soft",
      label: "Or pâle · grandes surfaces",
      className: "bg-gold-soft",
    },
    { token: "--disabled", label: "Désactivé", className: "bg-disabled" },
    { token: "--success", label: "Succès", className: "bg-success" },
    { token: "--info", label: "Information", className: "bg-info" },
    { token: "--warning", label: "Attention", className: "bg-warning" },
    { token: "--danger", label: "Danger", className: "bg-danger" },
    { token: "--season", label: "Saison", className: "bg-season" },
  ];
