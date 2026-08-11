/* ============================================================
   REUSABLE SUBJECT BLUEPRINTS
   ============================================================ */

const PHYSICS = {
  name: "Physics",
  chapters: [
    {
      name: "Units and Measurements",
      topics: [
        "Physical Quantities",
        "Dimensional Analysis",
        "Errors and Uncertainty",
        "Significant Figures",
      ],
    },
    {
      name: "Kinematics",
      topics: [
        "Motion in a Straight Line",
        "Relative Velocity",
        "Projectile Motion",
        "Motion in a Plane",
      ],
    },
    {
      name: "Laws of Motion",
      topics: [
        "Newton's Laws",
        "Friction",
        "Circular Motion Dynamics",
        "Pseudo Forces",
      ],
    },
    {
      name: "Work, Energy and Power",
      topics: [
        "Work Done by Forces",
        "Kinetic and Potential Energy",
        "Conservation of Energy",
        "Collisions",
      ],
    },
    {
      name: "Rotational Motion",
      topics: [
        "Centre of Mass",
        "Torque and Angular Momentum",
        "Moment of Inertia",
        "Rolling Motion",
      ],
    },
    {
      name: "Gravitation",
      topics: [
        "Newton's Law of Gravitation",
        "Gravitational Potential Energy",
        "Kepler's Laws",
        "Satellites and Escape Velocity",
      ],
    },
    {
      name: "Mechanical Properties of Solids",
      topics: ["Stress and Strain", "Hooke's Law", "Elastic Moduli"],
    },
    {
      name: "Mechanical Properties of Fluids",
      topics: [
        "Pressure and Pascal's Law",
        "Buoyancy",
        "Viscosity",
        "Surface Tension",
        "Bernoulli's Principle",
      ],
    },
    {
      name: "Thermal Properties of Matter",
      topics: [
        "Thermal Expansion",
        "Calorimetry",
        "Heat Transfer",
        "Newton's Law of Cooling",
      ],
    },
    {
      name: "Thermodynamics",
      topics: [
        "Zeroth and First Law",
        "Thermodynamic Processes",
        "Second Law",
        "Heat Engines and Refrigerators",
      ],
    },
    {
      name: "Kinetic Theory of Gases",
      topics: [
        "Ideal Gas Equation",
        "Kinetic Interpretation of Temperature",
        "Degrees of Freedom",
        "Mean Free Path",
      ],
    },
    {
      name: "Oscillations",
      topics: [
        "Simple Harmonic Motion",
        "Spring-Mass System",
        "Simple Pendulum",
        "Damped and Forced Oscillations",
      ],
    },
    {
      name: "Waves",
      topics: [
        "Wave Motion",
        "Superposition and Standing Waves",
        "Beats",
        "Doppler Effect",
      ],
    },
    {
      name: "Electrostatics",
      topics: [
        "Coulomb's Law",
        "Electric Field and Dipoles",
        "Gauss's Law",
        "Electric Potential",
        "Capacitance",
      ],
    },
    {
      name: "Current Electricity",
      topics: [
        "Ohm's Law and Resistivity",
        "Kirchhoff's Laws",
        "Wheatstone Bridge",
        "Potentiometer",
        "Cells and EMF",
      ],
    },
    {
      name: "Magnetic Effects of Current and Magnetism",
      topics: [
        "Biot-Savart Law",
        "Ampere's Circuital Law",
        "Force on Moving Charge",
        "Magnetic Dipole",
        "Earth's Magnetism",
      ],
    },
    {
      name: "Electromagnetic Induction",
      topics: [
        "Faraday's Law",
        "Lenz's Law",
        "Self and Mutual Inductance",
        "Eddy Currents",
      ],
    },
    {
      name: "Alternating Current",
      topics: [
        "AC Circuits",
        "LCR Series Circuit",
        "Resonance",
        "Transformers",
        "Power in AC",
      ],
    },
    {
      name: "Electromagnetic Waves",
      topics: ["Displacement Current", "EM Spectrum", "Properties of EM Waves"],
    },
    {
      name: "Ray Optics and Optical Instruments",
      topics: [
        "Reflection at Spherical Surfaces",
        "Refraction and TIR",
        "Lenses and Mirrors",
        "Prism and Dispersion",
        "Optical Instruments",
      ],
    },
    {
      name: "Wave Optics",
      topics: [
        "Huygens Principle",
        "Young's Double Slit",
        "Diffraction",
        "Polarisation",
      ],
    },
    {
      name: "Dual Nature of Radiation and Matter",
      topics: ["Photoelectric Effect", "de Broglie Wavelength", "Matter Waves"],
    },
    {
      name: "Atoms and Nuclei",
      topics: [
        "Rutherford and Bohr Model",
        "Hydrogen Spectrum",
        "Radioactivity",
        "Nuclear Fission and Fusion",
        "Mass-Energy Equivalence",
      ],
    },
    {
      name: "Semiconductor Electronics",
      topics: [
        "Energy Bands",
        "PN Junction Diode",
        "Rectifiers",
        "Transistors",
        "Logic Gates",
      ],
    },
  ],
};

