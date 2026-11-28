import { AIAnalysisResponse, aiAnalysisResponseSchema } from '../schemas/aiSchemas.js';
import {
  AIGeneratedChallenge,
  ChallengeEvaluation,
  aiGeneratedChallengeSchema,
  challengeEvaluationSchema,
} from '../schemas/challengeSchemas.js';
import { SupportedLanguage } from '../schemas/submissionSchemas.js';
import { detectPromptInjectionIndicators } from '../utils/security.js';

interface MatchedRule {
  conceptName: string;
  conceptDescription: string;
  skill: string;
  status: 'demonstrated' | 'partially_demonstrated';
  confidence: 'high' | 'medium' | 'low';
  explanation: string;
  whySupports: string;
  startLine: number;
  endLine: number;
  excerpt: string;
}

function findLineRange(
  lines: string[],
  matcher: RegExp,
  contextAfter = 2
): { startLine: number; endLine: number; excerpt: string } | null {
  for (let i = 0; i < lines.length; i++) {
    if (matcher.test(lines[i])) {
      const startIdx = i;
      const endIdx = Math.min(lines.length - 1, i + contextAfter);
      const excerpt = lines.slice(startIdx, endIdx + 1).join('\n').trimEnd();
      if (excerpt.trim().length === 0) continue;
      return {
        startLine: startIdx + 1,
        endLine: endIdx + 1,
        excerpt,
      };
    }
  }
  return null;
}

