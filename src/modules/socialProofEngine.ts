import Groq from 'groq-sdk';

/**
 * Motor de Social Proof con IA
 * Genera comentarios orgánicos para crear FOMO y confianza
 */
export class SocialProofEngine {
  private groq: Groq;
  private usedComments: Set<string> = new Set();

  constructor(apiKey: string) {
    this.groq = new Groq({ apiKey });
  }

  /**
   * Genera comentarios variados usando IA
   */
  async generateComments(count: number = 5, context?: string): Promise<string[]> {
    console.log(`💬 Generando ${count} comentarios con IA...`);

    const prompt = context 
      ? `Generate ${count} comments about this token: ${context}`
      : `Generate ${count} diverse crypto trading comments`;

    try {
      const chatCompletion = await this.groq.chat.completions.create({
        messages: [
          {
            role: 'system',
            content: `Eres un grupo de 20 traders experimentados de Solana en Pump.fun 2026. Tu trabajo es generar comentarios NATURALES y ÚNICOS que parezcan escritos por humanos reales.

🚀 MEJORA 2026: HIGH ENGAGEMENT MODE
- NO uses clichés: "LFG", "To the moon", "This is going to 100x"
- SÍ usa: Preguntas genuinas, respuestas al dev, debates amistosos entre usuarios
- SÍ mezcla: Inglés, español, Spanglish (muy común en Solana)
- SÍ varía el tono: Algunos escépticos, otros emocionados, otros analíticos

EJEMPLOS DE COMENTARIOS BUENOS (2026):
- "¿El dev ya verificó el LP burn? Quiero ver la tx antes de apeary"
- "Chart looks clean pero necesito ver más holders antes de entrarle"
- "Just checked the bonding curve, we're at 72% filled 👀"
- "Alguien sabe si ya está listado en DexScreener?"
- "Dev respondió mi pregunta en 2 minutos, that's rare lol"
- "Vendí el 30% en $80k, holdeo el resto para $200k+"
- "This ain't another jeet token, volume is organic af"
- "¿Ya alguien revisó el code? Quiero confirmar que es seguro"

EJEMPLOS DE COMENTARIOS MALOS (prohibidos):
- "LFG!!! 🚀🚀🚀"
- "To the moon baby!!!"
- "This is going to 100x for sure"
- "Best project ever"

FORMATO:
Devuelve SOLO los comentarios, uno por línea, sin numeración ni formato adicional.
Cada comentario debe ser ÚNICO y diferente en tono, longitud y personalidad.

LONGITUD:
- 30% cortos (5-10 palabras): "Clean chart, just aped 0.5 SOL"
- 50% medios (10-20 palabras): "¿Ya alguien checó el LP? Need confirmation antes de meter más"
- 20% largos (20-40 palabras): "Honestly this looks legit, dev is active in chat, chart is healthy, holders distribución se ve orgánica. Probably going to $100k+"

Genera ${count} comentarios diferentes:`
          },
          {
            role: 'user',
            content: prompt
          }
        ],
        model: 'llama-3.3-70b-versatile',
        temperature: 1,
        max_completion_tokens: 1024,
        top_p: 1,
        stream: false,
      });

      const response = chatCompletion.choices[0]?.message?.content || '';
      const comments = response
        .split('\n')
        .map(c => c.trim())
        .filter(c => c.length > 0 && !this.usedComments.has(c))
        .slice(0, count);

      // Marcar como usados para evitar repetición
      comments.forEach(c => this.usedComments.add(c));

      console.log(`✅ ${comments.length} comentarios generados`);
      return comments;

    } catch (error: any) {
      console.error('❌ Error generando comentarios:', error.message);
      // Fallback a comentarios predefinidos
      return this.getFallbackComments(count);
    }
  }

  /**
   * Genera comentarios en streaming (más rápido)
   */
  async generateCommentsStream(count: number = 5): Promise<string[]> {
    console.log(`💬 Generando ${count} comentarios (streaming)...`);

    try {
      const chatCompletion = await this.groq.chat.completions.create({
        messages: [
          {
            role: 'system',
            content: `Actúa como un grupo de inversores de Solana. Genera ${count} comentarios cortos y emocionantes para Pump.fun. Usa jerga cripto de 2026: 'jeets', 'moon mission', 'bonding curve looks juicy', 'clean chart'. Mezcla inglés y español. Devuelve SOLO los comentarios, uno por línea.`
          },
          {
            role: 'user',
            content: `Generate ${count} diverse comments`
          }
        ],
        model: 'llama-3.3-70b-versatile',
        temperature: 1,
        max_completion_tokens: 512,
        top_p: 1,
        stream: true,
      });

      let fullResponse = '';
      for await (const chunk of chatCompletion) {
        fullResponse += chunk.choices[0]?.delta?.content || '';
      }

      const comments = fullResponse
        .split('\n')
        .map(c => c.trim())
        .filter(c => c.length > 0 && !this.usedComments.has(c))
        .slice(0, count);

      comments.forEach(c => this.usedComments.add(c));

      console.log(`✅ ${comments.length} comentarios generados (stream)`);
      return comments;

    } catch (error: any) {
      console.error('❌ Error en streaming:', error.message);
      return this.getFallbackComments(count);
    }
  }

