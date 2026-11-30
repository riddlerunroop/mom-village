-- Gender-neutral wording for postpartum week 138 (week_number 178).
-- Baby's gender isn't known to the app, so "she/her" for the child is
-- replaced with "your child" / "they". Idempotent: safe to rerun.
update care_chart_week_content set
  theme_title = 'The Baby They Were',
  mantra = 'You''re allowed to miss your little one as they were, even while you love who they''re becoming.',
  priority = 'Let yourself feel whatever comes up when you think about who your child used to be.',
  journey = 'This week marks the beginning of a more reflective stretch, as the third birthday approaches. It starts here, gently: the baby they were is genuinely gone, replaced by the person they''re becoming, and it''s completely normal to feel a real, quiet grief about that alongside all the love for who they are now.',
  what_you_may_notice = ARRAY['Sudden, unexpected nostalgia for the baby or toddler your child used to be','A photo or memory that catches you off guard','Guilt about missing an earlier stage, as though it means you''re not present now','Genuine love for who your child is right now, alongside the grief']::text[],
  reset = jsonb_set(reset, '{heavy_day}', to_jsonb('A self-compassion break: hand on heart, "missing who they were doesn''t take anything away from who I love now. Both are true."'::text)),
  your_corner = 'Write down one specific memory of your child as a baby that you don''t want to lose.',
  support_moment = 'Share a memory of your child''s early days with someone who was there for them.',
  celebrate_this_week = 'Loving every version of your child, even the ones that are already gone, is part of what makes this love so real.'
where week_number = 178;
