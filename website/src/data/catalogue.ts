import { z } from 'zod';

export const palette = { cake: '#D33C43', light: '#404041', dark: '#FFFFFF', mono: '#171616' };
const identifier = z.string().regex(/^[a-z][a-z0-9-]*$/);
const hex = z.string().regex(/^#[0-9A-F]{6}$/i);
const label = z.string().trim().min(1);

export const projectSchema = z
  .strictObject({
    name: label,
    order: z.number().int().positive(),
    flavour: label,
    colours: z.strictObject({ light: hex, dark: hex }),
    default: identifier,
    variations: z.array(z.strictObject({ id: identifier, code: label.optional(), name: label })).min(1),
  })
  .superRefine(({ variations, default: featured }, ctx) => {
    const ids = variations.map((v) => v.id);
    if (new Set(ids).size !== ids.length || ids.some((id) => ['light', 'dark'].includes(id)))
      ctx.addIssue({ code: 'custom', message: 'Duplicate or reserved variation ID' });
    if (!ids.includes(featured)) ctx.addIssue({ code: 'custom', message: 'Unknown default variation' });
  });
export type Project = z.infer<typeof projectSchema> & { id: string };
export type Variation = Project['variations'][number];

export function catalogue(entries: { id: string; data: unknown }[]): Project[] {
  const projects = entries.map(({ id, data }) => ({
    id: identifier.parse(id),
    ...projectSchema.parse(data),
  }));
  if (!projects.length || new Set(projects.map((p) => p.order)).size !== projects.length)
    throw new Error('Provide projects with a unique display order');
  return projects.sort((a, b) => a.order - b.order);
}

export const variationLabel = ({ code, name }: Variation) => (code ? `${code} ${name}` : name);
export const artwork = (project: string, variant: string, lockup = false) =>
  `${variant}/${project}${lockup ? '-lockup' : ''}.svg`;