  /**
   * Genera comentarios según fase del token
   */
  async generatePhaseComments(
    phase: 'launch' | 'trending' | 'graduating' | 'graduated',
    count: number = 5
  ): Promise<string[]> {
    const phaseContexts = {
      launch: 'The token just launched. Generate excited early buyer comments.',
      trending: 'The token is trending with good volume. Generate FOMO comments.',
      graduating: 'The token is about to graduate to Raydium. Generate urgency comments.',
      graduated: 'The token just graduated to Raydium. Generate celebration comments.',
    };

    console.log(`🎯 Generando comentarios para fase: ${phase}`);
    return this.generateComments(count, phaseContexts[phase]);
  }

  /**
   * Genera preguntas para simular engagement
   */
  async generateQuestions(count: number = 3): Promise<string[]> {
    console.log(`❓ Generando ${count} preguntas...`);

    try {
      const chatCompletion = await this.groq.chat.completions.create({
        messages: [
          {
            role: 'system',
            content: `Genera ${count} preguntas cortas que haría un inversor sobre un token nuevo en Pump.fun. Mezcla inglés y español. Ejemplos: "Who is the dev?", "¿Hay Telegram?", "Contract verified?", "What's the supply?", "Roadmap?". Solo las preguntas, una por línea.`
          },
          {
            role: 'user',
            content: `Generate ${count} questions`
          }
        ],
        model: 'llama-3.3-70b-versatile',
        temperature: 0.9,
        max_completion_tokens: 256,
      });

      const response = chatCompletion.choices[0]?.message?.content || '';
      return response.split('\n').map(q => q.trim()).filter(q => q.length > 0);

    } catch (error: any) {
      console.error('❌ Error generando preguntas:', error.message);
      return [
        'Who is the dev?',
        '¿Hay Telegram?',
        'Contract verified?'
      ];
    }
  }

  /**
   * Comentarios predefinidos como fallback
   */
  private getFallbackComments(count: number): string[] {
    const fallbacks = [
      'LFG! 🚀',
      'Moon mission activated',
      'Clean chart, I\'m in',
      'Bonding curve looks juicy',
      'Dev is actually cooking',
      'Just doubled my bag',
      'To the moon! 🌙',
      'This is it, don\'t miss out',
      'Volume is insane rn',
      'A punto de graduar 🔥',
      'No se queden fuera',
      'Compré el dip',
      'Gráfico limpio, vamos',
      'El dev sabe lo que hace',
      'Next 100x? 👀',
      'Jeets gonna regret selling',
      'Hold strong familia',
      'Raydium soon',
      'Building something special here',
      'Community is solid'
    ];

    return fallbacks
      .sort(() => Math.random() - 0.5)
      .slice(0, count);
  }

  /**
   * Limpia el cache de comentarios usados
   */
  clearCache(): void {
    this.usedComments.clear();
    console.log('🧹 Cache de comentarios limpiado');
  }

  /**
   * Programa publicación de comentarios
   */
  async scheduleComments(
    walletCount: number,
    durationMinutes: number
  ): Promise<Array<{ wallet: number; comment: string; delay: number }>> {
    console.log(`📅 Programando comentarios para ${durationMinutes} minutos...`);

    const commentsCount = Math.floor(durationMinutes * 2); // 2 comentarios por minuto
    const schedule: Array<{ wallet: number; comment: string; delay: number }> = [];

    // Generar comentarios en fases
    const phases = Math.ceil(commentsCount / 10);
    
    for (let phase = 0; phase < phases; phase++) {
      const phaseComments = await this.generateComments(Math.min(10, commentsCount - phase * 10));
      
      for (const comment of phaseComments) {
        const wallet = Math.floor(Math.random() * walletCount);
        const delay = Math.floor(Math.random() * (durationMinutes * 60 * 1000 / commentsCount));
        
        schedule.push({ wallet, comment, delay });
      }
    }

    // Ordenar por delay
    schedule.sort((a, b) => a.delay - b.delay);

    console.log(`✅ ${schedule.length} comentarios programados`);
    return schedule;
  }
}

export default SocialProofEngine;
