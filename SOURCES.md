# Sources

Every passage in Reading Bridge that comes from an outside text comes from one of
these four books. All four are in the public domain in the United States, and each
link goes to the exact edition on Project Gutenberg.

| Book | Author or editor | Year | Status | Edition |
| --- | --- | --- | --- | --- |
| *The Aesop for Children* (pictures by Milo Winter) | Aesop | 1919 | Public domain in the USA | [Project Gutenberg #19994](https://www.gutenberg.org/ebooks/19994) |
| *The Burgess Animal Book for Children* | Thornton W. Burgess | 1920 | Public domain in the USA | [Project Gutenberg #2441](https://www.gutenberg.org/ebooks/2441) |
| *The Burgess Bird Book for Children* | Thornton W. Burgess | 1919 | Public domain in the USA | [Project Gutenberg #3074](https://www.gutenberg.org/ebooks/3074) |
| *Fifty Famous Stories Retold* | James Baldwin | 1896 | Public domain in the USA | [Project Gutenberg #18442](https://www.gutenberg.org/ebooks/18442) |

No text is copied from these books word for word. Claude wrote every passage in new
grade 2 to 3 wording, following the source's plot (stories) or facts (nonfiction).
Each passage records its source in a `sourceUrl` field next to the content, and a
test checks that every one of those links is listed above.

## Fables (levels 7, 8, 10 to 12, and 16)

[src/content/fables.ts](src/content/fables.ts). Each is a five- to eight-sentence
retelling by Claude of the Aesop fable of the same name, following the plot and
moral of *The Aesop for Children* (1919). The wording is new, not the 1919 text.

| Passage id | Fable in *The Aesop for Children* | How it was changed |
| --- | --- | --- |
| `lion-mouse` | The Lion and the Mouse | Retold by Claude in grade 2 to 3 wording |
| `crow-pitcher` | The Crow and the Pitcher | Retold by Claude in grade 2 to 3 wording |
| `dog-bone` | The Dog and His Reflection | Retold by Claude in grade 2 to 3 wording |
| `fox-grapes` | The Fox and the Grapes | Retold by Claude in grade 2 to 3 wording |
| `ants-grasshopper` | The Ants and the Grasshopper | Retold by Claude in grade 2 to 3 wording |
| `wind-sun` | The North Wind and the Sun | Retold by Claude in grade 2 to 3 wording |
| `tortoise-hare` | The Hare and the Tortoise | Retold by Claude in grade 2 to 3 wording |
| `boy-wolf` | The Shepherd Boy and the Wolf | Retold by Claude in grade 2 to 3 wording |
| `fox-stork` | The Fox and the Stork | Retold by Claude in grade 2 to 3 wording |
| `golden-goose` | The Goose and the Golden Egg | Retold by Claude; the farmer "gets rid of" the goose instead of killing her |

## Fact passages (levels 6, 9, 13b and 15)

[src/content/nonfiction.ts](src/content/nonfiction.ts). Five-sentence passages
written by Claude. The animal facts follow the matching chapter of *The Burgess
Animal Book for Children* (1920), which teaches them through a story about Peter
Rabbit's school. A few simple facts are general knowledge rather than from Burgess
(for example, that a bat is the only furry animal that can really fly). Every
passage passed an automated fact check (`npm run review`). The headings, picture
captions and the final opinion sentences are Claude's.

| Passage id | Chapter of *The Burgess Animal Book for Children* | How it was changed |
| --- | --- | --- |
| `beaver` | XII. A Lumberman and Engineer | Facts retold by Claude as a short article |
| `muskrat` | XIII. A Worker and a Robber | Facts retold by Claude as a short article |
| `woodchuck` | VII. Johnny Chuck Joins the Class | Facts retold by Claude as a short article |
| `squirrel` | V. The Squirrels of the Trees | Facts retold by Claude as a short article |
| `skunk` | XXII. An Independent Family | Facts retold by Claude as a short article |
| `porcupine` | XI. A Fellow With a Thousand Spears | Facts retold by Claude as a short article |
| `opossum` | XXXIV. Unc' Billy and Old Mrs. Possum | Facts retold by Claude as a short article |
| `rabbit` | I. Jenny Wren Gives Peter Rabbit an Idea, and II. Peter and Jumper Go to School | Facts retold by Claude as a short article |
| `bat` | XXI. Flitter the Bat and His Family | Facts retold by Claude as a short article |
| `mole` | XX. Four Busy Little Miners | Facts retold by Claude as a short article |

## Longer reading (level 17)

[src/content/longtexts.ts](src/content/longtexts.ts). Two- to five-paragraph
passages written by Claude.

| Passage id | Source | Chapter or story | How it was changed |
| --- | --- | --- | --- |
| `alfred-cakes` | *Fifty Famous Stories Retold* | King Alfred and the Cakes | Retold by Claude in two paragraphs; the woman striking the king is left out |
| `bell-atri` | *Fifty Famous Stories Retold* | The Bell of Atri | Retold by Claude in three paragraphs |
| `whittington` | *Fifty Famous Stories Retold* | Whittington and His Cat (parts I to V) | Retold by Claude in five paragraphs |
| `woodpeckers` | *The Burgess Bird Book for Children* | XI. Drummers and Carpenters | Facts retold by Claude as an article, with a few general facts; fact-checked |
| `hummingbirds` | *The Burgess Bird Book for Children* | XXXV. A Butcher and a Hummer | Facts retold by Claude as an article, with a few general facts (size, weight, the Gulf of Mexico crossing); fact-checked |
| `canada-geese` | *The Burgess Bird Book for Children* | XXXVIII. Honker and Dippy Arrive | Facts retold by Claude as an article, with a few general facts (the V, nesting, goslings); fact-checked |

## Pairs to compare (level 16)

[src/content/pairs.ts](src/content/pairs.ts) shows two of the passages above side by
side. It adds only the comparison questions; the texts are the fables and fact
passages listed above.

## Variants

[src/content/variants.json](src/content/variants.json) holds versions written by
Claude (`npm run variants`) so retries rotate through different stories. Each is a
re-dressing of one passage above with new characters, animals or details, and keeps
that passage's `sourceUrl`; its `from` field names the passage it came from. Nonfiction
variants are about a different real animal and passed an automated fact check. The
attempts and checks for every variant are in
[src/content/variants-review.json](src/content/variants-review.json).

## Lessons with no source text

The lessons in levels 1 to 5 (feelings, synonyms, two characters, said or true,
feelings from actions), the idiom lesson (13a) and the point-of-view lesson (14b)
use original sentences built in code from word lists in
[src/content/words.ts](src/content/words.ts),
[src/content/actions.ts](src/content/actions.ts) and
[src/content/phrases.ts](src/content/phrases.ts). They don't come from any book.
