import { createHash } from 'node:crypto';
import { and, desc, eq, gt } from 'drizzle-orm';
import { db } from '@/db';
import { cultivators, whispers } from '@/db/schema';
import { requestSchema } from '@/game/commands';
import { resolve, RuleError } from '@/game/engine';
import { firstJourney, score, serverDay } from '@/game/world';

export const dynamic = 'force-dynamic';

function playerId(request: Request) {
  const key = request.headers.get('X-Cloud-Key') || '';
  if (!/^[0-9a-f]{64}$/.test(key)) return null;
  return createHash('sha256').update(key).digest('hex');
}
const fail = (error: string, status: number) => Response.json({ error }, { status });

export async function POST(request: Request) {
  const id = playerId(request);
  if (!id) return fail('无效的存档凭证', 401);
  if (Number(request.headers.get('content-length')) > 2048) return fail('内容过长', 413);
  const parsed = requestSchema.safeParse(await request.json().catch(() => null));
  if (!parsed.success) return fail('请检查输入内容后重试', 400);
  const { action, version } = parsed.data;
  const today = serverDay();
  try {
    return await db.transaction(async tx => {
      const loading = action.type === 'load';
      if (loading) {
        const journey = firstJourney();
        await tx.insert(cultivators).values({ id, name: journey.name, realm: journey.level, score: score(journey), journey }).onConflictDoNothing();
      }
      const [user] = await tx.select().from(cultivators).where(eq(cultivators.id, id)).limit(1).for('update');
      if (!user) return fail('未找到存档，请重新连接', 404);
      if (loading || version !== user.version) {
        return Response.json({ state: user.journey, version: user.version, today, ...(!loading && { error: '已同步最新存档，请再操作一次' }) }, { status: loading ? 200 : 409 });
      }
      const state = user.journey;
      const effect = resolve(state, action, today);
      if (action.type === 'broadcast') {
        const [recent] = await tx.select({ id: whispers.id }).from(whispers).where(and(eq(whispers.author, id), gt(whispers.sentAt, new Date(Date.now() - 3000)))).limit(1);
        if (recent) throw new RuleError('传音间隔为三秒，请稍候');
        await tx.insert(whispers).values({ author: id, words: action.words });
      }
      await tx.update(cultivators).set({ journey: state, name: state.name, score: score(state), realm: state.level, version: version + 1, updatedAt: new Date() }).where(eq(cultivators.id, id));
      return Response.json({ state, effect, today, version: version + 1 });
    });
  } catch (e) {
    if (e instanceof RuleError) return fail(e.message, 422);
    console.error('Journey save failed', e);
    return fail('暂时无法连接云端，请稍后重试', 503);
  }
}

export async function GET(request: Request) {
  const id = playerId(request);
  if (!id) return fail('无效的存档凭证', 401);
  const [ranking, messages] = await Promise.all([
    db.select({ player: cultivators.id, name: cultivators.name, power: cultivators.score, level: cultivators.realm })
      .from(cultivators).where(gt(cultivators.version, 0)).orderBy(desc(cultivators.score), desc(cultivators.updatedAt)).limit(30),
    db.select({ id: whispers.id, player: whispers.author, name: cultivators.name, level: cultivators.realm, content: whispers.words })
      .from(whispers).innerJoin(cultivators, eq(whispers.author, cultivators.id)).orderBy(desc(whispers.id)).limit(40),
  ]);
  return Response.json({
    ranking: ranking.map(({ player, ...entry }) => ({ ...entry, mine: player === id })),
    messages: messages.reverse().map(({ player, ...entry }) => ({ ...entry, mine: player === id })),
  }, { headers: { 'Cache-Control': 'private, no-store' } });
}
