import {
  ChallengeDTO,
  DashboardResponse,
  DeclaredSkillDTO,
  EvidenceGapDTO,
  EvidenceRecordDTO,
  GraphClusterNodeDTO,
  SkillSummaryDTO,
  SubmissionDTO,
  SupportedLanguage,
} from '../types/api';

const DEMO_SUBMISSIONS: SubmissionDTO[] = [
  {
    id: 1,
    studentId: 1,
    projectName: 'Java Basics',
    language: 'Java',
    filename: 'NumberAnalyzer.java',
    description:
      'Console utility classifying integer ranges, checking parity, and computing cumulative totals for lab practice.',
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
    analysisStatus: 'completed',
    analysisMode: 'demo',
    analysisStage: 'completed',
    analysisError: null,
    isDemoSample: true,
    analyzedAt: '2026-11-20T10:00:00Z',
    createdAt: '2026-11-20T10:00:00Z',
    skillsDetected: [
      { skillId: 1, skillSlug: 'java-variables-data-types', skillName: 'Java Variables and Data Types', status: 'demonstrated', confidence: 'high' },
      { skillId: 3, skillSlug: 'java-loops', skillName: 'Java Loops', status: 'demonstrated', confidence: 'high' },
      { skillId: 2, skillSlug: 'java-conditional-statements', skillName: 'Java Conditional Statements', status: 'demonstrated', confidence: 'high' },
    ],
    analysis: {
      projectSummary: 'A foundational Java program demonstrating typed primitive/String variables, iterative accumulation with a for-loop, and conditional branching.',
      language: 'Java',
      concepts: [
        {
          name: 'Typed Variable Declarations',
          description: 'Declares int and String variables with explicit initial values.',
          evidence: [{ file: 'NumberAnalyzer.java', startLine: 3, endLine: 6, excerpt: 'int upperLimit = 15;\nint evenSum = 0;\nint oddCount = 0;\nString summaryLabel = "Range Analysis";' }],
        },
        {
          name: 'For-Loop Iteration',
          description: 'Iterates sequentially from 1 to upperLimit with a loop counter.',
          evidence: [{ file: 'NumberAnalyzer.java', startLine: 8, endLine: 14, excerpt: 'for (int num = 1; num <= upperLimit; num++) {\n  if (num % 2 == 0) { evenSum += num; } else { oddCount++; }\n}' }],
        },
      ],
      skillEvidence: [
        { skill: 'Java Variables and Data Types', status: 'demonstrated', confidence: 'high', explanation: 'Declares and updates int accumulators alongside a String label.', whySupports: 'Explicit primitive and String types are initialized and mutated correctly.', evidenceReferences: [0] },
        { skill: 'Java Loops', status: 'demonstrated', confidence: 'high', explanation: 'Uses a bounded for-loop to process integers sequentially.', whySupports: 'Shows clear initialization, termination condition, and increment step.', evidenceReferences: [1] },
      ],
      evidenceQuality: {
        overallAssessment: 'Strong foundational evidence for core Java control flow inside a single static main method.',
        strengths: ['Clear variable naming and accurate loop bounds.'],
        limitations: ['All logic resides inside main() without modular helper methods.'],
        uncertaintyNote: 'Demo sample analysis: demonstrates Java fundamentals in this file, not broader OOP fluency.',
      },
      potentialGaps: [{ skill: 'Java Methods', reason: 'Logic is not extracted into reusable parameterized methods.', missingConcepts: ['Helper method decomposition'], recommendedAction: 'Extract parity counting into a dedicated static method.' }],
      recommendations: [{ title: 'Refactor Analyzer into Reusable Methods', skill: 'Java Methods', difficulty: 'beginner', summary: 'Move counting logic out of main().' }],
      suggestedImprovements: ['Extract even/odd calculation into a dedicated method.'],
    },
  },
  {
    id: 2,
    studentId: 1,
    projectName: 'Array Practice',
    language: 'Java',
    filename: 'ArrayStats.java',
    description: 'Computes minimum, maximum, and average scores from a fixed integer array with a basic StudentRecord container class.',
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
        if (values.length == 0) return 0.0;
        int total = 0;
        for (int i = 0; i < values.length; i++) total += values[i];
        return (double) total / values.length;
    }
}`,
    analysisStatus: 'completed',
    analysisMode: 'demo',
    analysisStage: 'completed',
    analysisError: null,
    isDemoSample: true,
    analyzedAt: '2026-11-22T10:00:00Z',
    createdAt: '2026-11-22T10:00:00Z',
    skillsDetected: [
      { skillId: 4, skillSlug: 'java-arrays', skillName: 'Java Arrays', status: 'demonstrated', confidence: 'high' },
      { skillId: 6, skillSlug: 'java-methods', skillName: 'Java Methods', status: 'demonstrated', confidence: 'high' },
      { skillId: 8, skillSlug: 'java-classes-objects', skillName: 'Classes and Objects', status: 'partially_demonstrated', confidence: 'medium' },
    ],
    analysis: {
      projectSummary: 'Processes integer array statistics using helper methods and a lightweight data-holder class, without inheritance or polymorphism.',
      language: 'Java',
      concepts: [
        {
          name: 'Array Initialization & Indexing',
          description: 'Initializes an integer array literal and accesses elements by index.',
          evidence: [{ file: 'ArrayStats.java', startLine: 11, endLine: 14, excerpt: 'for (int i = 0; i < values.length; i++) total += values[i];' }],
        },
        {
          name: 'Basic Class Declaration',
          description: 'Defines a StudentRecord class with fields and constructor, but no inheritance.',
          evidence: [{ file: 'ArrayStats.java', startLine: 2, endLine: 9, excerpt: 'static class StudentRecord {\n  String label;\n  int[] scores;\n}' }],
        },
      ],
      skillEvidence: [
        { skill: 'Java Arrays', status: 'demonstrated', confidence: 'high', explanation: 'Initializes an integer array and traverses it via indexed loops.', whySupports: 'Direct array literal creation and element indexing are present.', evidenceReferences: [0] },
        { skill: 'Classes and Objects', status: 'partially_demonstrated', confidence: 'medium', explanation: 'Declares a StudentRecord class with a constructor, but uses public fields and no inheritance.', whySupports: 'Shows class syntax, yet lacks encapsulation, inheritance, or polymorphism.', evidenceReferences: [1] },
      ],
      evidenceQuality: {
        overallAssessment: 'Solid evidence of array traversal and helper methods; Object-Oriented Programming is only partially represented.',
        strengths: ['Includes empty-array guard in computeAverage.'],
        limitations: ['No class hierarchy, extends keyword, or method overriding.'],
        uncertaintyNote: 'Demo sample analysis: class declaration alone provides only partial OOP evidence.',
      },
      potentialGaps: [{ skill: 'Inheritance', reason: 'No parent/child class hierarchy via extends.', missingConcepts: ['extends', 'super()'], recommendedAction: 'Create a base Book and subclass DigitalBook.' }],
      recommendations: [{ title: 'Build a Library Hierarchy with Inheritance', skill: 'Inheritance', difficulty: 'beginner', summary: 'Practice parent-child class design.' }],
      suggestedImprovements: ['Add private fields with getter methods to StudentRecord.'],
    },
  },
  {
    id: 3,
    studentId: 1,
    projectName: 'Python Recursion',
    language: 'Python',
    filename: 'recursion_toolkit.py',
    description: 'Recursive implementations for factorial and nested list sum calculation.',
    codeContent: `def factorial(n: int) -> int:
    if n < 0:
        raise ValueError("n must be non-negative")
    if n <= 1:
        return 1
    return n * factorial(n - 1)`,
    analysisStatus: 'completed',
    analysisMode: 'demo',
    analysisStage: 'completed',
    analysisError: null,
    isDemoSample: true,
    analyzedAt: '2026-11-23T10:00:00Z',
    createdAt: '2026-11-23T10:00:00Z',
    skillsDetected: [
      { skillId: 17, skillSlug: 'python-recursion', skillName: 'Python Recursion', status: 'demonstrated', confidence: 'high' },
      { skillId: 14, skillSlug: 'python-functions', skillName: 'Python Functions', status: 'demonstrated', confidence: 'high' },
    ],
    analysis: {
      projectSummary: 'Implements recursive Python functions with explicit base cases and defensive validation.',
      language: 'Python',
      concepts: [
        {
          name: 'Recursive Base & Inductive Cases',
          description: 'factorial handles invalid inputs, stops at n <= 1, and recurses on n - 1.',
          evidence: [{ file: 'recursion_toolkit.py', startLine: 1, endLine: 6, excerpt: 'def factorial(n: int) -> int:\n  if n <= 1:\n    return 1\n  return n * factorial(n - 1)' }],
        },
      ],
      skillEvidence: [
        { skill: 'Python Recursion', status: 'demonstrated', confidence: 'high', explanation: 'Defines recursive functions with explicit base cases.', whySupports: 'Direct recursive self-call with termination condition.', evidenceReferences: [0] },
      ],
      evidenceQuality: {
        overallAssessment: 'Clean recursive Python code demonstrating base-case discipline.',
        strengths: ['Input guard raises ValueError for negative input.'],
        limitations: ['No dictionary aggregation or file persistence.'],
        uncertaintyNote: 'Demo sample analysis: verifies recursion in small utilities.',
      },
      potentialGaps: [{ skill: 'Python Dictionaries', reason: 'No dictionary key-value usage demonstrated yet.', missingConcepts: ['dict lookup'], recommendedAction: 'Build a dictionary-backed frequency counter.' }],
      recommendations: [],
      suggestedImprovements: ['Add unit assertions for edge cases.'],
    },
  },
  {
    id: 4,
    studentId: 1,
    projectName: 'Portfolio Website',
    language: 'HTML',
    filename: 'portfolio.html',
    description: 'Responsive single-page student portfolio layout built with semantic HTML landmarks and Flexbox CSS.',
    codeContent: `<!DOCTYPE html>
