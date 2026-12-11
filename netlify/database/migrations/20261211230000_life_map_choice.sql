-- Place each existing child on a map. Female enrollment uses the women's map.
-- Everyone else, including missing or other gender, uses the young men's map.
-- A later parent choice overwrites mapChoice. New invites leave it unset and follow gender.
UPDATE family_children
SET payload = jsonb_set(
  payload,
  '{map,mapChoice}',
  to_jsonb(
    CASE
      WHEN lower(coalesce(payload #>> '{enrollment,gender}', '')) IN ('young-woman', 'girl', 'female', 'woman')
        THEN 'young-women'
      ELSE 'young-men'
    END
  ),
  true
)
WHERE payload #>> '{map,mapChoice}' IS NULL;