const CHEMISTRY = {
  name: "Chemistry",
  chapters: [
    {
      name: "Some Basic Concepts of Chemistry",
      topics: [
        "Mole Concept",
        "Stoichiometry",
        "Empirical and Molecular Formula",
        "Concentration Terms",
      ],
    },
    {
      name: "Structure of Atom",
      topics: [
        "Bohr's Model",
        "Quantum Numbers",
        "Orbitals and Electronic Configuration",
        "Heisenberg Principle",
      ],
    },
    {
      name: "Classification of Elements and Periodicity",
      topics: [
        "Modern Periodic Table",
        "Atomic Radius",
        "Ionisation Enthalpy",
        "Electronegativity",
      ],
    },
    {
      name: "Chemical Bonding and Molecular Structure",
      topics: [
        "Ionic and Covalent Bonding",
        "VSEPR Theory",
        "Hybridisation",
        "Molecular Orbital Theory",
        "Hydrogen Bonding",
      ],
    },
    {
      name: "States of Matter",
      topics: [
        "Gas Laws",
        "Ideal and Real Gases",
        "Liquefaction",
        "Intermolecular Forces",
      ],
    },
    {
      name: "Thermodynamics",
      topics: [
        "First Law",
        "Enthalpy and Hess's Law",
        "Entropy",
        "Gibbs Free Energy",
      ],
    },
    {
      name: "Equilibrium",
      topics: [
        "Chemical Equilibrium",
        "Le Chatelier's Principle",
        "Ionic Equilibrium",
        "pH and Buffers",
        "Solubility Product",
      ],
    },
    {
      name: "Redox Reactions",
      topics: [
        "Oxidation Number",
        "Balancing Redox Equations",
        "Redox Titrations",
      ],
    },
    {
      name: "Solutions",
      topics: [
        "Concentration Units",
        "Raoult's Law",
        "Colligative Properties",
        "Van't Hoff Factor",
      ],
    },
    {
      name: "Electrochemistry",
      topics: [
        "Electrochemical Cells",
        "Nernst Equation",
        "Conductance",
        "Electrolysis",
        "Batteries and Corrosion",
      ],
    },
    {
      name: "Chemical Kinetics",
      topics: [
        "Rate of Reaction",
        "Order and Molecularity",
        "Integrated Rate Laws",
        "Arrhenius Equation",
        "Collision Theory",
      ],
    },
    {
      name: "Surface Chemistry",
      topics: ["Adsorption", "Catalysis", "Colloids", "Emulsions"],
    },
    {
      name: "Solid State",
      topics: [
        "Crystal Lattices",
        "Unit Cells and Packing",
        "Defects in Solids",
        "Electrical and Magnetic Properties",
      ],
    },
    {
      name: "Hydrogen and s-Block Elements",
      topics: [
        "Hydrogen and Hydrides",
        "Alkali Metals",
        "Alkaline Earth Metals",
        "Important Compounds",
      ],
    },
    {
      name: "p-Block Elements",
      topics: [
        "Group 13 and 14",
        "Group 15 and 16",
        "Group 17 and 18",
        "Anomalous Behaviour",
      ],
    },
    {
      name: "d and f Block Elements",
      topics: [
        "Transition Elements",
        "Lanthanoids and Actinoids",
        "Important Compounds (KMnO4, K2Cr2O7)",
      ],
    },
    {
      name: "Coordination Compounds",
      topics: [
        "Nomenclature",
        "Werner's Theory",
        "Isomerism",
        "Crystal Field Theory",
        "Applications",
      ],
    },
    {
      name: "General Principles of Isolation of Elements",
      topics: ["Concentration of Ores", "Extraction Methods", "Refining"],
    },
    {
      name: "Organic Chemistry - Basic Principles",
      topics: [
        "IUPAC Nomenclature",
        "Isomerism",
        "Electronic Effects",
        "Reaction Intermediates",
        "Purification Techniques",
      ],
    },
    {
      name: "Hydrocarbons",
      topics: ["Alkanes", "Alkenes", "Alkynes", "Aromatic Hydrocarbons"],
    },
    {
      name: "Haloalkanes and Haloarenes",
      topics: [
        "Preparation Methods",
        "SN1 and SN2 Reactions",
        "Elimination Reactions",
      ],
    },
    {
      name: "Alcohols, Phenols and Ethers",
      topics: [
        "Preparation and Properties",
        "Reactions of Phenol",
        "Williamson Synthesis",
      ],
    },
    {
      name: "Aldehydes, Ketones and Carboxylic Acids",
      topics: [
        "Nucleophilic Addition",
        "Aldol and Cannizzaro",
        "Acidity of Carboxylic Acids",
        "Named Reactions",
      ],
    },
    {
      name: "Amines",
      topics: [
        "Classification and Basicity",
        "Preparation Methods",
        "Diazonium Salts",
      ],
    },
    {
      name: "Biomolecules",
      topics: [
        "Carbohydrates",
        "Proteins and Enzymes",
        "Vitamins",
        "Nucleic Acids",
      ],
    },
    {
      name: "Polymers",
      topics: [
        "Classification",
        "Addition and Condensation Polymerisation",
        "Biodegradable Polymers",
      ],
    },
    {
      name: "Chemistry in Everyday Life",
      topics: [
        "Drugs and their Classification",
        "Soaps and Detergents",
        "Food Additives",
      ],
    },
  ],
};