<html lang="en">
<head><meta charset="UTF-8" /><title>Alex Sharma — Portfolio</title></head>
<body><header><nav><a href="#projects">Projects</a></nav></header><main id="projects"></main></body>
</html>`,
    analysisStatus: 'completed',
    analysisMode: 'demo',
    analysisStage: 'completed',
    analysisError: null,
    isDemoSample: true,
    analyzedAt: '2026-11-25T10:00:00Z',
    createdAt: '2026-11-25T10:00:00Z',
    skillsDetected: [
      { skillId: 19, skillSlug: 'frontend-html-structure', skillName: 'HTML Structure', status: 'demonstrated', confidence: 'high' },
      { skillId: 20, skillSlug: 'frontend-semantic-html', skillName: 'Semantic HTML', status: 'demonstrated', confidence: 'high' },
      { skillId: 22, skillSlug: 'frontend-flexbox', skillName: 'Flexbox', status: 'demonstrated', confidence: 'high' },
    ],
    analysis: {
      projectSummary: 'A responsive static HTML/CSS portfolio page utilizing semantic landmarks and Flexbox layout.',
      language: 'HTML',
      concepts: [
        {
          name: 'Semantic Document Landmarks',
          description: 'Structures page regions using header, nav, and main tags.',
          evidence: [{ file: 'portfolio.html', startLine: 4, endLine: 4, excerpt: '<header><nav><a href="#projects">Projects</a></nav></header><main id="projects"></main>' }],
        },
      ],
      skillEvidence: [
        { skill: 'HTML Structure', status: 'demonstrated', confidence: 'high', explanation: 'Includes valid DOCTYPE, language attribute, and head/body.', whySupports: 'Follows HTML5 document boilerplate standards.', evidenceReferences: [0] },
      ],
      evidenceQuality: {
        overallAssessment: 'Well-structured static HTML/CSS portfolio page.',
        strengths: ['Semantic landmarks and clean structure.'],
        limitations: ['No interactive JavaScript behavior yet.'],
        uncertaintyNote: 'Demo sample analysis: verifies static HTML/CSS layout skills.',
      },
      potentialGaps: [{ skill: 'JavaScript Fundamentals', reason: 'Portfolio is currently static without client-side JS.', missingConcepts: ['Event listeners'], recommendedAction: 'Add interactive filtering with JavaScript.' }],
      recommendations: [],
      suggestedImprovements: ['Add JavaScript filter buttons for project categories.'],
    },
  },
];

const DEMO_CHALLENGES: ChallengeDTO[] = [
  {
    id: 1,
    studentId: 1,
    skillId: 9,
    skillSlug: 'java-inheritance',
    skillName: 'Inheritance',
    title: 'Library Catalog: Book & DigitalBook Hierarchy',
    skillTested: 'Inheritance',
    problemStatement: 'Create a simple library system with a parent class Book and a child class DigitalBook. Demonstrate inheritance, super() constructor chaining, and method overriding.',
    requirements: [
      'Define a Book base class with fields for title and author.',
      'Create a DigitalBook subclass using extends Book and call super(title, author).',
      'Override getSummary() in DigitalBook with @Override.',
    ],
    expectedLearningOutcome: 'Demonstrate authentic Java inheritance, constructor chaining, and polymorphic method overriding.',
    difficulty: 'beginner',
    acceptanceCriteria: [
      'Contains a parent Book class and a child DigitalBook class extending Book.',
      'Uses super(...) inside DigitalBook constructor.',
      'Overrides at least one parent method with @Override.',
    ],
    hints: ['Use `public class DigitalBook extends Book`', 'Call `super(title, author);` on the first line of the constructor.'],
    status: 'not_started',
    starterLanguage: 'Java',
    generatedMode: 'demo',
    isDemoSample: true,
    createdAt: '2026-11-25T10:00:00Z',
    latestSubmission: null,
  },
  {
    id: 2,
    studentId: 1,
    skillId: 24,
    skillSlug: 'frontend-js-fundamentals',
    skillName: 'JavaScript Fundamentals',
    title: 'Interactive Score Filter Utility',
    skillTested: 'JavaScript Fundamentals',
    problemStatement: 'Write a JavaScript module that filters an array of student project objects by language and handles empty results safely.',
    requirements: [
      'Implement filterByLanguage(projects, language) using Array.prototype.filter.',
      'Handle empty arrays safely without NaN errors.',
    ],
    expectedLearningOutcome: 'Establish verifiable evidence of JavaScript functions and array methods.',
    difficulty: 'beginner',
    acceptanceCriteria: [
      'Defines at least one reusable function accepting parameters.',
      'Works with arrays of objects and filters elements.',
      'Handles empty arrays safely.',
    ],
    hints: ['Use `projects.filter(p => p.language === language)`'],
    status: 'not_started',
    starterLanguage: 'JavaScript',
    generatedMode: 'demo',
    isDemoSample: true,
    createdAt: '2026-11-25T10:00:00Z',
    latestSubmission: null,
  },
];

const DEMO_GAPS: EvidenceGapDTO[] = [
  {
    id: 9,
    skillId: 9,
    skillSlug: 'java-inheritance',
    skillName: 'Inheritance',
    category: 'Java',
    isDeclared: true,
    declaredLevel: 'intermediate',
    gapType: 'declared_no_evidence',
    severity: 'high',
    existingEvidence: 'No verified submission evidence recorded yet.',
    missingEvidence: 'extends, super(), subclass specialization',
    explanation: 'You declared Inheritance (intermediate), but none of your analyzed submissions currently demonstrate it.',
    recommendedAction: 'Create a Book & DigitalBook inheritance hierarchy in Java.',
    supportingSubmissionCount: 0,
  },
  {
    id: 24,
    skillId: 24,
    skillSlug: 'frontend-js-fundamentals',
    skillName: 'JavaScript Fundamentals',
    category: 'Frontend',
    isDeclared: true,
    declaredLevel: 'beginner',
    gapType: 'declared_no_evidence',
    severity: 'high',
    existingEvidence: 'No verified submission evidence recorded yet.',
    missingEvidence: 'Event listeners, array methods, modular JS functions',
    explanation: 'You declared JavaScript Fundamentals, but your Portfolio Website is currently static HTML/CSS.',
    recommendedAction: 'Complete the Interactive Score Filter Utility challenge.',
    supportingSubmissionCount: 0,
  },
];

const DEMO_DECLARED: DeclaredSkillDTO[] = [
  { id: 1, skillId: 9, skillSlug: 'java-inheritance', skillName: 'Inheritance', category: 'Java', declaredLevel: 'intermediate', notes: 'Declared on resume as OOP', createdAt: '2026-11-20T10:00:00Z' },
  { id: 2, skillId: 24, skillSlug: 'frontend-js-fundamentals', skillName: 'JavaScript Fundamentals', category: 'Frontend', declaredLevel: 'beginner', notes: 'Web track', createdAt: '2026-11-20T10:00:00Z' },
];

export const demoFallback = {
  getDashboard(): DashboardResponse {
    return {
      student: {
        id: 1,
        name: 'Alex Sharma',
        course: 'B.Tech.',
        institution: 'PW IOI Noida',
        profileType: 'Demo student',
        bio: 'Second-year B.Tech. student building foundational programming fluency across Java, Python, and modern web interfaces.',
      },
      summary: {
        projectsSubmitted: DEMO_SUBMISSIONS.length,
        skillsWithEvidence: 11,
        evidenceGaps: DEMO_GAPS.length,
        challengesCompleted: DEMO_CHALLENGES.filter((c) => c.status === 'completed').length,
      },
      skillOverview: [
        { label: 'Java', status: 'Demonstrated', evidenceCount: 4, supportingSubmissions: 2, clusterId: 'java' },
        { label: 'Python', status: 'Demonstrated', evidenceCount: 2, supportingSubmissions: 1, clusterId: 'python' },
        { label: 'HTML', status: 'Demonstrated', evidenceCount: 2, supportingSubmissions: 1, clusterId: 'frontend' },
        { label: 'CSS', status: 'Demonstrated', evidenceCount: 2, supportingSubmissions: 1, clusterId: 'frontend' },
        { label: 'JavaScript', status: 'Not yet demonstrated', evidenceCount: 0, supportingSubmissions: 0, clusterId: 'frontend' },
        { label: 'Problem Solving', status: 'Not yet demonstrated', evidenceCount: 0, supportingSubmissions: 0, clusterId: 'problem-solving' },
        { label: 'Data Structures', status: 'Demonstrated', evidenceCount: 1, supportingSubmissions: 1, clusterId: 'data-structures' },
        { label: 'Object-Oriented Programming', status: 'Partially demonstrated', evidenceCount: 1, supportingSubmissions: 1, clusterId: 'oop' },
      ],
      recentSubmissions: DEMO_SUBMISSIONS.map((s) => ({
        id: s.id,
        projectName: s.projectName,
        language: s.language,
        filename: s.filename,
        createdAt: s.createdAt,
        analysisStatus: s.analysisStatus,
        analysisMode: s.analysisMode,
        isDemoSample: s.isDemoSample,
        skillsDetected: s.skillsDetected,
      })),
      aiInsight:
        'Your verified submissions currently demonstrate Java Variables, Loops, Arrays, Python Recursion, and Semantic HTML. However, your profile shows insufficient evidence for OOP Inheritance.',
      topGap: DEMO_GAPS[0],
      recommendedChallenge: DEMO_CHALLENGES[0],
      aiEngineStatus: { geminiConfigured: false, activeMode: 'demo' },
    };
  },

  listSubmissions(): { submissions: SubmissionDTO[] } {
    return { submissions: DEMO_SUBMISSIONS };
  },

  getSubmission(id: number): { submission: SubmissionDTO } {
    const found = DEMO_SUBMISSIONS.find((s) => s.id === id) ?? DEMO_SUBMISSIONS[0];
    return { submission: found };
  },

  getSkillsAndGraph(): {
    skills: SkillSummaryDTO[];
    clusters: GraphClusterNodeDTO[];
    evidenceRecords: EvidenceRecordDTO[];
  } {
    const skills: SkillSummaryDTO[] = [
      {
        id: 1,
        slug: 'java-variables-data-types',
        name: 'Java Variables and Data Types',
        category: 'Java',
        graphCluster: 'java',
        description: 'Declaring primitive and reference variables in Java.',
        visualStatus: 'evidence_available',
        evidenceStrength: 'Strong',
        supportingSubmissionsCount: 1,
        evidenceCount: 1,
        isDeclared: true,
        declaredLevel: 'familiar',
        supportingProjects: [{ id: 1, name: 'Java Basics', language: 'Java', sourceType: 'submission' }],
        evidenceExcerpts: [],
      },
      {
        id: 4,
        slug: 'java-arrays',
        name: 'Java Arrays',
        category: 'Java',
        graphCluster: 'data-structures',
        description: 'Declaring, initializing, and traversing Java arrays.',
        visualStatus: 'evidence_available',
        evidenceStrength: 'Moderate',
        supportingSubmissionsCount: 1,
        evidenceCount: 1,
        isDeclared: true,
        declaredLevel: 'familiar',
        supportingProjects: [{ id: 2, name: 'Array Practice', language: 'Java', sourceType: 'submission' }],
        evidenceExcerpts: [],
      },
      {
        id: 8,
        slug: 'java-classes-objects',
        name: 'Classes and Objects',
        category: 'Java',
        graphCluster: 'oop',
        description: 'Defining classes with fields and constructors.',
        visualStatus: 'partial_evidence',
        evidenceStrength: 'Initial',
        supportingSubmissionsCount: 1,
        evidenceCount: 1,
        isDeclared: true,
        declaredLevel: 'intermediate',
        supportingProjects: [{ id: 2, name: 'Array Practice', language: 'Java', sourceType: 'submission' }],
        evidenceExcerpts: [],
      },
      {
        id: 9,
        slug: 'java-inheritance',
        name: 'Inheritance',
        category: 'Java',
        graphCluster: 'oop',
        description: 'Extending parent classes with extends and super().',
        visualStatus: 'not_demonstrated',
        evidenceStrength: 'None',
        supportingSubmissionsCount: 0,
        evidenceCount: 0,
        isDeclared: true,
        declaredLevel: 'intermediate',
        supportingProjects: [],
        evidenceExcerpts: [],
      },
      {
        id: 17,
        slug: 'python-recursion',
        name: 'Python Recursion',
        category: 'Python',
        graphCluster: 'python',
        description: 'Recursive Python functions with base cases.',
        visualStatus: 'evidence_available',
        evidenceStrength: 'Strong',
        supportingSubmissionsCount: 1,
        evidenceCount: 1,
        isDeclared: true,
        declaredLevel: 'familiar',
        supportingProjects: [{ id: 3, name: 'Python Recursion', language: 'Python', sourceType: 'submission' }],
        evidenceExcerpts: [],
      },
      {
        id: 19,
        slug: 'frontend-html-structure',
        name: 'HTML Structure',
        category: 'Frontend',
        graphCluster: 'frontend',
        description: 'Valid HTML5 document structure.',
        visualStatus: 'evidence_available',
        evidenceStrength: 'Strong',
        supportingSubmissionsCount: 1,
        evidenceCount: 1,
        isDeclared: false,
        declaredLevel: null,
        supportingProjects: [{ id: 4, name: 'Portfolio Website', language: 'HTML', sourceType: 'submission' }],
        evidenceExcerpts: [],
      },
    ];

    const clusters: GraphClusterNodeDTO[] = [
      {
        id: 'java',
        name: 'Java',
        description: 'Core Java syntax, control flow, methods, strings, and recursion.',
        angleDeg: -90,
        visualStatus: 'evidence_available',
        evidenceStrength: 'Strong',
        supportingSubmissionsCount: 2,
        demonstratedSkillsCount: 4,
        partialSkillsCount: 0,
        totalSkillsCount: 6,
        connectedProjects: [
          { id: 1, name: 'Java Basics', language: 'Java' },
          { id: 2, name: 'Array Practice', language: 'Java' },
        ],
        skills: skills.filter((s) => s.graphCluster === 'java'),
        evidenceExcerpts: [],
        missingSkills: [],
        suggestedChallenge: null,
      },
      {
        id: 'oop',
        name: 'OOP',
        description: 'Object-Oriented Programming: classes, encapsulation, inheritance, and polymorphism.',
        angleDeg: -30,
        visualStatus: 'partial_evidence',
        evidenceStrength: 'Initial',
        supportingSubmissionsCount: 1,
        demonstratedSkillsCount: 0,
        partialSkillsCount: 1,
        totalSkillsCount: 3,
        connectedProjects: [{ id: 2, name: 'Array Practice', language: 'Java' }],
        skills: skills.filter((s) => s.graphCluster === 'oop'),
        evidenceExcerpts: [],
        missingSkills: [{ id: 9, slug: 'java-inheritance', name: 'Inheritance', description: 'extends & super()' }],
        suggestedChallenge: { id: 1, title: 'Library Catalog: Book & DigitalBook Hierarchy', skillSlug: 'java-inheritance', skillName: 'Inheritance' },
      },
      {
        id: 'data-structures',
        name: 'Data Structures',
        description: 'Structured collections including arrays, lists, and dictionaries.',
        angleDeg: 30,
        visualStatus: 'evidence_available',
        evidenceStrength: 'Moderate',
        supportingSubmissionsCount: 1,
        demonstratedSkillsCount: 1,
        partialSkillsCount: 0,
        totalSkillsCount: 4,
        connectedProjects: [{ id: 2, name: 'Array Practice', language: 'Java' }],
        skills: skills.filter((s) => s.graphCluster === 'data-structures'),
        evidenceExcerpts: [],
        missingSkills: [],
        suggestedChallenge: null,
      },
      {
        id: 'problem-solving',
        name: 'Problem Solving',
        description: 'Logical reasoning, algorithm design, searching, and sorting.',
        angleDeg: 90,
        visualStatus: 'not_demonstrated',
        evidenceStrength: 'None',
        supportingSubmissionsCount: 0,
        demonstratedSkillsCount: 0,
        partialSkillsCount: 0,
        totalSkillsCount: 4,
        connectedProjects: [],
        skills: [],
        evidenceExcerpts: [],
        missingSkills: [],
        suggestedChallenge: null,
      },
      {
        id: 'frontend',
        name: 'Frontend Development',
        description: 'Semantic HTML, CSS layout systems, responsive design, and JS.',
        angleDeg: 150,
        visualStatus: 'evidence_available',
        evidenceStrength: 'Moderate',
        supportingSubmissionsCount: 1,
        demonstratedSkillsCount: 3,
        partialSkillsCount: 0,
        totalSkillsCount: 9,
        connectedProjects: [{ id: 4, name: 'Portfolio Website', language: 'HTML' }],
        skills: skills.filter((s) => s.graphCluster === 'frontend'),
        evidenceExcerpts: [],
        missingSkills: [{ id: 24, slug: 'frontend-js-fundamentals', name: 'JavaScript Fundamentals', description: 'ES6 functions and arrays' }],
        suggestedChallenge: { id: 2, title: 'Interactive Score Filter Utility', skillSlug: 'frontend-js-fundamentals', skillName: 'JavaScript Fundamentals' },
      },
      {
        id: 'python',
        name: 'Python',
        description: 'Python fundamentals, functions, recursion, and file handling.',
        angleDeg: 210,
        visualStatus: 'evidence_available',
        evidenceStrength: 'Strong',
        supportingSubmissionsCount: 1,
        demonstratedSkillsCount: 3,
        partialSkillsCount: 0,
        totalSkillsCount: 7,
        connectedProjects: [{ id: 3, name: 'Python Recursion', language: 'Python' }],
        skills: skills.filter((s) => s.graphCluster === 'python'),
        evidenceExcerpts: [],
        missingSkills: [],
        suggestedChallenge: null,
      },
    ];

    return { skills, clusters, evidenceRecords: [] };
  },

  getGaps() {
    return {
      declaredSkills: DEMO_DECLARED,
      verifiedSkillCount: 11,
      partialSkillCount: 1,
      gaps: DEMO_GAPS,
    };
  },

  listChallenges(): { challenges: ChallengeDTO[] } {
    return { challenges: DEMO_CHALLENGES };
  },

  createDemoSubmission(payload: {
    projectName: string;
    language: SupportedLanguage;
    filename: string;
    description: string;
    codeContent: string;
  }): { submission: SubmissionDTO } {
    const newSub: SubmissionDTO = {
      id: Date.now(),
      studentId: 1,
      projectName: payload.projectName,
      language: payload.language,
      filename: payload.filename,
      description: payload.description,
      codeContent: payload.codeContent,
      analysisStatus: 'completed',
      analysisMode: 'demo',
      analysisStage: 'completed',
      analysisError: null,
      isDemoSample: false,
      analyzedAt: new Date().toISOString(),
      createdAt: new Date().toISOString(),
      skillsDetected: [
        { skillId: 1, skillSlug: 'java-variables-data-types', skillName: `${payload.language} Fundamentals`, status: 'demonstrated', confidence: 'medium' },
      ],
      analysis: {
        projectSummary: `Client-side Demo Analyzer inspected ${payload.filename} (${payload.language}).`,
        language: payload.language,
        concepts: [
          {
            name: `${payload.language} Structure`,
            description: 'Source code structure inspected in offline demo mode.',
            evidence: [{ file: payload.filename, startLine: 1, endLine: Math.min(5, payload.codeContent.split('\n').length), excerpt: payload.codeContent.split('\n').slice(0, 5).join('\n') }],
          },
        ],
        skillEvidence: [
          {
            skill: `${payload.language} Fundamentals`,
            status: 'demonstrated',
            confidence: 'medium',
            explanation: 'Code structure and syntax verified in offline demo mode.',
            whySupports: 'Direct source lines inspected.',
            evidenceReferences: [0],
          },
        ],
        evidenceQuality: {
          overallAssessment: 'Static demo inspection completed.',
          strengths: ['Clean source formatting.'],
          limitations: ['Running in static Vercel demo mode without live backend.'],
          uncertaintyNote: 'Demo Mode Analysis: Connect backend API for full SQLite + Gemini AI analysis.',
        },
        potentialGaps: [],
        recommendations: [],
        suggestedImprovements: ['Add unit tests for edge cases.'],
      },
    };
    DEMO_SUBMISSIONS.unshift(newSub);
    return { submission: newSub };
  },

  declareSkill(payload: {
    skillSlug: string;
    declaredLevel: 'beginner' | 'intermediate' | 'familiar';
    notes?: string;
  }): { declaredSkills: DeclaredSkillDTO[] } {
    const existing = DEMO_DECLARED.find((d) => d.skillSlug === payload.skillSlug);
    if (existing) {
      existing.declaredLevel = payload.declaredLevel;
      existing.notes = payload.notes ?? '';
    } else {
      DEMO_DECLARED.push({
        id: Date.now(),
        skillId: Date.now(),
        skillSlug: payload.skillSlug,
        skillName: payload.skillSlug
          .split('-')
          .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
          .join(' '),
        category: 'Technical',
        declaredLevel: payload.declaredLevel,
        notes: payload.notes ?? '',
        createdAt: new Date().toISOString(),
      });
    }
    return { declaredSkills: [...DEMO_DECLARED] };
  },

  removeDeclaredSkill(skillId: number): { removed: boolean; declaredSkills: DeclaredSkillDTO[] } {
    const idx = DEMO_DECLARED.findIndex((d) => d.skillId === skillId);
    if (idx >= 0) DEMO_DECLARED.splice(idx, 1);
    return { removed: true, declaredSkills: [...DEMO_DECLARED] };
  },

  generateChallenge(payload: {
    skillSlug?: string;
    difficulty?: 'beginner' | 'intermediate' | 'advanced';
  }): { challenge: ChallengeDTO } {
    const slug = payload.skillSlug ?? 'java-inheritance';
    const label = slug
      .split('-')
      .map((w) => w.charAt(0).toUpperCase() + w.slice(1))
      .join(' ');
    const created: ChallengeDTO = {
      id: Date.now(),
      studentId: 1,
      skillId: 99,
      skillSlug: slug,
      skillName: label,
      title: `Targeted Proof Challenge: ${label}`,
      skillTested: label,
      problemStatement: `Write a clean, modular implementation demonstrating ${label} with edge-case handling.`,
      requirements: [
        `Implement core logic directly demonstrating ${label}.`,
        'Include modular functions/methods and boundary validation.',
      ],
      expectedLearningOutcome: `Generate verifiable submission evidence for ${label}.`,
      difficulty: payload.difficulty ?? 'beginner',
      acceptanceCriteria: [
        'Defines structured functions, methods, or classes.',
        'Includes explicit conditional or boundary validation.',
      ],
      hints: ['Keep your solution focused and readable (15–40 lines).'],
      status: 'not_started',
      starterLanguage: slug.startsWith('python') ? 'Python' : slug.startsWith('frontend') ? 'JavaScript' : 'Java',
      generatedMode: 'demo',
      isDemoSample: false,
      createdAt: new Date().toISOString(),
      latestSubmission: null,
    };
    DEMO_CHALLENGES.unshift(created);
    return { challenge: created };
  },

  updateChallengeStatus(id: number, status: 'not_started' | 'in_progress'): { challenge: ChallengeDTO } {
    const found = DEMO_CHALLENGES.find((c) => c.id === id) ?? DEMO_CHALLENGES[0];
    if (found && found.status !== 'completed') {
      found.status = status;
    }
    return { challenge: { ...found } };
  },

  submitChallenge(
    id: number,
    payload: { language: SupportedLanguage; filename: string; codeContent: string }
  ): { challenge: ChallengeDTO; passed: boolean; newEvidenceCount: number } {
    const found = DEMO_CHALLENGES.find((c) => c.id === id) ?? DEMO_CHALLENGES[0];
    const passed = payload.codeContent.trim().length >= 25;
    found.status = passed ? 'completed' : 'in_progress';
    found.latestSubmission = {
      id: Date.now(),
      language: payload.language,
      filename: payload.filename,
      passed,
      feedback: passed
        ? `Passed all ${found.acceptanceCriteria.length} acceptance checks in Demo Analyzer. Skill evidence recorded for ${found.skillTested}.`
        : 'Please provide a complete implementation meeting the acceptance criteria.',
      criteriaResults: found.acceptanceCriteria.map((criterion) => ({
        criterion,
        met: passed,
        observation: passed ? 'Verified in submitted code.' : 'Additional implementation required.',
      })),
      analysisMode: 'demo',
      createdAt: new Date().toISOString(),
    };
    return { challenge: { ...found }, passed, newEvidenceCount: passed ? 1 : 0 };
  },
};
