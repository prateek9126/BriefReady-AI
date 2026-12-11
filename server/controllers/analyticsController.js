import { calculateMetrics } from '../../src/dashboard/utils/auditEngine.js';
import { getStorageDiagnostics, readCollection } from '../storage/jsonStore.js';

export async function getDashboardAnalytics(req, res, next) {
  try {
    const projects = (await readCollection('projects')).filter((p) => p.userId === req.user.id);
    const logs = (await readCollection('auditLogs'))
      .filter((l) => l.userId === req.user.id)
      .slice(0, 15);
    const storage = await getStorageDiagnostics();

    const projectMetrics = projects.map((p) => ({
      id: p.id,
      projectName: p.projectName,
      category: p.category,
      ...calculateMetrics(p),
    }));

    const avgCompleteness =
      projectMetrics.length > 0
        ? Math.round(
            projectMetrics.reduce((acc, p) => acc + p.confirmedPct, 0) / projectMetrics.length
          )
        : 0;

    res.json({
      stats: {
        totalProjects: projects.length,
        avgCompleteness,
        lockedCount: projects.filter((p) => p.locked).length,
      },
      projectMetrics,
      activityLogs: logs,
      storage,
    });
  } catch (err) {
    next(err);
  }
}
