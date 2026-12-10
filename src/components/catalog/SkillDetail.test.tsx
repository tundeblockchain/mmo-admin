import { describe, expect, it } from 'vitest';
import { render, screen } from '../../test/test-utils';
import { mockSkillCatalog } from '../../test/mocks/catalog-class-skill-fixtures';
import { SkillDetail } from './SkillDetail';
import { SkillList } from './SkillList';

const publishedSkill = mockSkillCatalog.data[0];

describe('SkillDetail and SkillList effect', () => {
  it('shows damage when the loaded skill omits effect', () => {
    render(<SkillDetail skillData={publishedSkill} />);

    expect(screen.getByRole('row', { name: /Effect/ })).toHaveTextContent('damage');
    expect(screen.getAllByText('damage').length).toBeGreaterThan(0);
  });

  it('shows heal when the skill effect is heal', () => {
    render(<SkillDetail skillData={{ ...publishedSkill, effect: 'heal' }} />);

    expect(screen.getByRole('row', { name: /Effect/ })).toHaveTextContent('heal');
  });

  it('lists damage for skills that omit effect', () => {
    render(
      <SkillList
        skills={[publishedSkill]}
        selectedSkillId={publishedSkill.skillId}
        onSelectSkill={() => undefined}
        isLoading={false}
        error={null}
      />,
    );

    expect(screen.getByText('damage')).toBeInTheDocument();
  });
});