const MATHEMATICS = {
  name: "Mathematics",
  chapters: [
    {
      name: "Sets, Relations and Functions",
      topics: [
        "Set Operations",
        "Types of Relations",
        "Types of Functions",
        "Composition and Inverse",
      ],
    },
    {
      name: "Complex Numbers and Quadratic Equations",
      topics: [
        "Algebra of Complex Numbers",
        "Argand Plane and Polar Form",
        "De Moivre's Theorem",
        "Roots of Quadratic Equations",
      ],
    },
    {
      name: "Matrices and Determinants",
      topics: [
        "Types of Matrices",
        "Determinant Properties",
        "Adjoint and Inverse",
        "System of Linear Equations",
      ],
    },
    {
      name: "Permutations and Combinations",
      topics: [
        "Fundamental Principle of Counting",
        "Permutations",
        "Combinations",
        "Circular Arrangements",
      ],
    },
    {
      name: "Binomial Theorem",
      topics: [
        "General and Middle Term",
        "Binomial Coefficients",
        "Multinomial Expansion",
      ],
    },
    {
      name: "Sequences and Series",
      topics: [
        "Arithmetic Progression",
        "Geometric Progression",
        "Harmonic Progression",
        "Special Series",
      ],
    },
    {
      name: "Trigonometry",
      topics: [
        "Trigonometric Ratios and Identities",
        "Trigonometric Equations",
        "Inverse Trigonometric Functions",
        "Properties of Triangles",
        "Heights and Distances",
      ],
    },
    {
      name: "Limits, Continuity and Differentiability",
      topics: [
        "Evaluation of Limits",
        "Continuity",
        "Differentiability",
        "Rolle's and Mean Value Theorem",
      ],
    },
    {
      name: "Differentiation",
      topics: [
        "Rules of Differentiation",
        "Implicit and Parametric Differentiation",
        "Higher Order Derivatives",
      ],
    },
    {
      name: "Applications of Derivatives",
      topics: [
        "Rate of Change",
        "Tangents and Normals",
        "Increasing and Decreasing Functions",
        "Maxima and Minima",
      ],
    },
    {
      name: "Integral Calculus",
      topics: [
        "Indefinite Integrals",
        "Integration by Parts and Substitution",
        "Definite Integrals",
        "Properties of Definite Integrals",
      ],
    },
    {
      name: "Applications of Integrals",
      topics: ["Area Under Curves", "Area Between Curves"],
    },
    {
      name: "Differential Equations",
      topics: [
        "Order and Degree",
        "Variable Separable",
        "Homogeneous Equations",
        "Linear Differential Equations",
      ],
    },
    {
      name: "Straight Lines",
      topics: [
        "Slope and Forms of Line",
        "Angle Between Lines",
        "Distance Formulae",
        "Family of Lines",
      ],
    },
    {
      name: "Circles",
      topics: [
        "Equation of Circle",
        "Tangents and Normals",
        "Family of Circles",
        "Radical Axis",
      ],
    },
    {
      name: "Conic Sections",
      topics: [
        "Parabola",
        "Ellipse",
        "Hyperbola",
        "Tangents and Normals to Conics",
      ],
    },
    {
      name: "Three Dimensional Geometry",
      topics: [
        "Direction Cosines and Ratios",
        "Line in Space",
        "Plane in Space",
        "Shortest Distance",
      ],
    },
    {
      name: "Vector Algebra",
      topics: [
        "Vector Operations",
        "Dot Product",
        "Cross Product",
        "Scalar Triple Product",
      ],
    },
    {
      name: "Statistics",
      topics: [
        "Measures of Central Tendency",
        "Mean Deviation",
        "Variance and Standard Deviation",
      ],
    },
    {
      name: "Probability",
      topics: [
        "Classical Probability",
        "Conditional Probability",
        "Bayes' Theorem",
        "Random Variables and Distributions",
      ],
    },
    {
      name: "Mathematical Reasoning",
      topics: [
        "Statements and Logical Connectives",
        "Tautology and Contradiction",
      ],
    },
  ],
};

