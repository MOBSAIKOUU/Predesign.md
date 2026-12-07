/** Resolves explicit family geometry independently from palettes and editable content. */
import { dashboardLayouts } from './dashboardLayouts';
import { platformLayouts } from './platformLayouts';
import { mobileLayouts } from './mobileLayouts';
import { landingLayouts } from './landingLayouts';
import { storefrontLayouts } from './storefrontLayouts';
import { portfolioLayouts } from './portfolioLayouts';
import { editorialLayouts } from './editorialLayouts';

export const layoutRecipes = [
  ...dashboardLayouts,
  ...platformLayouts,
  ...mobileLayouts,
  ...landingLayouts,
  ...storefrontLayouts,
  ...portfolioLayouts,
  ...editorialLayouts,
];

export function getLayoutRecipe(templateId, designStyleId) {
  return (
    layoutRecipes.find(
      (recipe) => recipe.templateId === templateId && recipe.designStyleId === designStyleId,
    ) ?? null
  );
}
