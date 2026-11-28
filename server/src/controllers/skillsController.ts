import { RequestHandler } from 'express';
import { DBInstance } from '../database/db.js';
import { declareSkillSchema } from '../schemas/skillSchemas.js';
import {
  deleteDeclaredSkill,
  getAllEvidenceRecords,
  getSkillDetail,
  getSkillsCatalogAndGraph,
  listDeclaredSkills,
  upsertDeclaredSkill,
} from '../services/skillService.js';

export function createSkillsController(db: DBInstance) {
  const listCatalogAndGraph: RequestHandler = (_req, res) => {
    const data = getSkillsCatalogAndGraph(db);
    const evidenceRecords = getAllEvidenceRecords(db);
    res.json({ ...data, evidenceRecords });
  };

  const listDeclared: RequestHandler = (_req, res) => {
    const declaredSkills = listDeclaredSkills(db);
    res.json({ declaredSkills });
  };

  const declareSkill: RequestHandler = (req, res, next) => {
    try {
      const parsed = declareSkillSchema.parse(req.body);
      const declaredSkills = upsertDeclaredSkill(db, parsed);
      if (!declaredSkills) {
        res
          .status(404)
          .json({ error: { code: 'SKILL_NOT_FOUND', message: 'Skill not found in taxonomy.' } });
        return;
      }
      res.status(201).json({ declaredSkills });
    } catch (err) {
      next(err);
    }
  };

  const removeDeclared: RequestHandler = (req, res) => {
    const skillId = Number(req.params.skillId);
    if (!Number.isInteger(skillId) || skillId <= 0) {
      res.status(400).json({ error: { code: 'INVALID_ID', message: 'Invalid skill ID.' } });
      return;
    }
    const removed = deleteDeclaredSkill(db, skillId);
    if (!removed) {
      res
        .status(404)
        .json({ error: { code: 'NOT_FOUND', message: 'Declared skill not found.' } });
      return;
    }
    res.json({ removed: true, declaredSkills: listDeclaredSkills(db) });
  };

  const getDetail: RequestHandler = (req, res) => {
    const paramId = Array.isArray(req.params.id) ? req.params.id[0] : req.params.id;
    const skill = getSkillDetail(db, paramId);
    if (!skill) {
      res.status(404).json({ error: { code: 'NOT_FOUND', message: 'Skill not found.' } });
      return;
    }
    res.json({ skill });
  };

  return { listCatalogAndGraph, listDeclared, declareSkill, removeDeclared, getDetail };
}