const BOTANY = {
  name: "Botany",
  chapters: [
    {
      name: "The Living World",
      topics: ["Diversity of Life", "Taxonomic Categories", "Taxonomical Aids"],
    },
    {
      name: "Biological Classification",
      topics: [
        "Five Kingdom Classification",
        "Monera and Protista",
        "Fungi",
        "Viruses and Lichens",
      ],
    },
    {
      name: "Plant Kingdom",
      topics: [
        "Algae",
        "Bryophytes",
        "Pteridophytes",
        "Gymnosperms and Angiosperms",
      ],
    },
    {
      name: "Morphology of Flowering Plants",
      topics: [
        "Root, Stem and Leaf",
        "Inflorescence",
        "Flower, Fruit and Seed",
        "Families of Plants",
      ],
    },
    {
      name: "Anatomy of Flowering Plants",
      topics: [
        "Tissue Systems",
        "Anatomy of Root, Stem, Leaf",
        "Secondary Growth",
      ],
    },
    {
      name: "Cell: The Unit of Life",
      topics: [
        "Cell Theory",
        "Prokaryotic and Eukaryotic Cells",
        "Cell Organelles",
      ],
    },
    {
      name: "Cell Cycle and Cell Division",
      topics: ["Mitosis", "Meiosis", "Significance of Cell Division"],
    },
    {
      name: "Photosynthesis in Higher Plants",
      topics: [
        "Light Reaction",
        "C3 and C4 Pathways",
        "Photorespiration",
        "Factors Affecting Photosynthesis",
      ],
    },
    {
      name: "Respiration in Plants",
      topics: [
        "Glycolysis",
        "Krebs Cycle",
        "Electron Transport System",
        "Respiratory Quotient",
      ],
    },
    {
      name: "Plant Growth and Development",
      topics: [
        "Phases of Growth",
        "Plant Growth Regulators",
        "Photoperiodism and Vernalisation",
      ],
    },
    {
      name: "Transport in Plants",
      topics: [
        "Diffusion and Osmosis",
        "Water and Mineral Transport",
        "Transpiration",
        "Phloem Transport",
      ],
    },
    {
      name: "Mineral Nutrition",
      topics: [
        "Essential Elements",
        "Deficiency Symptoms",
        "Nitrogen Fixation",
      ],
    },
    {
      name: "Sexual Reproduction in Flowering Plants",
      topics: [
        "Pre-fertilisation Structures",
        "Pollination",
        "Double Fertilisation",
        "Post-fertilisation Events",
      ],
    },
    {
      name: "Principles of Inheritance and Variation",
      topics: [
        "Mendel's Laws",
        "Deviations from Mendelism",
        "Chromosomal Theory",
        "Genetic Disorders",
      ],
    },
    {
      name: "Molecular Basis of Inheritance",
      topics: [
        "DNA Structure",
        "Replication",
        "Transcription and Translation",
        "Gene Regulation",
        "Human Genome Project",
      ],
    },
    {
      name: "Ecology and Environment",
      topics: [
        "Organism and Population",
        "Ecosystem",
        "Biodiversity and Conservation",
        "Environmental Issues",
      ],
    },
  ],
};

const ZOOLOGY = {
  name: "Zoology",
  chapters: [
    {
      name: "Animal Kingdom",
      topics: [
        "Basis of Classification",
        "Non-Chordates",
        "Chordates",
        "Salient Features of Phyla",
      ],
    },
    {
      name: "Structural Organisation in Animals",
      topics: ["Animal Tissues", "Morphology of Earthworm, Cockroach, Frog"],
    },
    {
      name: "Biomolecules",
      topics: [
        "Carbohydrates and Lipids",
        "Proteins",
        "Enzymes and Enzyme Kinetics",
        "Nucleic Acids",
      ],
    },
    {
      name: "Digestion and Absorption",
      topics: [
        "Alimentary Canal",
        "Digestive Glands and Enzymes",
        "Absorption and Assimilation",
        "Disorders",
      ],
    },
    {
      name: "Breathing and Exchange of Gases",
      topics: [
        "Respiratory Organs",
        "Mechanism of Breathing",
        "Transport of Gases",
        "Respiratory Disorders",
      ],
    },
    {
      name: "Body Fluids and Circulation",
      topics: [
        "Blood and Lymph",
        "Human Heart",
        "Cardiac Cycle and ECG",
        "Circulatory Disorders",
      ],
    },
    {
      name: "Excretory Products and Elimination",
      topics: [
        "Human Excretory System",
        "Urine Formation",
        "Regulation of Kidney Function",
        "Disorders",
      ],
    },
    {
      name: "Locomotion and Movement",
      topics: [
        "Types of Movement",
        "Muscle Contraction",
        "Skeletal System",
        "Joints and Disorders",
      ],
    },
    {
      name: "Neural Control and Coordination",
      topics: [
        "Neuron and Nerve Impulse",
        "Central Nervous System",
        "Sense Organs",
      ],
    },
    {
      name: "Chemical Coordination and Integration",
      topics: [
        "Endocrine Glands",
        "Hormones of Heart, Kidney and Gut",
        "Mechanism of Hormone Action",
      ],
    },
    {
      name: "Human Reproduction",
      topics: [
        "Male and Female Reproductive System",
        "Gametogenesis",
        "Menstrual Cycle",
        "Pregnancy and Lactation",
      ],
    },
    {
      name: "Reproductive Health",
      topics: [
        "Population Control",
        "Contraception",
        "MTP and STDs",
        "Infertility and ART",
      ],
    },
    {
      name: "Evolution",
      topics: [
        "Origin of Life",
        "Evidences of Evolution",
        "Hardy-Weinberg Principle",
        "Human Evolution",
      ],
    },
    {
      name: "Human Health and Disease",
      topics: [
        "Infectious Diseases",
        "Immunity",
        "AIDS and Cancer",
        "Drugs and Alcohol Abuse",
      ],
    },
    {
      name: "Biotechnology: Principles and Processes",
      topics: [
        "Restriction Enzymes and Vectors",
        "Recombinant DNA Technology",
        "PCR and Gel Electrophoresis",
        "Bioreactors",
      ],
    },
    {
      name: "Biotechnology and its Applications",
      topics: [
        "Applications in Agriculture",
        "Applications in Medicine",
        "Transgenic Animals",
        "Biosafety and Ethics",
      ],
    },
    {
      name: "Microbes in Human Welfare",
      topics: [
        "Microbes in Household Products",
        "Industrial Products",
        "Sewage Treatment",
        "Biofertilisers and Biocontrol",
      ],
    },
  ],
};

