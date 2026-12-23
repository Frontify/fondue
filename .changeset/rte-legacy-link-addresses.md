---
"@frontify/fondue-rich-text-editor": patch
---

fix(RichTextEditor): keep a stored link address that uses `ftp:`, `sms:`, `slack:`, `msteams:`, `whatsapp:` or `zoommtg:`, or that is a host with a port and no protocol, such as `example.com:8080/page`, and read a button with an empty `url` from its chosen link. The editor and the view draw these as links, and a link pasted or imported as HTML or Markdown keeps them. The link form saves an unchanged address as it is, while a newly typed address follows the same rules as before. Images, mentions, autolinks while typing, a plain address that is pasted as text and a newly typed address accept nothing new.
