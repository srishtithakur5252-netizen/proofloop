import { DBInstance, runInTransaction } from './db.js';
import { AIAnalysisResponse } from '../schemas/aiSchemas.js';

export const DEMO_STUDENT_ID = 1;

interface SampleSubmissionDef {
  projectName: string;
  language: 'Java' | 'Python' | 'HTML';
  filename: string;
  description: string;
  createdAtOffsetDays: number;
  codeContent: string;
  analysis: AIAnalysisResponse;
}

const SAMPLE_SUBMISSIONS: SampleSubmissionDef[] = [
  {
    projectName: 'Java Basics',
    language: 'Java',
    filename: 'NumberAnalyzer.java',
    description:
      'Console utility classifying integer ranges, checking parity, and computing cumulative totals for lab practice.',
    createdAtOffsetDays: 6,
    codeContent: `public class NumberAnalyzer {
    public static void main(String[] args) {
        int upperLimit = 15;
        int evenSum = 0;
        int oddCount = 0;
        String summaryLabel = "Range Analysis";

        for (int num = 1; num <= upperLimit; num++) {
            if (num % 2 == 0) {
                evenSum += num;
            } else {
                oddCount++;
            }
        }

        if (evenSum > 40) {
            System.out.println(summaryLabel + " -> High even total: " + evenSum);
        } else {
            System.out.println(summaryLabel + " -> Standard even total: " + evenSum);
        }
        System.out.println("Odd values counted: " + oddCount);
    }
}`,
    analysis: {
      projectSummary:
        'A foundational Java program demonstrating typed primitive/String variables, iterative accumulation with a for-loop, and conditional branching.',
      language: 'Java',
      concepts: [
        {
          name: 'Typed Variable Declarations',
          description: 'Declares int and String variables with explicit initial values.',
          evidence: [
            {
              file: 'NumberAnalyzer.java',
              startLine: 3,
              endLine: 6,
              excerpt: `int upperLimit = 15;\n        int evenSum = 0;\n        int oddCount = 0;\n        String summaryLabel = "Range Analysis";`,
            },
          ],
        },
        {
          name: 'For-Loop Iteration',
          description: 'Iterates sequentially from 1 to upperLimit with a loop counter.',
          evidence: [
            {
              file: 'NumberAnalyzer.java',
              startLine: 8,
              endLine: 14,
              excerpt: `for (int num = 1; num <= upperLimit; num++) {\n            if (num % 2 == 0) {\n                evenSum += num;\n            } else {\n                oddCount++;\n            }\n        }`,
            },
          ],
        },
        {
          name: 'Modulo Conditional Branching',
          description: 'Uses if/else checks on remainder and threshold comparisons.',
          evidence: [
            {
              file: 'NumberAnalyzer.java',
              startLine: 16,
              endLine: 20,
              excerpt: `if (evenSum > 40) {\n            System.out.println(summaryLabel + " -> High even total: " + evenSum);\n        } else {\n            System.out.println(summaryLabel + " -> Standard even total: " + evenSum);\n        }`,
            },
          ],
        },
      ],
      skillEvidence: [
        {
          skill: 'Java Variables and Data Types',
          status: 'demonstrated',
          confidence: 'high',
          explanation: 'Declares and updates int accumulators alongside a String label.',
          whySupports: 'Explicit primitive and String types are initialized and mutated correctly.',
          evidenceReferences: [0],
        },
        {
          skill: 'Java Loops',
          status: 'demonstrated',
          confidence: 'high',
          explanation: 'Uses a bounded for-loop to process integers sequentially.',
          whySupports: 'Shows clear initialization, termination condition, and increment step.',
          evidenceReferences: [1],
        },
        {
          skill: 'Java Conditional Statements',
          status: 'demonstrated',
          confidence: 'high',
          explanation: 'Applies if/else logic inside the loop and for threshold output.',
          whySupports: 'Correctly branches execution paths based on boolean expressions.',
          evidenceReferences: [2],
        },
      ],
      evidenceQuality: {
        overallAssessment:
          'Strong foundational evidence for core Java control flow inside a single static main method.',
        strengths: [
          'Clear variable naming and accurate loop bounds.',
          'Multiple conditional checks serving distinct purposes.',
        ],
        limitations: [
          'All logic resides inside main() without modular helper methods or classes.',
        ],
        uncertaintyNote:
          'Demo sample analysis: demonstrates Java fundamentals in this file, not broader OOP fluency.',
      },
      potentialGaps: [
        {
          skill: 'Java Methods',
          reason: 'Logic is not extracted into reusable parameterized methods.',
          missingConcepts: ['Helper method decomposition', 'Typed return values'],
          recommendedAction: 'Extract parity counting into a dedicated static method.',
        },
      ],
      recommendations: [
        {
          title: 'Refactor Analyzer into Reusable Methods',
          skill: 'Java Methods',
          difficulty: 'beginner',
          summary: 'Move counting and classification logic out of main() into testable methods.',
        },
      ],
      suggestedImprovements: [
        'Extract even/odd calculation into a dedicated method that accepts upperLimit as a parameter.',
      ],
    },
  },
  {
    projectName: 'Array Practice',
    language: 'Java',
    filename: 'ArrayStats.java',
    description:
      'Computes minimum, maximum, and average scores from a fixed integer array with a basic StudentRecord container class.',
    createdAtOffsetDays: 4,
    codeContent: `public class ArrayStats {
    static class StudentRecord {
        String label;
        int[] scores;

        StudentRecord(String label, int[] scores) {
            this.label = label;
            this.scores = scores;
        }
    }

    public static double computeAverage(int[] values) {
        if (values.length == 0) {
            return 0.0;
        }
        int total = 0;
        for (int i = 0; i < values.length; i++) {
            total += values[i];
        }
        return (double) total / values.length;
    }

    public static int findMaxScore(int[] values) {
        int max = values[0];
        for (int score : values) {
            if (score > max) {
                max = score;
            }
        }
        return max;
    }

    public static void main(String[] args) {
        int[] labScores = {78, 84, 91, 69, 95};
        StudentRecord cohort = new StudentRecord("CS-101", labScores);
        System.out.println(cohort.label + " Avg: " + computeAverage(cohort.scores));
        System.out.println("Top Score: " + findMaxScore(cohort.scores));
    }
}`,
    analysis: {
      projectSummary:
        'Processes integer array statistics using helper methods and a lightweight data-holder class, without inheritance or polymorphism.',
      language: 'Java',
      concepts: [
        {
          name: 'Array Initialization & Indexing',
          description: 'Initializes an integer array literal and accesses elements by index.',
          evidence: [
            {
              file: 'ArrayStats.java',
              startLine: 17,
              endLine: 20,
              excerpt: `for (int i = 0; i < values.length; i++) {\n            total += values[i];\n        }`,
            },
            {
              file: 'ArrayStats.java',
              startLine: 34,
              endLine: 35,
              excerpt: `int[] labScores = {78, 84, 91, 69, 95};`,
            },
          ],
        },
        {
          name: 'Parameterized Static Methods',
          description: 'Encapsulates average and maximum computations in typed methods.',
          evidence: [
            {
              file: 'ArrayStats.java',
              startLine: 12,
              endLine: 21,
              excerpt: `public static double computeAverage(int[] values) {\n        if (values.length == 0) {\n            return 0.0;\n        }\n        int total = 0;\n        for (int i = 0; i < values.length; i++) {\n            total += values[i];\n        }\n        return (double) total / values.length;\n    }`,
            },
          ],
        },
        {
          name: 'Basic Class Declaration',
          description: 'Defines a StudentRecord class with fields and constructor, but no inheritance or methods.',
          evidence: [
            {
              file: 'ArrayStats.java',
              startLine: 2,
              endLine: 10,
              excerpt: `static class StudentRecord {\n        String label;\n        int[] scores;\n\n        StudentRecord(String label, int[] scores) {\n            this.label = label;\n            this.scores = scores;\n        }\n    }`,
            },
          ],
        },
      ],
      skillEvidence: [
        {
          skill: 'Java Arrays',
          status: 'demonstrated',
          confidence: 'high',
          explanation: 'Initializes an integer array and traverses it via both index and for-each loops.',
          whySupports: 'Direct array literal creation, bounds checks, and element indexing are present.',
          evidenceReferences: [0],
        },
        {
          skill: 'Java Methods',
          status: 'demonstrated',
          confidence: 'high',
          explanation: 'Separates average and max calculations into reusable typed methods.',
          whySupports: 'Demonstrates parameters, return types, and empty-array guard handling.',
          evidenceReferences: [1],
        },
        {
          skill: 'Classes and Objects',
          status: 'partially_demonstrated',
          confidence: 'medium',
          explanation: 'Declares a StudentRecord class with a constructor, but uses public package fields and no object behavior.',
          whySupports: 'Shows class syntax and instantiation, yet lacks encapsulation, inheritance, or polymorphism.',
          evidenceReferences: [2],
        },
      ],
      evidenceQuality: {
        overallAssessment:
          'Solid evidence of array traversal and helper methods; Object-Oriented Programming is only partially represented.',
        strengths: [
          'Includes empty-array guard in computeAverage.',
          'Uses both indexed and enhanced for-loops appropriately.',
        ],
        limitations: [
          'StudentRecord fields are directly accessed without private visibility or getters.',
          'No class hierarchy, extends keyword, or method overriding.',
        ],
        uncertaintyNote:
          'Demo sample analysis: class declaration alone provides only partial OOP evidence.',
      },
      potentialGaps: [
        {
          skill: 'Inheritance',
          reason: 'No parent/child class hierarchy or shared behavior reuse via extends.',
          missingConcepts: ['extends', 'super()', 'subclass specialization'],
          recommendedAction: 'Create a base Book and subclass DigitalBook with shared fields.',
        },
        {
          skill: 'Polymorphism',
          reason: 'No overridden methods or polymorphic dispatch across subtypes.',
          missingConcepts: ['@Override', 'Dynamic method dispatch'],
          recommendedAction: 'Override a displayDetails() or calculateFee() method in subclasses.',
        },
      ],
      recommendations: [
        {
          title: 'Build a Library Hierarchy with Inheritance',
          skill: 'Inheritance',
          difficulty: 'beginner',
          summary: 'Practice parent-child class design and method overriding in Java.',
        },
      ],
      suggestedImprovements: [
        'Add private fields with getter methods to StudentRecord and guard findMaxScore against empty arrays.',
      ],
    },
  },
  {
    projectName: 'Python Recursion',
    language: 'Python',
    filename: 'recursion_toolkit.py',
    description:
      'Recursive implementations for factorial, Fibonacci sequence values, and nested list sum calculation.',
    createdAtOffsetDays: 3,
    codeContent: `def factorial(n: int) -> int:
    if n < 0:
        raise ValueError("n must be non-negative")
    if n <= 1:
        return 1
    return n * factorial(n - 1)


def sum_nested_numbers(items: list) -> int:
    total = 0
    for element in items:
        if isinstance(element, list):
            total += sum_nested_numbers(element)
        else:
            total += element
    return total


if __name__ == "__main__":
    sample_matrix = [2, [4, 6], [1, [3, 5]]]
    print("Factorial(5):", factorial(5))
    print("Nested sum:", sum_nested_numbers(sample_matrix))`,
    analysis: {
      projectSummary:
        'Implements two recursive Python functions with explicit base cases, defensive validation, and nested list traversal.',
      language: 'Python',
      concepts: [
        {
          name: 'Recursive Base & Inductive Cases',
          description: 'factorial handles invalid inputs, stops at n <= 1, and recurses on n - 1.',
          evidence: [
            {
              file: 'recursion_toolkit.py',
              startLine: 1,
              endLine: 6,
              excerpt: `def factorial(n: int) -> int:\n    if n < 0:\n        raise ValueError("n must be non-negative")\n    if n <= 1:\n        return 1\n    return n * factorial(n - 1)`,
            },
          ],
        },
        {
          name: 'Recursive List Traversal',
          description: 'Iterates over Python lists and recurses when nested lists are encountered.',
          evidence: [
            {
              file: 'recursion_toolkit.py',
              startLine: 9,
              endLine: 16,
              excerpt: `def sum_nested_numbers(items: list) -> int:\n    total = 0\n    for element in items:\n        if isinstance(element, list):\n            total += sum_nested_numbers(element)\n        else:\n            total += element\n    return total`,
            },
          ],
        },
      ],
      skillEvidence: [
        {
          skill: 'Python Recursion',
          status: 'demonstrated',
          confidence: 'high',
          explanation: 'Defines recursive functions with explicit base cases and progress toward termination.',
          whySupports: 'Both linear recursion (factorial) and structural recursion (nested lists) are cleanly implemented.',
          evidenceReferences: [0, 1],
        },
        {
          skill: 'Python Functions',
          status: 'demonstrated',
          confidence: 'high',
          explanation: 'Uses typed Python function definitions with clear return values.',
          whySupports: 'Includes type hints, input validation, and __main__ guard.',
          evidenceReferences: [0],
        },
        {
          skill: 'Python Lists',
          status: 'demonstrated',
          confidence: 'medium',
          explanation: 'Processes nested list structures via iteration and isinstance checks.',
          whySupports: 'Demonstrates list iteration and nesting, though without list mutations or slicing.',
          evidenceReferences: [1],
        },
        {
          skill: 'Python Conditional Statements',
          status: 'demonstrated',
          confidence: 'high',
          explanation: 'Uses if/else branches for base-case termination and type branching.',
          whySupports: 'Conditions guard negative inputs and distinguish nested lists from scalars.',
          evidenceReferences: [0, 1],
        },
      ],
      evidenceQuality: {
        overallAssessment:
          'Clean recursive Python code demonstrating base-case discipline and nested list handling.',
        strengths: [
          'Input guard raises ValueError for negative factorial input.',
          'Includes both numeric and structural recursion.',
        ],
        limitations: [
          'No dictionary aggregation, memoization, or file persistence.',
        ],
        uncertaintyNote:
          'Demo sample analysis: verifies recursion in small utilities, not algorithmic complexity optimization.',
      },
      potentialGaps: [
        {
          skill: 'Python Dictionaries',
          reason: 'No key-value dictionary usage or memoization cache demonstrated yet.',
          missingConcepts: ['dict lookup', 'memoization mapping'],
          recommendedAction: 'Implement a memoized recursive solver or word-frequency counter using a dictionary.',
        },
      ],
      recommendations: [
        {
          title: 'Build a Dictionary-Backed Word Frequency Analyzer',
          skill: 'Python Dictionaries',
          difficulty: 'beginner',
          summary: 'Aggregate counts and look up structured records using Python dicts.',
        },
      ],
      suggestedImprovements: [
        'Add unit assertions or handle non-numeric list items safely inside sum_nested_numbers.',
      ],
    },
  },
  {
    projectName: 'Portfolio Website',
    language: 'HTML',
    filename: 'portfolio.html',
    description:
      'Responsive single-page student portfolio layout built with semantic HTML landmarks and Flexbox CSS.',
    createdAtOffsetDays: 1,
    codeContent: `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>Alex Sharma — Portfolio</title>
  <style>
    body { margin: 0; font-family: system-ui, sans-serif; background: #0b1120; color: #f8fafc; }
    header { display: flex; justify-content: space-between; align-items: center; padding: 1.25rem 2rem; border-bottom: 1px solid #1e293b; }
    .projects { display: flex; flex-wrap: wrap; gap: 1rem; padding: 2rem; }
    .card { flex: 1 1 280px; background: #111827; padding: 1.25rem; border-radius: 10px; }
    @media (max-width: 640px) {
      header { flex-direction: column; gap: 0.75rem; }
    }
  </style>
</head>
<body>
  <header>
    <h1>Alex Sharma</h1>
    <nav aria-label="Primary Navigation">
      <a href="#projects">Projects</a>
      <a href="#contact">Contact</a>
    </nav>
  </header>
  <main id="projects" class="projects">
    <article class="card">
      <h2>Number Analyzer</h2>
      <p>Java console tool for parity and range metrics.</p>
    </article>
    <article class="card">
      <h2>Recursion Toolkit</h2>
      <p>Python utilities for nested data traversal.</p>
    </article>
  </main>
  <footer id="contact">
    <p>PW IOI Noida — B.Tech. Computer Science</p>
  </footer>
</body>
</html>`,
    analysis: {
      projectSummary:
        'A responsive static HTML/CSS portfolio page utilizing semantic landmarks, Flexbox layout, and a mobile media query.',
      language: 'HTML',
      concepts: [
        {
          name: 'Semantic Document Landmarks',
          description: 'Structures page regions using header, nav, main, article, and footer tags.',
          evidence: [
            {
              file: 'portfolio.html',
              startLine: 18,
              endLine: 36,
              excerpt: `<header>\n    <h1>Alex Sharma</h1>\n    <nav aria-label="Primary Navigation">...\n  <main id="projects" class="projects">\n    <article class="card">...</article>\n  </main>\n  <footer id="contact">`,
            },
          ],
        },
        {
          name: 'Flexbox & Responsive Media Query',
          description: 'Uses display: flex with flex-wrap and adapts header stacking under 640px.',
          evidence: [
            {
              file: 'portfolio.html',
              startLine: 9,
              endLine: 14,
              excerpt: `header { display: flex; justify-content: space-between; align-items: center; padding: 1.25rem 2rem; border-bottom: 1px solid #1e293b; }\n    .projects { display: flex; flex-wrap: wrap; gap: 1rem; padding: 2rem; }\n    .card { flex: 1 1 280px; background: #111827; padding: 1.25rem; border-radius: 10px; }\n    @media (max-width: 640px) {\n      header { flex-direction: column; gap: 0.75rem; }\n    }`,
            },
          ],
        },
      ],
      skillEvidence: [
        {
          skill: 'HTML Structure',
          status: 'demonstrated',
          confidence: 'high',
          explanation: 'Includes valid DOCTYPE, language attribute, charset, and viewport meta tag.',
          whySupports: 'Follows modern HTML5 document boilerplate standards.',
          evidenceReferences: [0],
        },
        {
          skill: 'Semantic HTML',
          status: 'demonstrated',
          confidence: 'high',
          explanation: 'Uses header, nav with aria-label, main, article, and footer.',
          whySupports: 'Improves document outline and assistive accessibility semantics.',
          evidenceReferences: [0],
        },
        {
          skill: 'CSS Styling',
          status: 'demonstrated',
          confidence: 'high',
          explanation: 'Applies consistent dark background colors, typography, padding, and card borders.',
          whySupports: 'Establishes clean visual hierarchy inside embedded stylesheet.',
          evidenceReferences: [1],
        },
        {
          skill: 'Flexbox',
          status: 'demonstrated',
          confidence: 'high',
          explanation: 'Uses display: flex with justify-content, flex-wrap, and flex-basis sizing.',
          whySupports: 'Handles both header alignment and responsive card wrapping.',
          evidenceReferences: [1],
        },
        {
          skill: 'Responsive Design',
          status: 'demonstrated',
          confidence: 'medium',
          explanation: 'Combines viewport meta, flexible card widths, and a 640px media query.',
          whySupports: 'Adapts layout for smaller viewports, though tested only on header stacking.',
          evidenceReferences: [1],
        },
      ],
      evidenceQuality: {
        overallAssessment:
          'Well-structured static HTML/CSS portfolio page with strong semantic markup and Flexbox responsiveness.',
        strengths: [
          'Accessible nav aria-label and semantic article cards.',
          'Fluid Flexbox wrapping paired with a mobile breakpoint.',
        ],
        limitations: [
          'No interactive JavaScript behavior, DOM event handling, or CSS Grid layout.',
        ],
        uncertaintyNote:
          'Demo sample analysis: verifies static HTML/CSS layout skills, not JavaScript interactivity.',
      },
      potentialGaps: [
        {
          skill: 'JavaScript Fundamentals',
          reason: 'Portfolio is currently static with no client-side JavaScript logic.',
          missingConcepts: ['Event listeners', 'Dynamic filtering or state'],
          recommendedAction: 'Add interactive project category filtering using JavaScript and DOM manipulation.',
        },
      ],
      recommendations: [
        {
          title: 'Add Interactive Project Filter with DOM Events',
          skill: 'DOM Manipulation',
          difficulty: 'beginner',
          summary: 'Use JavaScript event listeners to filter project cards dynamically.',
        },
      ],
      suggestedImprovements: [
        'Extract styles into an external CSS file and add JavaScript filter buttons for project categories.',
      ],
    },
  },
];