const BIOLOGY = {
  name: "Biology",
  chapters: [...BOTANY.chapters, ...ZOOLOGY.chapters],
};

const ENGLISH_LANGUAGE = {
  name: "English Language",
  chapters: [
    {
      name: "Reading Comprehension",
      topics: [
        "Fact-based Passages",
        "Inference-based Questions",
        "Tone and Attitude",
      ],
    },
    {
      name: "Grammar",
      topics: [
        "Parts of Speech",
        "Tenses",
        "Subject-Verb Agreement",
        "Articles and Prepositions",
        "Error Spotting",
      ],
    },
    {
      name: "Vocabulary",
      topics: [
        "Synonyms and Antonyms",
        "One Word Substitution",
        "Idioms and Phrases",
        "Spelling Correction",
      ],
    },
    {
      name: "Verbal Ability",
      topics: [
        "Para Jumbles",
        "Sentence Completion",
        "Cloze Test",
        "Para Summary",
      ],
    },
  ],
};

const QUANTITATIVE_APTITUDE = {
  name: "Quantitative Aptitude",
  chapters: [
    {
      name: "Number System",
      topics: [
        "Divisibility Rules",
        "HCF and LCM",
        "Remainder Theorem",
        "Surds and Indices",
      ],
    },
    {
      name: "Arithmetic",
      topics: [
        "Percentage",
        "Profit and Loss",
        "Simple and Compound Interest",
        "Ratio and Proportion",
        "Average",
        "Mixture and Alligation",
      ],
    },
    {
      name: "Time and Work",
      topics: ["Work Efficiency", "Pipes and Cisterns", "Wages"],
    },
    {
      name: "Time, Speed and Distance",
      topics: ["Relative Speed", "Trains", "Boats and Streams", "Races"],
    },
    {
      name: "Algebra",
      topics: [
        "Linear Equations",
        "Quadratic Equations",
        "Inequalities",
        "Functions",
        "Progressions",
      ],
    },
    {
      name: "Geometry and Mensuration",
      topics: [
        "Lines and Angles",
        "Triangles",
        "Circles",
        "2D Mensuration",
        "3D Mensuration",
        "Coordinate Geometry",
      ],
    },
    {
      name: "Modern Maths",
      topics: [
        "Permutation and Combination",
        "Probability",
        "Set Theory",
        "Logarithms",
      ],
    },
    {
      name: "Data Interpretation",
      topics: [
        "Tables",
        "Bar and Line Graphs",
        "Pie Charts",
        "Caselets",
        "Data Sufficiency",
      ],
    },
  ],
};

const REASONING = {
  name: "Reasoning Ability",
  chapters: [
    {
      name: "Verbal Reasoning",
      topics: [
        "Analogy",
        "Classification",
        "Series Completion",
        "Coding-Decoding",
        "Blood Relations",
        "Direction Sense",
      ],
    },
    {
      name: "Logical Reasoning",
      topics: [
        "Syllogism",
        "Statement and Assumptions",
        "Statement and Conclusions",
        "Cause and Effect",
        "Course of Action",
      ],
    },
    {
      name: "Analytical Reasoning",
      topics: [
        "Seating Arrangement",
        "Puzzles",
        "Ordering and Ranking",
        "Input-Output",
      ],
    },
    {
      name: "Non-Verbal Reasoning",
      topics: [
        "Mirror and Water Images",
        "Paper Folding and Cutting",
        "Embedded Figures",
        "Figure Series",
      ],
    },
  ],
};

