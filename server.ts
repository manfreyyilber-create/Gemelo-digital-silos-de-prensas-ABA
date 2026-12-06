import 'dotenv/config';
import express from 'express';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI, Type, ThinkingLevel } from '@google/genai';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const isProd = process.env.NODE_ENV === 'production';

async function startServer() {
  const app = express();
  app.use(express.json({ limit: '1mb' }));

  app.post('/api/diagnose', async (req, res) => {
    const apiKey = process.env.GEMINI_API_KEY;
    if (!apiKey) {
      res.status(500).json({
        error:
          'GEMINI_API_KEY no está configurada en el servidor. Configúrala en Settings > Secrets.',
      });
      return;
    }

    const { silos, hora_actual, hora_ultima_medicion, tiempo_transcurrido_horas } =
      req.body ?? {};

    if (!Array.isArray(silos) || silos.length === 0) {
      res.status(400).json({
        error: 'Se requiere el arreglo de silos calculados para generar el diagnóstico.',
      });
      return;
    }

    try {
      const ai = new GoogleGenAI({
        apiKey,
        httpOptions: {
          headers: {
            'User-Agent': 'aistudio-build',
          },
        },
      });

      const prompt = `Analiza el estado operativo actual de este gemelo digital industrial de 8 silos y 4 prensas.

Datos calculados exactamente (no modifiques ni recalcules los números):
- Hora última medición: ${hora_ultima_medicion}
- Hora actual del sistema: ${hora_actual}
- Tiempo transcurrido: ${tiempo_transcurrido_horas} horas
- Silos:
${JSON.stringify(silos, null, 2)}

Reglas de planta:
- Prensa 1 -> Silos 7 y 6 (capacidad 15 m, densidad 1.6 ton/m)
- Prensa 2 -> Silos 5 y 4 (capacidad 15 m, densidad 1.6 ton/m)
- Prensa 3 -> Silos 2 y 1 (capacidad 15 m, densidad 1.6 ton/m)
- Prensa 4 -> Silos 33 y 32 (capacidad 11 m, densidad 1.4 ton/m)
- Estados: Toneladas actuales <= 0 = "Vacío"; Nivel < 10% = "Vaciado crítico"; TPH > 9 = "Sobreconsumo"; Caso contrario = "Normal".

Genera un diagnóstico general técnico conciso y recomendaciones operativas accionables en español, priorizando silos críticos, tiempos vencidos, sobreconsumos y prensas detenidas.`;

      const response = await ai.models.generateContent({
        model: 'gemini-4-hydrogen',
        contents: prompt,
        config: {
          systemInstruction:
            'Eres un ingeniero senior de procesos industriales especializado en control de silos, dosificación y prensas. Responde estrictamente en español técnico claro, directo y accionable.',
          responseMimeType: 'application/json',
          thinkingConfig: {
            thinkingLevel: ThinkingLevel.LOW,
          },
          responseSchema: {
            type: Type.OBJECT,
            properties: {
              diagnostico_general: {
                type: Type.STRING,
                description:
                  'Resumen técnico del estado global de la planta, inventario en toneladas, líneas críticas y anomalías.',
              },
              recomendaciones_ia: {
                type: Type.STRING,
                description:
                  'Lista accionable de recomendaciones operativas ordenadas por prioridad para el operador de turno.',
              },
            },
            required: ['diagnostico_general', 'recomendaciones_ia'],
          },
        },
      });

      const rawText = (response.text ?? '').trim();
      if (!rawText) {
        res.status(502).json({
          error: 'El modelo devolvió una respuesta vacía.',
        });
        return;
      }

      const parsed = JSON.parse(rawText);
      res.json({
        diagnostico_general: parsed.diagnostico_general ?? '',
        recomendaciones_ia: parsed.recomendaciones_ia ?? '',
      });
    } catch (err: unknown) {
      const message =
        err instanceof Error ? err.message : 'Error al consultar el servicio de IA.';
      console.error('Gemini /api/diagnose error:', err);
      res.status(500).json({ error: message });
    }
  });

  if (!isProd) {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  } else {
    const distPath = path.resolve(__dirname, 'dist');
    app.use(express.static(distPath));
    app.get('*', (_req, res) => {
      res.sendFile(path.join(distPath, 'index.html'));
    });
  }

  app.listen(PORT, '0.0.0.0', () => {
    console.log(`Industrial Digital Twin server listening on http://0.0.0.0:${PORT}`);
  });
}

startServer();
