import { GraftConfig, ProofLoopService } from '@graft/npm-proofloop-service';

GraftConfig.host = process.env.GRAFT_HOST ?? 'ws://localhost:8090/ws';
GraftConfig.stateless = true;

const health = await ProofLoopService.getHealth();
const summary = await ProofLoopService.getProofSummary();

console.log('Graftcode ServiceHealth:', {
  status: health.get_status(),
  service: health.get_service(),
  aiMode: health.get_aiMode(),
});

console.log('Graftcode ProofMetricsSummary:', {
  studentName: summary.get_studentName(),
  institution: summary.get_institution(),
  projectsSubmitted: summary.get_projectsSubmitted(),
  skillsWithEvidence: summary.get_skillsWithEvidence(),
  evidenceGaps: summary.get_evidenceGaps(),
});

process.exit(0);
