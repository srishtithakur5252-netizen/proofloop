import fs from 'node:fs';
import path from 'node:path';
import Database from 'better-sqlite3';
import { SKILL_TAXONOMY } from './taxonomy.js';

export type DBInstance = Database.Database;

export function initializeDatabase(dbPath: string): DBInstance {
  if (dbPath !== ':memory:') {
    const dir = path.dirname(dbPath);
    fs.mkdirSync(dir, { recursive: true });
  }

  const db = new Database(dbPath);
  db.pragma('foreign_keys = ON');
  if (dbPath !== ':memory:') {
    db.pragma('journal_mode = WAL');
  }

  createSchema(db);
  syncTaxonomy(db);
  return db;
}

function createSchema(db: DBInstance): void {
  db.exec(`
    CREATE TABLE IF NOT EXISTS students (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      name TEXT NOT NULL,
      course TEXT NOT NULL,
      institution TEXT NOT NULL,
      profile_type TEXT NOT NULL DEFAULT 'Demo student',
      bio TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now'))
    );

    CREATE TABLE IF NOT EXISTS submissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      project_name TEXT NOT NULL,
      language TEXT NOT NULL,
      filename TEXT NOT NULL,
      description TEXT NOT NULL DEFAULT '',
      code_content TEXT NOT NULL,
      analysis_status TEXT NOT NULL DEFAULT 'pending',
      analysis_mode TEXT NOT NULL DEFAULT 'none',
      analysis_stage TEXT NOT NULL DEFAULT 'queued',
      analysis_error TEXT,
      analysis_json TEXT,
      is_demo_sample INTEGER NOT NULL DEFAULT 0,
      analyzed_at TEXT,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS skills (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      slug TEXT NOT NULL UNIQUE,
      name TEXT NOT NULL,
      category TEXT NOT NULL,
      graph_cluster TEXT NOT NULL,
      description TEXT NOT NULL,
      display_order INTEGER NOT NULL DEFAULT 0
    );

    CREATE TABLE IF NOT EXISTS evidence_records (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      submission_id INTEGER,
      challenge_submission_id INTEGER,
      skill_id INTEGER NOT NULL,
      concept_name TEXT NOT NULL,
      status TEXT NOT NULL,
      confidence TEXT NOT NULL,
      explanation TEXT NOT NULL,
      why_supports TEXT NOT NULL,
      source_filename TEXT NOT NULL,
      start_line INTEGER NOT NULL,
      end_line INTEGER NOT NULL,
      excerpt TEXT NOT NULL,
      analysis_mode TEXT NOT NULL DEFAULT 'demo',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
      FOREIGN KEY (submission_id) REFERENCES submissions(id) ON DELETE CASCADE,
      FOREIGN KEY (challenge_submission_id) REFERENCES challenge_submissions(id) ON DELETE CASCADE,
      FOREIGN KEY (skill_id) REFERENCES skills(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS challenges (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      skill_id INTEGER NOT NULL,
      title TEXT NOT NULL,
      skill_tested TEXT NOT NULL,
      problem_statement TEXT NOT NULL,
      requirements_json TEXT NOT NULL,
      expected_learning_outcome TEXT NOT NULL,
      difficulty TEXT NOT NULL,
      acceptance_criteria_json TEXT NOT NULL,
      hints_json TEXT NOT NULL,
      status TEXT NOT NULL DEFAULT 'not_started',
      starter_language TEXT NOT NULL DEFAULT 'Java',
      generated_mode TEXT NOT NULL DEFAULT 'demo',
      is_demo_sample INTEGER NOT NULL DEFAULT 0,
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      updated_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
      FOREIGN KEY (skill_id) REFERENCES skills(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS challenge_submissions (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      challenge_id INTEGER NOT NULL,
      student_id INTEGER NOT NULL,
      language TEXT NOT NULL,
      filename TEXT NOT NULL,
      code_content TEXT NOT NULL,
      passed INTEGER NOT NULL DEFAULT 0,
      feedback TEXT NOT NULL,
      criteria_results_json TEXT NOT NULL,
      analysis_mode TEXT NOT NULL DEFAULT 'demo',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      FOREIGN KEY (challenge_id) REFERENCES challenges(id) ON DELETE CASCADE,
      FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE
    );

    CREATE TABLE IF NOT EXISTS declared_skills (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      student_id INTEGER NOT NULL,
      skill_id INTEGER NOT NULL,
      declared_level TEXT NOT NULL DEFAULT 'familiar',
      notes TEXT NOT NULL DEFAULT '',
      created_at TEXT NOT NULL DEFAULT (datetime('now')),
      UNIQUE(student_id, skill_id),
      FOREIGN KEY (student_id) REFERENCES students(id) ON DELETE CASCADE,
      FOREIGN KEY (skill_id) REFERENCES skills(id) ON DELETE CASCADE
    );

    CREATE INDEX IF NOT EXISTS idx_submissions_student ON submissions(student_id, created_at DESC);
    CREATE INDEX IF NOT EXISTS idx_evidence_student_skill ON evidence_records(student_id, skill_id);
    CREATE INDEX IF NOT EXISTS idx_evidence_submission ON evidence_records(submission_id);
    CREATE INDEX IF NOT EXISTS idx_challenges_student ON challenges(student_id, status);
    CREATE INDEX IF NOT EXISTS idx_declared_skills_student ON declared_skills(student_id);
  `);
}

export function syncTaxonomy(db: DBInstance): void {
  const upsert = db.prepare(`
    INSERT INTO skills (slug, name, category, graph_cluster, description, display_order)
    VALUES (@slug, @name, @category, @graphCluster, @description, @displayOrder)
    ON CONFLICT(slug) DO UPDATE SET
      name = excluded.name,
      category = excluded.category,
      graph_cluster = excluded.graph_cluster,
      description = excluded.description,
      display_order = excluded.display_order
  `);

  const tx = db.transaction(() => {
    for (const skill of SKILL_TAXONOMY) {
      upsert.run(skill);
    }
  });
  tx();
}

export function runInTransaction<T>(db: DBInstance, fn: () => T): T {
  const tx = db.transaction(fn);
  return tx();
}