const GENERAL_AWARENESS = {
  name: "General Awareness",
  chapters: [
    {
      name: "Current Affairs",
      topics: [
        "National Affairs",
        "International Affairs",
        "Sports",
        "Awards and Honours",
        "Books and Authors",
      ],
    },
    {
      name: "History",
      topics: [
        "Ancient India",
        "Medieval India",
        "Modern India",
        "Indian Freedom Struggle",
      ],
    },
    {
      name: "Geography",
      topics: [
        "Physical Geography",
        "Indian Geography",
        "World Geography",
        "Economic Geography",
      ],
    },
    {
      name: "Indian Polity",
      topics: [
        "Constitution",
        "Parliament and Judiciary",
        "Fundamental Rights and Duties",
        "Panchayati Raj",
      ],
    },
    {
      name: "Economy",
      topics: [
        "Basic Concepts",
        "Banking and Finance",
        "Budget and Taxation",
        "Government Schemes",
      ],
    },
    {
      name: "General Science",
      topics: [
        "Physics Basics",
        "Chemistry Basics",
        "Biology Basics",
        "Science and Technology",
      ],
    },
    {
      name: "Static GK",
      topics: [
        "Important Days",
        "Capitals and Currencies",
        "Organisations and Headquarters",
        "Dances, Festivals and Monuments",
      ],
    },
  ],
};

const LEGAL_APTITUDE = {
  name: "Legal Reasoning",
  chapters: [
    {
      name: "Legal Principles and Facts",
      topics: ["Principle-Fact Application", "Legal Maxims"],
    },
    {
      name: "Law of Torts",
      topics: [
        "Negligence",
        "Nuisance",
        "Vicarious Liability",
        "Strict and Absolute Liability",
      ],
    },
    {
      name: "Law of Contracts",
      topics: [
        "Offer and Acceptance",
        "Consideration",
        "Capacity to Contract",
        "Breach and Remedies",
      ],
    },
    {
      name: "Criminal Law",
      topics: [
        "General Exceptions",
        "Offences Against Body",
        "Offences Against Property",
      ],
    },
    {
      name: "Constitutional Law",
      topics: [
        "Fundamental Rights",
        "Directive Principles",
        "Constitutional Amendments",
        "Landmark Judgements",
      ],
    },
    {
      name: "Legal Current Affairs",
      topics: ["Recent Judgements", "New Legislations"],
    },
  ],
};

const UPSC_GS = {
  name: "General Studies",
  chapters: [
    {
      name: "Indian History and Culture",
      topics: [
        "Ancient India",
        "Medieval India",
        "Modern India",
        "Art and Culture",
        "Freedom Movement",
      ],
    },
    {
      name: "Geography",
      topics: [
        "Physical Geography",
        "Indian Geography",
        "World Geography",
        "Resource Distribution",
      ],
    },
    {
      name: "Indian Polity and Governance",
      topics: [
        "Constitution",
        "Union and State Government",
        "Judiciary",
        "Local Governance",
        "Rights Issues",
      ],
    },
    {
      name: "Economic and Social Development",
      topics: [
        "Economic Growth",
        "Poverty and Inclusion",
        "Demographics",
        "Social Sector Initiatives",
      ],
    },
    {
      name: "Environment and Ecology",
      topics: [
        "Biodiversity",
        "Climate Change",
        "Conservation",
        "Environmental Legislation",
      ],
    },
    {
      name: "Science and Technology",
      topics: [
        "Space Technology",
        "Biotechnology",
        "Defence Technology",
        "IT and Computers",
      ],
    },
    {
      name: "Current Affairs",
      topics: [
        "National Issues",
        "International Relations",
        "Reports and Indices",
        "Schemes and Policies",
      ],
    },
  ],
};

const CSAT = {
  name: "CSAT",
  chapters: [
    {
      name: "Comprehension",
      topics: ["Passage Based Questions", "Interpersonal Skills"],
    },
    {
      name: "Logical Reasoning and Analytical Ability",
      topics: ["Syllogism", "Puzzles", "Statement-Argument"],
    },
    {
      name: "Basic Numeracy",
      topics: ["Number System", "Arithmetic", "Data Interpretation"],
    },
  ],
};

const GENERAL_ENGLISH = { ...ENGLISH_LANGUAGE, name: "English" };
const GENERAL_INTELLIGENCE = {
  ...REASONING,
  name: "General Intelligence and Reasoning",
};

/* ============================================================
   EXAM → SUBJECTS MAPPING  (keys must match exam slugs)
   ============================================================ */

const PCM = [PHYSICS, CHEMISTRY, MATHEMATICS];
const SSC_PATTERN = [
  QUANTITATIVE_APTITUDE,
  GENERAL_INTELLIGENCE,
  GENERAL_ENGLISH,
  GENERAL_AWARENESS,
];
const MBA_PATTERN = [
  QUANTITATIVE_APTITUDE,
  {
    name: "Verbal Ability and Reading Comprehension",
    chapters: ENGLISH_LANGUAGE.chapters,
  },
  {
    name: "Data Interpretation and Logical Reasoning",
    chapters: [
      ...REASONING.chapters,
      {
        name: "Data Interpretation",
        topics: ["Tables", "Graphs", "Caselets", "Data Sufficiency"],
      },
    ],
  },
];

