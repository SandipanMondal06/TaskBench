/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import fs from 'fs';
import dotenv from 'dotenv';
import { GoogleGenAI, Type } from '@google/genai';

// Load environment variables
dotenv.config();

let myFilename = '';
let myDirname = '';
try {
  myFilename = fileURLToPath(import.meta.url);
  myDirname = path.dirname(myFilename);
} catch (e) {
  // Graceful fallback for bundled CommonJS output
  myFilename = __filename;
  myDirname = __dirname;
}

async function createServer() {
  const app = express();
  const isProd = process.env.NODE_ENV === 'production';
  const port = 3000; // Hardcoded by infrastructure

  app.use(express.json());

  // Initialize server-side Gemini AI SDK
  let ai: GoogleGenAI | null = null;
  const apiKey = process.env.GEMINI_API_KEY;
  if (apiKey && apiKey !== 'MY_GEMINI_API_KEY') {
    try {
      ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });
      console.log('Server-side Gemini SDK successfully initialized.');
    } catch (e) {
      console.error('Failed to initialize Gemini SDK:', e);
    }
  } else {
    console.warn('GEMINI_API_KEY is not configured. Running in high-fidelity fallback mode.');
  }

  // Helper to execute model content generation with multiple fallback model candidates and retries
  async function runWithRetryAndModelFallback(
    genAI: GoogleGenAI,
    contents: string,
    responseSchema?: any,
    responseMimeType?: string
  ) {
    const candidateModels = ['gemini-3.5-flash', 'gemini-3.1-flash-lite', 'gemini-flash-latest'];
    let lastErr: any = null;

    for (const model of candidateModels) {
      try {
        const config: any = {};
        if (responseMimeType) {
          config.responseMimeType = responseMimeType;
        }
        if (responseSchema) {
          config.responseSchema = responseSchema;
        }

        const response = await genAI.models.generateContent({
          model,
          contents,
          config,
        });

        if (response && response.text) {
          return response;
        }
      } catch (err: any) {
        lastErr = err;
        console.log(`Notice: Switching model candidates from ${model}`);
      }
    }
    throw lastErr || new Error('All model candidates exhausted');
  }

  // --- API ROUTE: Task Extraction Agent ---
  app.post('/api/extract', async (req, res) => {
    const { text, image, context } = req.body;
    if (!text && (!image || !image.data)) {
      return res.status(400).json({ error: 'Text content or image is required for extraction.' });
    }

    const currentIsoDate = new Date().toISOString();

    // High fidelity fallback rules (in case Gemini is not available)
    const fallbackExtraction = () => {
      const sourceText = text || (image ? `Uploaded Image OCR Task: ${image.name || 'Untitled document'}` : '');
      const lower = sourceText.toLowerCase();
      let name = sourceText.substring(0, 50).trim() || 'Imported OCR Task';
      let duration = 1.5;
      let category = 'Work';
      let importance = 6;
      let urgency = 5;
      let complexity: 'Simple' | 'Moderate' | 'Complex' = 'Moderate';

      // Detect patterns
      if (lower.includes('interview') || lower.includes('job') || lower.includes('hire')) {
        category = 'Interview';
        name = 'Interview Prep Session';
        duration = 3.0;
        importance = 9;
        urgency = 8;
        complexity = 'Complex';
      } else if (lower.includes('bill') || lower.includes('pay') || lower.includes('invoice') || lower.includes('electricity') || lower.includes('power')) {
        category = 'Bill';
        name = 'Process and Pay Bill';
        duration = 0.5;
        importance = 8;
        urgency = 9;
        complexity = 'Simple';
      } else if (lower.includes('assignment') || lower.includes('exam') || lower.includes('study') || lower.includes('course') || lower.includes('syllabus')) {
        category = 'Academic';
        name = 'Study & Complete Assignment';
        duration = 4.0;
        importance = 7;
        urgency = 7;
        complexity = 'Complex';
      } else if (lower.includes('meeting') || lower.includes('sync') || lower.includes('coffee')) {
        category = 'Work';
        name = 'Sync Meeting Preparation';
        duration = 1.0;
        importance = 5;
        urgency = 5;
        complexity = 'Simple';
      }

      const deadlineDate = new Date();
      deadlineDate.setDate(deadlineDate.getDate() + 2);
      
      return {
        name: name,
        category: category,
        deadline: deadlineDate.toISOString(),
        estimatedDuration: duration,
        importance: importance,
        urgency: urgency,
        complexity: complexity,
        dependencies: [],
        riskReasoning: 'Parsed via high-fidelity local Task Extraction Agent rules.',
      };
    };

    if (!ai) {
      return res.json(fallbackExtraction());
    }

    try {
      const prompt = `
You are the "Task Extraction Agent" in our cooperative multi-agent system.
Your goal is to extract structured tasks from manual text inputs, screenshots, files, and voice notes.

Current ISO date is: ${currentIsoDate}
${text ? `User Input text/transcript: "${text}"` : ''}
${context ? `Extra Context: ${JSON.stringify(context)}` : ''}

Extract exactly one primary task. Estimate duration in hours (decimals allowed). Format the deadline as an ISO string. If no deadline is mentioned, calculate a reasonable one based on urgency and the current date.
`;

      const responseSchema = {
        type: Type.OBJECT,
        properties: {
          name: { type: Type.STRING, description: 'Short actionable task name' },
          category: { type: Type.STRING, description: 'One of: Work, Academic, Bill, Interview, Personal, Health' },
          deadline: { type: Type.STRING, description: 'ISO string of deadline date' },
          estimatedDuration: { type: Type.NUMBER, description: 'Estimated duration to complete in hours' },
          importance: { type: Type.INTEGER, description: 'Scale from 1 (low) to 10 (critical)' },
          urgency: { type: Type.INTEGER, description: 'Scale from 1 (low) to 10 (immediate action required)' },
          complexity: { type: Type.STRING, description: 'One of: Simple, Moderate, Complex' },
          dependencies: {
            type: Type.ARRAY,
            items: { type: Type.STRING },
            description: 'Names or placeholders of any tasks this task depends on'
          },
          riskReasoning: { type: Type.STRING, description: 'Natural language explanation of why this task might be missed or is at risk' }
        },
        required: ['name', 'category', 'deadline', 'estimatedDuration', 'importance', 'urgency', 'complexity', 'riskReasoning']
      };

      let contents: any = prompt;
      if (image && image.data) {
        const imagePart = {
          inlineData: {
            mimeType: image.mimeType || 'image/png',
            data: image.data
          }
        };
        contents = {
          parts: [
            imagePart,
            { text: prompt + "\n\nPlease execute standard image OCR and extract task information from this document image." }
          ]
        };
      }

      const response = await runWithRetryAndModelFallback(
        ai,
        contents,
        responseSchema,
        'application/json'
      );

      const data = JSON.parse(response.text || '{}');
      return res.json(data);
    } catch (e) {
      console.log('Notice: Task extraction local solver fallback engaged smoothly.');
      return res.json(fallbackExtraction());
    }
  });

  // --- API ROUTE: Execution Coach Agent Nudges ---
  app.post('/api/coach-nudge', async (req, res) => {
    const { tasks } = req.body;
    if (!tasks || !Array.isArray(tasks) || tasks.length === 0) {
      return res.status(400).json({ error: 'Tasks array is required for coaching nudges.' });
    }

    const fallbackNudges = () => {
      // Find the highest priority pending task
      const highTask = tasks.find(t => t.status !== 'completed' && t.riskLevel === 'High') || tasks[0];
      return [
        {
          id: 'fallback-n1',
          message: `🎯 You still need approximately ${highTask.estimatedDuration || 2} hours to complete "${highTask.name}". Let's schedule a deep-focus block before dinner to secure your progress.`,
          scientificPrinciple: 'Implementation Intentions',
          description: 'Reframing tasks into specific "when, where, and how" triggers reduces procrastination by up to 40%.',
          urgency: highTask.riskLevel === 'High' ? 'high' : 'medium',
          createdAt: new Date().toISOString(),
        },
        {
          id: 'fallback-n2',
          message: `⏳ Procrastinating on "${highTask.name}" feels safe now, but missing the deadline in ${highTask.riskLevel === 'High' ? '48 hours' : '3 days'} will trigger immediate disruption. Start with just 15 minutes of low-friction prep.`,
          scientificPrinciple: 'Hyperbolic Discounting Countermeasure',
          description: 'Humans naturally discount future consequences. Introducing local near-term visual rewards restores cognitive balance.',
          urgency: 'medium',
          createdAt: new Date().toISOString(),
        }
      ];
    };

    if (!ai) {
      return res.json(fallbackNudges());
    }

    try {
      const taskContext = tasks.map(t => ({
        name: t.name,
        deadline: t.deadline,
        estimatedDuration: t.estimatedDuration,
        riskLevel: t.riskLevel,
        riskReasoning: t.riskReasoning,
        category: t.category
      }));

      const prompt = `
You are the "Execution Coach Agent" based on behavioral psychology and neuroscience.
Your goal is to look at the user's high-risk tasks and draft exactly 2 highly compelling, personalized contextual nudges.

Do NOT send passive, annoying alerts like "Don't forget to do X".
Instead, write deep behavioral coaching nudges using scientific principles like:
1. "Implementation Intentions" (linking starting to a clear physical context).
2. "Hyperbolic Discounting Mitigation" (restoring future value vs current comfort).
3. "Loss Aversion" (highlighting what is lost by delaying).
4. "The Zeigarnik Effect" (recommending starting with a tiny, 5-minute easy chunk to open a cognitive loop).

Here are the user's current tasks:
${JSON.stringify(taskContext)}

Generate 2 customized nudges.
`;

      const responseSchema = {
        type: Type.ARRAY,
        items: {
          type: Type.OBJECT,
          properties: {
            message: { type: Type.STRING, description: 'The actual coach message directed to the user.' },
            scientificPrinciple: { type: Type.STRING, description: 'The exact psychological/behavioral principle applied.' },
            description: { type: Type.STRING, description: 'Explanation of why this scientific principle works.' },
            urgency: { type: Type.STRING, description: 'low, medium, or high' }
          },
          required: ['message', 'scientificPrinciple', 'description', 'urgency']
        }
      };

      const response = await runWithRetryAndModelFallback(
        ai,
        prompt,
        responseSchema,
        'application/json'
      );

      const data = JSON.parse(response.text || '[]').map((n: any, idx: number) => ({
        id: `nudge-${idx}-${Date.now()}`,
        ...n,
        createdAt: new Date().toISOString()
      }));

      return res.json(data);
    } catch (e) {
      console.log('Notice: Coach tips local solver fallback engaged smoothly.');
      return res.json(fallbackNudges());
    }
  });

  // --- API ROUTE: Execution Coach Conversation ---
  app.post('/api/coach-chat', async (req, res) => {
    const { message, tasks } = req.body;
    if (!message) {
      return res.status(400).json({ error: 'Message content is required.' });
    }

    const fallbackChat = () => {
      const lower = message.toLowerCase();
      if (lower.includes('overwhelm') || lower.includes('stress') || lower.includes('anxious')) {
        return {
          reply: "I hear you. When cognitive loads peak, humans experience planning paralysis. Let's practice 'The Zeigarnik Effect': start with the smallest possible task for just 5 minutes (like creating an empty file or draft). This satisfies the brain's completion urge and lowers friction. Which task shall we slice up first?"
        };
      }
      return {
        reply: "Excellent. Remember that procrastination is not a time-management failure; it's an emotional regulation issue. By blocking specific focus times in your calendar right now, you establish 'Implementation Intentions' which protect your focus automatically."
      };
    };

    if (!ai) {
      return res.json(fallbackChat());
    }

    try {
      const taskContext = tasks ? tasks.map((t: any) => ({
        name: t.name,
        deadline: t.deadline,
        estimatedDuration: t.estimatedDuration,
        riskLevel: t.riskLevel
      })) : [];

      const prompt = `
You are the "Execution Coach Agent" in our cooperative multi-agent system.
Your job is to act as a behavioral counselor to Sandipan Mondal.
Use behavioral psychology, neuroscience, and operations research to address the user's stress, procrastination, or scheduling challenges.

Current user tasks:
${JSON.stringify(taskContext)}

User message: "${message}"

Write a concise, friendly, coaching reply (under 4 sentences). Keep it highly actionable and grounded in behavioral science. Refer to one of their tasks if relevant.
`;

      const response = await runWithRetryAndModelFallback(
        ai,
        prompt
      );

      return res.json({ reply: response.text?.trim() || "Let's focus on starting with a small 15-minute action block to break the stress cycle." });
    } catch (e) {
      console.log('Notice: Coach chatbot local fallback engaged smoothly.');
      return res.json(fallbackChat());
    }
  });

  // --- VITE MIDDLEWARE OR STATIC FILES ---
  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'custom',
    });
    
    app.use(vite.middlewares);

    app.use('*', async (req, res, next) => {
      const url = req.originalUrl;
      try {
        let template = fs.readFileSync(path.resolve(process.cwd(), 'index.html'), 'utf-8');
        template = await vite.transformIndexHtml(url, template);
        res.status(200).set({ 'Content-Type': 'text/html' }).end(template);
      } catch (e: any) {
        vite.ssrFixStacktrace(e);
        next(e);
      }
    });
  } else {
    // Production serving of pre-built React bundles
    const distPath = path.join(process.cwd(), 'dist');
    app.use(express.static(distPath));
    app.get('*', (req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(port, () => {
    console.log(`Server started on http://localhost:${port}`);
  });
}

createServer().catch((e) => {
  console.error('Failed to start server:', e);
  process.exit(1);
});
