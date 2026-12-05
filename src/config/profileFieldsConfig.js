export const roleFieldsConfig = {
  coach: [
    {
      name: "specialite",
      label: "Spécialité",
      type: "select",
      required: true,
      options: [
        { value: "Musculation", label: "Musculation" },
        { value: "yoga", label: "Yoga" },
        { value: "boxe", label: "Boxe" },
        { value: "cardio", label: "Cardio" },
        { value: "pilates", label: "Pilates" },
        { value: "autre", label: "Autre" },
      ],
    },

    {
      name: "bio",
      label: "Bio (optionnel)",
      type: "text",
      required: false,
      multiline: true,
      placeholder: "Parler-nous brièvement de votre expérience de coaching",
    },
  ],

  salle: [
    { name: "adresse", label: "Adresse", type: "text", required: "true" },
  ],

  pratiquant: [
    // No extra fields for this role
  ],
};

export const commonFields = [
  {
    name: "telephone",
    label: "Téléphone",
    type: "tel",
    placeholder: "06 ** ** ** **",
    icon: "phone",
    required: true,
  },
  {
    name: "city",
    label: "Ville",
    type: "text",
    icon: "location",
    placeholder: "casablanca",
    required: true,
  },
];
