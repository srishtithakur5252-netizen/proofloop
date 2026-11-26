export type SkillCategory = 'Java' | 'Python' | 'Frontend' | 'Problem Solving';

export type GraphClusterId =
  | 'java'
  | 'python'
  | 'frontend'
  | 'problem-solving'
  | 'data-structures'
  | 'oop';

export interface TaxonomySkill {
  slug: string;
  name: string;
  category: SkillCategory;
  graphCluster: GraphClusterId;
  description: string;
  aliases: string[];
  displayOrder: number;
}

export interface GraphClusterDefinition {
  id: GraphClusterId;
  name: string;
  description: string;
  angleDeg: number;
}

export const GRAPH_CLUSTERS: GraphClusterDefinition[] = [
  {
    id: 'java',
    name: 'Java',
    description: 'Core Java syntax, control flow, methods, strings, and recursion.',
    angleDeg: -90,
  },
  {
    id: 'oop',
    name: 'OOP',
    description: 'Object-Oriented Programming: classes, encapsulation, inheritance, and polymorphism.',
    angleDeg: -30,
  },
  {
    id: 'data-structures',
    name: 'Data Structures',
    description: 'Structured collections including arrays, lists, dictionaries, and algorithmic organization.',
    angleDeg: 30,
  },
  {
    id: 'problem-solving',
    name: 'Problem Solving',
    description: 'Logical reasoning, algorithm design, searching, and sorting techniques.',
    angleDeg: 90,
  },
  {
    id: 'frontend',
    name: 'Frontend Development',
    description: 'Semantic HTML, CSS layout systems (Flexbox, Grid), responsive design, JS, and DOM/APIs.',
    angleDeg: 150,
  },
  {
    id: 'python',
    name: 'Python',
    description: 'Python fundamentals, functions, recursion, collections, and file handling.',
    angleDeg: 210,
  },
];

