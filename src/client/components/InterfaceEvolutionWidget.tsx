/**
 * LOT SYSTEMS CORPORATION
 * Vadim Marmeladov — CEO, Owner LOT®
 * Kuzya Cosmo Marmeladov — CEO, Owner COSMO®
 * LOT® Founded 7 April 2016 | COSMO® Founded 1 July 2024
 * Made in the USA | brand.lot-systems.com
 */

/**
 * Bioethics Evolution Widget
 *
 * Displays current CQGS evolution state, feature unlocks,
 * and progression through Bioethics dimensions.
 * Enriched with user log context for grounded biofeedback metrics.
 */

import React from 'react';
import { useStore } from '@nanostores/react';
import { Block } from '#client/components/ui';
import { $evolutionState, $featureUnlocks, $visualEffects } from '#client/stores/evolution';
import { ProgressBars } from '#client/utils/progressBars';
import { useLogContext } from '#client/hooks/useLogContext';

type EvolutionView = 'dimensions' | 'features' | 'effects';

export function InterfaceEvolutionWidget() {
  const [view, setView] = React.useState<EvolutionView>('dimensions');
  const evolutionState = useStore($evolutionState);
  const featureUnlocks = useStore($featureUnlocks);
  const visualEffects = useStore($visualEffects);
  const logCtx = useLogContext();

  const cycleView = () => {
    setView(prev => {
      switch (prev) {
        case 'dimensions': return 'features';
        case 'features': return 'effects';
        case 'effects': return 'dimensions';
        default: return 'dimensions';
      }
    });
  };

  if (!evolutionState || !featureUnlocks || !visualEffects) return null;

  const label =
    view === 'dimensions' ? 'Evolution:' :
    view === 'features' ? 'Unlocks:' :
    'Effects:';

  // Dimension data
  const dimensions = [
    { name: 'Exploration', value: evolutionState.exploration },
    { name: 'Consistency', value: evolutionState.consistency },
    { name: 'Depth', value: evolutionState.depth },
    { name: 'Connection', value: evolutionState.connection },
    { name: 'Intimacy', value: evolutionState.intimacy },
    { name: 'Care', value: evolutionState.care },
    { name: 'Courage', value: evolutionState.courage },
  ];

  // Feature unlock categories
  const featureCategories = [
    {
      category: 'Widgets',
      features: [
        { name: 'Advanced Memory', unlocked: featureUnlocks.advancedMemory },
        { name: 'Planner Templates', unlocked: featureUnlocks.plannerTemplates },
        { name: 'Rich Community', unlocked: featureUnlocks.communityRich },
        { name: 'Mood Patterns', unlocked: featureUnlocks.moodPatterns },
        { name: 'Intention History', unlocked: featureUnlocks.intentionHistory },
      ]
    },
    {
      category: 'Customization',
      features: [
        { name: 'Custom Themes', unlocked: featureUnlocks.customThemes },
        { name: 'Badge Selection', unlocked: featureUnlocks.badgeSelection },
        { name: 'Widget Arrange', unlocked: featureUnlocks.widgetArrange },
        { name: 'Export Data', unlocked: featureUnlocks.exportData },
      ]
    },
    {
      category: 'Advanced',
      features: [
        { name: 'Narrative Reflection', unlocked: featureUnlocks.narrativeReflection },
        { name: 'Pattern Insights', unlocked: featureUnlocks.patternInsights },
        { name: 'Social Mentions', unlocked: featureUnlocks.socialMentions },
        { name: 'Private Spaces', unlocked: featureUnlocks.privateSpaces },
      ]
    }
  ];

  return (
    <Block
      label={label}
      blockView
      onLabelClick={cycleView}
    >
      {view === 'dimensions' && (
        <div>
          {/* Overall maturity */}
          <div className="mb-8">{Math.round(evolutionState.overallMaturity * 100)}% Overall Maturity</div>

          {/* Badge tier */}
          {evolutionState.badgeTier > 0 && (
            <div className="mb-8">Tier {evolutionState.badgeTier} ({evolutionState.badgeTheme})</div>
          )}

          {/* Dimensions */}
          <div className="flex flex-col gap-4">
            {dimensions.map(dim => (
              <div key={dim.name} className="flex flex-wrap items-center gap-x-8">
                <span className="min-w-[80px]">{dim.name}</span>
                <ProgressBars percentage={dim.value * 100} barCount={10} />
                <span className="min-w-[32px] text-right tabular-nums">
                  {Math.round(dim.value * 100)}%
                </span>
              </div>
            ))}
          </div>

          {/* Log-context-grounded evolution insight */}
          {!logCtx.isEmpty && (
            <div className="mt-12 opacity-30">
              <span className="capitalize">{logCtx.engagementLevel}</span> phase • {logCtx.activeDays} active day{logCtx.activeDays === 1 ? '' : 's'}
              {logCtx.streak > 1 ? ` • ${logCtx.streak}d streak` : ''}
            </div>
          )}
        </div>
      )}

      {view === 'features' && (
        <div>
          {featureCategories.map(cat => (
            <div key={cat.category} className="mb-8 last:mb-0">
              <div className="mb-4">{cat.category}</div>
              <div className="flex flex-col gap-2">
                {cat.features.map(feature => (
                  <div key={feature.name} className="flex flex-wrap items-center gap-x-8">
                    <span className={feature.unlocked ? '' : 'opacity-30'}>
                      {feature.name}
                    </span>
                    {feature.unlocked && (
                      <span className="opacity-30">unlocked.</span>
                    )}
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}

      {view === 'effects' && (
        <div>
          <div className="flex flex-col gap-8">
            <div className="flex justify-between gap-16">
              <span>Visual Refinement</span>
              <span>{Math.round(evolutionState.visualRefinement * 100)}%</span>
            </div>
            <div className="flex justify-between gap-16">
              <span>Theme Complexity</span>
              <span>{Math.round(evolutionState.themeComplexity * 100)}%</span>
            </div>
            <div className="flex justify-between gap-16">
              <span>Animation Intensity</span>
              <span>{Math.round(evolutionState.animationIntensity * 100)}%</span>
            </div>

            <div className="mt-8 pt-8 border-t border-[rgb(var(--acc-color-default)/0.1)]">
              <div className="mb-4">Current Effects:</div>
              <div className="flex flex-col gap-2">
                <div>Opacity: {visualEffects.baseOpacity.toFixed(2)}</div>
                <div>Grid: {visualEffects.gridSize}px</div>
                <div>Spacing: {visualEffects.letterSpacing}</div>
                <div>Layout: {visualEffects.widgetDensity}</div>
              </div>
            </div>
          </div>
        </div>
      )}
    </Block>
  );
}