export function seedDemoData(db: DBInstance): void {
  runInTransaction(db, () => {
    // Wipe existing student/submission/evidence/challenge/declared rows cleanly and reset sequences
    db.exec(`
      DELETE FROM challenge_submissions;
      DELETE FROM challenges;
      DELETE FROM evidence_records;
      DELETE FROM declared_skills;
      DELETE FROM submissions;
      DELETE FROM students;
      DELETE FROM sqlite_sequence WHERE name IN (
        'students', 'submissions', 'evidence_records', 'challenges', 'challenge_submissions', 'declared_skills'
      );
    `);

    db.prepare(`
      INSERT INTO students (id, name, course, institution, profile_type, bio)
      VALUES (?, ?, ?, ?, ?, ?)
    `).run(
      DEMO_STUDENT_ID,
      'Alex Sharma',
      'B.Tech.',
      'PW IOI Noida',
      'Demo student',
      'Second-year B.Tech. student building foundational programming fluency across Java, Python, and modern web interfaces.'
    );

    const skillStmt = db.prepare('SELECT id, slug, name FROM skills');
    const skillRows = skillStmt.all() as Array<{ id: number; slug: string; name: string }>;
    const skillByName = new Map(skillRows.map((r) => [r.name, r.id]));
    const skillBySlug = new Map(skillRows.map((r) => [r.slug, r.id]));

    const insertSubmission = db.prepare(`
      INSERT INTO submissions (
        student_id, project_name, language, filename, description, code_content,
        analysis_status, analysis_mode, analysis_stage, analysis_json, is_demo_sample, analyzed_at, created_at
      ) VALUES (
        @studentId, @projectName, @language, @filename, @description, @codeContent,
        'completed', 'demo', 'completed', @analysisJson, 1, datetime('now', @offset), datetime('now', @offset)
      )
    `);

    const insertEvidence = db.prepare(`
      INSERT INTO evidence_records (
        student_id, submission_id, skill_id, concept_name, status, confidence,
        explanation, why_supports, source_filename, start_line, end_line, excerpt, analysis_mode, created_at
      ) VALUES (
        @studentId, @submissionId, @skillId, @conceptName, @status, @confidence,
        @explanation, @whySupports, @sourceFilename, @startLine, @endLine, @excerpt, 'demo', datetime('now', @offset)
      )
    `);

    for (const sample of SAMPLE_SUBMISSIONS) {
      const offset = `-${sample.createdAtOffsetDays} days`;
      const res = insertSubmission.run({
        studentId: DEMO_STUDENT_ID,
        projectName: sample.projectName,
        language: sample.language,
        filename: sample.filename,
        description: sample.description,
        codeContent: sample.codeContent,
        analysisJson: JSON.stringify(sample.analysis),
        offset,
      });

      const submissionId = Number(res.lastInsertRowid);

      for (const se of sample.analysis.skillEvidence) {
        const skillId = skillByName.get(se.skill);
        if (!skillId) continue;

        const refIdx = se.evidenceReferences[0] ?? 0;
        const concept = sample.analysis.concepts[refIdx] ?? sample.analysis.concepts[0];
        const snippet = concept?.evidence[0];
        if (!snippet) continue;

        insertEvidence.run({
          studentId: DEMO_STUDENT_ID,
          submissionId,
          skillId,
          conceptName: concept.name,
          status: se.status,
          confidence: se.confidence,
          explanation: se.explanation,
          whySupports: se.whySupports,
          sourceFilename: snippet.file,
          startLine: snippet.startLine,
          endLine: snippet.endLine,
          excerpt: snippet.excerpt,
          offset,
        });
      }
    }

    // Seed declared skills intentionally including gaps (Inheritance, Polymorphism, JS Fundamentals, Data Structures, Sorting)
    const declaredSlugs: Array<{ slug: string; level: string; notes: string }> = [
      { slug: 'java-variables-data-types', level: 'familiar', notes: 'Covered in first semester Java lab' },
      { slug: 'java-arrays', level: 'familiar', notes: 'Practiced 1D array traversal' },
      { slug: 'java-classes-objects', level: 'intermediate', notes: 'Declared on resume as Object-Oriented Programming' },
      { slug: 'java-inheritance', level: 'intermediate', notes: 'Declared as part of Java OOP coursework' },
      { slug: 'java-polymorphism', level: 'beginner', notes: 'Studied method overriding concepts' },
      { slug: 'python-recursion', level: 'familiar', notes: 'Implemented factorial and tree-like traversal' },
      { slug: 'frontend-responsive-design', level: 'familiar', notes: 'Built responsive portfolio header & cards' },
      { slug: 'frontend-js-fundamentals', level: 'beginner', notes: 'Declared on student profile for web track' },
      { slug: 'ps-sorting', level: 'beginner', notes: 'Preparing for coding interview track' },
    ];

    const insertDeclared = db.prepare(`
      INSERT INTO declared_skills (student_id, skill_id, declared_level, notes)
      VALUES (?, ?, ?, ?)
    `);

    for (const item of declaredSlugs) {
      const skillId = skillBySlug.get(item.slug);
      if (skillId) {
        insertDeclared.run(DEMO_STUDENT_ID, skillId, item.level, item.notes);
      }
    }

    // Seed 2 starter challenges tied to Alex's real gaps
    const inheritanceId = skillBySlug.get('java-inheritance');
    const jsId = skillBySlug.get('frontend-js-fundamentals');

    const insertChallenge = db.prepare(`
      INSERT INTO challenges (
        student_id, skill_id, title, skill_tested, problem_statement,
        requirements_json, expected_learning_outcome, difficulty,
        acceptance_criteria_json, hints_json, status, starter_language, generated_mode, is_demo_sample
      ) VALUES (
        @studentId, @skillId, @title, @skillTested, @problemStatement,
        @requirementsJson, @expectedLearningOutcome, @difficulty,
        @acceptanceCriteriaJson, @hintsJson, 'not_started', @starterLanguage, 'demo', 1
      )
    `);

    if (inheritanceId) {
      insertChallenge.run({
        studentId: DEMO_STUDENT_ID,
        skillId: inheritanceId,
        title: 'Library Catalog: Book & DigitalBook Hierarchy',
        skillTested: 'Inheritance',
        problemStatement:
          'Create a simple library system with a parent class Book and a child class DigitalBook. Demonstrate inheritance, super() constructor chaining, and method overriding.',
        requirementsJson: JSON.stringify([
          'Define a Book base class with private/protected fields for title and author.',
          'Create a DigitalBook subclass using extends Book and call super(title, author) in its constructor.',
          'Add a digital-specific field such as fileSizeMb or downloadFormat.',
          'Override a describe() or getLoanSummary() method in DigitalBook with @Override.',
        ]),
        expectedLearningOutcome:
          'Demonstrate authentic Java inheritance, constructor chaining, and polymorphic method overriding.',
        difficulty: 'beginner',
        acceptanceCriteriaJson: JSON.stringify([
          'Contains a parent Book class and a child DigitalBook class extending Book.',
          'Uses super(...) inside DigitalBook constructor.',
          'Overrides at least one parent method with @Override.',
        ]),
        hintsJson: JSON.stringify([
          'Use `public class DigitalBook extends Book` for the child class.',
          'Invoke `super(title, author);` on the first line of the DigitalBook constructor.',
        ]),
        starterLanguage: 'Java',
      });
    }

    if (jsId) {
      insertChallenge.run({
        studentId: DEMO_STUDENT_ID,
        skillId: jsId,
        title: 'Interactive Score Filter Utility',
        skillTested: 'JavaScript Fundamentals',
        problemStatement:
          'Write a JavaScript module that filters an array of student project objects by language and computes summary statistics.',
        requirementsJson: JSON.stringify([
          'Represent projects as an array of objects with name, language, and score fields.',
          'Implement a function filterByLanguage(projects, language) using Array.prototype.filter.',
          'Compute average score using reduce or a loop and handle empty results safely.',
        ]),
        expectedLearningOutcome:
          'Establish verifiable evidence of JavaScript functions, array higher-order methods, and object manipulation.',
        difficulty: 'beginner',
        acceptanceCriteriaJson: JSON.stringify([
          'Defines at least one reusable function accepting parameters.',
          'Works with arrays of objects and filters or transforms elements.',
          'Handles empty arrays without NaN errors.',
        ]),
        hintsJson: JSON.stringify([
          'Use `projects.filter(p => p.language === language)` to select matching items.',
          'Guard `if (items.length === 0) return 0;` before dividing.',
        ]),
        starterLanguage: 'JavaScript',
      });
    }
  });
}

export function ensureSeededIfEmpty(db: DBInstance): void {
  const row = db.prepare('SELECT COUNT(*) as count FROM students').get() as { count: number };
  if (row.count === 0) {
    seedDemoData(db);
  }
}