export const SKILL_TAXONOMY: TaxonomySkill[] = [
  // Java
  {
    slug: 'java-variables-data-types',
    name: 'Java Variables and Data Types',
    category: 'Java',
    graphCluster: 'java',
    description: 'Declaring primitive and reference variables with appropriate Java types (int, double, boolean, String).',
    aliases: ['Variables and Data Types', 'Java Variables', 'Data Types', 'Java Fundamentals'],
    displayOrder: 1,
  },
  {
    slug: 'java-conditional-statements',
    name: 'Java Conditional Statements',
    category: 'Java',
    graphCluster: 'java',
    description: 'Branching execution using if, else if, else, or switch statements.',
    aliases: ['Conditional Statements', 'Conditionals', 'Java Conditionals', 'If-Else'],
    displayOrder: 2,
  },
  {
    slug: 'java-loops',
    name: 'Java Loops',
    category: 'Java',
    graphCluster: 'java',
    description: 'Iterative control flow using for, enhanced for-each, while, or do-while loops.',
    aliases: ['Loops', 'Iteration', 'For Loops', 'While Loops'],
    displayOrder: 3,
  },
  {
    slug: 'java-arrays',
    name: 'Java Arrays',
    category: 'Java',
    graphCluster: 'data-structures',
    description: 'Declaring, initializing, indexing, and traversing fixed-size Java arrays.',
    aliases: ['Arrays', 'Array Manipulation', 'Array Traversal', 'Array Initialization'],
    displayOrder: 4,
  },
  {
    slug: 'java-strings',
    name: 'Java Strings',
    category: 'Java',
    graphCluster: 'java',
    description: 'Working with String objects, immutability, formatting, and string manipulation methods.',
    aliases: ['Strings', 'String Manipulation'],
    displayOrder: 5,
  },
  {
    slug: 'java-methods',
    name: 'Java Methods',
    category: 'Java',
    graphCluster: 'java',
    description: 'Decomposing logic into parameterized static or instance methods with typed return values.',
    aliases: ['Methods', 'Functions in Java'],
    displayOrder: 6,
  },
  {
    slug: 'java-recursion',
    name: 'Java Recursion',
    category: 'Java',
    graphCluster: 'java',
    description: 'Self-referential Java methods with explicit base cases and recursive state progression.',
    aliases: ['Java Recursive Methods'],
    displayOrder: 7,
  },
  {
    slug: 'java-classes-objects',
    name: 'Classes and Objects',
    category: 'Java',
    graphCluster: 'oop',
    description: 'Defining classes with fields, constructors, and object instantiation.',
    aliases: ['Java Classes and Objects', 'Classes', 'Objects', 'Encapsulation', 'Object-Oriented Programming'],
    displayOrder: 8,
  },
  {
    slug: 'java-inheritance',
    name: 'Inheritance',
    category: 'Java',
    graphCluster: 'oop',
    description: 'Extending parent classes with extends, reusing shared behavior, and calling super().',
    aliases: ['Java Inheritance', 'Java OOP Inheritance', 'Class Inheritance'],
    displayOrder: 9,
  },
  {
    slug: 'java-polymorphism',
    name: 'Polymorphism',
    category: 'Java',
    graphCluster: 'oop',
    description: 'Method overriding (@Override), dynamic dispatch, interfaces, or abstract parent references.',
    aliases: ['Java Polymorphism', 'Method Overriding', 'Interfaces'],
    displayOrder: 10,
  },

  // Python
  {
    slug: 'python-variables',
    name: 'Python Variables',
    category: 'Python',
    graphCluster: 'python',
    description: 'Binding variables cleanly with meaningful types and expressions in Python.',
    aliases: ['Variables', 'Python Basics'],
    displayOrder: 11,
  },
  {
    slug: 'python-conditional-statements',
    name: 'Python Conditional Statements',
    category: 'Python',
    graphCluster: 'python',
    description: 'Control branching in Python via if, elif, and else conditions.',
    aliases: ['Python Conditionals', 'Base Conditions'],
    displayOrder: 12,
  },
  {
    slug: 'python-loops',
    name: 'Python Loops',
    category: 'Python',
    graphCluster: 'python',
    description: 'Using for/while loops, range(), enumerate(), or comprehensions in Python.',
    aliases: ['Python Iteration', 'List Comprehension'],
    displayOrder: 13,
  },
  {
    slug: 'python-functions',
    name: 'Python Functions',
    category: 'Python',
    graphCluster: 'python',
    description: 'Defining reusable Python functions with def, parameters, docstrings, and return values.',
    aliases: ['Functions', 'Function Calls'],
    displayOrder: 14,
  },
  {
    slug: 'python-lists',
    name: 'Python Lists',
    category: 'Python',
    graphCluster: 'data-structures',
    description: 'Creating, slicing, appending, and iterating over Python lists.',
    aliases: ['Lists', 'Python Collections'],
    displayOrder: 15,
  },
  {
    slug: 'python-dictionaries',
    name: 'Python Dictionaries',
    category: 'Python',
    graphCluster: 'data-structures',
    description: 'Storing and querying key-value pairs using Python dicts.',
    aliases: ['Dictionaries', 'Hash Maps', 'Key-Value Mapping'],
    displayOrder: 16,
  },
  {
    slug: 'python-recursion',
    name: 'Python Recursion',
    category: 'Python',
    graphCluster: 'python',
    description: 'Writing recursive Python functions with clear base cases and recursive calls.',
    aliases: ['Recursion', 'Recursive Execution'],
    displayOrder: 17,
  },
  {
    slug: 'python-file-handling',
    name: 'Python File Handling',
    category: 'Python',
    graphCluster: 'python',
    description: 'Safely reading and writing files in Python using with open(...) context managers.',
    aliases: ['File Handling', 'File I/O'],
    displayOrder: 18,
  },

  // Frontend
  {
    slug: 'frontend-html-structure',
    name: 'HTML Structure',
    category: 'Frontend',
    graphCluster: 'frontend',
    description: 'Building valid HTML documents with DOCTYPE, head metadata, and structured body elements.',
    aliases: ['HTML', 'HTML5'],
    displayOrder: 19,
  },
  {
    slug: 'frontend-semantic-html',
    name: 'Semantic HTML',
    category: 'Frontend',
    graphCluster: 'frontend',
    description: 'Using semantic landmarks like header, nav, main, section, article, and footer.',
    aliases: ['Semantic Markup', 'Accessibility Landmarks'],
    displayOrder: 20,
  },
  {
    slug: 'frontend-css-styling',
    name: 'CSS Styling',
    category: 'Frontend',
    graphCluster: 'frontend',
    description: 'Applying typography, color variables, spacing, borders, and visual hierarchy with CSS.',
    aliases: ['CSS', 'Styling'],
    displayOrder: 21,
  },
  {
    slug: 'frontend-flexbox',
    name: 'Flexbox',
    category: 'Frontend',
    graphCluster: 'frontend',
    description: 'Aligning and distributing UI elements using CSS display: flex properties.',
    aliases: ['CSS Flexbox', 'Flex Layout'],
    displayOrder: 22,
  },
  {
    slug: 'frontend-css-grid',
    name: 'CSS Grid',
    category: 'Frontend',
    graphCluster: 'frontend',
    description: 'Constructing two-dimensional page and card layouts using display: grid.',
    aliases: ['Grid Layout'],
    displayOrder: 23,
  },
  {
    slug: 'frontend-js-fundamentals',
    name: 'JavaScript Fundamentals',
    category: 'Frontend',
    graphCluster: 'frontend',
    description: 'Using JavaScript variables, functions, arrays, objects, and modern ES6 syntax.',
    aliases: ['JavaScript', 'JS Fundamentals', 'TypeScript Fundamentals'],
    displayOrder: 24,
  },
  {
    slug: 'frontend-dom-manipulation',
    name: 'DOM Manipulation',
    category: 'Frontend',
    graphCluster: 'frontend',
    description: 'Selecting elements, updating DOM state, and handling browser events interactively.',
    aliases: ['DOM', 'Event Handling'],
    displayOrder: 25,
  },
  {
    slug: 'frontend-responsive-design',
    name: 'Responsive Design',
    category: 'Frontend',
    graphCluster: 'frontend',
    description: 'Adapting layouts across viewports using media queries, fluid widths, and viewport meta tags.',
    aliases: ['Responsive Layout', 'Media Queries'],
    displayOrder: 26,
  },
  {
    slug: 'frontend-api-integration',
    name: 'API Integration',
    category: 'Frontend',
    graphCluster: 'frontend',
    description: 'Fetching external data asynchronously with fetch/async-await and handling loading/error states.',
    aliases: ['Fetch API', 'Async JavaScript'],
    displayOrder: 27,
  },

  // Problem Solving
  {
    slug: 'ps-logical-reasoning',
    name: 'Logical Reasoning',
    category: 'Problem Solving',
    graphCluster: 'problem-solving',
    description: 'Formulating clear edge-case checks, invariants, and step-by-step problem logic.',
    aliases: ['Problem Solving', 'Logic'],
    displayOrder: 28,
  },
  {
    slug: 'ps-algorithm-design',
    name: 'Algorithm Design',
    category: 'Problem Solving',
    graphCluster: 'problem-solving',
    description: 'Designing structured multi-step algorithms with clear time/space awareness.',
    aliases: ['Algorithms', 'Algorithmic Thinking'],
    displayOrder: 29,
  },
  {
    slug: 'ps-searching',
    name: 'Searching',
    category: 'Problem Solving',
    graphCluster: 'problem-solving',
    description: 'Implementing linear search, binary search, or lookup algorithms over collections.',
    aliases: ['Binary Search', 'Linear Search', 'Search Algorithms'],
    displayOrder: 30,
  },
  {
    slug: 'ps-sorting',
    name: 'Sorting',
    category: 'Problem Solving',
    graphCluster: 'problem-solving',
    description: 'Implementing or applying custom sorting algorithms and comparators.',
    aliases: ['Sorting Algorithms', 'Sort'],
    displayOrder: 31,
  },
  {
    slug: 'ps-data-structures',
    name: 'Data Structures',
    category: 'Problem Solving',
    graphCluster: 'data-structures',
    description: 'Organizing data using stacks, queues, trees, maps, or multi-dimensional collections.',
    aliases: ['Data Structures & Collections', 'Collections'],
    displayOrder: 32,
  },
];

