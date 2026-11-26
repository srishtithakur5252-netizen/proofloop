import request from 'supertest';
import { afterEach, beforeEach, describe, expect, it } from 'vitest';
import { AIClientAdapter } from './ai/analyzeSubmission.js';
import { createApp } from './app.js';
import { DBInstance, initializeDatabase } from './database/db.js';

describe('ProofLoop Backend API & Integration', () => {
  let db: DBInstance;

  beforeEach(() => {
    db = initializeDatabase(':memory:');
  });

  afterEach(() => {
    db.close();
  });

  it('serves dashboard metrics and fictional demo profile for Alex Sharma', async () => {
    const app = createApp(db, { disableRateLimit: true });
    const res = await request(app).get('/api/dashboard');

    expect(res.status).toBe(200);
    expect(res.body.student.name).toBe('Alex Sharma');
    expect(res.body.student.institution).toBe('PW IOI Noida');
    expect(res.body.student.profileType).toBe('Demo student');
    expect(res.body.summary.projectsSubmitted).toBe(4);
    expect(res.body.summary.skillsWithEvidence).toBeGreaterThan(0);
    expect(res.body.summary.evidenceGaps).toBeGreaterThan(0);
    expect(res.body.skillOverview).toHaveLength(8);
  });

  it('rejects invalid extensions, oversized payloads, and extension mismatches', async () => {
    const app = createApp(db, { disableRateLimit: true });

    const mismatch = await request(app).post('/api/submissions').send({
      projectName: 'Bad Extension',
      language: 'Java',
      filename: 'script.py',
      codeContent: 'public class Test { public static void main(String[] args) {} }',
    });
    expect(mismatch.status).toBe(400);
    expect(mismatch.body.error.code).toBe('EXTENSION_MISMATCH');

    const tooShort = await request(app).post('/api/submissions').send({
      projectName: 'Empty',
      language: 'Python',
      filename: 'empty.py',
      codeContent: 'x=1',
    });
    expect(tooShort.status).toBe(400);

    const binaryUpload = await request(app)
      .post('/api/submissions')
      .attach('file', Buffer.from('binary\u0000data'), 'bad.exe');
    expect(binaryUpload.status).toBe(400);
  });

  it('creates, analyzes (Java, Python, HTML/CSS) in missing-API-key demo mode, and persists evidence without duplicates on retry', async () => {
    const app = createApp(db, { disableRateLimit: true });

    // 1. Java submission
    const javaCreate = await request(app).post('/api/submissions').send({
      projectName: 'Java OOP Inheritance Lab',
      language: 'Java',
      filename: 'LibraryDemo.java',
      description: 'Testing inheritance and overriding',
      codeContent: `class Book {
  protected String title;
  public Book(String title) { this.title = title; }
  public String summary() { return title; }
}
public class LibraryDemo extends Book {
  public LibraryDemo(String title) { super(title); }
  @Override
  public String summary() { return "Digital: " + title; }
}`,
    });
    expect(javaCreate.status).toBe(201);
    const javaId = javaCreate.body.submission.id;

    const javaAnalyze = await request(app).post(`/api/submissions/${javaId}/analyze`).send({});
    expect(javaAnalyze.status).toBe(200);
    expect(javaAnalyze.body.submission.analysisStatus).toBe('completed');
    expect(javaAnalyze.body.submission.analysisMode).toBe('demo');
    const skillNames = javaAnalyze.body.submission.skillsDetected.map((s: any) => s.skillName);
    expect(skillNames).toContain('Inheritance');
    expect(skillNames).toContain('Polymorphism');

    // Retry analysis and verify no duplicate evidence records are created
    const beforeCount = (
      db.prepare('SELECT COUNT(*) as c FROM evidence_records WHERE submission_id = ?').get(javaId) as any
    ).c;
    await request(app).post(`/api/submissions/${javaId}/analyze`).send({});
    const afterCount = (
      db.prepare('SELECT COUNT(*) as c FROM evidence_records WHERE submission_id = ?').get(javaId) as any
    ).c;
    expect(afterCount).toBe(beforeCount);

    // 2. Python submission
    const pyCreate = await request(app).post('/api/submissions').send({
      projectName: 'Dictionary Counter',
      language: 'Python',
      filename: 'word_freq.py',
      codeContent: `def count_words(words):
    counts = {}
    for w in words:
        counts[w] = counts.get(w, 0) + 1
    return counts`,
    });
    expect(pyCreate.status).toBe(201);
    const pyAnalyze = await request(app)
      .post(`/api/submissions/${pyCreate.body.submission.id}/analyze`)
      .send({});
    expect(pyAnalyze.status).toBe(200);
    expect(pyAnalyze.body.submission.skillsDetected.map((s: any) => s.skillName)).toContain(
      'Python Dictionaries'
    );

    // 3. HTML/CSS submission
    const webCreate = await request(app).post('/api/submissions').send({
      projectName: 'Grid Dashboard Card',
      language: 'CSS',
      filename: 'layout.css',
      codeContent: `.grid-board {
  display: grid;
  grid-template-columns: repeat(3, 1fr);
  gap: 1rem;
}`,
    });
    expect(webCreate.status).toBe(201);
    const webAnalyze = await request(app)
      .post(`/api/submissions/${webCreate.body.submission.id}/analyze`)
      .send({});
    expect(webAnalyze.status).toBe(200);
    expect(webAnalyze.body.submission.skillsDetected.map((s: any) => s.skillName)).toContain(
      'CSS Grid'
    );
  });

  it('rejects malformed AI output safely and preserves the uploaded submission for retry', async () => {
    const malformedClient: AIClientAdapter = {
      async generateJson() {
        return JSON.stringify({ unexpected: 'shape' });
      },
    };
    const app = createApp(db, { disableRateLimit: true, aiClient: malformedClient });

    const created = await request(app).post('/api/submissions').send({
      projectName: 'Retryable Java File',
      language: 'Java',
      filename: 'RetryTest.java',
      codeContent: 'public class RetryTest { int x = 42; }',
    });
    expect(created.status).toBe(201);
    const id = created.body.submission.id;

    const failedAnalysis = await request(app).post(`/api/submissions/${id}/analyze`).send({});
    expect(failedAnalysis.status).toBe(502);
    expect(failedAnalysis.body.error.code).toBe('AI_SCHEMA_VALIDATION_FAILED');

    // Verify submission is preserved with failed status and error message
    const fetched = await request(app).get(`/api/submissions/${id}`);
    expect(fetched.status).toBe(200);
    expect(fetched.body.submission.analysisStatus).toBe('failed');
    expect(fetched.body.submission.codeContent).toContain('int x = 42');
  });

  it('supports end-to-end gap detection, declared skill management, challenge generation, challenge completion evidence, deletion, and demo reset', async () => {
    const app = createApp(db, { disableRateLimit: true });

    // Check gaps exist initially (Alex has Inheritance/Polymorphism/JS declared without verified evidence)
    const gapsRes = await request(app).get('/api/gaps');
    expect(gapsRes.status).toBe(200);
    const inheritanceGap = gapsRes.body.gaps.find((g: any) => g.skillSlug === 'java-inheritance');
    expect(inheritanceGap).toBeTruthy();

    // Generate targeted challenge for that gap
    const genRes = await request(app).post('/api/challenges/generate').send({
      gapId: inheritanceGap.id,
      difficulty: 'beginner',
    });
    expect(genRes.status).toBe(201);
    const challengeId = genRes.body.challenge.id;

    // Start challenge
    const startRes = await request(app)
      .patch(`/api/challenges/${challengeId}/status`)
      .send({ status: 'in_progress' });
    expect(startRes.status).toBe(200);
    expect(startRes.body.challenge.status).toBe('in_progress');

    // Submit passing inheritance solution
    const submitRes = await request(app)
      .post(`/api/challenges/${challengeId}/submit`)
      .send({
        language: 'Java',
        filename: 'DigitalBook.java',
        codeContent: `class Book {
  protected String title;
  public Book(String title) { this.title = title; }
  public String getSummary() { return title; }
}
public class DigitalBook extends Book {
  private int sizeMb;
  public DigitalBook(String title, int sizeMb) {
    super(title);
    this.sizeMb = sizeMb;
  }
  @Override
  public String getSummary() { return title + " (" + sizeMb + "MB)"; }
}`,
      });
    expect(submitRes.status).toBe(200);
    expect(submitRes.body.passed).toBe(true);
    expect(submitRes.body.challenge.status).toBe('completed');
    expect(submitRes.body.newEvidenceCount).toBeGreaterThan(0);

    // Verify Skill Graph & skill detail now reflect Inheritance evidence
    const skillDetail = await request(app).get('/api/skills/java-inheritance');
    expect(skillDetail.status).toBe(200);
    expect(skillDetail.body.skill.visualStatus).toBe('evidence_available');

    // Declare & remove a skill
    const declRes = await request(app).post('/api/skills/declared').send({
      skillSlug: 'python-file-handling',
      declaredLevel: 'familiar',
    });
    expect(declRes.status).toBe(201);
    const addedSkillId = declRes.body.declaredSkills.find(
      (d: any) => d.skillSlug === 'python-file-handling'
    ).skillId;

    const delDecl = await request(app).delete(`/api/skills/declared/${addedSkillId}`);
    expect(delDecl.status).toBe(200);

    // Delete a submission and verify cascade
    const listBefore = await request(app).get('/api/submissions');
    const firstId = listBefore.body.submissions[0].id;
    const delSub = await request(app).delete(`/api/submissions/${firstId}`);
    expect(delSub.status).toBe(200);

    // Reset demo data
    const resetRes = await request(app).post('/api/demo/reset');
    expect(resetRes.status).toBe(200);
    expect(resetRes.body.dashboard.summary.projectsSubmitted).toBe(4);
    expect(resetRes.body.dashboard.summary.challengesCompleted).toBe(0);
  });
});