function detectJavaRules(lines: string[], code: string): MatchedRule[] {
  const rules: MatchedRule[] = [];

  const varMatch = findLineRange(
    lines,
    /\b(int|double|float|boolean|char|long|String)\s+[a-zA-Z_]\w*\s*=/,
    1
  );
  if (varMatch) {
    rules.push({
      conceptName: 'Typed Variable Declarations',
      conceptDescription: 'Declares and initializes typed variables in Java.',
      skill: 'Java Variables and Data Types',
      status: 'demonstrated',
      confidence: 'high',
      explanation: 'The submission declares typed variables with explicit initial values.',
      whySupports: 'Demonstrates Java static typing and variable initialization syntax.',
      ...varMatch,
    });
  }

  const condMatch = findLineRange(lines, /\b(if|else\s+if|switch)\s*\(/, 3);
  if (condMatch) {
    rules.push({
      conceptName: 'Conditional Branching',
      conceptDescription: 'Controls execution flow using if/else or switch branches.',
      skill: 'Java Conditional Statements',
      status: 'demonstrated',
      confidence: 'high',
      explanation: 'Uses conditional branching to evaluate boolean expressions and select code paths.',
      whySupports: 'Concrete conditional statements appear in the control flow.',
      ...condMatch,
    });
  }

  const loopMatch = findLineRange(lines, /\b(for|while)\s*\(/, 3);
  if (loopMatch) {
    rules.push({
      conceptName: 'Iterative Loops',
      conceptDescription: 'Repeats operations using Java for or while loops.',
      skill: 'Java Loops',
      status: 'demonstrated',
      confidence: 'high',
      explanation: 'Implements iterative repetition with loop conditions.',
      whySupports: 'Loop construct directly controls repeated execution over steps or elements.',
      ...loopMatch,
    });
  }

  const arrMatch = findLineRange(
    lines,
    /\b(int|double|String|char|boolean)\s*\[\s*\]\s+[a-zA-Z_]\w*\s*=|new\s+\w+\[/,
    1
  );
  if (arrMatch) {
    rules.push({
      conceptName: 'Array Allocation & Indexing',
      conceptDescription: 'Declares, initializes, or accesses Java arrays.',
      skill: 'Java Arrays',
      status: 'demonstrated',
      confidence: 'high',
      explanation: 'Declares and initializes a Java array and operates on its elements.',
      whySupports: 'Direct array declaration and indexing/length handling appear in code.',
      ...arrMatch,
    });
  }

  const strMatch = findLineRange(lines, /\bString\b.*\.(length|substring|charAt|equals|split|toLowerCase|toUpperCase)\(/, 0);
  if (strMatch) {
    rules.push({
      conceptName: 'String Operations',
      conceptDescription: 'Invokes built-in Java String manipulation methods.',
      skill: 'Java Strings',
      status: 'demonstrated',
      confidence: 'medium',
      explanation: 'Calls String methods to inspect or transform character sequences.',
      whySupports: 'Uses String instance APIs rather than treating strings solely as literals.',
      ...strMatch,
    });
  }

  const methodMatch = findLineRange(
    lines,
    /\b(public|private|protected)?\s*(static\s+)?(?!class\b)(int|double|boolean|String|void|[A-Z]\w*)\s+(?!main\b)[a-zA-Z_]\w*\s*\([^)]*\)\s*\{/,
    3
  );
  if (methodMatch) {
    rules.push({
      conceptName: 'Reusable Methods',
      conceptDescription: 'Defines modular helper or instance methods beyond main().',
      skill: 'Java Methods',
      status: 'demonstrated',
      confidence: 'high',
      explanation: 'Decomposes program logic into named methods with parameters or return types.',
      whySupports: 'Shows separation of concerns across callable Java methods.',
      ...methodMatch,
    });
  }

  // Check Java recursion by tracking brace scope of each non-main method
  const methodNames = [
    ...new Set(
      [...code.matchAll(/\b(?:int|double|boolean|String|void)\s+([a-zA-Z_]\w*)\s*\(/g)]
        .map((m) => m[1])
        .filter((name) => name !== 'main')
    ),
  ];
  for (const fnName of methodNames) {
    const defRegex = new RegExp(`\\b${fnName}\\s*\\([^)]*\\)\\s*\\{`);
    const selfCallRegex = new RegExp(`(?<!\\.)\\b${fnName}\\s*\\(`);
    let defIndex = -1;
    let braceDepth = 0;

    for (let i = 0; i < lines.length; i++) {
      const line = lines[i];
      if (defIndex < 0 && defRegex.test(line)) {
        defIndex = i;
        braceDepth = (line.match(/\{/g)?.length ?? 0) - (line.match(/\}/g)?.length ?? 0);
        continue;
      }
      if (defIndex >= 0) {
        if (braceDepth > 0 && selfCallRegex.test(line)) {
          rules.push({
            conceptName: 'Recursive Method Execution',
            conceptDescription: `Method ${fnName} invokes itself recursively.`,
            skill: 'Java Recursion',
            status: 'demonstrated',
            confidence: 'medium',
            explanation: `Defines recursive calls to ${fnName}() inside its own body.`,
            whySupports: 'Direct self-invocation pattern appears inside the method scope.',
            startLine: defIndex + 1,
            endLine: Math.min(lines.length, i + 1),
            excerpt: lines.slice(defIndex, i + 1).join('\n').trimEnd(),
          });
          break;
        }
        braceDepth += (line.match(/\{/g)?.length ?? 0) - (line.match(/\}/g)?.length ?? 0);
        if (braceDepth <= 0) {
          defIndex = -1;
          braceDepth = 0;
        }
      }
    }
  }

  const classMatches = [...code.matchAll(/\bclass\s+([A-Z]\w*)/g)];
  const extendsMatch = findLineRange(lines, /\bclass\s+[A-Z]\w*\s+extends\s+[A-Z]\w*/, 3);
  const superMatch = findLineRange(lines, /\bsuper\s*\(|\bsuper\./, 1);
  const overrideMatch = findLineRange(lines, /@Override|\bimplements\s+[A-Z]\w*/, 3);

  const classDeclMatch = findLineRange(lines, /\bclass\s+[A-Z]\w*/, 4);
  if (classDeclMatch) {
    const hasFieldsOrMethods = /\b(private|protected|public)\s+\w+/.test(code) || classMatches.length > 1;
    rules.push({
      conceptName: 'Class & Object Structure',
      conceptDescription: 'Defines Java class structure with members or constructors.',
      skill: 'Classes and Objects',
      status: hasFieldsOrMethods || extendsMatch ? 'demonstrated' : 'partially_demonstrated',
      confidence: hasFieldsOrMethods ? 'high' : 'medium',
      explanation: hasFieldsOrMethods
        ? 'Defines structured Java class members, constructors, or multiple domain classes.'
        : 'Declares a class wrapper, though without rich encapsulated state or object interactions.',
      whySupports: 'Class declaration and member structure are present in the source file.',
      ...classDeclMatch,
    });
  }

  if (extendsMatch) {
    rules.push({
      conceptName: 'Class Inheritance Hierarchy',
      conceptDescription: 'Extends a parent class and reuses or specializes inherited members.',
      skill: 'Inheritance',
      status: superMatch ? 'demonstrated' : 'partially_demonstrated',
      confidence: superMatch ? 'high' : 'medium',
      explanation: superMatch
        ? 'Extends a base class with `extends` and delegates construction or behavior via `super`.'
        : 'Uses `extends` to inherit from a parent class, though explicit `super` chaining is minimal.',
      whySupports: 'Inheritance relationship is explicitly declared in the class signature.',
      ...extendsMatch,
    });
  }

  if (overrideMatch) {
    rules.push({
      conceptName: 'Method Overriding & Polymorphism',
      conceptDescription: 'Overrides parent behavior or implements interface contracts.',
      skill: 'Polymorphism',
      status: 'demonstrated',
      confidence: 'high',
      explanation: 'Uses `@Override` or interface implementation to provide subtype-specific behavior.',
      whySupports: 'Demonstrates runtime polymorphic dispatch readiness.',
      ...overrideMatch,
    });
  }

  return rules;
}

function detectPythonRules(lines: string[], code: string): MatchedRule[] {
  const rules: MatchedRule[] = [];

  const varMatch = findLineRange(lines, /^[ \t]*[a-zA-Z_]\w*\s*=\s*[^=]/, 1);
  if (varMatch) {
    rules.push({
      conceptName: 'Python Variable Binding',
      conceptDescription: 'Assigns values to named Python variables.',
      skill: 'Python Variables',
      status: 'demonstrated',
      confidence: 'high',
      explanation: 'Assigns and references variables using Python dynamic binding.',
      whySupports: 'Variable assignment statements appear directly in the script.',
      ...varMatch,
    });
  }

  const condMatch = findLineRange(lines, /^[ \t]*(if|elif|else)\b.*:/, 2);
  if (condMatch) {
    rules.push({
      conceptName: 'Python Conditional Control Flow',
      conceptDescription: 'Uses if/elif/else branching statements.',
      skill: 'Python Conditional Statements',
      status: 'demonstrated',
      confidence: 'high',
      explanation: 'Evaluates boolean conditions to branch control flow.',
      whySupports: 'Conditional blocks control execution and guard edge cases.',
      ...condMatch,
    });
  }

  const loopMatch = findLineRange(lines, /^[ \t]*(for\s+\w+\s+in\b|while\s+)/, 2);
  if (loopMatch) {
    rules.push({
      conceptName: 'Python Iteration',
      conceptDescription: 'Iterates over sequences or conditions with for/while loops.',
      skill: 'Python Loops',
      status: 'demonstrated',
      confidence: 'high',
      explanation: 'Uses Python loops to traverse collections or repeat steps.',
      whySupports: 'Loop statements process elements iteratively.',
      ...loopMatch,
    });
  }

  const fnMatch = findLineRange(lines, /^[ \t]*def\s+[a-zA-Z_]\w*\s*\(/, 3);
  if (fnMatch) {
    rules.push({
      conceptName: 'Python Function Definitions',
      conceptDescription: 'Encapsulates logic into reusable Python functions.',
      skill: 'Python Functions',
      status: 'demonstrated',
      confidence: 'high',
      explanation: 'Defines parameterized functions using `def` and returns structured outputs.',
      whySupports: 'Modular function definitions appear with parameters or return statements.',
      ...fnMatch,
    });
  }

  // Check Python recursion
  const fnNames = [...code.matchAll(/^[ \t]*def\s+([a-zA-Z_]\w*)\s*\(/gm)].map((m) => m[1]);
  for (const fnName of fnNames) {
    let defLine = -1;
    for (let i = 0; i < lines.length; i++) {
      if (new RegExp(`^[ \\t]*def\\s+${fnName}\\s*\\(`).test(lines[i])) {
        defLine = i;
      } else if (
        defLine >= 0 &&
        i > defLine &&
        /^[ \t]+/.test(lines[i]) &&
        new RegExp(`\\b${fnName}\\s*\\(`).test(lines[i])
      ) {
        rules.push({
          conceptName: 'Recursive Execution',
          conceptDescription: `Function ${fnName} calls itself recursively.`,
          skill: 'Python Recursion',
          status: 'demonstrated',
          confidence: 'high',
          explanation: `Function \`${fnName}\` invokes itself inside its body with conditional termination.`,
          whySupports: 'Direct recursive self-call is present inside the indented function block.',
          startLine: defLine + 1,
          endLine: i + 1,
          excerpt: lines.slice(defLine, Math.min(lines.length, i + 2)).join('\n').trimEnd(),
        });
        break;
      }
    }
  }

  const listMatch = findLineRange(lines, /\[.*\]|\.(append|extend|sort)\(|:\s*list\b/, 1);
  if (listMatch) {
    rules.push({
      conceptName: 'Python Lists',
      conceptDescription: 'Creates, annotates, or manipulates Python list collections.',
      skill: 'Python Lists',
      status: 'demonstrated',
      confidence: 'medium',
      explanation: 'Uses Python list structures for ordered element storage or traversal.',
      whySupports: 'List syntax or list operations appear directly in the submission.',
      ...listMatch,
    });
  }

  const dictMatch = findLineRange(lines, /\{[^}]*:[^}]*\}|\bdict\s*\(|\.(get|items|keys|values)\(/, 1);
  if (dictMatch) {
    rules.push({
      conceptName: 'Dictionary Key-Value Mapping',
      conceptDescription: 'Stores and queries key-value mappings using Python dicts.',
      skill: 'Python Dictionaries',
      status: 'demonstrated',
      confidence: 'high',
      explanation: 'Uses Python dictionaries for key-based lookup or frequency aggregation.',
      whySupports: 'Dictionary literal or dict methods are actively used.',
      ...dictMatch,
    });
  }

  const fileMatch = findLineRange(lines, /\bwith\s+open\s*\(|\bopen\s*\(/, 2);
  if (fileMatch) {
    rules.push({
      conceptName: 'Context-Managed File I/O',
      conceptDescription: 'Reads or writes external files using Python open().',
      skill: 'Python File Handling',
      status: 'demonstrated',
      confidence: 'high',
      explanation: 'Opens and processes file streams in Python.',
      whySupports: 'File I/O statements appear directly in the code.',
      ...fileMatch,
    });
  }

  return rules;
}

function detectFrontendRules(lines: string[], code: string, language: SupportedLanguage): MatchedRule[] {
  const rules: MatchedRule[] = [];

  if (language === 'HTML' || /<html|<!DOCTYPE/i.test(code)) {
    const htmlMatch = findLineRange(lines, /<!DOCTYPE|<html|<head|<body/i, 3);
    if (htmlMatch) {
      rules.push({
        conceptName: 'HTML5 Document Structure',
        conceptDescription: 'Defines core HTML document elements and metadata.',
        skill: 'HTML Structure',
        status: 'demonstrated',
        confidence: 'high',
        explanation: 'Provides structured HTML document boilerplate and container elements.',
        whySupports: 'Standard HTML document root and head/body tags are present.',
        ...htmlMatch,
      });
    }

    const semMatch = findLineRange(lines, /<(header|nav|main|section|article|aside|footer)\b/i, 3);
    if (semMatch) {
      rules.push({
        conceptName: 'Semantic HTML Landmarks',
        conceptDescription: 'Uses meaningful structural HTML5 landmark tags.',
        skill: 'Semantic HTML',
        status: 'demonstrated',
        confidence: 'high',
        explanation: 'Uses semantic tags such as header, nav, main, section, article, or footer.',
        whySupports: 'Replaces generic divs with accessible semantic document regions.',
        ...semMatch,
      });
    }
  }

  if (language === 'CSS' || /<style|display\s*:|color\s*:|padding\s*:/i.test(code)) {
    const cssMatch = findLineRange(lines, /[\w.#-]+\s*\{[^}]*:|\b(background|color|font-family|padding|margin)\s*:/i, 2);
    if (cssMatch) {
      rules.push({
        conceptName: 'CSS Visual Styling',
        conceptDescription: 'Applies CSS rules for layout, typography, spacing, or colors.',
        skill: 'CSS Styling',
        status: 'demonstrated',
        confidence: 'high',
        explanation: 'Defines CSS style declarations controlling visual presentation.',
        whySupports: 'Concrete CSS selector rules and styling properties are present.',
        ...cssMatch,
      });
    }

    const flexMatch = findLineRange(lines, /display\s*:\s*flex/i, 1);
    if (flexMatch) {
      rules.push({
        conceptName: 'CSS Flexbox Layout',
        conceptDescription: 'Uses Flexbox container properties for responsive alignment.',
        skill: 'Flexbox',
        status: 'demonstrated',
        confidence: 'high',
        explanation: 'Applies `display: flex` to arrange and distribute child elements.',
        whySupports: 'Flexbox layout properties appear in the stylesheet.',
        ...flexMatch,
      });
    }

    const gridMatch = findLineRange(lines, /display\s*:\s*grid|grid-template-/i, 1);
    if (gridMatch) {
      rules.push({
        conceptName: 'CSS Grid Layout',
        conceptDescription: 'Defines two-dimensional layouts with CSS Grid.',
        skill: 'CSS Grid',
        status: 'demonstrated',
        confidence: 'high',
        explanation: 'Uses `display: grid` or grid-template tracks for structured layout.',
        whySupports: 'Explicit CSS Grid declarations appear in the styling rules.',
        ...gridMatch,
      });
    }

    const respMatch = findLineRange(lines, /@media\s*\(|name="viewport"/i, 2);
    if (respMatch) {
      rules.push({
        conceptName: 'Responsive Breakpoints',
        conceptDescription: 'Adapts layout rules across screen widths using media queries.',
        skill: 'Responsive Design',
        status: 'demonstrated',
        confidence: 'medium',
        explanation: 'Includes responsive media queries or fluid viewport rules.',
        whySupports: 'Shows explicit viewport adaptation rules.',
        ...respMatch,
      });
    }
  }

  if (language === 'JavaScript' || language === 'TypeScript' || /<script/i.test(code)) {
    const jsMatch = findLineRange(
      lines,
      /\b(const|let|function)\s+[a-zA-Z_]\w*|=>\s*\{|\.(map|filter|reduce)\(/,
      2
    );
    if (jsMatch) {
      rules.push({
        conceptName: 'Modern JavaScript Logic',
        conceptDescription: 'Uses variables, functions, arrow syntax, or array methods.',
        skill: 'JavaScript Fundamentals',
        status: 'demonstrated',
        confidence: 'high',
        explanation: 'Implements reusable JavaScript/TypeScript functions and structured data operations.',
        whySupports: 'Concrete ES6+ declarations, functions, or collection methods appear.',
        ...jsMatch,
      });
    }

    const domMatch = findLineRange(
      lines,
      /document\.(querySelector|getElementById|createElement)|\.addEventListener\(/,
      2
    );
    if (domMatch) {
      rules.push({
        conceptName: 'DOM Querying & Events',
        conceptDescription: 'Selects DOM nodes and attaches interactive event listeners.',
        skill: 'DOM Manipulation',
        status: 'demonstrated',
        confidence: 'high',
        explanation: 'Interacts with browser DOM elements and responds to user events.',
        whySupports: 'Direct DOM selection and event listener calls are present.',
        ...domMatch,
      });
    }

    const fetchMatch = findLineRange(lines, /\bfetch\s*\(|\basync\s+function|\bawait\s+fetch/, 2);
    if (fetchMatch) {
      rules.push({
        conceptName: 'Asynchronous API Requests',
        conceptDescription: 'Fetches remote JSON or HTTP resources asynchronously.',
        skill: 'API Integration',
        status: 'demonstrated',
        confidence: 'high',
        explanation: 'Performs network requests with `fetch` and async handling.',
        whySupports: 'Contains asynchronous HTTP request logic.',
        ...fetchMatch,
      });
    }
  }

  return rules;
}

function detectProblemSolvingRules(lines: string[], code: string): MatchedRule[] {
  const rules: MatchedRule[] = [];

  const searchMatch = findLineRange(
    lines,
    /\b(binarySearch|binary_search|linearSearch|mid\s*=.*\/\s*2|left\s*<=\s*right)\b/i,
    3
  );
  if (searchMatch) {
    rules.push({
      conceptName: 'Search Algorithm Pattern',
      conceptDescription: 'Implements searching or midpoint partitioning logic.',
      skill: 'Searching',
      status: 'demonstrated',
      confidence: 'medium',
      explanation: 'Implements structured search logic over a collection.',
      whySupports: 'Contains explicit search indexing or midpoint comparison logic.',
      ...searchMatch,
    });
  }

  const sortMatch = findLineRange(
    lines,
    /\b(bubbleSort|mergeSort|quickSort|insertionSort|Arrays\.sort|\.sort\()\b/,
    2
  );
  if (sortMatch) {
    rules.push({
      conceptName: 'Sorting Logic',
      conceptDescription: 'Orders elements using custom or standard sorting routines.',
      skill: 'Sorting',
      status: 'demonstrated',
      confidence: 'medium',
      explanation: 'Applies sorting logic or custom comparators to order elements.',
      whySupports: 'Explicit sorting routines or invocations appear in code.',
      ...sortMatch,
    });
  }

  if (/\b(Stack|Queue|HashMap|HashSet|LinkedList|TreeNode)\b/.test(code)) {
    const dsMatch = findLineRange(lines, /\b(Stack|Queue|HashMap|HashSet|LinkedList|TreeNode)\b/, 1);
    if (dsMatch) {
      rules.push({
        conceptName: 'Structured Data Containers',
        conceptDescription: 'Uses stacks, queues, maps, sets, or linked/tree nodes.',
        skill: 'Data Structures',
        status: 'demonstrated',
        confidence: 'high',
        explanation: 'Selects specialized data structures suited to the problem.',
        whySupports: 'Explicit data structure types are instantiated or traversed.',
        ...dsMatch,
      });
    }
  }

  return rules;
}

export function runDemoSubmissionAnalysis(params: {
  projectName: string;
  language: SupportedLanguage;
  filename: string;
  description: string;
  codeContent: string;
}): AIAnalysisResponse {
  const lines = params.codeContent.replace(/\r\n/g, '\n').split('\n');
  let rules: MatchedRule[] = [];

  if (params.language === 'Java') {
    rules = detectJavaRules(lines, params.codeContent);
  } else if (params.language === 'Python') {
    rules = detectPythonRules(lines, params.codeContent);
  } else {
    rules = detectFrontendRules(lines, params.codeContent, params.language);
  }

  rules.push(...detectProblemSolvingRules(lines, params.codeContent));

  // Fallback logical reasoning snippet if minimal rules matched so valid non-empty code still yields honest partial evidence
  if (rules.length === 0 && lines.length > 0) {
    const firstNonEmpty = lines.findIndex((l) => l.trim().length > 0);
    const startIdx = firstNonEmpty >= 0 ? firstNonEmpty : 0;
    const endIdx = Math.min(lines.length - 1, startIdx + 3);
    rules.push({
      conceptName: 'Code Structure Inspection',
      conceptDescription: 'Basic syntax present, but limited domain-specific constructs detected.',
      skill: 'Logical Reasoning',
      status: 'partially_demonstrated',
      confidence: 'low',
      explanation:
        'The submission contains valid source lines, though insufficient structural evidence was detected for higher-level skills.',
      whySupports: 'Shows initial implementation effort requiring expanded functionality for stronger evidence.',
      startLine: startIdx + 1,
      endLine: endIdx + 1,
      excerpt: lines.slice(startIdx, endIdx + 1).join('\n').trimEnd() || params.codeContent.slice(0, 120),
    });
  }

  // Deduplicate by skill keeping highest confidence
  const seenSkills = new Set<string>();
  const uniqueRules: MatchedRule[] = [];
  for (const r of rules) {
    if (!seenSkills.has(r.skill)) {
      seenSkills.add(r.skill);
      uniqueRules.push(r);
    }
  }

  const concepts = uniqueRules.map((r) => ({
    name: r.conceptName,
    description: r.conceptDescription,
    evidence: [
      {
        file: params.filename,
        startLine: r.startLine,
        endLine: r.endLine,
        excerpt: r.excerpt,
      },
    ],
  }));

  const skillEvidence = uniqueRules.map((r, idx) => ({
    skill: r.skill,
    status: r.status,
    confidence: r.confidence,
    explanation: r.explanation,
    whySupports: r.whySupports,
    evidenceReferences: [idx],
  }));

  const potentialGaps: AIAnalysisResponse['potentialGaps'] = [];
  const recommendations: AIAnalysisResponse['recommendations'] = [];

  if (params.language === 'Java') {
    if (!seenSkills.has('Inheritance')) {
      potentialGaps.push({
        skill: 'Inheritance',
        reason: 'Submission does not demonstrate parent-child class inheritance or `extends`.',
        missingConcepts: ['extends', 'super()', 'subclass specialization'],
        recommendedAction: 'Create a base class and specialized subclass sharing behavior via extends.',
      });
      recommendations.push({
        title: 'Build a Class Hierarchy Using Inheritance',
        skill: 'Inheritance',
        difficulty: 'beginner',
        summary: 'Practice extending a parent class and overriding methods in Java.',
      });
    }
    if (!seenSkills.has('Polymorphism')) {
      potentialGaps.push({
        skill: 'Polymorphism',
        reason: 'No `@Override` methods or polymorphic interface contracts detected.',
        missingConcepts: ['@Override', 'Interfaces', 'Dynamic dispatch'],
        recommendedAction: 'Override a shared method across two Java subclasses.',
      });
    }
  } else if (params.language === 'Python') {
    if (!seenSkills.has('Python Dictionaries')) {
      potentialGaps.push({
        skill: 'Python Dictionaries',
        reason: 'No dictionary key-value lookups or mappings detected in this Python file.',
        missingConcepts: ['dict literals', 'key-value aggregation'],
        recommendedAction: 'Add a dictionary-based lookup or frequency counter.',
      });
      recommendations.push({
        title: 'Dictionary-Backed Frequency Counter',
        skill: 'Python Dictionaries',
        difficulty: 'beginner',
        summary: 'Aggregate structured keys and counts using Python dictionaries.',
      });
    }
  } else if (params.language === 'HTML' || params.language === 'CSS') {
    if (!seenSkills.has('JavaScript Fundamentals')) {
      potentialGaps.push({
        skill: 'JavaScript Fundamentals',
        reason: 'Static HTML/CSS submission does not yet include interactive JavaScript behavior.',
        missingConcepts: ['Event listeners', 'DOM updates'],
        recommendedAction: 'Connect a JavaScript file to handle user interactions.',
      });
      recommendations.push({
        title: 'Add Interactive Filtering with JavaScript',
        skill: 'DOM Manipulation',
        difficulty: 'beginner',
        summary: 'Enhance your static layout with interactive DOM filtering.',
      });
    }
  } else if (params.language === 'JavaScript' || params.language === 'TypeScript') {
    if (!seenSkills.has('DOM Manipulation')) {
      potentialGaps.push({
        skill: 'DOM Manipulation',
        reason: 'Script shows core JS logic without browser DOM events or state rendering.',
        missingConcepts: ['querySelector', 'addEventListener'],
        recommendedAction: 'Connect your utility functions to an interactive DOM form or list.',
      });
    }
  }

  const demonstratedCount = skillEvidence.filter((s) => s.status === 'demonstrated').length;

  const injectionFlags = detectPromptInjectionIndicators([
    params.projectName,
    params.filename,
    params.description,
    params.codeContent,
  ]);
  const baseUncertainty =
    'Demo Mode Analysis: Deterministic local pattern inspection. Configure GEMINI_API_KEY on the server for live Gemini AI evidence reasoning.';

  const result: AIAnalysisResponse = {
    projectSummary: `Offline Demo Analyzer inspected ${params.filename} (${params.language}, ${lines.length} lines) for "${params.projectName}" and extracted ${concepts.length} verifiable code concept(s).`,
    language: params.language,
    concepts,
    skillEvidence,
    evidenceQuality: {
      overallAssessment:
        demonstratedCount >= 3
          ? 'Multiple foundational concepts are directly supported by line-referenced code excerpts.'
          : 'Initial evidence identified; additional focused submissions will strengthen skill breadth.',
      strengths: skillEvidence.slice(0, 3).map((s) => `${s.skill}: ${s.explanation}`),
      limitations: [
        'Deterministic offline demo analyzer checks structural patterns rather than full semantic execution.',
        'Single-file submissions do not establish mastery across larger multi-module systems.',
      ],
      uncertaintyNote:
        injectionFlags.length > 0
          ? `${baseUncertainty} [Security notice: Instruction-like comments/strings were detected and ignored as untrusted data.]`
          : baseUncertainty,
    },
    potentialGaps,
    recommendations,
    suggestedImprovements: [
      'Include clear boundary/edge-case checks and inline unit assertions or sample test cases.',
      'Extend your submission to cover one of the missing concepts listed under Potential Gaps.',
    ],
  };

  return aiAnalysisResponseSchema.parse(result);
}

export function generateDemoChallenge(params: {
  skillName: string;
  skillSlug: string;
  difficulty?: 'beginner' | 'intermediate' | 'advanced';
}): AIGeneratedChallenge {
  const difficulty = params.difficulty ?? 'beginner';
  const lower = params.skillName.toLowerCase();

  if (lower.includes('inheritance')) {
    return aiGeneratedChallengeSchema.parse({
      title: 'Library Catalog: Book & DigitalBook Inheritance',
      skillTested: params.skillName,
      problemStatement:
        'Create a Java library system with a parent class Book and a child class DigitalBook. Demonstrate constructor chaining with super() and override a summary method.',
      requirements: [
        'Define class Book with fields for title and author plus a getSummary() method.',
        'Define class DigitalBook extending Book and invoking super(title, author).',
        'Override getSummary() in DigitalBook using @Override to include file format or size.',
      ],
      expectedLearningOutcome:
        'Provide concrete evidence of Java class inheritance, super() calls, and method overriding.',
      difficulty,
      acceptanceCriteria: [
        'Declares a parent class and a subclass using the `extends` keyword.',
        'Uses `super(...)` inside the subclass constructor.',
        'Overrides at least one method with `@Override`.',
      ],
      hints: [
        'Keep shared fields `protected` or expose getters on the parent class.',
        'Annotate the overridden method with `@Override` so the compiler verifies the signature.',
      ],
      starterLanguage: 'Java',
    });
  }

  if (lower.includes('polymorphism')) {
    return aiGeneratedChallengeSchema.parse({
      title: 'Notification Dispatcher via Polymorphic Interface',
      skillTested: params.skillName,
      problemStatement:
        'Design a Java Notifier interface or abstract class with two concrete implementations (EmailNotifier and SmsNotifier) invoked through a shared parent reference.',
      requirements: [
        'Define a Notifier interface or abstract class with a send(String message) method.',
        'Implement EmailNotifier and SmsNotifier with @Override send(String message).',
        'Iterate over an array or list of Notifier references in main() to dispatch messages polymorphically.',
      ],
      expectedLearningOutcome:
        'Demonstrate subtype polymorphism and dynamic method dispatch in Java.',
      difficulty,
      acceptanceCriteria: [
        'Defines a shared interface or abstract parent type.',
        'Implements at least two distinct subclasses with `@Override`.',
        'Dispatches calls through the shared parent/interface type.',
      ],
      hints: [
        'Store `Notifier[] channels = { new EmailNotifier(), new SmsNotifier() };` in main().',
      ],
      starterLanguage: 'Java',
    });
  }

  if (lower.includes('dictionar') || lower.includes('python')) {
    return aiGeneratedChallengeSchema.parse({
      title: `Python Practice: ${params.skillName}`,
      skillTested: params.skillName,
      problemStatement: `Build a clean Python utility demonstrating ${params.skillName} on realistic student submission metadata or log entries.`,
      requirements: [
        'Define at least one reusable Python function with clear parameters and return value.',
        `Demonstrate ${params.skillName} directly with concrete sample inputs.`,
        'Handle empty or edge-case inputs safely.',
      ],
      expectedLearningOutcome: `Establish verifiable code evidence for ${params.skillName}.`,
      difficulty,
      acceptanceCriteria: [
        'Contains a `def` function with at least one parameter and return statement.',
        `Directly exercises ${params.skillName} constructs in Python.`,
        'Includes an empty-input or boundary guard.',
      ],
      hints: [
        'Use `if not items:` to guard empty collections before processing.',
      ],
      starterLanguage: 'Python',
    });
  }

  if (lower.includes('dom') || lower.includes('javascript') || lower.includes('api')) {
    return aiGeneratedChallengeSchema.parse({
      title: `Interactive Frontend Proof: ${params.skillName}`,
      skillTested: params.skillName,
      problemStatement: `Write a JavaScript module that demonstrates ${params.skillName} cleanly without external dependencies.`,
      requirements: [
        'Write modular ES6 functions using const/let and arrow or named functions.',
        `Demonstrate ${params.skillName} clearly with realistic interactive or data logic.`,
        'Guard against null elements or empty inputs.',
      ],
      expectedLearningOutcome: `Produce verifiable JavaScript evidence for ${params.skillName}.`,
      difficulty,
      acceptanceCriteria: [
        'Uses modern JavaScript syntax (const/let, functions).',
        `Contains concrete constructs supporting ${params.skillName}.`,
        'Includes at least one defensive check for empty or missing data.',
      ],
      hints: [
        'Keep pure data transformation functions small and easy to inspect.',
      ],
      starterLanguage: 'JavaScript',
    });
  }

  return aiGeneratedChallengeSchema.parse({
    title: `Targeted Evidence Builder: ${params.skillName}`,
    skillTested: params.skillName,
    problemStatement: `Write a focused, self-contained implementation that clearly demonstrates ${params.skillName} with clean structure and edge-case handling.`,
    requirements: [
      `Implement core logic that directly uses ${params.skillName}.`,
      'Decompose logic into clear functions or methods.',
      'Handle at least one boundary condition explicitly.',
    ],
    expectedLearningOutcome: `Generate verifiable submission evidence mapped to ${params.skillName}.`,
    difficulty,
    acceptanceCriteria: [
      'Contains structured modular code (function, method, or class).',
      `Demonstrates concepts associated with ${params.skillName}.`,
      'Includes boundary or conditional validation.',
    ],
    hints: [
      'Keep your example concise (20-50 lines) and focused directly on the target skill.',
    ],
    starterLanguage: lower.includes('css') || lower.includes('html') ? 'HTML' : 'Java',
  });
}

export function evaluateDemoChallenge(params: {
  skillTested: string;
  acceptanceCriteria: string[];
  language: SupportedLanguage;
  filename: string;
  codeContent: string;
}): ChallengeEvaluation {
  const analysis = runDemoSubmissionAnalysis({
    projectName: `Challenge: ${params.skillTested}`,
    language: params.language,
    filename: params.filename,
    description: `Challenge submission targeting ${params.skillTested}`,
    codeContent: params.codeContent,
  });

  const codeLower = params.codeContent.toLowerCase();
  const lines = params.codeContent.replace(/\r\n/g, '\n').split('\n');

  const criteriaResults = params.acceptanceCriteria.map((criterion) => {
    const cLower = criterion.toLowerCase();
    let met = false;
    let observation = 'Evidence not yet clear in submitted code.';

    if (cLower.includes('extends')) {
      met = /\bclass\s+\w+\s+extends\s+\w+/.test(params.codeContent);
      observation = met
        ? 'Found subclass declaration using `extends`.'
        : 'Missing `class Child extends Parent` declaration.';
    } else if (cLower.includes('super')) {
      met = /\bsuper\s*\(|\bsuper\./.test(params.codeContent);
      observation = met
        ? 'Found `super` call delegating to parent class.'
        : 'Did not detect `super(...)` constructor or method delegation.';
    } else if (cLower.includes('override') || cLower.includes('@override')) {
      met = /@Override/.test(params.codeContent);
      observation = met
        ? 'Found `@Override` annotation on specialized subclass method.'
        : 'Include `@Override` on the overridden subclass method.';
    } else if (cLower.includes('interface') || cLower.includes('abstract')) {
      met = /\b(interface|abstract\s+class)\b/.test(params.codeContent);
      observation = met
        ? 'Found shared interface or abstract parent definition.'
        : 'Define a shared `interface` or `abstract class`.';
    } else if (cLower.includes('def') || cLower.includes('function') || cLower.includes('method')) {
      met = /\b(def\s+\w+\s*\(|function\s+\w+\s*\(|=>|\b(public|private|static)\s+\w+\s+\w+\s*\()/.test(
        params.codeContent
      );
      observation = met
        ? 'Modular function/method definition detected.'
        : 'Wrap logic inside a named function or method.';
    } else if (cLower.includes('empty') || cLower.includes('boundary') || cLower.includes('guard')) {
      met = /\b(if|elif)\b/.test(params.codeContent) && (codeLower.includes('length') || codeLower.includes('not ') || /==\s*0|<=\s*0|<\s*0|null/.test(codeLower));
      observation = met
        ? 'Conditional boundary check found.'
        : 'Add an explicit conditional check for empty or invalid input.';
    } else {
      const targetMatched = analysis.skillEvidence.some(
        (se) =>
          se.status === 'demonstrated' &&
          (se.skill.toLowerCase().includes(params.skillTested.toLowerCase()) ||
            params.skillTested.toLowerCase().includes(se.skill.toLowerCase()))
      );
      met = targetMatched || (lines.length >= 8 && analysis.skillEvidence.length >= 1);
      observation = met
        ? 'Code structure satisfies this requirement.'
        : `Add concrete implementation demonstrating ${params.skillTested}.`;
    }

    return { criterion, met, observation };
  });

  const passed = criteriaResults.every((c) => c.met);

  const demonstratedEvidence = analysis.skillEvidence
    .filter((se) => se.status === 'demonstrated' || se.status === 'partially_demonstrated')
    .map((se) => {
      const refIdx = se.evidenceReferences[0] ?? 0;
      const concept = analysis.concepts[refIdx] ?? analysis.concepts[0];
      const snippet = concept?.evidence[0];
      return {
        skill: se.skill,
        conceptName: concept?.name ?? se.skill,
        status: (se.status === 'demonstrated' ? 'demonstrated' : 'partially_demonstrated') as
          | 'demonstrated'
          | 'partially_demonstrated',
        confidence: se.confidence,
        explanation: se.explanation,
        whySupports: se.whySupports,
        startLine: snippet?.startLine ?? 1,
        endLine: snippet?.endLine ?? 1,
        excerpt: snippet?.excerpt ?? lines.slice(0, 3).join('\n'),
      };
    });

  return challengeEvaluationSchema.parse({
    passed,
    summaryFeedback: passed
      ? `Passed all ${criteriaResults.length} acceptance checks in Demo Analyzer. New skill evidence has been recorded for ${params.skillTested}.`
      : `Passed ${criteriaResults.filter((c) => c.met).length} of ${criteriaResults.length} acceptance checks. Review the unmet criteria below and resubmit.`,
    criteriaResults,
    demonstratedEvidence,
  });
}