export function resolveTaxonomySkill(
  rawSkillName: string,
  languageHint?: string
): TaxonomySkill | undefined {
  const normalized = rawSkillName.trim().toLowerCase();
  if (!normalized) return undefined;

  // 1. Exact slug or exact name match
  const exact = SKILL_TAXONOMY.find(
    (s) => s.slug === normalized || s.name.toLowerCase() === normalized
  );
  if (exact) return exact;

  // 2. Language-qualified prefix match (e.g., "Variables" + "Python" -> "Python Variables")
  if (languageHint) {
    const langLower = languageHint.toLowerCase();
    const langPrefixed = SKILL_TAXONOMY.find(
      (s) =>
        s.name.toLowerCase() === `${langLower} ${normalized}` ||
        (s.category.toLowerCase() === langLower &&
          s.aliases.some((a) => a.toLowerCase() === normalized))
    );
    if (langPrefixed) return langPrefixed;
  }

  // 3. Alias match (prefer language match if available)
  const aliasMatches = SKILL_TAXONOMY.filter((s) =>
    s.aliases.some((a) => a.toLowerCase() === normalized)
  );
  if (aliasMatches.length === 1) return aliasMatches[0];
  if (aliasMatches.length > 1 && languageHint) {
    const preferred = aliasMatches.find(
      (s) => s.category.toLowerCase() === languageHint.toLowerCase()
    );
    if (preferred) return preferred;
    return aliasMatches[0];
  }
  if (aliasMatches.length > 0) return aliasMatches[0];

  // 4. Substring fallback
  const partial = SKILL_TAXONOMY.find(
    (s) =>
      s.name.toLowerCase().includes(normalized) ||
      normalized.includes(s.name.toLowerCase()) ||
      s.aliases.some(
        (a) => a.toLowerCase().includes(normalized) || normalized.includes(a.toLowerCase())
      )
  );
  return partial;
}
