---
"@frontify/fondue-components": patch
---

fix(Label): keep the required asterisk out of the field's accessible name

Screen readers read the asterisk of a required `Label` as part of the field's name, as in "Name star". The asterisk is still shown, but it has empty alt text now, so the name is just "Name".
