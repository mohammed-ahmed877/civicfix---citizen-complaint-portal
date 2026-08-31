import { Request, Response } from 'express';
import { GoogleGenAI } from '@google/genai';

/**
 * Generates an intelligent, deterministic fallback briefing when AI API is unreachable or key is unset.
 */
function generateFallbackBriefing(stats: {
  total: number;
  newComplaints: number;
  pending: number;
  inProgress: number;
  resolved: number;
  critical: number;
  topCategory: string;
  topArea: string;
}): string {
  const { total, newComplaints, pending, inProgress, resolved, critical, topCategory, topArea } = stats;

  const resolutionRate = total > 0 ? Math.round((resolved / total) * 100) : 0;
  
  let urgencyText = 'Current civic workload is under normal operating thresholds.';
  if (critical > 0) {
    urgencyText = `Immediate attention is required for ${critical} critical priority issue${critical > 1 ? 's' : ''} with high citizen upvotes.`;
  } else if (pending > inProgress) {
    urgencyText = `Dispatch teams should prioritize triaging the ${pending} newly filed pending reports.`;
  }

  return `CivicFix Officer Briefing: The municipality is currently tracking ${total} total citizen complaints with ${newComplaints} reported in the past week. ${urgencyText} The primary complaint category is "${topCategory}", with highest report concentration located in "${topArea}". Currently, ${inProgress} issues are actively being addressed with an overall ${resolutionRate}% resolution rate across all sectors.`;
}

/**
 * POST /api/ai/officer-summary
 * Generates an AI-powered municipal officer executive summary from real-time complaint data.
 */
export async function getOfficerAiSummary(req: Request, res: Response): Promise<void> {
  const {
    total = 0,
    newComplaints = 0,
    pending = 0,
    inProgress = 0,
    resolved = 0,
    critical = 0,
    topCategory = 'Road',
    topArea = 'Downtown',
  } = req.body || {};

  const stats = {
    total: Number(total),
    newComplaints: Number(newComplaints),
    pending: Number(pending),
    inProgress: Number(inProgress),
    resolved: Number(resolved),
    critical: Number(critical),
    topCategory: String(topCategory),
    topArea: String(topArea),
  };

  // If Gemini API Key is missing, smoothly return the rich rule-based fallback summary
  if (!process.env.GEMINI_API_KEY) {
    const fallbackText = generateFallbackBriefing(stats);
    res.status(200).json({
      success: true,
      source: 'fallback',
      summary: fallbackText,
    });
    return;
  }

  try {
    const ai = new GoogleGenAI({
      apiKey: process.env.GEMINI_API_KEY,
      httpOptions: {
        headers: {
          'User-Agent': 'aistudio-build',
        },
      },
    });

    const prompt = `You are an executive civic operations AI assistant for municipal officers in the CivicFix portal.
Analyze the following real-time complaint portal statistics and generate a concise 3 to 5 sentence executive briefing for the duty officer:

Statistics:
- Total Complaints Filed: ${stats.total}
- New Complaints (Past 7 Days): ${stats.newComplaints}
- Pending (Awaiting Action): ${stats.pending}
- In Progress (Under Repair): ${stats.inProgress}
- Resolved: ${stats.resolved}
- Critical Priority Items: ${stats.critical}
- Top Complaint Category: ${stats.topCategory}
- Top Locality/Area: ${stats.topArea}

Guidelines:
- Keep it to 3–5 professional, actionable sentences.
- Highlight any critical priorities or bottlenecks.
- Give a brief recommendation on which sector or area needs rapid intervention.
- Do not use markdown headers; write as a crisp executive briefing paragraph.`;

    const response = await ai.models.generateContent({
      model: 'gemini-3.7-flash',
      contents: prompt,
    });

    const generatedSummary = response.text?.trim();

    if (generatedSummary) {
      res.status(200).json({
        success: true,
        source: 'gemini-ai',
        summary: generatedSummary,
      });
      return;
    }

    // If empty text returned, fall back
    res.status(200).json({
      success: true,
      source: 'fallback',
      summary: generateFallbackBriefing(stats),
    });
  } catch (error: any) {
    console.warn('Gemini API call failed or timed out. Using deterministic fallback briefing:', error.message);
    res.status(200).json({
      success: true,
      source: 'fallback',
      summary: generateFallbackBriefing(stats),
    });
  }
}
