import { NextResponse } from 'next/server';
import { getRecipeByProductId } from '@/lib/recipes';

export const dynamic = 'force-dynamic';

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> }
) {
  try {
    const { id } = await context.params;
    const recipe = getRecipeByProductId(id);

    if (!recipe) {
      return NextResponse.json(
        { success: false, error: 'Receta no encontrada' },
        { status: 404 }
      );
    }

    return NextResponse.json({
      success: true,
      recipe,
    });
  } catch (err: unknown) {
    const message = err instanceof Error ? err.message : 'Error consultando receta';
    console.error('Error in GET /api/recipes/[id]:', err);
    return NextResponse.json({ success: false, error: message }, { status: 500 });
  }
}