export const curriculum = {
  // ---------- Engineering ----------
  "jee-main": PCM,
  "jee-advanced": PCM,
  bitsat: [
    ...PCM,
    ENGLISH_LANGUAGE,
    { name: "Logical Reasoning", chapters: REASONING.chapters },
  ],
  viteee: [
    ...PCM,
    BIOLOGY,
    ENGLISH_LANGUAGE,
    { name: "Aptitude", chapters: REASONING.chapters },
  ],
  wbjee: PCM,
  "mht-cet": [...PCM, BIOLOGY],

  // ---------- Medical ----------
  "neet-ug": [PHYSICS, CHEMISTRY, BOTANY, ZOOLOGY],
  "neet-pg": [
    {
      name: "Pre-Clinical",
      chapters: [
        { name: "Anatomy" },
        { name: "Physiology" },
        { name: "Biochemistry" },
      ],
    },
    {
      name: "Para-Clinical",
      chapters: [
        { name: "Pathology" },
        { name: "Pharmacology" },
        { name: "Microbiology" },
        { name: "Forensic Medicine" },
      ],
    },
    {
      name: "Clinical",
      chapters: [
        { name: "Medicine" },
        { name: "Surgery" },
        { name: "Obstetrics and Gynaecology" },
        { name: "Pediatrics" },
        { name: "Community Medicine" },
        { name: "ENT" },
        { name: "Ophthalmology" },
      ],
    },
  ],
  aiims: [PHYSICS, CHEMISTRY, BIOLOGY, GENERAL_AWARENESS],
  jipmer: [
    PHYSICS,
    CHEMISTRY,
    BIOLOGY,
    ENGLISH_LANGUAGE,
    { name: "Logical Reasoning", chapters: REASONING.chapters },
  ],

  // ---------- Management ----------
  cat: MBA_PATTERN,
  xat: [
    ...MBA_PATTERN,
    {
      name: "Decision Making",
      chapters: [
        { name: "Business Situations" },
        { name: "Ethical Dilemmas" },
        { name: "Conflict Resolution" },
      ],
    },
    GENERAL_AWARENESS,
  ],
  mat: [...MBA_PATTERN, GENERAL_AWARENESS],
  snap: MBA_PATTERN,
  cmat: [
    ...MBA_PATTERN,
    GENERAL_AWARENESS,
    {
      name: "Innovation and Entrepreneurship",
      chapters: [
        { name: "Startup Ecosystem" },
        { name: "Business Innovation" },
      ],
    },
  ],

  // ---------- Government ----------
  upsc: [UPSC_GS, CSAT],
  "ssc-cgl": SSC_PATTERN,
  "ssc-chsl": SSC_PATTERN,
  "ssc-mts": SSC_PATTERN,
  "banking-po": [
    QUANTITATIVE_APTITUDE,
    REASONING,
    ENGLISH_LANGUAGE,
    GENERAL_AWARENESS,
    {
      name: "Computer Aptitude",
      chapters: [
        { name: "Computer Fundamentals" },
        { name: "MS Office" },
        { name: "Networking and Internet" },
        { name: "Cyber Security" },
      ],
    },
  ],
  "banking-clerk": [
    QUANTITATIVE_APTITUDE,
    REASONING,
    ENGLISH_LANGUAGE,
    GENERAL_AWARENESS,
  ],

  // ---------- Defence ----------
  nda: [
    MATHEMATICS,
    {
      name: "General Ability Test",
      chapters: [...ENGLISH_LANGUAGE.chapters, ...GENERAL_AWARENESS.chapters],
    },
  ],
  cds: [MATHEMATICS, GENERAL_ENGLISH, GENERAL_AWARENESS],
  afcat: [
    GENERAL_AWARENESS,
    GENERAL_ENGLISH,
    { name: "Numerical Ability", chapters: QUANTITATIVE_APTITUDE.chapters },
    { name: "Reasoning and Military Aptitude", chapters: REASONING.chapters },
  ],
  "indian-navy": [
    MATHEMATICS,
    PHYSICS,
    CHEMISTRY,
    GENERAL_ENGLISH,
    GENERAL_AWARENESS,
  ],

  // ---------- Law ----------
  clat: [
    ENGLISH_LANGUAGE,
    { name: "Current Affairs and GK", chapters: GENERAL_AWARENESS.chapters },
    LEGAL_APTITUDE,
    { name: "Logical Reasoning", chapters: REASONING.chapters },
    {
      name: "Quantitative Techniques",
      chapters: QUANTITATIVE_APTITUDE.chapters,
    },
  ],
  ailet: [
    ENGLISH_LANGUAGE,
    { name: "Current Affairs and GK", chapters: GENERAL_AWARENESS.chapters },
    { name: "Logical Reasoning", chapters: REASONING.chapters },
  ],
  lsat: [
    { name: "Analytical Reasoning", chapters: REASONING.chapters },
    {
      name: "Logical Reasoning",
      chapters: [
        { name: "Argument Analysis" },
        { name: "Assumptions and Inference" },
        { name: "Flaws and Parallel Reasoning" },
      ],
    },
    {
      name: "Reading Comprehension",
      chapters: [
        { name: "Passage Analysis" },
        { name: "Comparative Passages" },
      ],
    },
  ],
  "mh-cet-law": [
    ENGLISH_LANGUAGE,
    LEGAL_APTITUDE,
    { name: "Logical and Analytical Reasoning", chapters: REASONING.chapters },
    GENERAL_AWARENESS,
    { name: "Basic Mathematics", chapters: QUANTITATIVE_APTITUDE.chapters },
  ],

  // ---------- Railways ----------
  "rrb-ntpc": [
    { name: "Mathematics", chapters: QUANTITATIVE_APTITUDE.chapters },
    GENERAL_INTELLIGENCE,
    GENERAL_AWARENESS,
  ],
  "rrb-group-d": [
    { name: "Mathematics", chapters: QUANTITATIVE_APTITUDE.chapters },
    GENERAL_INTELLIGENCE,
    {
      name: "General Science",
      chapters: [
        { name: "Physics" },
        { name: "Chemistry" },
        { name: "Life Science" },
      ],
    },
    GENERAL_AWARENESS,
  ],
  "rrb-alp": [
    { name: "Mathematics", chapters: QUANTITATIVE_APTITUDE.chapters },
    GENERAL_INTELLIGENCE,
    {
      name: "General Science",
      chapters: [
        { name: "Physics" },
        { name: "Chemistry" },
        { name: "Life Science" },
      ],
    },
    {
      name: "Basic Science and Engineering",
      chapters: [
        { name: "Engineering Drawing" },
        { name: "Units and Measurements" },
        { name: "Work Power Energy" },
        { name: "Levers and Simple Machines" },
      ],
    },
  ],
  "rrb-je": [
    { name: "Mathematics", chapters: QUANTITATIVE_APTITUDE.chapters },
    GENERAL_INTELLIGENCE,
    GENERAL_AWARENESS,
    {
      name: "Technical Abilities",
      chapters: [
        { name: "Civil Engineering" },
        { name: "Mechanical Engineering" },
        { name: "Electrical Engineering" },
        { name: "Computer Science" },
      ],
    },
  ],

  // ---------- Others ----------
  gate: [
    {
      name: "Engineering Mathematics",
      chapters: [
        { name: "Linear Algebra" },
        { name: "Calculus" },
        { name: "Differential Equations" },
        { name: "Probability and Statistics" },
        { name: "Numerical Methods" },
        { name: "Complex Variables" },
      ],
    },
    {
      name: "General Aptitude",
      chapters: [
        ...ENGLISH_LANGUAGE.chapters,
        ...QUANTITATIVE_APTITUDE.chapters,
      ],
    },
  ],
  cuet: [
    {
      name: "General Test",
      chapters: [
        ...QUANTITATIVE_APTITUDE.chapters,
        ...REASONING.chapters,
        ...GENERAL_AWARENESS.chapters,
      ],
    },
    ENGLISH_LANGUAGE,
    PHYSICS,
    CHEMISTRY,
    MATHEMATICS,
    BIOLOGY,
  ],
  "ugc-net": [
    {
      name: "Teaching and Research Aptitude",
      chapters: [
        { name: "Teaching Aptitude" },
        { name: "Research Aptitude" },
        { name: "Comprehension" },
        { name: "Communication" },
        { name: "Logical Reasoning" },
        { name: "Data Interpretation" },
        { name: "ICT" },
        { name: "People, Development and Environment" },
        { name: "Higher Education System" },
      ],
    },
  ],
  "csir-net": [
    {
      name: "Part A - General Aptitude",
      chapters: [...QUANTITATIVE_APTITUDE.chapters, ...REASONING.chapters],
    },
    { name: "Life Sciences", chapters: BIOLOGY.chapters },
    { name: "Chemical Sciences", chapters: CHEMISTRY.chapters },
    { name: "Physical Sciences", chapters: PHYSICS.chapters },
    { name: "Mathematical Sciences", chapters: MATHEMATICS.chapters },
  ],
  ctet: [
    {
      name: "Child Development and Pedagogy",
      chapters: [
        { name: "Child Development" },
        { name: "Inclusive Education" },
        { name: "Learning and Pedagogy" },
      ],
    },
    { name: "Language I", chapters: ENGLISH_LANGUAGE.chapters },
    { name: "Language II", chapters: ENGLISH_LANGUAGE.chapters },
    { name: "Mathematics", chapters: QUANTITATIVE_APTITUDE.chapters },
    {
      name: "Environmental Studies",
      chapters: [
        { name: "Family and Friends" },
        { name: "Food and Shelter" },
        { name: "Water and Travel" },
        { name: "Things We Make and Do" },
      ],
    },
  ],
};
