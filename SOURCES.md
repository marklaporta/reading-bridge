# Sources

> **Licensing.** The app's code is MIT licensed ([LICENSE](LICENSE)); the texts are not covered by it. Each source keeps its own status, listed in the License column below. Public-domain texts are free to use; any CC BY or CC BY-SA text added later must keep its attribution (and share-alike for CC BY-SA).

Every passage in Reading Bridge that comes from an outside text comes from one of
these six books. All six are in the public domain in the United States, and each
link goes to the exact edition on Project Gutenberg.

| Book | Author or editor | Year | License | Edition |
| --- | --- | --- | --- | --- |
| *The Aesop for Children* (pictures by Milo Winter) | Aesop | 1919 | Public domain in the USA | [Project Gutenberg #19994](https://www.gutenberg.org/ebooks/19994) |
| *The Burgess Animal Book for Children* | Thornton W. Burgess | 1920 | Public domain in the USA | [Project Gutenberg #2441](https://www.gutenberg.org/ebooks/2441) |
| *The Burgess Bird Book for Children* | Thornton W. Burgess | 1919 | Public domain in the USA | [Project Gutenberg #3074](https://www.gutenberg.org/ebooks/3074) |
| *Fifty Famous Stories Retold* | James Baldwin | 1896 | Public domain in the USA | [Project Gutenberg #18442](https://www.gutenberg.org/ebooks/18442) |
| *McGuffey's Second Eclectic Reader* (revised edition) | William Holmes McGuffey | 1879 | Public domain in the USA | [Project Gutenberg #14668](https://www.gutenberg.org/ebooks/14668) |
| *McGuffey's Third Eclectic Reader* (revised edition) | William Holmes McGuffey | 1879 | Public domain in the USA | [Project Gutenberg #14766](https://www.gutenberg.org/ebooks/14766) |

Passages are of two kinds:

- **In the author's own words.** 7 Aesop fables and 5 McGuffey lessons are shown as
  written, after passing a grade-level gate on their original wording (Flesch-Kincaid
  4.5 or under, no sentence over 18 words, no archaic words) and a blind review. Only
  light edits are allowed: splitting a long sentence, swapping an old-fashioned word for
  a common one, cutting an aside. Each one lists its edits in an `edits` field next to
  the text, and they are repeated below. Lessons use these first.
- **Retold by Claude.** Everything else is new grade 2 to 3 wording by Claude that
  follows the source's plot (stories) or facts (nonfiction). These are used where the
  original wording is too hard: none of the 10 Aesop fables retold here passes the gate
  in its 1919 wording (grade 4.4 to 7.2, sentences up to 47 words), and none of
  Baldwin's 49 stories does (sentences of 23 to 46 words even after splitting).

Each passage records its source in a `sourceUrl` field, and a test checks that every
one of those links is listed above.

## Fables (levels 7, 8, 10 to 12, and 16)

[src/content/fables.ts](src/content/fables.ts).

### In the 1919 book's own words

| Passage id | Fable in *The Aesop for Children* | Edits |
| --- | --- | --- |
| `ant-dove` | The Ant and the Dove | Two long sentences split; the aside "like a shipwrecked sailor to a broken spar" cut |
| `young-crab` | The Young Crab and His Mother | None (italics not shown) |
| `goatherd-goat` | The Goatherd and the Goat | None |
| `dog-oyster` | The Dog and the Oyster | One long sentence split |
| `gnat-bull` | The Gnat and the Bull | One long sentence split |
| `travelers-sea` | The Travelers and the Sea | "skiff" to "boat"; "savoury" to "tasty" |
| `peacock-crane` | The Peacock and the Crane | Two long sentences split; "vanity" to "pride", "gorgeous" to "beautiful", "glory" to "colors"; "What have you to compare" to "What do you have to compare"; "in freedom" cut |

The moral line at the end of each fable is not shown, since it answers the lesson question.

### Retold by Claude

Each is a five- to eight-sentence retelling of the Aesop fable of the same name,
following the plot and moral of *The Aesop for Children* (1919). The wording is new.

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

[src/content/longtexts.ts](src/content/longtexts.ts).

### In the author's own words

McGuffey numbers every line as its own paragraph; the lines are grouped into
paragraphs here, and quotation marks repeated at the start of each line of a speech
are joined. Captions and bold words in the fact passages are added for this app.

| Passage id | Source | Lesson | Edits |
| --- | --- | --- | --- |
| `the-quarrel` | *McGuffey's Second Eclectic Reader* | Lesson XX, The Quarrel | Lines grouped into 2 paragraphs; two long sentences split; the older boy's speech joined into one quotation |
| `sheep-shearing` | *McGuffey's Second Eclectic Reader* | Lesson XXIV, Sheep-Shearing | Lines grouped into 2 paragraphs; three long sentences split; scan typo "corning" fixed |
| `grandfathers-story` | *McGuffey's Second Eclectic Reader* | Lesson LIV, Grandfather's Story | Lines grouped into 3 paragraphs; one long sentence split |
| `the-kingbird` | *McGuffey's Second Eclectic Reader* | Lesson XVIII, The Kingbird | Lines grouped into 3 paragraphs; "Is not" to "Isn't"; "KINGBIRD" lowercased |
| `johnnys-snowstorm` | *McGuffey's Third Eclectic Reader* | Lesson II, Johnny's First Snowstorm | Lines grouped into 5 paragraphs; two long sentences split; scan page headers and the typo "carne" removed; the mother's 1879 explanation that snowflakes are frozen "drops of water" (that describes sleet) cut to "The snowflakes, Johnny, fall from the clouds." |

### Retold by Claude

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

Retries rotate through distinct texts first: each lesson walks its texts in a fixed
order (the author's own words first, then retellings), and a retry carries on where
the last attempt stopped. Variants are only a fallback where a lesson has no other
texts to rotate to.

[src/content/variants.json](src/content/variants.json) holds those versions, written
by Claude (`npm run variants`): 12 for the short fact passages (no real nonfiction fits
their format of heading, bold word and opinion sentence without heavy edits), and up
to 2 for the Canada geese article (the only full-length article). Each is a re-dressing
of one passage above about a different real animal, keeps that passage's `sourceUrl`,
names it in `from`, and passed an automated fact check. The 15 fable variants made
earlier were removed once the real fables and the rotation made them unnecessary. The
attempts and checks for every variant are in
[src/content/variants-review.json](src/content/variants-review.json).

## Lessons with no source text

The lessons in levels 1 to 5 (feelings, synonyms, two characters, said or true,
feelings from actions), the idiom lesson (13a) and the point-of-view lesson (14b)
use original sentences built in code from word lists in
[src/content/words.ts](src/content/words.ts),
[src/content/actions.ts](src/content/actions.ts) and
[src/content/phrases.ts](src/content/phrases.ts). They don't come from any book.

<!-- mined passages: generated by scripts/mine/llm.mjs -->

## Real-text passages (mined)

Passages in the author's own words, cut from the books in `corpus/` by `scripts/mine/mine.mjs`. Questions on them are generated and reviewed (see docs/coverage.md); the passages are not changed except for the light edits listed. All public domain in the USA.

| Passage | Band | Book | Chapter | Edition | Light edits |
| --- | --- | --- | --- | --- | --- |
| `mcguffey-eclectic-primer-t0-001` | T0 | *McGuffey's Eclectic Primer, Revised Edition*, William Holmes McGuffey | Lesson 1 | [Project Gutenberg](https://www.gutenberg.org/ebooks/14642) | none |
| `mcguffey-eclectic-primer-t0-002` | T0 | *McGuffey's Eclectic Primer, Revised Edition*, William Holmes McGuffey | Lesson 1 | [Project Gutenberg](https://www.gutenberg.org/ebooks/14642) | none |
| `mcguffey-eclectic-primer-t0-007` | T0 | *McGuffey's Eclectic Primer, Revised Edition*, William Holmes McGuffey | LESSON III. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14642) | none |
| `mcguffey-eclectic-primer-t0-011` | T0 | *McGuffey's Eclectic Primer, Revised Edition*, William Holmes McGuffey | LESSON IV. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14642) | none |
| `mcguffey-eclectic-primer-t0-015` | T0 | *McGuffey's Eclectic Primer, Revised Edition*, William Holmes McGuffey | LESSON V.--REVIEW. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14642) | none |
| `mcguffey-eclectic-primer-t0-025` | T0 | *McGuffey's Eclectic Primer, Revised Edition*, William Holmes McGuffey | LESSON VI. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14642) | none |
| `mcguffey-eclectic-primer-t0-028` | T0 | *McGuffey's Eclectic Primer, Revised Edition*, William Holmes McGuffey | LESSON VII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14642) | none |
| `mcguffey-eclectic-primer-t0-031` | T0 | *McGuffey's Eclectic Primer, Revised Edition*, William Holmes McGuffey | LESSON VII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14642) | none |
| `mcguffey-eclectic-primer-t0-032` | T0 | *McGuffey's Eclectic Primer, Revised Edition*, William Holmes McGuffey | LESSON VII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14642) | none |
| `mcguffey-eclectic-primer-t0-033` | T0 | *McGuffey's Eclectic Primer, Revised Edition*, William Holmes McGuffey | LESSON VIII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14642) | none |
| `mcguffey-eclectic-primer-t0-035` | T0 | *McGuffey's Eclectic Primer, Revised Edition*, William Holmes McGuffey | LESSON IX. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14642) | none |
| `mcguffey-eclectic-primer-t0-036` | T0 | *McGuffey's Eclectic Primer, Revised Edition*, William Holmes McGuffey | LESSON X.--REVIEW. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14642) | none |
| `mcguffey-eclectic-primer-t0-042` | T0 | *McGuffey's Eclectic Primer, Revised Edition*, William Holmes McGuffey | LESSON X.--REVIEW. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14642) | none |
| `mcguffey-eclectic-primer-t0-043` | T0 | *McGuffey's Eclectic Primer, Revised Edition*, William Holmes McGuffey | LESSON X.--REVIEW. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14642) | none |
| `mcguffey-eclectic-primer-t0-046` | T0 | *McGuffey's Eclectic Primer, Revised Edition*, William Holmes McGuffey | LESSON X.--REVIEW. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14642) | none |
| `mcguffey-eclectic-primer-t0-047` | T0 | *McGuffey's Eclectic Primer, Revised Edition*, William Holmes McGuffey | LESSON X.--REVIEW. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14642) | none |
| `mcguffey-eclectic-primer-t0-048` | T0 | *McGuffey's Eclectic Primer, Revised Edition*, William Holmes McGuffey | LESSON X.--REVIEW. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14642) | none |
| `mcguffey-eclectic-primer-t0-049` | T0 | *McGuffey's Eclectic Primer, Revised Edition*, William Holmes McGuffey | LESSON XI | [Project Gutenberg](https://www.gutenberg.org/ebooks/14642) | none |
| `mcguffey-eclectic-primer-t0-050` | T0 | *McGuffey's Eclectic Primer, Revised Edition*, William Holmes McGuffey | LESSON XI | [Project Gutenberg](https://www.gutenberg.org/ebooks/14642) | none |
| `mcguffey-eclectic-primer-t0-053` | T0 | *McGuffey's Eclectic Primer, Revised Edition*, William Holmes McGuffey | LESSON XIII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14642) | none |
| `mcguffey-eclectic-primer-t0-055` | T0 | *McGuffey's Eclectic Primer, Revised Edition*, William Holmes McGuffey | LESSON XIII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14642) | none |
| `mcguffey-eclectic-primer-t0-056` | T0 | *McGuffey's Eclectic Primer, Revised Edition*, William Holmes McGuffey | LESSON XIV. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14642) | none |
| `mcguffey-eclectic-primer-t0-062` | T0 | *McGuffey's Eclectic Primer, Revised Edition*, William Holmes McGuffey | LESSON XVI. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14642) | none |
| `mcguffey-eclectic-primer-t0-070` | T0 | *McGuffey's Eclectic Primer, Revised Edition*, William Holmes McGuffey | LESSON XIX. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14642) | none |
| `mcguffey-eclectic-primer-t0-073` | T0 | *McGuffey's Eclectic Primer, Revised Edition*, William Holmes McGuffey | LESSON XX.--REVIEW. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14642) | none |
| `mcguffey-eclectic-primer-t0-074` | T0 | *McGuffey's Eclectic Primer, Revised Edition*, William Holmes McGuffey | LESSON XX.--REVIEW. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14642) | none |
| `mcguffey-eclectic-primer-t0-077` | T0 | *McGuffey's Eclectic Primer, Revised Edition*, William Holmes McGuffey | LESSON XX.--REVIEW. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14642) | none |
| `mcguffey-eclectic-primer-t0-080` | T0 | *McGuffey's Eclectic Primer, Revised Edition*, William Holmes McGuffey | LESSON XXI. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14642) | none |
| `mcguffey-eclectic-primer-t0-088` | T0 | *McGuffey's Eclectic Primer, Revised Edition*, William Holmes McGuffey | LESSON XXIII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14642) | none |
| `mcguffey-eclectic-primer-t0-111` | T0 | *McGuffey's Eclectic Primer, Revised Edition*, William Holmes McGuffey | LESSON XXXI. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14642) | none |
| `mcguffey-eclectic-primer-t0-112` | T0 | *McGuffey's Eclectic Primer, Revised Edition*, William Holmes McGuffey | LESSON XXXII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14642) | none |
| `mcguffey-eclectic-primer-t0-116` | T0 | *McGuffey's Eclectic Primer, Revised Edition*, William Holmes McGuffey | LESSON XXXIV. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14642) | none |
| `mcguffey-eclectic-primer-t0-119` | T0 | *McGuffey's Eclectic Primer, Revised Edition*, William Holmes McGuffey | LESSON XXXV.--REVIEW. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14642) | none |
| `mcguffey-eclectic-primer-t0-123` | T0 | *McGuffey's Eclectic Primer, Revised Edition*, William Holmes McGuffey | LESSON XXXV.--REVIEW. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14642) | none |
| `mcguffey-eclectic-primer-t0-126` | T0 | *McGuffey's Eclectic Primer, Revised Edition*, William Holmes McGuffey | LESSON XXXVII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14642) | none |
| `mcguffey-eclectic-primer-t0-134` | T0 | *McGuffey's Eclectic Primer, Revised Edition*, William Holmes McGuffey | LESSON XLIII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14642) | none |
| `mcguffey-eclectic-primer-t0-140` | T0 | *McGuffey's Eclectic Primer, Revised Edition*, William Holmes McGuffey | LESSON XLVII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14642) | none |
| `mcguffey-eclectic-primer-t0-143` | T0 | *McGuffey's Eclectic Primer, Revised Edition*, William Holmes McGuffey | LESSON L. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14642) | none |
| `mcguffey-eclectic-primer-t0-147` | T0 | *McGuffey's Eclectic Primer, Revised Edition*, William Holmes McGuffey | LESSON LI. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14642) | none |
| `mcguffey-first-reader-t0-005` | T0 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON III. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t0-006` | T0 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON IV. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t0-007` | T0 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON IV. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t0-008` | T0 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON IV. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t0-012` | T0 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON VII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t0-015` | T0 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON VIII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t0-017` | T0 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON IX. REVIEW. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t0-018` | T0 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON IX. REVIEW. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t0-020` | T0 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON IX. REVIEW. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t0-024` | T0 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | I to i y v o | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t0-026` | T0 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | I to i y v o | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t0-031` | T0 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON XIII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t0-033` | T0 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON XIII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t0-035` | T0 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON XIV. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t0-037` | T0 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON XIV. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t0-039` | T0 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON XIV. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t0-040` | T0 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON XV. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t0-043` | T0 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON XVI. REVIEW. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t0-044` | T0 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON XVI. REVIEW. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t0-046` | T0 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON XVI. REVIEW. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t0-047` | T0 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON XVI. REVIEW. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t0-048` | T0 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON XVI. REVIEW. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t0-050` | T0 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON XIX. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t0-058` | T0 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON XXI. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t0-061` | T0 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON XXII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t0-062` | T0 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON XXII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t0-065` | T0 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON XXIII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t0-071` | T0 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON XXIV. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t0-072` | T0 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON XXIV. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t0-073` | T0 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON XXV. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t0-078` | T0 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON XXIX. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t0-082` | T0 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON XXXI. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t0-083` | T0 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON XXXI. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t0-088` | T0 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON XXXII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t0-089` | T0 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON XXXII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t0-105` | T0 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON XLVI. REVIEW. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t0-109` | T0 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON XLVII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t0-112` | T0 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON XLVIII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t0-116` | T0 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON L. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t0-120` | T0 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON LI. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | corrected final punctuation on a direct question: period → question mark |
| `mcguffey-first-reader-t0-128` | T0 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON LX. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t0-129` | T0 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON LXI. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t0-130` | T0 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON LXI. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t0-134` | T0 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON LXIII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-second-reader-t0-005` | T0 | *McGuffey's Second Eclectic Reader*, William Holmes McGuffey | EVENING AT HOME. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14668) | none |
| `mcguffey-second-reader-t0-008` | T0 | *McGuffey's Second Eclectic Reader*, William Holmes McGuffey | EVENING AT HOME. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14668) | none |
| `mcguffey-second-reader-t0-009` | T0 | *McGuffey's Second Eclectic Reader*, William Holmes McGuffey | EVENING AT HOME. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14668) | none |
| `mcguffey-second-reader-t0-010` | T0 | *McGuffey's Second Eclectic Reader*, William Holmes McGuffey | EVENING AT HOME. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14668) | none |
| `mcguffey-second-reader-t0-011` | T0 | *McGuffey's Second Eclectic Reader*, William Holmes McGuffey | BUBBLES. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14668) | none |
| `mcguffey-second-reader-t0-012` | T0 | *McGuffey's Second Eclectic Reader*, William Holmes McGuffey | BUBBLES. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14668) | none |
| `mcguffey-second-reader-t0-018` | T0 | *McGuffey's Second Eclectic Reader*, William Holmes McGuffey | AT WORK. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14668) | none |
| `mcguffey-second-reader-t0-024` | T0 | *McGuffey's Second Eclectic Reader*, William Holmes McGuffey | THE BEE. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14668) | none |
| `mcguffey-second-reader-t0-028` | T0 | *McGuffey's Second Eclectic Reader*, William Holmes McGuffey | PATTY AND THE SQUIRREL. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14668) | none |
| `mcguffey-second-reader-t0-031` | T0 | *McGuffey's Second Eclectic Reader*, William Holmes McGuffey | SAM AND HARRY. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14668) | none |
| `mcguffey-second-reader-t0-034` | T0 | *McGuffey's Second Eclectic Reader*, William Holmes McGuffey | THE BOAT UPSET. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14668) | none |
| `mcguffey-second-reader-t0-040` | T0 | *McGuffey's Second Eclectic Reader*, William Holmes McGuffey | THE BEAR AND THE CHILDREN. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14668) | none |
| `mcguffey-second-reader-t0-041` | T0 | *McGuffey's Second Eclectic Reader*, William Holmes McGuffey | MAMMA'S PRESENT. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14668) | none |
| `mcguffey-second-reader-t0-042` | T0 | *McGuffey's Second Eclectic Reader*, William Holmes McGuffey | MAMMA'S PRESENT. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14668) | none |
| `mcguffey-second-reader-t0-043` | T0 | *McGuffey's Second Eclectic Reader*, William Holmes McGuffey | MARY'S STORY. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14668) | none |
| `mcguffey-second-reader-t0-044` | T0 | *McGuffey's Second Eclectic Reader*, William Holmes McGuffey | MARY'S STORY. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14668) | none |
| `mcguffey-second-reader-t0-047` | T0 | *McGuffey's Second Eclectic Reader*, William Holmes McGuffey | RALPH WICK. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14668) | none |
| `mcguffey-second-reader-t0-058` | T0 | *McGuffey's Second Eclectic Reader*, William Holmes McGuffey | THE STORY TELLER (CONCLUDED) | [Project Gutenberg](https://www.gutenberg.org/ebooks/14668) | none |
| `mcguffey-second-reader-t0-066` | T0 | *McGuffey's Second Eclectic Reader*, William Holmes McGuffey | A GOOD OLD MAN. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14668) | none |
| `mcguffey-second-reader-t0-079` | T0 | *McGuffey's Second Eclectic Reader*, William Holmes McGuffey | THE BROKEN WINDOW. (CONCLUDED.) | [Project Gutenberg](https://www.gutenberg.org/ebooks/14668) | none |
| `mcguffey-second-reader-t0-085` | T0 | *McGuffey's Second Eclectic Reader*, William Holmes McGuffey | POOR DAVY. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14668) | none |
| `mcguffey-second-reader-t0-089` | T0 | *McGuffey's Second Eclectic Reader*, William Holmes McGuffey | BESSIE. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14668) | none |
| `story-of-miss-moppet-t0-002` | T0 | *The Story of Miss Moppet*, Beatrix Potter | FREDERICK WARNE | [Project Gutenberg](https://www.gutenberg.org/ebooks/14848) | none |
| `tailor-of-gloucester-t0-002` | T0 | *The Tailor of Gloucester*, Beatrix Potter | THE TAILOR OF GLOUCESTER | [Project Gutenberg](https://www.gutenberg.org/ebooks/14868) | none |
| `tailor-of-gloucester-t0-004` | T0 | *The Tailor of Gloucester*, Beatrix Potter | THE TAILOR OF GLOUCESTER | [Project Gutenberg](https://www.gutenberg.org/ebooks/14868) | none |
| `tailor-of-gloucester-t0-005` | T0 | *The Tailor of Gloucester*, Beatrix Potter | THE TAILOR OF GLOUCESTER | [Project Gutenberg](https://www.gutenberg.org/ebooks/14868) | none |
| `tale-of-benjamin-bunny-t0-003` | T0 | *The Tale of Benjamin Bunny*, Beatrix Potter | FROM OLD MR. BUNNY | [Project Gutenberg](https://www.gutenberg.org/ebooks/14407) | none |
| `tale-of-jemima-puddle-duck-t0-001` | T0 | *The Tale of Jemima Puddle-Duck*, Beatrix Potter | A FARMYARD TALE FOR RALPH AND BETSY | [Project Gutenberg](https://www.gutenberg.org/ebooks/14814) | none |
| `tale-of-mrs-tiggy-winkle-t0-001` | T0 | *The Tale of Mrs. Tiggy-Winkle*, Beatrix Potter | THE REAL LITTLE LUCIE OF NEWLANDS | [Project Gutenberg](https://www.gutenberg.org/ebooks/15137) | none |
| `tale-of-mrs-tiggy-winkle-t0-002` | T0 | *The Tale of Mrs. Tiggy-Winkle*, Beatrix Potter | THE REAL LITTLE LUCIE OF NEWLANDS | [Project Gutenberg](https://www.gutenberg.org/ebooks/15137) | none |
| `tale-of-tom-kitten-t0-001` | T0 | *The Tale of Tom Kitten*, Beatrix Potter | DEDICATED TO ALL PICKLES, --ESPECIALLY TO THOSE THAT GET UPON MY GARDEN WALL | [Project Gutenberg](https://www.gutenberg.org/ebooks/14837) | removed an illustration-dependent parenthesis: (this one is Moppet) |
| `tale-of-tom-kitten-t0-003` | T0 | *The Tale of Tom Kitten*, Beatrix Potter | DEDICATED TO ALL PICKLES, --ESPECIALLY TO THOSE THAT GET UPON MY GARDEN WALL | [Project Gutenberg](https://www.gutenberg.org/ebooks/14837) | none |
| `tale-of-tom-kitten-t0-004` | T0 | *The Tale of Tom Kitten*, Beatrix Potter | DEDICATED TO ALL PICKLES, --ESPECIALLY TO THOSE THAT GET UPON MY GARDEN WALL | [Project Gutenberg](https://www.gutenberg.org/ebooks/14837) | none |
| `tale-of-tom-kitten-t0-005` | T0 | *The Tale of Tom Kitten*, Beatrix Potter | DEDICATED TO ALL PICKLES, --ESPECIALLY TO THOSE THAT GET UPON MY GARDEN WALL | [Project Gutenberg](https://www.gutenberg.org/ebooks/14837) | none |
| `velveteen-rabbit-t0-001` | T0 | *The Velveteen Rabbit*, Margery Williams Bianco | OR HOW TOYS BECOME REAL | [Project Gutenberg](https://www.gutenberg.org/ebooks/11757) | none |
| `velveteen-rabbit-t0-003` | T0 | *The Velveteen Rabbit*, Margery Williams Bianco | OR HOW TOYS BECOME REAL | [Project Gutenberg](https://www.gutenberg.org/ebooks/11757) | none |
| `velveteen-rabbit-t0-004` | T0 | *The Velveteen Rabbit*, Margery Williams Bianco | OR HOW TOYS BECOME REAL | [Project Gutenberg](https://www.gutenberg.org/ebooks/11757) | none |
| `aesop-for-children-t0-004` | T0 | *The Aesop for Children*, Aesop | THE TORTOISE AND THE DUCKS | [Project Gutenberg](https://www.gutenberg.org/ebooks/19994) | none |
| `aesop-for-children-t0-021` | T0 | *The Aesop for Children*, Aesop | THE OAK AND THE REEDS | [Project Gutenberg](https://www.gutenberg.org/ebooks/19994) | none |
| `aesop-for-children-t0-024` | T0 | *The Aesop for Children*, Aesop | THE ANTS AND THE GRASSHOPPER | [Project Gutenberg](https://www.gutenberg.org/ebooks/19994) | none |
| `aesop-for-children-t0-056` | T0 | *The Aesop for Children*, Aesop | THE FARMER AND THE CRANES | [Project Gutenberg](https://www.gutenberg.org/ebooks/19994) | none |
| `aesop-for-children-t0-065` | T0 | *The Aesop for Children*, Aesop | THE CAT AND THE BIRDS | [Project Gutenberg](https://www.gutenberg.org/ebooks/19994) | none |
| `aesop-for-children-t0-087` | T0 | *The Aesop for Children*, Aesop | TWO TRAVELERS AND A BEAR | [Project Gutenberg](https://www.gutenberg.org/ebooks/19994) | none |
| `aesop-for-children-t0-089` | T0 | *The Aesop for Children*, Aesop | THE FOX AND THE MONKEY | [Project Gutenberg](https://www.gutenberg.org/ebooks/19994) | none |
| `aesop-for-children-t0-090` | T0 | *The Aesop for Children*, Aesop | THE MOTHER AND THE WOLF | [Project Gutenberg](https://www.gutenberg.org/ebooks/19994) | none |
| `aesop-for-children-t0-100` | T0 | *The Aesop for Children*, Aesop | THE BEES AND WASPS, AND THE HORNET | [Project Gutenberg](https://www.gutenberg.org/ebooks/19994) | none |
| `aesop-for-children-t0-104` | T0 | *The Aesop for Children*, Aesop | THE CAT AND THE OLD RAT | [Project Gutenberg](https://www.gutenberg.org/ebooks/19994) | none |
| `aesop-for-children-t0-115` | T0 | *The Aesop for Children*, Aesop | THE NORTH WIND AND THE SUN | [Project Gutenberg](https://www.gutenberg.org/ebooks/19994) | none |
| `aesop-for-children-t0-118` | T0 | *The Aesop for Children*, Aesop | THE COCK AND THE FOX | [Project Gutenberg](https://www.gutenberg.org/ebooks/19994) | none |
| `burgess-animal-book-t0-topup-fba4632cc8` | T0 | *The Burgess Animal Book for Children*, Thornton W. Burgess | CHAPTER XII A Lumberman and Engineer | [Project Gutenberg](https://www.gutenberg.org/ebooks/2441) | none |
| `burgess-bird-book-t0-topup-166d53200a` | T0 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t0-topup-b22b49ef3d` | T0 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t0-topup-6bb18f699f` | T0 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `fifty-famous-people-t0-topup-40efa95b7c` | T0 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | THE BOY AND THE WOLF | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t0-topup-7e70ed2757` | T0 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | OUR FIRST GREAT PAINTER | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t0-topup-e9820f4dd1` | T0 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | WHICH WAS THE KING? | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-stories-retold-t0-topup-38ee7569a2` | T0 | *Fifty Famous Stories Retold*, James Baldwin | THE WHITE SHIP. | [Project Gutenberg](https://www.gutenberg.org/ebooks/18442) | none |
| `mcguffey-third-reader-t0-topup-53b240a942` | T0 | *McGuffey's Third Eclectic Reader*, William Holmes McGuffey | CASTLE-BUILDING. (CONCLUDED) | [Project Gutenberg](https://www.gutenberg.org/ebooks/14766) | none |
| `old-mother-west-wind-t0-topup-61dbb96b3c` | T0 | *Old Mother West Wind*, Thornton W. Burgess | CHAPTER VI REDDY FOX GOES FISHING | [Project Gutenberg](https://www.gutenberg.org/ebooks/2557) | none |
| `old-mother-west-wind-t0-topup-468ea2d625` | T0 | *Old Mother West Wind*, Thornton W. Burgess | CHAPTER IX PETER RABBIT PLAYS A JOKE | [Project Gutenberg](https://www.gutenberg.org/ebooks/2557) | none |
| `old-mother-west-wind-t0-topup-fda082203b` | T0 | *Old Mother West Wind*, Thornton W. Burgess | CHAPTER XVI SPOTTY THE TURTLE WINS A RACE | [Project Gutenberg](https://www.gutenberg.org/ebooks/2557) | none |
| `winnie-the-pooh-t0-topup-22f7e9940f` | T0 | *Winnie-the-Pooh*, A. A. Milne | IN WHICH EEYORE HAS A BIRTHDAY AND GETS TWO PRESENTS | [Project Gutenberg](https://www.gutenberg.org/ebooks/67098) | none |
| `grimms-fairy-tales-t0-topup-1bdcfc37ac` | T0 | *Grimms' Fairy Tales*, Jacob Grimm | CLEVER HANS | [Project Gutenberg](https://www.gutenberg.org/ebooks/2591) | none |
| `grimms-fairy-tales-t0-topup-68b8fbce29` | T0 | *Grimms' Fairy Tales*, Jacob Grimm | CLEVER HANS | [Project Gutenberg](https://www.gutenberg.org/ebooks/2591) | none |
| `anne-of-green-gables-t0-topup-c243fafa13` | T0 | *Anne of Green Gables*, L. M. Montgomery | CHAPTER IV. Morning at Green Gables | [Project Gutenberg](https://www.gutenberg.org/ebooks/45) | none |
| `anne-of-green-gables-t0-topup-44e528bc52` | T0 | *Anne of Green Gables*, L. M. Montgomery | CHAPTER XI. Anne’s Impressions of Sunday-school | [Project Gutenberg](https://www.gutenberg.org/ebooks/45) | none |
| `anne-of-green-gables-t0-topup-59c5574609` | T0 | *Anne of Green Gables*, L. M. Montgomery | CHAPTER XVI. Diana Is Invited to Tea with Tragic Results | [Project Gutenberg](https://www.gutenberg.org/ebooks/45) | none |
| `around-the-world-in-eighty-days-t0-topup-a3658e0c63` | T0 | *Around the World in Eighty Days*, Jules Verne | CHAPTER XXVI. IN WHICH PHILEAS FOGG AND PARTY TRAVEL BY THE PACIFIC RAILROAD | [Project Gutenberg](https://www.gutenberg.org/ebooks/103) | none |
| `little-women-t0-topup-106e11dddf` | T0 | *Little Women*, Louisa May Alcott | CHAPTER THIRTY CONSEQUENCES | [Project Gutenberg](https://www.gutenberg.org/ebooks/514) | none |
| `jacob-s-room-t0-topup-f853736d54` | T0 | *Jacob's Room*, Virginia Woolf | CHAPTER THREE | [Project Gutenberg](https://www.gutenberg.org/ebooks/5670) | modern spelling: any one → anyone |
| `merry-adventures-of-robin-hood-t0-topup-ba23bdc9a5` | T0 | *The Merry Adventures of Robin Hood*, Howard Pyle | THE LOVING YOUTH AND THE SCORNFUL MAID | [Project Gutenberg](https://www.gutenberg.org/ebooks/10148) | none |
| `a-little-princess-t0-topup-98c412d5c4` | T0 | *A Little Princess*, Frances Hodgson Burnett | MISS MINCHIN, | [Project Gutenberg](https://www.gutenberg.org/ebooks/146) | none |
| `burgess-animal-book-t0-topup-4ee0b3f35f` | T0 | *The Burgess Animal Book for Children*, Thornton W. Burgess | CHAPTER XXXVII Thunderfoot, Fleetfoot and Longcoat | [Project Gutenberg](https://www.gutenberg.org/ebooks/2441) | none |
| `burgess-animal-book-t0-topup-3b6c2e0847` | T0 | *The Burgess Animal Book for Children*, Thornton W. Burgess | CHAPTER XXIX Yowler and His Cousin Tufty | [Project Gutenberg](https://www.gutenberg.org/ebooks/2441) | modern spelling: any one → anyone |
| `burgess-bird-book-t0-topup-c08587e805` | T0 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `anne-of-green-gables-t0-topup-32d2510dfe` | T0 | *Anne of Green Gables*, L. M. Montgomery | CHAPTER XXV. Matthew Insists on Puffed Sleeves | [Project Gutenberg](https://www.gutenberg.org/ebooks/45) | none |
| `middlemarch-t0-topup-b78685504f` | T0 | *Middlemarch*, George Eliot | CHAPTER LIX. | [Project Gutenberg](https://www.gutenberg.org/ebooks/145) | none |
| `old-granny-fox-t0-topup-fb2962fb2d` | T0 | *Old Granny Fox*, Thornton W. Burgess | CHAPTER XXVII Prickly Porky Takes A Sun Bath | [Project Gutenberg](https://www.gutenberg.org/ebooks/4980) | none |
| `grimms-fairy-tales-t0-topup-190521c27e` | T0 | *Grimms' Fairy Tales*, Jacob Grimm | THE ELVES AND THE SHOEMAKER | [Project Gutenberg](https://www.gutenberg.org/ebooks/2591) | none |
| `black-beauty-t0-topup-601b102cfc` | T0 | *Black Beauty*, Anna Sewell | Part II | [Project Gutenberg](https://www.gutenberg.org/ebooks/271) | none |
| `peter-pan-t0-topup-de6c931a1c` | T0 | *Peter Pan*, J. M. Barrie | Chapter III. COME AWAY, COME AWAY! | [Project Gutenberg](https://www.gutenberg.org/ebooks/16) | none |
| `burgess-animal-book-t0-topup-d7a84edbc4` | T0 | *The Burgess Animal Book for Children*, Thornton W. Burgess | CHAPTER XII A Lumberman and Engineer | [Project Gutenberg](https://www.gutenberg.org/ebooks/2441) | none |
| `burgess-animal-book-t0-topup-c02264847c` | T0 | *The Burgess Animal Book for Children*, Thornton W. Burgess | CHAPTER II Peter and Jumper go to School | [Project Gutenberg](https://www.gutenberg.org/ebooks/2441) | none |
| `five-children-and-it-t0-topup-d889a3a0e6` | T0 | *Five Children and It*, E. Nesbit | CHAPTER 8 BIGGER THAN THE BAKER'S BOY | [Project Gutenberg](https://www.gutenberg.org/ebooks/778) | none |
| `mcguffey-eclectic-primer-t1-001` | T1 | *McGuffey's Eclectic Primer, Revised Edition*, William Holmes McGuffey | LESSON XXV.--REVIEW. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14642) | none |
| `mcguffey-eclectic-primer-t1-004` | T1 | *McGuffey's Eclectic Primer, Revised Edition*, William Holmes McGuffey | LESSON XXXI. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14642) | none |
| `mcguffey-eclectic-primer-t1-008` | T1 | *McGuffey's Eclectic Primer, Revised Edition*, William Holmes McGuffey | LESSON XLV.--REVIEW. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14642) | none |
| `mcguffey-first-reader-t1-001` | T1 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON VIII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t1-002` | T1 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON IX. REVIEW. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t1-003` | T1 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON XIII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t1-004` | T1 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON XIV. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t1-006` | T1 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON XV. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t1-008` | T1 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON XVI. REVIEW. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t1-011` | T1 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON XXII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t1-012` | T1 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON XXIII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t1-014` | T1 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON XXV. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t1-015` | T1 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON XXVI. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t1-021` | T1 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON XXXVI. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t1-022` | T1 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON XXXIX. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t1-023` | T1 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON XXXIX. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t1-026` | T1 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON XLII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t1-028` | T1 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON XLVII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t1-029` | T1 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON XLVII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t1-030` | T1 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON XLVII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t1-033` | T1 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON LI. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t1-038` | T1 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON LXI. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t1-039` | T1 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON LXII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t1-040` | T1 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON LXIII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `adventures-of-johnny-chuck-t1-001` | T1 | *The Adventures of Johnny Chuck*, Thornton W. Burgess | IV. JOHNNY CHUCK FINDS OUT WHO THE SWEET SINGERS ARE | [Project Gutenberg](https://www.gutenberg.org/ebooks/5844) | none |
| `adventures-of-johnny-chuck-t1-005` | T1 | *The Adventures of Johnny Chuck*, Thornton W. Burgess | VII. JOHNNY'S FIRST ADVENTURE | [Project Gutenberg](https://www.gutenberg.org/ebooks/5844) | none |
| `adventures-of-johnny-chuck-t1-008` | T1 | *The Adventures of Johnny Chuck*, Thornton W. Burgess | IX. ANOTHER STRANGE CHUCK | [Project Gutenberg](https://www.gutenberg.org/ebooks/5844) | modern spelling: any one → anyone |
| `adventures-of-johnny-chuck-t1-015` | T1 | *The Adventures of Johnny Chuck*, Thornton W. Burgess | XII. JOHNNY CHUCK PROVES HIS LOVE | [Project Gutenberg](https://www.gutenberg.org/ebooks/5844) | none |
| `adventures-of-johnny-chuck-t1-016` | T1 | *The Adventures of Johnny Chuck*, Thornton W. Burgess | XIII. POLLY AND JOHNNY CHUCK GO HOUSE HUNTING | [Project Gutenberg](https://www.gutenberg.org/ebooks/5844) | none |
| `adventures-of-johnny-chuck-t1-018` | T1 | *The Adventures of Johnny Chuck*, Thornton W. Burgess | XVI. SAMMY JAY PLANS MISCHIEF | [Project Gutenberg](https://www.gutenberg.org/ebooks/5844) | none |
| `adventures-of-johnny-chuck-t1-019` | T1 | *The Adventures of Johnny Chuck*, Thornton W. Burgess | XVIII. FARMER BROWN'S BOY MAKES A DISCOVERY | [Project Gutenberg](https://www.gutenberg.org/ebooks/5844) | none |
| `adventures-of-johnny-chuck-t1-020` | T1 | *The Adventures of Johnny Chuck*, Thornton W. Burgess | XVIII. FARMER BROWN'S BOY MAKES A DISCOVERY | [Project Gutenberg](https://www.gutenberg.org/ebooks/5844) | none |
| `adventures-of-peter-cottontail-t1-001` | T1 | *The Adventures of Peter Cottontail*, Thornton W. Burgess | III. THERE'S NOTHING LIKE THE OLD NAME AFTER ALL | [Project Gutenberg](https://www.gutenberg.org/ebooks/46866) | none |
| `adventures-of-peter-cottontail-t1-002` | T1 | *The Adventures of Peter Cottontail*, Thornton W. Burgess | IV. PETER RABBIT FOOLS JIMMY SKUNK | [Project Gutenberg](https://www.gutenberg.org/ebooks/46866) | none |
| `adventures-of-peter-cottontail-t1-004` | T1 | *The Adventures of Peter Cottontail*, Thornton W. Burgess | V. REDDY POX GETS INTO TROUBLE | [Project Gutenberg](https://www.gutenberg.org/ebooks/46866) | none |
| `adventures-of-peter-cottontail-t1-006` | T1 | *The Adventures of Peter Cottontail*, Thornton W. Burgess | IX. REDDY FOX GETS A SCARE | [Project Gutenberg](https://www.gutenberg.org/ebooks/46866) | none |
| `adventures-of-peter-cottontail-t1-008` | T1 | *The Adventures of Peter Cottontail*, Thornton W. Burgess | XII. THE PLOT OF TWO SCAMPS | [Project Gutenberg](https://www.gutenberg.org/ebooks/46866) | none |
| `adventures-of-peter-cottontail-t1-010` | T1 | *The Adventures of Peter Cottontail*, Thornton W. Burgess | XIII. REDDY FOX COMES TO LIFE | [Project Gutenberg](https://www.gutenberg.org/ebooks/46866) | none |
| `adventures-of-peter-cottontail-t1-011` | T1 | *The Adventures of Peter Cottontail*, Thornton W. Burgess | XV. JOHNNY CHUCK HELPS PETER | [Project Gutenberg](https://www.gutenberg.org/ebooks/46866) | none |
| `adventures-of-peter-cottontail-t1-012` | T1 | *The Adventures of Peter Cottontail*, Thornton W. Burgess | XVIII. JOHNNY CHUCK PREPARES FOR WINTER | [Project Gutenberg](https://www.gutenberg.org/ebooks/46866) | none |
| `adventures-of-peter-cottontail-t1-013` | T1 | *The Adventures of Peter Cottontail*, Thornton W. Burgess | XIX. PETER RABBIT GETS ANOTHER SURPRISE | [Project Gutenberg](https://www.gutenberg.org/ebooks/46866) | none |
| `adventures-of-peter-cottontail-t1-014` | T1 | *The Adventures of Peter Cottontail*, Thornton W. Burgess | XXII. UNC' BILLY POSSUM EXPLAINS THINGS | [Project Gutenberg](https://www.gutenberg.org/ebooks/46866) | none |
| `adventures-of-peter-cottontail-t1-016` | T1 | *The Adventures of Peter Cottontail*, Thornton W. Burgess | XXII. UNC' BILLY POSSUM EXPLAINS THINGS | [Project Gutenberg](https://www.gutenberg.org/ebooks/46866) | none |
| `adventures-of-reddy-fox-t1-001` | T1 | *The Adventures of Reddy Fox*, Thornton W. Burgess | II. Granny Shows Reddy a Trick | [Project Gutenberg](https://www.gutenberg.org/ebooks/1825) | none |
| `adventures-of-reddy-fox-t1-005` | T1 | *The Adventures of Reddy Fox*, Thornton W. Burgess | XV. Reddy Fox Has a Visitor | [Project Gutenberg](https://www.gutenberg.org/ebooks/1825) | none |
| `adventures-of-reddy-fox-t1-006` | T1 | *The Adventures of Reddy Fox*, Thornton W. Burgess | XVI. Unc' Billy Possum Visits the Smiling Pool | [Project Gutenberg](https://www.gutenberg.org/ebooks/1825) | none |
| `adventures-of-reddy-fox-t1-008` | T1 | *The Adventures of Reddy Fox*, Thornton W. Burgess | XX. Old Granny Fox Makes a Mistake | [Project Gutenberg](https://www.gutenberg.org/ebooks/1825) | none |
| `adventures-of-reddy-fox-t1-009` | T1 | *The Adventures of Reddy Fox*, Thornton W. Burgess | XXI. Reddy Fox Disobeys | [Project Gutenberg](https://www.gutenberg.org/ebooks/1825) | none |
| `adventures-of-reddy-fox-t1-012` | T1 | *The Adventures of Reddy Fox*, Thornton W. Burgess | XXIV. Granny and Reddy Have To Move | [Project Gutenberg](https://www.gutenberg.org/ebooks/1825) | none |
| `adventures-of-reddy-fox-t1-016` | T1 | *The Adventures of Reddy Fox*, Thornton W. Burgess | XXVI. Farmer Brown's Boy Works for Nothing | [Project Gutenberg](https://www.gutenberg.org/ebooks/1825) | none |
| `aesop-for-children-t1-002` | T1 | *The Aesop for Children*, Aesop | THE DOG, THE COCK, AND THE FOX | [Project Gutenberg](https://www.gutenberg.org/ebooks/19994) | none |
| `aesop-for-children-t1-004` | T1 | *The Aesop for Children*, Aesop | THE LION AND THE ASS | [Project Gutenberg](https://www.gutenberg.org/ebooks/19994) | none |
| `aesop-for-children-t1-007` | T1 | *The Aesop for Children*, Aesop | THE TWO GOATS | [Project Gutenberg](https://www.gutenberg.org/ebooks/19994) | none |
| `aesop-for-children-t1-011` | T1 | *The Aesop for Children*, Aesop | THE MONKEY AND THE CAT | [Project Gutenberg](https://www.gutenberg.org/ebooks/19994) | none |
| `aesop-for-children-t1-013` | T1 | *The Aesop for Children*, Aesop | THE FARMER AND THE CRANES | [Project Gutenberg](https://www.gutenberg.org/ebooks/19994) | none |
| `aesop-for-children-t1-014` | T1 | *The Aesop for Children*, Aesop | THE FARMER AND THE CRANES | [Project Gutenberg](https://www.gutenberg.org/ebooks/19994) | none |
| `aesop-for-children-t1-015` | T1 | *The Aesop for Children*, Aesop | THE FARMER AND THE CRANES | [Project Gutenberg](https://www.gutenberg.org/ebooks/19994) | none |
| `aesop-for-children-t1-018` | T1 | *The Aesop for Children*, Aesop | THE CAT AND THE BIRDS | [Project Gutenberg](https://www.gutenberg.org/ebooks/19994) | none |
| `aesop-for-children-t1-021` | T1 | *The Aesop for Children*, Aesop | THE FOX AND THE CRAB | [Project Gutenberg](https://www.gutenberg.org/ebooks/19994) | none |
| `aesop-for-children-t1-022` | T1 | *The Aesop for Children*, Aesop | THE GOATHERD AND THE GOAT | [Project Gutenberg](https://www.gutenberg.org/ebooks/19994) | none |
| `aesop-for-children-t1-025` | T1 | *The Aesop for Children*, Aesop | THE EAGLE AND THE KITE | [Project Gutenberg](https://www.gutenberg.org/ebooks/19994) | none |
| `aesop-for-children-t1-027` | T1 | *The Aesop for Children*, Aesop | JUPITER AND THE MONKEY | [Project Gutenberg](https://www.gutenberg.org/ebooks/19994) | none |
| `aesop-for-children-t1-029` | T1 | *The Aesop for Children*, Aesop | THE NORTH WIND AND THE SUN | [Project Gutenberg](https://www.gutenberg.org/ebooks/19994) | none |
| `blacky-the-crow-t1-003` | T1 | *Blacky the Crow*, Thornton W. Burgess | CHAPTER III: Blacky Finds Out Who Owns The Eggs | [Project Gutenberg](https://www.gutenberg.org/ebooks/4979) | none |
| `blacky-the-crow-t1-007` | T1 | *Blacky the Crow*, Thornton W. Burgess | CHAPTER IV: The Cunning Of Blacky | [Project Gutenberg](https://www.gutenberg.org/ebooks/4979) | modern spelling: any one → anyone |
| `blacky-the-crow-t1-011` | T1 | *Blacky the Crow*, Thornton W. Burgess | CHAPTER XI: Farmer Brown's Boy Is Tempted | [Project Gutenberg](https://www.gutenberg.org/ebooks/4979) | none |
| `blacky-the-crow-t1-013` | T1 | *Blacky the Crow*, Thornton W. Burgess | CHAPTER XII: A Tree-Top Battle | [Project Gutenberg](https://www.gutenberg.org/ebooks/4979) | none |
| `blacky-the-crow-t1-014` | T1 | *Blacky the Crow*, Thornton W. Burgess | CHAPTER XIII: Blacky Has A Change Of Heart | [Project Gutenberg](https://www.gutenberg.org/ebooks/4979) | none |
| `blacky-the-crow-t1-018` | T1 | *Blacky the Crow*, Thornton W. Burgess | CHAPTER XIX: Blacky Makes More Discoveries | [Project Gutenberg](https://www.gutenberg.org/ebooks/4979) | none |
| `blacky-the-crow-t1-022` | T1 | *Blacky the Crow*, Thornton W. Burgess | CHAPTER XXII: Blacky Goes Home Happy | [Project Gutenberg](https://www.gutenberg.org/ebooks/4979) | none |
| `blacky-the-crow-t1-029` | T1 | *Blacky the Crow*, Thornton W. Burgess | CHAPTER XXVII: The Hunter Gives Up | [Project Gutenberg](https://www.gutenberg.org/ebooks/4979) | none |
| `blacky-the-crow-t1-034` | T1 | *Blacky the Crow*, Thornton W. Burgess | CHAPTER XXX: Blacky Screws Up His Courage | [Project Gutenberg](https://www.gutenberg.org/ebooks/4979) | none |
| `burgess-animal-book-t1-001` | T1 | *The Burgess Animal Book for Children*, Thornton W. Burgess | CHAPTER II Peter and Jumper go to School | [Project Gutenberg](https://www.gutenberg.org/ebooks/2441) | modern spelling: any one → anyone |
| `burgess-animal-book-t1-012` | T1 | *The Burgess Animal Book for Children*, Thornton W. Burgess | CHAPTER VIII Whistler and Yap Yap | [Project Gutenberg](https://www.gutenberg.org/ebooks/2441) | none |
| `burgess-animal-book-t1-015` | T1 | *The Burgess Animal Book for Children*, Thornton W. Burgess | CHAPTER XII A Lumberman and Engineer | [Project Gutenberg](https://www.gutenberg.org/ebooks/2441) | none |
| `burgess-animal-book-t1-023` | T1 | *The Burgess Animal Book for Children*, Thornton W. Burgess | CHAPTER XV Two Unlike Little Cousins | [Project Gutenberg](https://www.gutenberg.org/ebooks/2441) | none |
| `burgess-animal-book-t1-025` | T1 | *The Burgess Animal Book for Children*, Thornton W. Burgess | CHAPTER XVI Danny's Northern Cousins and Nimbleheels | [Project Gutenberg](https://www.gutenberg.org/ebooks/2441) | modern spelling: to-day → today |
| `burgess-animal-book-t1-027` | T1 | *The Burgess Animal Book for Children*, Thornton W. Burgess | CHAPTER XVII Three Little Redcoats and Some Others | [Project Gutenberg](https://www.gutenberg.org/ebooks/2441) | none |
| `burgess-animal-book-t1-037` | T1 | *The Burgess Animal Book for Children*, Thornton W. Burgess | CHAPTER XXV Two Famous Swimmers | [Project Gutenberg](https://www.gutenberg.org/ebooks/2441) | none |
| `burgess-animal-book-t1-041` | T1 | *The Burgess Animal Book for Children*, Thornton W. Burgess | CHAPTER XXVII Reddy Fox Joins the School | [Project Gutenberg](https://www.gutenberg.org/ebooks/2441) | none |
| `burgess-animal-book-t1-045` | T1 | *The Burgess Animal Book for Children*, Thornton W. Burgess | CHAPTER XXIX Yowler and His Cousin Tufty | [Project Gutenberg](https://www.gutenberg.org/ebooks/2441) | modern spelling: any one → anyone |
| `burgess-animal-book-t1-048` | T1 | *The Burgess Animal Book for Children*, Thornton W. Burgess | CHAPTER XXX Some Big and Little Cat Cousins | [Project Gutenberg](https://www.gutenberg.org/ebooks/2441) | none |
| `burgess-animal-book-t1-050` | T1 | *The Burgess Animal Book for Children*, Thornton W. Burgess | CHAPTER XXXI Bobby Coon Arrives | [Project Gutenberg](https://www.gutenberg.org/ebooks/2441) | none |
| `burgess-animal-book-t1-052` | T1 | *The Burgess Animal Book for Children*, Thornton W. Burgess | CHAPTER XXXII Buster Bear Nearly Breaks Up School | [Project Gutenberg](https://www.gutenberg.org/ebooks/2441) | none |
| `burgess-animal-book-t1-059` | T1 | *The Burgess Animal Book for Children*, Thornton W. Burgess | CHAPTER XL The Mammals of the Sea | [Project Gutenberg](https://www.gutenberg.org/ebooks/2441) | none |
| `burgess-bird-book-t1-006` | T1 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t1-014` | T1 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t1-021` | T1 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t1-025` | T1 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t1-028` | T1 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t1-032` | T1 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t1-036` | T1 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | modern spelling: to-day → today |
| `burgess-bird-book-t1-039` | T1 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t1-043` | T1 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t1-046` | T1 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t1-050` | T1 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t1-057` | T1 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `fifty-famous-people-t1-001` | T1 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | SAVING THE BIRDS | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t1-005` | T1 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | WRITING A COMPOSITION | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t1-008` | T1 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | THE WHISTLE | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t1-012` | T1 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | I | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t1-016` | T1 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | THE MIDNIGHT RIDE | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t1-023` | T1 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | II | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t1-025` | T1 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | THE LANDLORD'S MISTAKE | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t1-026` | T1 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | A LESSON IN MANNERS | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t1-030` | T1 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | OUR FIRST GREAT PAINTER | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t1-034` | T1 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | THE WHISPERERS | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t1-035` | T1 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | I | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t1-037` | T1 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | II | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t1-041` | T1 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | THE GENERAL AND THE FOX | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t1-045` | T1 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | A CLEVER SLAVE | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | removed a bracketed note or footnote marker |
| `fifty-famous-people-t1-048` | T1 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | THE DARK DAY | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t1-056` | T1 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | THE CALIPH AND THE GARDENER | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t1-059` | T1 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | THE CHARCOAL MAN AND THE KING | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-stories-retold-t1-003` | T1 | *Fifty Famous Stories Retold*, James Baldwin | THE WHITE SHIP. | [Project Gutenberg](https://www.gutenberg.org/ebooks/18442) | none |
| `fifty-famous-stories-retold-t1-007` | T1 | *Fifty Famous Stories Retold*, James Baldwin | A STORY OF ROBIN HOOD. | [Project Gutenberg](https://www.gutenberg.org/ebooks/18442) | none |
| `fifty-famous-stories-retold-t1-021` | T1 | *Fifty Famous Stories Retold*, James Baldwin | THE STORY OF CINCINNATUS. | [Project Gutenberg](https://www.gutenberg.org/ebooks/18442) | none |
| `fifty-famous-stories-retold-t1-028` | T1 | *Fifty Famous Stories Retold*, James Baldwin | JULIUS CÆSAR. | [Project Gutenberg](https://www.gutenberg.org/ebooks/18442) | none |
| `fifty-famous-stories-retold-t1-032` | T1 | *Fifty Famous Stories Retold*, James Baldwin | THE BRAVE THREE HUNDRED. | [Project Gutenberg](https://www.gutenberg.org/ebooks/18442) | none |
| `fifty-famous-stories-retold-t1-036` | T1 | *Fifty Famous Stories Retold*, James Baldwin | THE KING AND HIS HAWK. | [Project Gutenberg](https://www.gutenberg.org/ebooks/18442) | rejoined a printed syllable split: moun-tain → mountain |
| `fifty-famous-stories-retold-t1-047` | T1 | *Fifty Famous Stories Retold*, James Baldwin | THE INCHCAPE ROCK. | [Project Gutenberg](https://www.gutenberg.org/ebooks/18442) | none |
| `fifty-famous-stories-retold-t1-057` | T1 | *Fifty Famous Stories Retold*, James Baldwin | PICCIOLA. | [Project Gutenberg](https://www.gutenberg.org/ebooks/18442) | rejoined a printed syllable split: with-ered → withered |
| `mcguffey-third-reader-t1-012` | T1 | *McGuffey's Third Eclectic Reader*, William Holmes McGuffey | THE YOUNG TEACHER. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14766) | none |
| `mcguffey-third-reader-t1-018` | T1 | *McGuffey's Third Eclectic Reader*, William Holmes McGuffey | LESSON XXV. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14766) | none |
| `mcguffey-third-reader-t1-034` | T1 | *McGuffey's Third Eclectic Reader*, William Holmes McGuffey | WHEN TO SAY NO. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14766) | removed a trailing paragraph number: 4. |
| `mcguffey-third-reader-t1-038` | T1 | *McGuffey's Third Eclectic Reader*, William Holmes McGuffey | 160 ECLECTIC SERIES. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14766) | removed a trailing paragraph number: 8. |
| `mcguffey-third-reader-t1-041` | T1 | *McGuffey's Third Eclectic Reader*, William Holmes McGuffey | LESSON LXIV. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14766) | none |
| `mother-west-winds-children-t1-001` | T1 | *Mother West Wind's Children*, Thornton W. Burgess | DANNY MEADOW MOUSE LEARNS WHY HIS TAIL IS SHORT | [Project Gutenberg](https://www.gutenberg.org/ebooks/20877) | none |
| `mother-west-winds-children-t1-005` | T1 | *Mother West Wind's Children*, Thornton W. Burgess | REDDY FOX DISOBEYS | [Project Gutenberg](https://www.gutenberg.org/ebooks/20877) | none |
| `mother-west-winds-children-t1-006` | T1 | *Mother West Wind's Children*, Thornton W. Burgess | REDDY FOX DISOBEYS | [Project Gutenberg](https://www.gutenberg.org/ebooks/20877) | none |
| `mother-west-winds-children-t1-009` | T1 | *Mother West Wind's Children*, Thornton W. Burgess | GRANDFATHER FROG GETS EVEN | [Project Gutenberg](https://www.gutenberg.org/ebooks/20877) | none |
| `mother-west-winds-children-t1-011` | T1 | *Mother West Wind's Children*, Thornton W. Burgess | THE DISAPPOINTED BUSH | [Project Gutenberg](https://www.gutenberg.org/ebooks/20877) | none |
| `mother-west-winds-children-t1-012` | T1 | *Mother West Wind's Children*, Thornton W. Burgess | THE DISAPPOINTED BUSH | [Project Gutenberg](https://www.gutenberg.org/ebooks/20877) | none |
| `mother-west-winds-children-t1-013` | T1 | *Mother West Wind's Children*, Thornton W. Burgess | THE MERRY LITTLE BREEZES HAVE A BUSY DAY | [Project Gutenberg](https://www.gutenberg.org/ebooks/20877) | none |
| `mother-west-winds-children-t1-016` | T1 | *Mother West Wind's Children*, Thornton W. Burgess | DANNY MEADOW MOUSE LEARNS TO LAUGH | [Project Gutenberg](https://www.gutenberg.org/ebooks/20877) | none |
| `old-granny-fox-t1-003` | T1 | *Old Granny Fox*, Thornton W. Burgess | CHAPTER III Reddy Is Sure Granny Has Lost Her Senses | [Project Gutenberg](https://www.gutenberg.org/ebooks/4980) | none |
| `old-granny-fox-t1-006` | T1 | *Old Granny Fox*, Thornton W. Burgess | CHAPTER IV Quacker The Duck Grows Curious | [Project Gutenberg](https://www.gutenberg.org/ebooks/4980) | none |
| `old-granny-fox-t1-009` | T1 | *Old Granny Fox*, Thornton W. Burgess | CHAPTER IV Quacker The Duck Grows Curious | [Project Gutenberg](https://www.gutenberg.org/ebooks/4980) | none |
| `old-granny-fox-t1-014` | T1 | *Old Granny Fox*, Thornton W. Burgess | CHAPTER VIII What Farmer Brown’s Boy Did | [Project Gutenberg](https://www.gutenberg.org/ebooks/4980) | none |
| `old-granny-fox-t1-017` | T1 | *Old Granny Fox*, Thornton W. Burgess | CHAPTER IX Reddy Fox Hears About Granny Fox | [Project Gutenberg](https://www.gutenberg.org/ebooks/4980) | none |
| `old-granny-fox-t1-023` | T1 | *Old Granny Fox*, Thornton W. Burgess | CHAPTER XIII Granny Fox Admits Growing Old | [Project Gutenberg](https://www.gutenberg.org/ebooks/4980) | none |
| `old-granny-fox-t1-024` | T1 | *Old Granny Fox*, Thornton W. Burgess | CHAPTER XIII Granny Fox Admits Growing Old | [Project Gutenberg](https://www.gutenberg.org/ebooks/4980) | modern spelling: every one → everyone; corrected a joined word: everyone of → every one of |
| `old-granny-fox-t1-030` | T1 | *Old Granny Fox*, Thornton W. Burgess | CHAPTER XV Reddy Fights A Battle | [Project Gutenberg](https://www.gutenberg.org/ebooks/4980) | none |
| `old-granny-fox-t1-031` | T1 | *Old Granny Fox*, Thornton W. Burgess | CHAPTER XVI Reddy Is Made Truly Happy | [Project Gutenberg](https://www.gutenberg.org/ebooks/4980) | none |
| `old-granny-fox-t1-032` | T1 | *Old Granny Fox*, Thornton W. Burgess | CHAPTER XVII Granny Fox Promises Reddy Bowser’s Dinner | [Project Gutenberg](https://www.gutenberg.org/ebooks/4980) | none |
| `old-granny-fox-t1-035` | T1 | *Old Granny Fox*, Thornton W. Burgess | CHAPTER XX A Twice Stolen Dinner | [Project Gutenberg](https://www.gutenberg.org/ebooks/4980) | none |
| `old-granny-fox-t1-043` | T1 | *Old Granny Fox*, Thornton W. Burgess | CHAPTER XXV A Dinner For Two | [Project Gutenberg](https://www.gutenberg.org/ebooks/4980) | none |
| `old-mother-west-wind-t1-002` | T1 | *Old Mother West Wind*, Thornton W. Burgess | CHAPTER III HOW REDDY FOX WAS SURPRISED | [Project Gutenberg](https://www.gutenberg.org/ebooks/2557) | none |
| `old-mother-west-wind-t1-003` | T1 | *Old Mother West Wind*, Thornton W. Burgess | CHAPTER IV WHY JIMMY SKUNK WEARS STRIPES | [Project Gutenberg](https://www.gutenberg.org/ebooks/2557) | none |
| `old-mother-west-wind-t1-004` | T1 | *Old Mother West Wind*, Thornton W. Burgess | CHAPTER IV WHY JIMMY SKUNK WEARS STRIPES | [Project Gutenberg](https://www.gutenberg.org/ebooks/2557) | none |
| `old-mother-west-wind-t1-010` | T1 | *Old Mother West Wind*, Thornton W. Burgess | CHAPTER XVI SPOTTY THE TURTLE WINS A RACE | [Project Gutenberg](https://www.gutenberg.org/ebooks/2557) | none |
| `winnie-the-pooh-t1-002` | T1 | *Winnie-the-Pooh*, A. A. Milne | IN WHICH PIGLET MEETS A HEFFALUMP | [Project Gutenberg](https://www.gutenberg.org/ebooks/67098) | none |
| `mcguffey-eclectic-primer-t1-topup-44035324fb` | T1 | *McGuffey's Eclectic Primer, Revised Edition*, William Holmes McGuffey | LESSON L. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14642) | none |
| `mcguffey-second-reader-t1-topup-121645aee7` | T1 | *McGuffey's Second Eclectic Reader*, William Holmes McGuffey | PATTY AND THE SQUIRREL. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14668) | none |
| `mcguffey-second-reader-t1-topup-976d44d7b3` | T1 | *McGuffey's Second Eclectic Reader*, William Holmes McGuffey | THE GREEDY GIRL. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14668) | none |
| `adventures-of-johnny-chuck-t1-topup-c65b57f399` | T1 | *The Adventures of Johnny Chuck*, Thornton W. Burgess | XIX. JOHNNY CHUCK'S PRIDE | [Project Gutenberg](https://www.gutenberg.org/ebooks/5844) | none |
| `adventures-of-johnny-chuck-t1-topup-ab391b47ef` | T1 | *The Adventures of Johnny Chuck*, Thornton W. Burgess | XX. SAMMY JAY UNDERSTANDS | [Project Gutenberg](https://www.gutenberg.org/ebooks/5844) | none |
| `adventures-of-peter-cottontail-t1-topup-a6ccfbb5be` | T1 | *The Adventures of Peter Cottontail*, Thornton W. Burgess | IV. PETER RABBIT FOOLS JIMMY SKUNK | [Project Gutenberg](https://www.gutenberg.org/ebooks/46866) | none |
| `adventures-of-peter-cottontail-t1-topup-df327fdcbd` | T1 | *The Adventures of Peter Cottontail*, Thornton W. Burgess | XIII. REDDY FOX COMES TO LIFE | [Project Gutenberg](https://www.gutenberg.org/ebooks/46866) | none |
| `burgess-animal-book-t1-topup-aa4fca17db` | T1 | *The Burgess Animal Book for Children*, Thornton W. Burgess | CHAPTER XII A Lumberman and Engineer | [Project Gutenberg](https://www.gutenberg.org/ebooks/2441) | none |
| `fifty-famous-people-t1-topup-d765f34cd2` | T1 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | A LESSON IN MANNERS | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `mother-west-winds-children-t1-topup-c08a392fce` | T1 | *Mother West Wind's Children*, Thornton W. Burgess | WHY PETER RABBIT'S EARS ARE LONG | [Project Gutenberg](https://www.gutenberg.org/ebooks/20877) | none |
| `old-mother-west-wind-t1-topup-af93ba2a74` | T1 | *Old Mother West Wind*, Thornton W. Burgess | CHAPTER III HOW REDDY FOX WAS SURPRISED | [Project Gutenberg](https://www.gutenberg.org/ebooks/2557) | none |
| `tom-sawyer-t1-topup-08a7f6fa8a` | T1 | *The Adventures of Tom Sawyer, Complete*, Mark Twain | CHAPTER XXVI | [Project Gutenberg](https://www.gutenberg.org/ebooks/74) | none |
| `wonderful-wizard-of-oz-t1-topup-d3a4f61eb7` | T1 | *The Wonderful Wizard of Oz*, L. Frank Baum | Chapter I The Cyclone | [Project Gutenberg](https://www.gutenberg.org/ebooks/55) | none |
| `mcguffey-second-reader-t1-topup-03a55b8f12` | T1 | *McGuffey's Second Eclectic Reader*, William Holmes McGuffey | A SNOWSTORM. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14668) | none |
| `mcguffey-first-reader-t1-topup-8cdde0be64` | T1 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON XLVIII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `fifty-famous-people-t1-topup-04225e8abb` | T1 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | THE BOY AND THE WOLF | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `burgess-bird-book-t1-topup-2baf63fb62` | T1 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-animal-book-t1-topup-558c10fd12` | T1 | *The Burgess Animal Book for Children*, Thornton W. Burgess | CHAPTER IX Two Queer Little Haymakers | [Project Gutenberg](https://www.gutenberg.org/ebooks/2441) | none |
| `fifty-famous-people-t1-topup-13d55c3ea0` | T1 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | WRITING A COMPOSITION | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t1-topup-c1494fbd93` | T1 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | THE LANDLORD'S MISTAKE | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `mcguffey-first-reader-t1-topup-445f3c0f9e` | T1 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON XLVI. REVIEW. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-second-reader-t1-topup-8a97a82c5d` | T1 | *McGuffey's Second Eclectic Reader*, William Holmes McGuffey | EVENING AT HOME. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14668) | none |
| `burgess-animal-book-t1-topup-150fe79a51` | T1 | *The Burgess Animal Book for Children*, Thornton W. Burgess | CHAPTER XL The Mammals of the Sea | [Project Gutenberg](https://www.gutenberg.org/ebooks/2441) | none |
| `jacob-s-room-t1-topup-5b57437c2c` | T1 | *Jacob's Room*, Virginia Woolf | CHAPTER EIGHT | [Project Gutenberg](https://www.gutenberg.org/ebooks/5670) | modern spelling: any one → anyone |
| `mcguffey-second-reader-t1-topup-16d69cabfe` | T1 | *McGuffey's Second Eclectic Reader*, William Holmes McGuffey | FRANK AND THE HOURGLASS. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14668) | none |
| `mcguffey-second-reader-t1-topup-bcf9d91a52` | T1 | *McGuffey's Second Eclectic Reader*, William Holmes McGuffey | A GOOD OLD MAN. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14668) | none |
| `anne-of-green-gables-t1-topup-cb10274216` | T1 | *Anne of Green Gables*, L. M. Montgomery | CHAPTER IV. Morning at Green Gables | [Project Gutenberg](https://www.gutenberg.org/ebooks/45) | none |
| `pinocchio-t1-topup-c516cc3116` | T1 | *The Adventures of Pinocchio*, Carlo Collodi | CHAPTER 12 | [Project Gutenberg](https://www.gutenberg.org/ebooks/500) | none |
| `dramatic-reader-for-lower-grades-t1-topup-55d0e82600` | T1 | *Dramatic Reader for Lower Grades*, Florence Holbrook | PERSONS IN THE PLAY--GOLDILOCKS, THE DOLLIE, FATHER BEAR, MOTHER BEAR, BABY BEAR | [Project Gutenberg](https://www.gutenberg.org/ebooks/27764) | none |
| `mcguffey-eclectic-primer-t2-002` | T2 | *McGuffey's Eclectic Primer, Revised Edition*, William Holmes McGuffey | LESSON XXXV.--REVIEW. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14642) | none |
| `mcguffey-eclectic-primer-t2-003` | T2 | *McGuffey's Eclectic Primer, Revised Edition*, William Holmes McGuffey | LESSON XLV.--REVIEW. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14642) | none |
| `mcguffey-first-reader-t2-001` | T2 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON XXVI. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t2-002` | T2 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON XXXIII. REVIEW. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-second-reader-t2-001` | T2 | *McGuffey's Second Eclectic Reader*, William Holmes McGuffey | THE NEW SCALES. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14668) | Fairness review: Removed lesson numbers, corrected the OCR question mark, and restored Herbert’s omitted offer to make scales from the source. |
| `story-of-miss-moppet-t2-001` | T2 | *The Story of Miss Moppet*, Beatrix Potter | FREDERICK WARNE | [Project Gutenberg](https://www.gutenberg.org/ebooks/14848) | none |
| `adventures-of-peter-cottontail-t2-001` | T2 | *The Adventures of Peter Cottontail*, Thornton W. Burgess | XV. JOHNNY CHUCK HELPS PETER | [Project Gutenberg](https://www.gutenberg.org/ebooks/46866) | none |
| `adventures-of-peter-cottontail-t2-002` | T2 | *The Adventures of Peter Cottontail*, Thornton W. Burgess | XVIII. JOHNNY CHUCK PREPARES FOR WINTER | [Project Gutenberg](https://www.gutenberg.org/ebooks/46866) | none |
| `adventures-of-reddy-fox-t2-001` | T2 | *The Adventures of Reddy Fox*, Thornton W. Burgess | III. Bowser the Hound Isn't Fooled | [Project Gutenberg](https://www.gutenberg.org/ebooks/1825) | none |
| `adventures-of-reddy-fox-t2-002` | T2 | *The Adventures of Reddy Fox*, Thornton W. Burgess | VI. Drummer the Woodpecker Drums in Vain | [Project Gutenberg](https://www.gutenberg.org/ebooks/1825) | none |
| `adventures-of-reddy-fox-t2-003` | T2 | *The Adventures of Reddy Fox*, Thornton W. Burgess | XXI. Reddy Fox Disobeys | [Project Gutenberg](https://www.gutenberg.org/ebooks/1825) | none |
| `aesop-for-children-t2-003` | T2 | *The Aesop for Children*, Aesop | THE FOX AND THE GRAPES | [Project Gutenberg](https://www.gutenberg.org/ebooks/19994) | none |
| `aesop-for-children-t2-007` | T2 | *The Aesop for Children*, Aesop | THE TRAVELERS AND THE PURSE | [Project Gutenberg](https://www.gutenberg.org/ebooks/19994) | none |
| `aesop-for-children-t2-008` | T2 | *The Aesop for Children*, Aesop | THE TRAVELERS AND THE PURSE | [Project Gutenberg](https://www.gutenberg.org/ebooks/19994) | modern spelling: any one → anyone |
| `aesop-for-children-t2-010` | T2 | *The Aesop for Children*, Aesop | THE TRAVELERS AND THE SEA | [Project Gutenberg](https://www.gutenberg.org/ebooks/19994) | none |
| `aesop-for-children-t2-011` | T2 | *The Aesop for Children*, Aesop | THE WOLF AND THE ASS | [Project Gutenberg](https://www.gutenberg.org/ebooks/19994) | none |
| `aesop-for-children-t2-012` | T2 | *The Aesop for Children*, Aesop | THE RABBIT, THE WEASEL, AND THE CAT | [Project Gutenberg](https://www.gutenberg.org/ebooks/19994) | none |
| `aesop-for-children-t2-015` | T2 | *The Aesop for Children*, Aesop | THE FARMER AND THE CRANES | [Project Gutenberg](https://www.gutenberg.org/ebooks/19994) | none |
| `aesop-for-children-t2-016` | T2 | *The Aesop for Children*, Aesop | THE FARMER AND HIS SONS | [Project Gutenberg](https://www.gutenberg.org/ebooks/19994) | none |
| `aesop-for-children-t2-017` | T2 | *The Aesop for Children*, Aesop | THE MOUSE AND THE WEASEL | [Project Gutenberg](https://www.gutenberg.org/ebooks/19994) | none |
| `aesop-for-children-t2-018` | T2 | *The Aesop for Children*, Aesop | MERCURY AND THE WOODMAN | [Project Gutenberg](https://www.gutenberg.org/ebooks/19994) | none |
| `aesop-for-children-t2-022` | T2 | *The Aesop for Children*, Aesop | THE QUACK TOAD | [Project Gutenberg](https://www.gutenberg.org/ebooks/19994) | none |
| `aesop-for-children-t2-023` | T2 | *The Aesop for Children*, Aesop | THE PORCUPINE AND THE SNAKES | [Project Gutenberg](https://www.gutenberg.org/ebooks/19994) | none |
| `aesop-for-children-t2-025` | T2 | *The Aesop for Children*, Aesop | THE LARK AND HER YOUNG ONES | [Project Gutenberg](https://www.gutenberg.org/ebooks/19994) | none |
| `blacky-the-crow-t2-001` | T2 | *Blacky the Crow*, Thornton W. Burgess | CHAPTER III: Blacky Finds Out Who Owns The Eggs | [Project Gutenberg](https://www.gutenberg.org/ebooks/4979) | none |
| `blacky-the-crow-t2-002` | T2 | *Blacky the Crow*, Thornton W. Burgess | CHAPTER XII: A Tree-Top Battle | [Project Gutenberg](https://www.gutenberg.org/ebooks/4979) | none |
| `blacky-the-crow-t2-005` | T2 | *Blacky the Crow*, Thornton W. Burgess | CHAPTER XXVI: Why The Hunter Got No Ducks | [Project Gutenberg](https://www.gutenberg.org/ebooks/4979) | none |
| `burgess-animal-book-t2-002` | T2 | *The Burgess Animal Book for Children*, Thornton W. Burgess | CHAPTER XXXII Buster Bear Nearly Breaks Up School | [Project Gutenberg](https://www.gutenberg.org/ebooks/2441) | none |
| `burgess-bird-book-t2-001` | T2 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t2-002` | T2 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t2-003` | T2 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t2-004` | T2 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t2-005` | T2 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t2-008` | T2 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t2-009` | T2 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t2-010` | T2 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t2-011` | T2 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t2-012` | T2 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t2-013` | T2 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t2-014` | T2 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t2-015` | T2 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t2-016` | T2 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t2-017` | T2 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t2-018` | T2 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t2-020` | T2 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t2-021` | T2 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t2-022` | T2 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t2-023` | T2 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t2-024` | T2 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t2-025` | T2 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t2-027` | T2 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t2-028` | T2 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t2-029` | T2 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | modern spelling: any one → anyone; Fairness review: Repaired syllable splits/OCR: on anyone of those branches → on any one of those branches. |
| `burgess-bird-book-t2-030` | T2 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t2-031` | T2 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `fifty-famous-people-t2-002` | T2 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | SPEAKING A PIECE | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t2-004` | T2 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | WRITING A COMPOSITION | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t2-005` | T2 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | WRITING A COMPOSITION | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | Fairness review: Trimmed the forward reference to verses omitted from the excerpt. |
| `fifty-famous-people-t2-006` | T2 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | THE WHISTLE | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t2-007` | T2 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | THE WHISTLE | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t2-012` | T2 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | THE BOY AND THE WOLF | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | Fairness review: Restored the boy’s missing response to his mother from the source. |
| `fifty-famous-people-t2-013` | T2 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | II | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t2-014` | T2 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | I | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | modern spelling: To-day → Today |
| `fifty-famous-people-t2-016` | T2 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | THE LANDLORD'S MISTAKE | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t2-017` | T2 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | THE SHEPHERD-BOY PAINTER | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | removed a bracketed note or footnote marker |
| `fifty-famous-people-t2-018` | T2 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | THE SHEPHERD-BOY PAINTER | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t2-019` | T2 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | OUR FIRST GREAT PAINTER | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t2-020` | T2 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | OUR FIRST GREAT PAINTER | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t2-021` | T2 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | I | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t2-022` | T2 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | I | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | removed a bracketed note or footnote marker |
| `fifty-famous-people-t2-023` | T2 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | I | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | removed a bracketed note or footnote marker |
| `fifty-famous-people-t2-024` | T2 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | III | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t2-025` | T2 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | THE BOY AND THE ROBBERS | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t2-032` | T2 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | A STORY OF OLD ROME | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t2-033` | T2 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | SAVED BY A DOLPHIN | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t2-034` | T2 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | A CLEVER SLAVE | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | removed a bracketed note or footnote marker |
| `fifty-famous-people-t2-035` | T2 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | THE DARK DAY | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t2-037` | T2 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | THE SURLY GUEST | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t2-038` | T2 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | THE KING AND THE PAGE | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t2-039` | T2 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | THE HUNTED KING | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t2-040` | T2 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | "TRY, TRY AGAIN!" | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t2-041` | T2 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | "TRY, TRY AGAIN!" | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t2-043` | T2 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | WHY HE CARRIED THE TURKEY | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t2-044` | T2 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | THE CALIPH AND THE GARDENER | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t2-045` | T2 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | THE CALIPH AND THE GARDENER | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t2-046` | T2 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | THE CALIPH AND THE GARDENER | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t2-047` | T2 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | I | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t2-048` | T2 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | THE LOVER OF MEN | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t2-050` | T2 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | I | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-stories-retold-t2-001` | T2 | *Fifty Famous Stories Retold*, James Baldwin | KING CANUTE ON THE SEASHORE. | [Project Gutenberg](https://www.gutenberg.org/ebooks/18442) | Fairness review: Repaired syllable splits/OCR: won-der-ing → wondering. |
| `fifty-famous-stories-retold-t2-003` | T2 | *Fifty Famous Stories Retold*, James Baldwin | II. THE THREE ANSWERS. | [Project Gutenberg](https://www.gutenberg.org/ebooks/18442) | Fairness review: Restored the abbot’s missing reply from the source and joined shep-herd. |
| `fifty-famous-stories-retold-t2-005` | T2 | *Fifty Famous Stories Retold*, James Baldwin | A STORY OF ROBIN HOOD. | [Project Gutenberg](https://www.gutenberg.org/ebooks/18442) | none |
| `fifty-famous-stories-retold-t2-009` | T2 | *Fifty Famous Stories Retold*, James Baldwin | SIR WALTER RALEIGH. | [Project Gutenberg](https://www.gutenberg.org/ebooks/18442) | Fairness review: Repaired syllable splits/OCR: hand-some → handsome. |
| `fifty-famous-stories-retold-t2-014` | T2 | *Fifty Famous Stories Retold*, James Baldwin | THE BELL OF ATRI. | [Project Gutenberg](https://www.gutenberg.org/ebooks/18442) | none |
| `fifty-famous-stories-retold-t2-015` | T2 | *Fifty Famous Stories Retold*, James Baldwin | THE STORY OF REGULUS. | [Project Gutenberg](https://www.gutenberg.org/ebooks/18442) | modern spelling: To-morrow → Tomorrow; Fairness review: Repaired syllable splits/OCR: fare-well → farewell. |
| `fifty-famous-stories-retold-t2-016` | T2 | *Fifty Famous Stories Retold*, James Baldwin | HORATIUS AT THE BRIDGE. | [Project Gutenberg](https://www.gutenberg.org/ebooks/18442) | none |
| `fifty-famous-stories-retold-t2-017` | T2 | *Fifty Famous Stories Retold*, James Baldwin | JULIUS CÆSAR. | [Project Gutenberg](https://www.gutenberg.org/ebooks/18442) | Fairness review: Repaired syllable splits/OCR: Cæ´sar → Caesar, con-quered → conquered. |
| `fifty-famous-stories-retold-t2-021` | T2 | *Fifty Famous Stories Retold*, James Baldwin | DOCTOR GOLDSMITH. | [Project Gutenberg](https://www.gutenberg.org/ebooks/18442) | none |
| `fifty-famous-stories-retold-t2-024` | T2 | *Fifty Famous Stories Retold*, James Baldwin | THE BARMECIDE FEAST. | [Project Gutenberg](https://www.gutenberg.org/ebooks/18442) | Fairness review: Repaired syllable splits/OCR: fin-ished → finished, un-der-stand-ing → understanding. |
| `fifty-famous-stories-retold-t2-025` | T2 | *Fifty Famous Stories Retold*, James Baldwin | THE BLIND MEN AND THE ELEPHANT. | [Project Gutenberg](https://www.gutenberg.org/ebooks/18442) | none |
| `fifty-famous-stories-retold-t2-027` | T2 | *Fifty Famous Stories Retold*, James Baldwin | MAXIMILIAN AND THE GOOSE BOY. | [Project Gutenberg](https://www.gutenberg.org/ebooks/18442) | Fairness review: Repaired syllable splits/OCR: Max-i-mil´ian → Maximilian, Ba-va´ri-a → Bavaria. |
| `fifty-famous-stories-retold-t2-028` | T2 | *Fifty Famous Stories Retold*, James Baldwin | MAXIMILIAN AND THE GOOSE BOY. | [Project Gutenberg](https://www.gutenberg.org/ebooks/18442) | Fairness review: Repaired syllable splits/OCR: bare-foot-ed → barefooted. |
| `fifty-famous-stories-retold-t2-031` | T2 | *Fifty Famous Stories Retold*, James Baldwin | PICCIOLA. | [Project Gutenberg](https://www.gutenberg.org/ebooks/18442) | none |
| `fifty-famous-stories-retold-t2-032` | T2 | *Fifty Famous Stories Retold*, James Baldwin | PICCIOLA. | [Project Gutenberg](https://www.gutenberg.org/ebooks/18442) | none |
| `fifty-famous-stories-retold-t2-034` | T2 | *Fifty Famous Stories Retold*, James Baldwin | MIGNON. | [Project Gutenberg](https://www.gutenberg.org/ebooks/18442) | none |
| `fifty-famous-stories-retold-t2-035` | T2 | *Fifty Famous Stories Retold*, James Baldwin | MIGNON. | [Project Gutenberg](https://www.gutenberg.org/ebooks/18442) | none |
| `mcguffey-third-reader-t2-001` | T2 | *McGuffey's Third Eclectic Reader*, William Holmes McGuffey | LESSON XXV. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14766) | Fairness review: Removed a page heading, a cut-off sentence and paragraph numbers; modernized shineth to shines. |
| `mcguffey-third-reader-t2-002` | T2 | *McGuffey's Third Eclectic Reader*, William Holmes McGuffey | LESSON LVIII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14766) | Fairness review: Removed the lesson heading and paragraph numbers. |
| `old-granny-fox-t2-001` | T2 | *Old Granny Fox*, Thornton W. Burgess | CHAPTER IV Quacker The Duck Grows Curious | [Project Gutenberg](https://www.gutenberg.org/ebooks/4980) | none |
| `old-granny-fox-t2-003` | T2 | *Old Granny Fox*, Thornton W. Burgess | CHAPTER XI After The Storm | [Project Gutenberg](https://www.gutenberg.org/ebooks/4980) | none |
| `old-granny-fox-t2-004` | T2 | *Old Granny Fox*, Thornton W. Burgess | CHAPTER XVI Reddy Is Made Truly Happy | [Project Gutenberg](https://www.gutenberg.org/ebooks/4980) | none |
| `old-granny-fox-t2-005` | T2 | *Old Granny Fox*, Thornton W. Burgess | CHAPTER XVI Reddy Is Made Truly Happy | [Project Gutenberg](https://www.gutenberg.org/ebooks/4980) | none |
| `old-granny-fox-t2-006` | T2 | *Old Granny Fox*, Thornton W. Burgess | CHAPTER XVII Granny Fox Promises Reddy Bowser’s Dinner | [Project Gutenberg](https://www.gutenberg.org/ebooks/4980) | none |
| `winnie-the-pooh-t2-001` | T2 | *Winnie-the-Pooh*, A. A. Milne | IN WHICH EEYORE HAS A BIRTHDAY AND GETS TWO PRESENTS | [Project Gutenberg](https://www.gutenberg.org/ebooks/67098) | none |
| `winnie-the-pooh-t2-002` | T2 | *Winnie-the-Pooh*, A. A. Milne | LINES WRITTEN BY A BEAR OF VERY LITTLE BRAIN | [Project Gutenberg](https://www.gutenberg.org/ebooks/67098) | none |
| `mcguffey-first-reader-t2-e001` | T2 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON XVI. REVIEW. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `mcguffey-first-reader-t2-e002` | T2 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON LI. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | Fairness review: Corrected the OCR full stop inside the dinner invitation and joined the split question. |
| `blacky-the-crow-t2-e001` | T2 | *Blacky the Crow*, Thornton W. Burgess | CHAPTER V: Blacky Calls His Friends | [Project Gutenberg](https://www.gutenberg.org/ebooks/4979) | none |
| `burgess-animal-book-t2-e001` | T2 | *The Burgess Animal Book for Children*, Thornton W. Burgess | CHAPTER II Peter and Jumper go to School | [Project Gutenberg](https://www.gutenberg.org/ebooks/2441) | none |
| `burgess-animal-book-t2-e002` | T2 | *The Burgess Animal Book for Children*, Thornton W. Burgess | CHAPTER XII A Lumberman and Engineer | [Project Gutenberg](https://www.gutenberg.org/ebooks/2441) | none |
| `burgess-bird-book-t2-e001` | T2 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `fifty-famous-people-t2-e002` | T2 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | WRITING A COMPOSITION | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t2-e003` | T2 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | THE WHISTLE | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t2-e006` | T2 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | I | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t2-e009` | T2 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | WHY HE CARRIED THE TURKEY | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | modern spelling: to-day → today |
| `fifty-famous-people-t2-e011` | T2 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | THE LOVER OF MEN | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-stories-retold-t2-e002` | T2 | *Fifty Famous Stories Retold*, James Baldwin | THE INCHCAPE ROCK. | [Project Gutenberg](https://www.gutenberg.org/ebooks/18442) | Fairness review: Restored the pilot’s omitted warning from the source so Ralph’s reply has a speaker to answer. |
| `old-granny-fox-t2-e001` | T2 | *Old Granny Fox*, Thornton W. Burgess | CHAPTER III Reddy Is Sure Granny Has Lost Her Senses | [Project Gutenberg](https://www.gutenberg.org/ebooks/4980) | none |
| `adventures-of-johnny-chuck-t3-001` | T3 | *The Adventures of Johnny Chuck*, Thornton W. Burgess | IX. ANOTHER STRANGE CHUCK | [Project Gutenberg](https://www.gutenberg.org/ebooks/5844) | Fairness review: Trimmed the discontent reply whose preceding exchange and verse are absent, and reopened the remaining spoken sentence. |
| `adventures-of-johnny-chuck-t3-002` | T3 | *The Adventures of Johnny Chuck*, Thornton W. Burgess | XII. JOHNNY CHUCK PROVES HIS LOVE | [Project Gutenberg](https://www.gutenberg.org/ebooks/5844) | none |
| `adventures-of-johnny-chuck-t3-004` | T3 | *The Adventures of Johnny Chuck*, Thornton W. Burgess | XIX. JOHNNY CHUCK'S PRIDE | [Project Gutenberg](https://www.gutenberg.org/ebooks/5844) | none |
| `adventures-of-johnny-chuck-t3-005` | T3 | *The Adventures of Johnny Chuck*, Thornton W. Burgess | XX. SAMMY JAY UNDERSTANDS | [Project Gutenberg](https://www.gutenberg.org/ebooks/5844) | none |
| `aesop-for-children-t3-005` | T3 | *The Aesop for Children*, Aesop | MERCURY AND THE WOODMAN | [Project Gutenberg](https://www.gutenberg.org/ebooks/19994) | none |
| `blacky-the-crow-t3-001` | T3 | *Blacky the Crow*, Thornton W. Burgess | CHAPTER XXIV: Farmer Brown's Boy Does Some Thinking | [Project Gutenberg](https://www.gutenberg.org/ebooks/4979) | none |
| `blacky-the-crow-t3-002` | T3 | *Blacky the Crow*, Thornton W. Burgess | CHAPTER XXX: Blacky Screws Up His Courage | [Project Gutenberg](https://www.gutenberg.org/ebooks/4979) | none |
| `blacky-the-crow-t3-003` | T3 | *Blacky the Crow*, Thornton W. Burgess | CHAPTER XXXI: An Egg That Wouldn't Behave | [Project Gutenberg](https://www.gutenberg.org/ebooks/4979) | none |
| `burgess-animal-book-t3-001` | T3 | *The Burgess Animal Book for Children*, Thornton W. Burgess | CHAPTER VI Striped Chipmunk and his Cousins | [Project Gutenberg](https://www.gutenberg.org/ebooks/2441) | none |
| `burgess-animal-book-t3-002` | T3 | *The Burgess Animal Book for Children*, Thornton W. Burgess | CHAPTER XV Two Unlike Little Cousins | [Project Gutenberg](https://www.gutenberg.org/ebooks/2441) | modern spelling: to-morrow → tomorrow; Fairness review: Repaired syllable splits/OCR: paths though the tall grass → paths through the tall grass. |
| `burgess-animal-book-t3-003` | T3 | *The Burgess Animal Book for Children*, Thornton W. Burgess | CHAPTER XXXII Buster Bear Nearly Breaks Up School | [Project Gutenberg](https://www.gutenberg.org/ebooks/2441) | none |
| `burgess-bird-book-t3-001` | T3 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t3-002` | T3 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t3-003` | T3 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | modern spelling: any one → anyone |
| `burgess-bird-book-t3-004` | T3 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | Fairness review: Restored Jenny’s omitted question from the source before Peter answers about snake skins. |
| `burgess-bird-book-t3-005` | T3 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t3-006` | T3 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t3-007` | T3 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | Fairness review: Restored Peter’s omitted reply about the work of rebuilding a nest from the source. |
| `burgess-bird-book-t3-008` | T3 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t3-009` | T3 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | Fairness review: Repaired syllable splits/OCR: straight hack to our nest → straight back to our nest, with spats and streaks → with spots and streaks. |
| `burgess-bird-book-t3-010` | T3 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t3-011` | T3 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t3-012` | T3 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | Fairness review: Restored the short source exchange naming Sally Sly and Peter’s missing reply about her egg. |
| `burgess-bird-book-t3-013` | T3 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t3-014` | T3 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t3-015` | T3 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t3-016` | T3 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | modern spelling: any one → anyone |
| `burgess-bird-book-t3-018` | T3 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | Fairness review: Restored Peter’s reply and Jenny’s question about singing from the source. |
| `burgess-bird-book-t3-019` | T3 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t3-021` | T3 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t3-022` | T3 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | Fairness review: Restored Peter’s omitted question from the source before Dotty answers no. |
| `burgess-bird-book-t3-023` | T3 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | modern spelling: any one → anyone; Fairness review: Restored Wanderer’s omitted question about being a good neighbor from the source. |
| `burgess-bird-book-t3-024` | T3 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `fifty-famous-people-t3-001` | T3 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | SPEAKING A PIECE | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t3-002` | T3 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | WRITING A COMPOSITION | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t3-003` | T3 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | THE WHISTLE | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | modern spelling: to-day → today |
| `fifty-famous-people-t3-004` | T3 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | THE BOY AND THE WOLF | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | Fairness review: Restored the omitted reveal that the animal was a calf, and the boy’s reply to his mother, from the source. |
| `fifty-famous-people-t3-005` | T3 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | I | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | modern spelling: To-day → Today |
| `fifty-famous-people-t3-007` | T3 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | THE LAD WHO RODE SIDESADDLE | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t3-008` | T3 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | THE WHISPERERS | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t3-009` | T3 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | I | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | removed a bracketed note or footnote marker |
| `fifty-famous-people-t3-010` | T3 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | I | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | removed a bracketed note or footnote marker |
| `fifty-famous-people-t3-011` | T3 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | III | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t3-012` | T3 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | THE BOY AND THE ROBBERS | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | removed a bracketed note or footnote marker |
| `fifty-famous-people-t3-014` | T3 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | A STORY OF OLD ROME | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t3-015` | T3 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | "LITTLE BROTHERS OF THE AIR" | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t3-017` | T3 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | THE SURLY GUEST | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | removed a bracketed note or footnote marker |
| `fifty-famous-people-t3-020` | T3 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | THE CALIPH AND THE GARDENER | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t3-021` | T3 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | I | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t3-022` | T3 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | I | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | Fairness review: Restored the merchant’s omitted claim to the tripod from the source. |
| `fifty-famous-stories-retold-t3-004` | T3 | *Fifty Famous Stories Retold*, James Baldwin | II. THE THREE ANSWERS. | [Project Gutenberg](https://www.gutenberg.org/ebooks/18442) | none |
| `fifty-famous-stories-retold-t3-012` | T3 | *Fifty Famous Stories Retold*, James Baldwin | THE BELL OF ATRI. | [Project Gutenberg](https://www.gutenberg.org/ebooks/18442) | Fairness review: Repaired syllable splits/OCR: A-tri → Atri, It-a-ly → Italy, fas-tened → fastened, pol-ished → polished, was, polished → was polished. |
| `fifty-famous-stories-retold-t3-015` | T3 | *Fifty Famous Stories Retold*, James Baldwin | JULIUS CÆSAR. | [Project Gutenberg](https://www.gutenberg.org/ebooks/18442) | Fairness review: Repaired syllable splits/OCR: con-quered → conquered, Cæ-sar → Caesar, may-or → mayor, Cæsar → Caesar. |
| `fifty-famous-stories-retold-t3-016` | T3 | *Fifty Famous Stories Retold*, James Baldwin | JULIUS CÆSAR. | [Project Gutenberg](https://www.gutenberg.org/ebooks/18442) | Fairness review: Restored source sentences identifying the mayor and the missing speaker transition to Caesar; removed pronunciation syllable splits. Also repaired: Cæsar → Caesar, of-fi-cers → officers, an-oth-er → another. |
| `fifty-famous-stories-retold-t3-019` | T3 | *Fifty Famous Stories Retold*, James Baldwin | THE KING AND HIS HAWK. | [Project Gutenberg](https://www.gutenberg.org/ebooks/18442) | Fairness review: Repaired syllable splits/OCR: Gen´ghis → Genghis, war-rior → warrior, con-quered → conquered. |
| `fifty-famous-stories-retold-t3-020` | T3 | *Fifty Famous Stories Retold*, James Baldwin | THE KING AND HIS HAWK. | [Project Gutenberg](https://www.gutenberg.org/ebooks/18442) | Fairness review: Repaired syllable splits/OCR: Gen-ghis → Genghis, path-way → pathway, moun-tain → mountain, tric-kling → trickling. |
| `fifty-famous-stories-retold-t3-022` | T3 | *Fifty Famous Stories Retold*, James Baldwin | THE BARMECIDE FEAST. | [Project Gutenberg](https://www.gutenberg.org/ebooks/18442) | Fairness review: Repaired syllable splits/OCR: pre-tend-ed → pretended, un-der-stood → understood. |
| `fifty-famous-stories-retold-t3-023` | T3 | *Fifty Famous Stories Retold*, James Baldwin | THE BLIND MEN AND THE ELEPHANT. | [Project Gutenberg](https://www.gutenberg.org/ebooks/18442) | Fairness review: Repaired syllable splits/OCR: blind-est → blindest, ex-act-ly → exactly, par-ti-cle → particle. |
| `fifty-famous-stories-retold-t3-025` | T3 | *Fifty Famous Stories Retold*, James Baldwin | PICCIOLA. | [Project Gutenberg](https://www.gutenberg.org/ebooks/18442) | Fairness review: Repaired syllable splits/OCR: Char-ney → Charney, un-hap-py → unhappy, wrong-ful-ly → wrongfully. |
| `fifty-famous-stories-retold-t3-027` | T3 | *Fifty Famous Stories Retold*, James Baldwin | MIGNON. | [Project Gutenberg](https://www.gutenberg.org/ebooks/18442) | none |
| `old-granny-fox-t3-001` | T3 | *Old Granny Fox*, Thornton W. Burgess | CHAPTER V Reddy Fox Is Afraid To Go Home | [Project Gutenberg](https://www.gutenberg.org/ebooks/4980) | none |
| `old-granny-fox-t3-002` | T3 | *Old Granny Fox*, Thornton W. Burgess | CHAPTER XIII Granny Fox Admits Growing Old | [Project Gutenberg](https://www.gutenberg.org/ebooks/4980) | modern spelling: every one → everyone; Fairness review: Repaired syllable splits/OCR: everyone of her old bones → every one of her old bones. |
| `old-granny-fox-t3-003` | T3 | *Old Granny Fox*, Thornton W. Burgess | CHAPTER XXIV A Midnight Visit | [Project Gutenberg](https://www.gutenberg.org/ebooks/4980) | none |
| `winnie-the-pooh-t3-001` | T3 | *Winnie-the-Pooh*, A. A. Milne | IN WHICH EEYORE HAS A BIRTHDAY AND GETS TWO PRESENTS | [Project Gutenberg](https://www.gutenberg.org/ebooks/67098) | Fairness review: Restored the omitted source sentence separating Piglet’s and Pooh’s journeys and naming Pooh’s jar of honey. |
| `andersens-fairy-tales-t3-002` | T3 | *Andersen's Fairy Tales*, H. C. Andersen | THE FIR TREE | [Project Gutenberg](https://www.gutenberg.org/ebooks/1597) | none |
| `andersens-fairy-tales-t3-003` | T3 | *Andersen's Fairy Tales*, H. C. Andersen | THE FIR TREE | [Project Gutenberg](https://www.gutenberg.org/ebooks/1597) | none |
| `black-beauty-t3-001` | T3 | *Black Beauty*, Anna Sewell | Part III | [Project Gutenberg](https://www.gutenberg.org/ebooks/271) | none |
| `five-children-and-it-t3-001` | T3 | *Five Children and It*, E. Nesbit | 'Oh YES!' | [Project Gutenberg](https://www.gutenberg.org/ebooks/778) | none |
| `five-children-and-it-t3-002` | T3 | *Five Children and It*, E. Nesbit | CHAPTER 5 NO WINGS | [Project Gutenberg](https://www.gutenberg.org/ebooks/778) | Fairness review: Restored the source sentence naming Cyril as the speaker and corrected a missing opening quotation mark. |
| `five-children-and-it-t3-003` | T3 | *Five Children and It*, E. Nesbit | CHAPTER 11 THE LAST WISH | [Project Gutenberg](https://www.gutenberg.org/ebooks/778) | none |
| `heidi-t3-001` | T3 | *Heidi*, Johanna Spyri | CHAPTER VIII. THERE IS GREAT COMMOTION IN THE LARGE HOUSE | [Project Gutenberg](https://www.gutenberg.org/ebooks/1448) | Fairness review: Restored Heidi’s omitted reply about going home from the source. |
| `heidi-t3-002` | T3 | *Heidi*, Johanna Spyri | CHAPTER XIV. SUNDAY BELLS | [Project Gutenberg](https://www.gutenberg.org/ebooks/1448) | none |
| `heidi-t3-003` | T3 | *Heidi*, Johanna Spyri | CHAPTER XV. PREPARATIONS FOR A JOURNEY | [Project Gutenberg](https://www.gutenberg.org/ebooks/1448) | none |
| `just-so-stories-t3-001` | T3 | *Just so stories*, Rudyard Kipling | THE BEGINNING OF THE ARMADILLOS | [Project Gutenberg](https://www.gutenberg.org/ebooks/2781) | Fairness review: Closed the missing quotation mark at the end of Tortoise’s speech. |
| `just-so-stories-t3-002` | T3 | *Just so stories*, Rudyard Kipling | HOW THE ALPHABET WAS MADE | [Project Gutenberg](https://www.gutenberg.org/ebooks/2781) | none |
| `mcguffey-fourth-reader-t3-002` | T3 | *McGuffey's Fourth Eclectic Reader*, William Holmes McGuffey | INFLECTION. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14880) | none |
| `pinocchio-t3-002` | T3 | *The Adventures of Pinocchio*, Carlo Collodi | CHAPTER 19 | [Project Gutenberg](https://www.gutenberg.org/ebooks/500) | none |
| `pinocchio-t3-004` | T3 | *The Adventures of Pinocchio*, Carlo Collodi | CHAPTER 29 | [Project Gutenberg](https://www.gutenberg.org/ebooks/500) | none |
| `pinocchio-t3-005` | T3 | *The Adventures of Pinocchio*, Carlo Collodi | CHAPTER 29 | [Project Gutenberg](https://www.gutenberg.org/ebooks/500) | none |
| `pinocchio-t3-006` | T3 | *The Adventures of Pinocchio*, Carlo Collodi | CHAPTER 36 | [Project Gutenberg](https://www.gutenberg.org/ebooks/500) | Fairness review: Trimmed a dangling question from a later scene after the omitted return home. |
| `red-fairy-book-t3-001` | T3 | *The Red Fairy Book*, Andrew Lang | THE NORKA | [Project Gutenberg](https://www.gutenberg.org/ebooks/540) | none |
| `wind-in-the-willows-t3-001` | T3 | *The Wind in the Willows*, Kenneth Grahame | I. THE RIVER BANK | [Project Gutenberg](https://www.gutenberg.org/ebooks/289) | modern spelling: to-day → today |
| `wind-in-the-willows-t3-002` | T3 | *The Wind in the Willows*, Kenneth Grahame | “DUCKS’ DITTY.” | [Project Gutenberg](https://www.gutenberg.org/ebooks/289) | modern spelling: to-day → today; modern spelling: to-morrow → tomorrow |
| `wind-in-the-willows-t3-003` | T3 | *The Wind in the Willows*, Kenneth Grahame | III. THE WILD WOOD | [Project Gutenberg](https://www.gutenberg.org/ebooks/289) | modern spelling: to-day → today |
| `wind-in-the-willows-t3-005` | T3 | *The Wind in the Willows*, Kenneth Grahame | X. THE FURTHER ADVENTURES OF TOAD | [Project Gutenberg](https://www.gutenberg.org/ebooks/289) | none |
| `wind-in-the-willows-t3-006` | T3 | *The Wind in the Willows*, Kenneth Grahame | X. THE FURTHER ADVENTURES OF TOAD | [Project Gutenberg](https://www.gutenberg.org/ebooks/289) | none |
| `wind-in-the-willows-t3-007` | T3 | *The Wind in the Willows*, Kenneth Grahame | XI. “LIKE SUMMER TEMPESTS CAME HIS TEARS” | [Project Gutenberg](https://www.gutenberg.org/ebooks/289) | none |
| `wonderful-wizard-of-oz-t3-001` | T3 | *The Wonderful Wizard of Oz*, L. Frank Baum | Chapter XV The Discovery of Oz, the Terrible | [Project Gutenberg](https://www.gutenberg.org/ebooks/55) | none |
| `andersens-fairy-tales-t4-003` | T4 | *Andersen's Fairy Tales*, H. C. Andersen | THE FIR TREE | [Project Gutenberg](https://www.gutenberg.org/ebooks/1597) | none |
| `andersens-fairy-tales-t4-004` | T4 | *Andersen's Fairy Tales*, H. C. Andersen | THE FIR TREE | [Project Gutenberg](https://www.gutenberg.org/ebooks/1597) | modern spelling: to-morrow → tomorrow; modern spelling: To-morrow → Tomorrow |
| `andersens-fairy-tales-t4-005` | T4 | *Andersen's Fairy Tales*, H. C. Andersen | THE SNOW QUEEN | [Project Gutenberg](https://www.gutenberg.org/ebooks/1597) | none |
| `andersens-fairy-tales-t4-006` | T4 | *Andersen's Fairy Tales*, H. C. Andersen | THE ELDERBUSH | [Project Gutenberg](https://www.gutenberg.org/ebooks/1597) | none |
| `andersens-fairy-tales-t4-007` | T4 | *Andersen's Fairy Tales*, H. C. Andersen | THE OLD HOUSE | [Project Gutenberg](https://www.gutenberg.org/ebooks/1597) | none |
| `andersens-fairy-tales-t4-008` | T4 | *Andersen's Fairy Tales*, H. C. Andersen | THE HAPPY FAMILY | [Project Gutenberg](https://www.gutenberg.org/ebooks/1597) | restored the ant’s source reply about the queen’s palace before Mother Snail rejects the ant-hill |
| `black-beauty-t4-001` | T4 | *Black Beauty*, Anna Sewell | Part I | [Project Gutenberg](https://www.gutenberg.org/ebooks/271) | none |
| `black-beauty-t4-002` | T4 | *Black Beauty*, Anna Sewell | Part I | [Project Gutenberg](https://www.gutenberg.org/ebooks/271) | restored James’s source reply about the horse killed in the riding accident |
| `black-beauty-t4-003` | T4 | *Black Beauty*, Anna Sewell | Part I | [Project Gutenberg](https://www.gutenberg.org/ebooks/271) | none |
| `black-beauty-t4-004` | T4 | *Black Beauty*, Anna Sewell | Part II | [Project Gutenberg](https://www.gutenberg.org/ebooks/271) | none |
| `black-beauty-t4-005` | T4 | *Black Beauty*, Anna Sewell | Part II | [Project Gutenberg](https://www.gutenberg.org/ebooks/271) | restored the source introduction of the farmer and his examination of the horse’s foot |
| `black-beauty-t4-006` | T4 | *Black Beauty*, Anna Sewell | Part II | [Project Gutenberg](https://www.gutenberg.org/ebooks/271) | none |
| `black-beauty-t4-008` | T4 | *Black Beauty*, Anna Sewell | Part III | [Project Gutenberg](https://www.gutenberg.org/ebooks/271) | none |
| `black-beauty-t4-010` | T4 | *Black Beauty*, Anna Sewell | Part III | [Project Gutenberg](https://www.gutenberg.org/ebooks/271) | none |
| `black-beauty-t4-011` | T4 | *Black Beauty*, Anna Sewell | Part IV | [Project Gutenberg](https://www.gutenberg.org/ebooks/271) | none |
| `blue-fairy-book-t4-001` | T4 | *The Blue Fairy Book*, Andrew Lang | ALADDIN AND THE WONDERFUL LAMP | [Project Gutenberg](https://www.gutenberg.org/ebooks/503) | none |
| `blue-fairy-book-t4-002` | T4 | *The Blue Fairy Book*, Andrew Lang | ALADDIN AND THE WONDERFUL LAMP | [Project Gutenberg](https://www.gutenberg.org/ebooks/503) | none |
| `blue-fairy-book-t4-004` | T4 | *The Blue Fairy Book*, Andrew Lang | BEAUTY AND THE BEAST | [Project Gutenberg](https://www.gutenberg.org/ebooks/503) | modern spelling: any one → anyone |
| `blue-fairy-book-t4-005` | T4 | *The Blue Fairy Book*, Andrew Lang | WHY THE SEA IS SALT | [Project Gutenberg](https://www.gutenberg.org/ebooks/503) | restored the source introduction of the old man, the missing question and answer, and the poor man’s knock at the hall |
| `blue-fairy-book-t4-006` | T4 | *The Blue Fairy Book*, Andrew Lang | THE HISTORY OF WHITTINGTON | [Project Gutenberg](https://www.gutenberg.org/ebooks/503) | none |
| `blue-fairy-book-t4-007` | T4 | *The Blue Fairy Book*, Andrew Lang | SNOW-WHITE AND ROSE-RED | [Project Gutenberg](https://www.gutenberg.org/ebooks/503) | none |
| `blue-fairy-book-t4-009` | T4 | *The Blue Fairy Book*, Andrew Lang | TRUSTY JOHN | [Project Gutenberg](https://www.gutenberg.org/ebooks/503) | none |
| `five-children-and-it-t4-001` | T4 | *Five Children and It*, E. Nesbit | CHAPTER 1 BEAUTIFUL AS THE DAY | [Project Gutenberg](https://www.gutenberg.org/ebooks/778) | none |
| `five-children-and-it-t4-002` | T4 | *Five Children and It*, E. Nesbit | MY DEAR MOTHER DEAR, | [Project Gutenberg](https://www.gutenberg.org/ebooks/778) | none |
| `five-children-and-it-t4-003` | T4 | *Five Children and It*, E. Nesbit | DEAR REVEREND CLERGYMAN, | [Project Gutenberg](https://www.gutenberg.org/ebooks/778) | restored the source question about “germans” before Cyril’s answer |
| `five-children-and-it-t4-004` | T4 | *Five Children and It*, E. Nesbit | CHAPTER 8 BIGGER THAN THE BAKER'S BOY | [Project Gutenberg](https://www.gutenberg.org/ebooks/778) | modern spelling: to-day → today |
| `grimms-fairy-tales-t4-001` | T4 | *Grimms' Fairy Tales*, Jacob Grimm | HANS IN LUCK | [Project Gutenberg](https://www.gutenberg.org/ebooks/2591) | none |
| `grimms-fairy-tales-t4-002` | T4 | *Grimms' Fairy Tales*, Jacob Grimm | THE STRAW, THE COAL, AND THE BEAN | [Project Gutenberg](https://www.gutenberg.org/ebooks/2591) | none |
| `grimms-fairy-tales-t4-003` | T4 | *Grimms' Fairy Tales*, Jacob Grimm | THE VALIANT LITTLE TAILOR | [Project Gutenberg](https://www.gutenberg.org/ebooks/2591) | none |
| `grimms-fairy-tales-t4-006` | T4 | *Grimms' Fairy Tales*, Jacob Grimm | THE RAVEN | [Project Gutenberg](https://www.gutenberg.org/ebooks/2591) | corrected the source typo “It is lucky for that” to “It is lucky that” by removing the stray word |
| `grimms-fairy-tales-t4-010` | T4 | *Grimms' Fairy Tales*, Jacob Grimm | IRON HANS | [Project Gutenberg](https://www.gutenberg.org/ebooks/2591) | none |
| `grimms-fairy-tales-t4-011` | T4 | *Grimms' Fairy Tales*, Jacob Grimm | IRON HANS | [Project Gutenberg](https://www.gutenberg.org/ebooks/2591) | none |
| `grimms-fairy-tales-t4-012` | T4 | *Grimms' Fairy Tales*, Jacob Grimm | SNOW-WHITE AND ROSE-RED | [Project Gutenberg](https://www.gutenberg.org/ebooks/2591) | none |
| `grimms-fairy-tales-t4-013` | T4 | *Grimms' Fairy Tales*, Jacob Grimm | SNOW-WHITE AND ROSE-RED | [Project Gutenberg](https://www.gutenberg.org/ebooks/2591) | none |
| `heidi-t4-002` | T4 | *Heidi*, Johanna Spyri | CHAPTER XV. PREPARATIONS FOR A JOURNEY | [Project Gutenberg](https://www.gutenberg.org/ebooks/1448) | none |
| `heidi-t4-003` | T4 | *Heidi*, Johanna Spyri | CHAPTER XIX. THE WINTER CONTINUES | [Project Gutenberg](https://www.gutenberg.org/ebooks/1448) | restored the source transition to the next day’s reading lesson, Peter’s reading, and the teacher’s reaction before he speaks again |
| `heidi-t4-004` | T4 | *Heidi*, Johanna Spyri | CHAPTER XX. NEWS FROM DISTANT FRIENDS | [Project Gutenberg](https://www.gutenberg.org/ebooks/1448) | none |
| `heidi-t4-005` | T4 | *Heidi*, Johanna Spyri | CHAPTER XX. NEWS FROM DISTANT FRIENDS | [Project Gutenberg](https://www.gutenberg.org/ebooks/1448) | restored grandmamma’s source remark about Clara’s second helping, its confirmation, and Uncle’s reply |
| `heidi-t4-006` | T4 | *Heidi*, Johanna Spyri | CHAPTER XXII. SOMETHING UNEXPECTED HAPPENS | [Project Gutenberg](https://www.gutenberg.org/ebooks/1448) | modern spelling: to-day → today |
| `heidi-t4-007` | T4 | *Heidi*, Johanna Spyri | CHAPTER XXIII. "GOOD-BYE TILL WE MEET AGAIN" | [Project Gutenberg](https://www.gutenberg.org/ebooks/1448) | modern spelling: any one → anyone |
| `heidi-t4-008` | T4 | *Heidi*, Johanna Spyri | CHAPTER XXIII. "GOOD-BYE TILL WE MEET AGAIN" | [Project Gutenberg](https://www.gutenberg.org/ebooks/1448) | restored grandmother’s source speech after “said a little sadly” |
| `mcguffey-fourth-reader-t4-001` | T4 | *McGuffey's Fourth Eclectic Reader*, William Holmes McGuffey | LXXXVI. BRANDYWINE FORD. (Concluded.) (242) | [Project Gutenberg](https://www.gutenberg.org/ebooks/14880) | removed lesson paragraph numbers 6–10; restored the source reply in which Gilbert shakes his head and asks for Roger’s bridle |
| `pinocchio-t4-001` | T4 | *The Adventures of Pinocchio*, Carlo Collodi | CHAPTER 5 | [Project Gutenberg](https://www.gutenberg.org/ebooks/500) | removed the chapter synopsis that reveals the egg’s later surprise |
| `pinocchio-t4-002` | T4 | *The Adventures of Pinocchio*, Carlo Collodi | CHAPTER 14 | [Project Gutenberg](https://www.gutenberg.org/ebooks/500) | removed the chapter synopsis; joined the trailing ellipsis and closing quotation mark to Pinocchio’s speech |
| `pinocchio-t4-003` | T4 | *The Adventures of Pinocchio*, Carlo Collodi | CHAPTER 20 | [Project Gutenberg](https://www.gutenberg.org/ebooks/500) | removed the chapter synopsis that reveals later events |
| `pinocchio-t4-004` | T4 | *The Adventures of Pinocchio*, Carlo Collodi | CHAPTER 31 | [Project Gutenberg](https://www.gutenberg.org/ebooks/500) | none |
| `pinocchio-t4-005` | T4 | *The Adventures of Pinocchio*, Carlo Collodi | CHAPTER 31 | [Project Gutenberg](https://www.gutenberg.org/ebooks/500) | none |
| `pinocchio-t4-006` | T4 | *The Adventures of Pinocchio*, Carlo Collodi | CHAPTER 34 | [Project Gutenberg](https://www.gutenberg.org/ebooks/500) | none |
| `pinocchio-t4-007` | T4 | *The Adventures of Pinocchio*, Carlo Collodi | CHAPTER 36 | [Project Gutenberg](https://www.gutenberg.org/ebooks/500) | restored the farmer’s source question before “A classmate of mine” |
| `pinocchio-t4-008` | T4 | *The Adventures of Pinocchio*, Carlo Collodi | CHAPTER 36 | [Project Gutenberg](https://www.gutenberg.org/ebooks/500) | none |
| `red-fairy-book-t4-001` | T4 | *The Red Fairy Book*, Andrew Lang | SORIA MORIA CASTLE | [Project Gutenberg](https://www.gutenberg.org/ebooks/540) | none |
| `red-fairy-book-t4-002` | T4 | *The Red Fairy Book*, Andrew Lang | THE ENCHANTED PIG | [Project Gutenberg](https://www.gutenberg.org/ebooks/540) | none |
| `red-fairy-book-t4-003` | T4 | *The Red Fairy Book*, Andrew Lang | WONDERFUL GROWTH OF THE BEANSTALK | [Project Gutenberg](https://www.gutenberg.org/ebooks/540) | none |
| `red-fairy-book-t4-004` | T4 | *The Red Fairy Book*, Andrew Lang | THE THREE PRINCESSES OF WHITELAND | [Project Gutenberg](https://www.gutenberg.org/ebooks/540) | none |
| `red-fairy-book-t4-005` | T4 | *The Red Fairy Book*, Andrew Lang | THE GOLDEN BRANCH | [Project Gutenberg](https://www.gutenberg.org/ebooks/540) | none |
| `red-fairy-book-t4-006` | T4 | *The Red Fairy Book*, Andrew Lang | IV | [Project Gutenberg](https://www.gutenberg.org/ebooks/540) | none |
| `wind-in-the-willows-t4-001` | T4 | *The Wind in the Willows*, Kenneth Grahame | “DUCKS’ DITTY.” | [Project Gutenberg](https://www.gutenberg.org/ebooks/289) | none |
| `wind-in-the-willows-t4-002` | T4 | *The Wind in the Willows*, Kenneth Grahame | “DUCKS’ DITTY.” | [Project Gutenberg](https://www.gutenberg.org/ebooks/289) | none |
| `wind-in-the-willows-t4-003` | T4 | *The Wind in the Willows*, Kenneth Grahame | “DUCKS’ DITTY.” | [Project Gutenberg](https://www.gutenberg.org/ebooks/289) | modern spelling: to-day → today; modern spelling: to-morrow → tomorrow |
| `wind-in-the-willows-t4-005` | T4 | *The Wind in the Willows*, Kenneth Grahame | IV. MR. BADGER | [Project Gutenberg](https://www.gutenberg.org/ebooks/289) | none |
| `wind-in-the-willows-t4-006` | T4 | *The Wind in the Willows*, Kenneth Grahame | VI. MR. TOAD | [Project Gutenberg](https://www.gutenberg.org/ebooks/289) | modern spelling: To-morrow → Tomorrow |
| `wind-in-the-willows-t4-007` | T4 | *The Wind in the Willows*, Kenneth Grahame | X. THE FURTHER ADVENTURES OF TOAD | [Project Gutenberg](https://www.gutenberg.org/ebooks/289) | modern spelling: any one → anyone |
| `wind-in-the-willows-t4-009` | T4 | *The Wind in the Willows*, Kenneth Grahame | XI. “LIKE SUMMER TEMPESTS CAME HIS TEARS” | [Project Gutenberg](https://www.gutenberg.org/ebooks/289) | none |
| `wind-in-the-willows-t4-010` | T4 | *The Wind in the Willows*, Kenneth Grahame | XI. “LIKE SUMMER TEMPESTS CAME HIS TEARS” | [Project Gutenberg](https://www.gutenberg.org/ebooks/289) | modern spelling: every one → everyone |
| `wind-in-the-willows-t4-011` | T4 | *The Wind in the Willows*, Kenneth Grahame | XI. “LIKE SUMMER TEMPESTS CAME HIS TEARS” | [Project Gutenberg](https://www.gutenberg.org/ebooks/289) | modern spelling: to-night → tonight |
| `wonderful-wizard-of-oz-t4-001` | T4 | *The Wonderful Wizard of Oz*, L. Frank Baum | Chapter III How Dorothy Saved the Scarecrow | [Project Gutenberg](https://www.gutenberg.org/ebooks/55) | none |
| `wonderful-wizard-of-oz-t4-002` | T4 | *The Wonderful Wizard of Oz*, L. Frank Baum | Chapter IV The Road Through the Forest | [Project Gutenberg](https://www.gutenberg.org/ebooks/55) | none |
| `wonderful-wizard-of-oz-t4-003` | T4 | *The Wonderful Wizard of Oz*, L. Frank Baum | Chapter IX The Queen of the Field Mice | [Project Gutenberg](https://www.gutenberg.org/ebooks/55) | none |
| `wonderful-wizard-of-oz-t4-004` | T4 | *The Wonderful Wizard of Oz*, L. Frank Baum | Chapter XVII How the Balloon Was Launched | [Project Gutenberg](https://www.gutenberg.org/ebooks/55) | none |
| `wonderful-wizard-of-oz-t4-005` | T4 | *The Wonderful Wizard of Oz*, L. Frank Baum | Chapter XXI The Lion Becomes the King of Beasts | [Project Gutenberg](https://www.gutenberg.org/ebooks/55) | none |
| `a-little-princess-t5-001` | T5 | *A Little Princess*, Frances Hodgson Burnett | MISS MINCHIN, | [Project Gutenberg](https://www.gutenberg.org/ebooks/146) | none |
| `a-little-princess-t5-003` | T5 | *A Little Princess*, Frances Hodgson Burnett | MISS MINCHIN, | [Project Gutenberg](https://www.gutenberg.org/ebooks/146) | restored Sara’s omitted reply that she likes French before Miss Minchin interrupts |
| `a-little-princess-t5-004` | T5 | *A Little Princess*, Frances Hodgson Burnett | MISS MINCHIN, | [Project Gutenberg](https://www.gutenberg.org/ebooks/146) | restored the source motherless-child exchange and Sara’s attribution before her reply |
| `a-little-princess-t5-005` | T5 | *A Little Princess*, Frances Hodgson Burnett | MISS MINCHIN, | [Project Gutenberg](https://www.gutenberg.org/ebooks/146) | none |
| `a-little-princess-t5-007` | T5 | *A Little Princess*, Frances Hodgson Burnett | MISS MINCHIN, | [Project Gutenberg](https://www.gutenberg.org/ebooks/146) | none |
| `a-little-princess-t5-008` | T5 | *A Little Princess*, Frances Hodgson Burnett | MISS MINCHIN, | [Project Gutenberg](https://www.gutenberg.org/ebooks/146) | restored the source schoolroom antecedent and Ermengarde’s reaction before her speech |
| `a-little-princess-t5-009` | T5 | *A Little Princess*, Frances Hodgson Burnett | MISS MINCHIN, | [Project Gutenberg](https://www.gutenberg.org/ebooks/146) | none |
| `a-little-princess-t5-011` | T5 | *A Little Princess*, Frances Hodgson Burnett | MISS MINCHIN, | [Project Gutenberg](https://www.gutenberg.org/ebooks/146) | restored Sara’s sparrow-and-crumbs request before Lottie’s answer |
| `a-little-princess-t5-012` | T5 | *A Little Princess*, Frances Hodgson Burnett | MISS MINCHIN, | [Project Gutenberg](https://www.gutenberg.org/ebooks/146) | none |
| `a-little-princess-t5-016` | T5 | *A Little Princess*, Frances Hodgson Burnett | MISS MINCHIN, | [Project Gutenberg](https://www.gutenberg.org/ebooks/146) | none |
| `a-little-princess-t5-019` | T5 | *A Little Princess*, Frances Hodgson Burnett | MISS MINCHIN, | [Project Gutenberg](https://www.gutenberg.org/ebooks/146) | restored Ermengarde’s source offer to fetch food before she drops her shawl |
| `a-little-princess-t5-024` | T5 | *A Little Princess*, Frances Hodgson Burnett | THE LITTLE GIRL IN THE ATTIC. | [Project Gutenberg](https://www.gutenberg.org/ebooks/146) | restored Sara’s question about the gifts before the reply |
| `a-little-princess-t5-025` | T5 | *A Little Princess*, Frances Hodgson Burnett | THE LITTLE GIRL IN THE ATTIC. | [Project Gutenberg](https://www.gutenberg.org/ebooks/146) | none |
| `anne-of-green-gables-t5-002` | T5 | *Anne of Green Gables*, L. M. Montgomery | CHAPTER III. Marilla Cuthbert Is Surprised | [Project Gutenberg](https://www.gutenberg.org/ebooks/45) | none |
| `anne-of-green-gables-t5-005` | T5 | *Anne of Green Gables*, L. M. Montgomery | CHAPTER VII. Anne Says Her Prayers | [Project Gutenberg](https://www.gutenberg.org/ebooks/45) | none |
| `anne-of-green-gables-t5-007` | T5 | *Anne of Green Gables*, L. M. Montgomery | CHAPTER IX. Mrs. Rachel Lynde Is Properly Horrified | [Project Gutenberg](https://www.gutenberg.org/ebooks/45) | none |
| `anne-of-green-gables-t5-009` | T5 | *Anne of Green Gables*, L. M. Montgomery | CHAPTER X. Anne’s Apology | [Project Gutenberg](https://www.gutenberg.org/ebooks/45) | none |
| `anne-of-green-gables-t5-010` | T5 | *Anne of Green Gables*, L. M. Montgomery | CHAPTER XII. A Solemn Vow and Promise | [Project Gutenberg](https://www.gutenberg.org/ebooks/45) | none |
| `anne-of-green-gables-t5-011` | T5 | *Anne of Green Gables*, L. M. Montgomery | CHAPTER XIV. Anne’s Confession | [Project Gutenberg](https://www.gutenberg.org/ebooks/45) | none |
| `anne-of-green-gables-t5-012` | T5 | *Anne of Green Gables*, L. M. Montgomery | CHAPTER XIV. Anne’s Confession | [Project Gutenberg](https://www.gutenberg.org/ebooks/45) | none |
| `anne-of-green-gables-t5-013` | T5 | *Anne of Green Gables*, L. M. Montgomery | CHAPTER XVII. A New Interest in Life | [Project Gutenberg](https://www.gutenberg.org/ebooks/45) | none |
| `anne-of-green-gables-t5-014` | T5 | *Anne of Green Gables*, L. M. Montgomery | “TO ANNE | [Project Gutenberg](https://www.gutenberg.org/ebooks/45) | removed an orphaned letter postscript and signature before the school passage |
| `anne-of-green-gables-t5-015` | T5 | *Anne of Green Gables*, L. M. Montgomery | CHAPTER XIX. A Concert, a Catastrophe, and a Confession | [Project Gutenberg](https://www.gutenberg.org/ebooks/45) | none |
| `anne-of-green-gables-t5-018` | T5 | *Anne of Green Gables*, L. M. Montgomery | CHAPTER XXII. Anne Is Invited Out to Tea | [Project Gutenberg](https://www.gutenberg.org/ebooks/45) | none |
| `anne-of-green-gables-t5-019` | T5 | *Anne of Green Gables*, L. M. Montgomery | CHAPTER XXVI. The Story Club Is Formed | [Project Gutenberg](https://www.gutenberg.org/ebooks/45) | none |
| `anne-of-green-gables-t5-021` | T5 | *Anne of Green Gables*, L. M. Montgomery | CHAPTER XXIX. An Epoch in Anne’s Life | [Project Gutenberg](https://www.gutenberg.org/ebooks/45) | none |
| `anne-of-green-gables-t5-022` | T5 | *Anne of Green Gables*, L. M. Montgomery | CHAPTER XXXIII. The Hotel Concert | [Project Gutenberg](https://www.gutenberg.org/ebooks/45) | none |
| `anne-of-green-gables-t5-023` | T5 | *Anne of Green Gables*, L. M. Montgomery | CHAPTER XXXIII. The Hotel Concert | [Project Gutenberg](https://www.gutenberg.org/ebooks/45) | none |
| `anne-of-green-gables-t5-024` | T5 | *Anne of Green Gables*, L. M. Montgomery | CHAPTER XXXVI. The Glory and the Dream | [Project Gutenberg](https://www.gutenberg.org/ebooks/45) | restored Anne’s question about Matthew’s health before Marilla’s answer |
| `anne-of-green-gables-t5-025` | T5 | *Anne of Green Gables*, L. M. Montgomery | CHAPTER XXXVII. The Reaper Whose Name Is Death | [Project Gutenberg](https://www.gutenberg.org/ebooks/45) | none |
| `around-the-world-in-eighty-days-t5-001` | T5 | *Around the World in Eighty Days*, Jules Verne | CHAPTER III. IN WHICH A CONVERSATION TAKES PLACE WHICH SEEMS LIKELY TO COST PHIL | [Project Gutenberg](https://www.gutenberg.org/ebooks/103) | none |
| `around-the-world-in-eighty-days-t5-002` | T5 | *Around the World in Eighty Days*, Jules Verne | CHAPTER VI. IN WHICH FIX, THE DETECTIVE, BETRAYS A VERY NATURAL IMPATIENCE | [Project Gutenberg](https://www.gutenberg.org/ebooks/103) | none |
| `around-the-world-in-eighty-days-t5-003` | T5 | *Around the World in Eighty Days*, Jules Verne | CHAPTER VII. WHICH ONCE MORE DEMONSTRATES THE USELESSNESS OF PASSPORTS AS AIDS T | [Project Gutenberg](https://www.gutenberg.org/ebooks/103) | none |
| `around-the-world-in-eighty-days-t5-004` | T5 | *Around the World in Eighty Days*, Jules Verne | CHAPTER X. IN WHICH PASSEPARTOUT IS ONLY TOO GLAD TO GET OFF WITH THE LOSS OF HI | [Project Gutenberg](https://www.gutenberg.org/ebooks/103) | none |
| `around-the-world-in-eighty-days-t5-005` | T5 | *Around the World in Eighty Days*, Jules Verne | CHAPTER XII. IN WHICH PHILEAS FOGG AND HIS COMPANIONS VENTURE ACROSS THE INDIAN  | [Project Gutenberg](https://www.gutenberg.org/ebooks/103) | none |
| `around-the-world-in-eighty-days-t5-007` | T5 | *Around the World in Eighty Days*, Jules Verne | CHAPTER XIII. IN WHICH PASSEPARTOUT RECEIVES A NEW PROOF THAT FORTUNE FAVORS THE | [Project Gutenberg](https://www.gutenberg.org/ebooks/103) | none |
| `around-the-world-in-eighty-days-t5-009` | T5 | *Around the World in Eighty Days*, Jules Verne | CHAPTER XIII. IN WHICH PASSEPARTOUT RECEIVES A NEW PROOF THAT FORTUNE FAVORS THE | [Project Gutenberg](https://www.gutenberg.org/ebooks/103) | none |
| `around-the-world-in-eighty-days-t5-010` | T5 | *Around the World in Eighty Days*, Jules Verne | CHAPTER XVIII. IN WHICH PHILEAS FOGG, PASSEPARTOUT, AND FIX GO EACH ABOUT HIS BU | [Project Gutenberg](https://www.gutenberg.org/ebooks/103) | none |
| `around-the-world-in-eighty-days-t5-011` | T5 | *Around the World in Eighty Days*, Jules Verne | CHAPTER XVIII. IN WHICH PHILEAS FOGG, PASSEPARTOUT, AND FIX GO EACH ABOUT HIS BU | [Project Gutenberg](https://www.gutenberg.org/ebooks/103) | none |
| `around-the-world-in-eighty-days-t5-012` | T5 | *Around the World in Eighty Days*, Jules Verne | CHAPTER XVIII. IN WHICH PHILEAS FOGG, PASSEPARTOUT, AND FIX GO EACH ABOUT HIS BU | [Project Gutenberg](https://www.gutenberg.org/ebooks/103) | none |
| `around-the-world-in-eighty-days-t5-013` | T5 | *Around the World in Eighty Days*, Jules Verne | CHAPTER XXI. IN WHICH THE MASTER OF THE “TANKADERE” RUNS GREAT RISK OF LOSING A  | [Project Gutenberg](https://www.gutenberg.org/ebooks/103) | none |
| `around-the-world-in-eighty-days-t5-014` | T5 | *Around the World in Eighty Days*, Jules Verne | CHAPTER XXI. IN WHICH THE MASTER OF THE “TANKADERE” RUNS GREAT RISK OF LOSING A  | [Project Gutenberg](https://www.gutenberg.org/ebooks/103) | none |
| `around-the-world-in-eighty-days-t5-015` | T5 | *Around the World in Eighty Days*, Jules Verne | CHAPTER XXV. IN WHICH A SLIGHT GLIMPSE IS HAD OF SAN FRANCISCO | [Project Gutenberg](https://www.gutenberg.org/ebooks/103) | none |
| `around-the-world-in-eighty-days-t5-016` | T5 | *Around the World in Eighty Days*, Jules Verne | CHAPTER XXV. IN WHICH A SLIGHT GLIMPSE IS HAD OF SAN FRANCISCO | [Project Gutenberg](https://www.gutenberg.org/ebooks/103) | none |
| `around-the-world-in-eighty-days-t5-017` | T5 | *Around the World in Eighty Days*, Jules Verne | CHAPTER XXVIII. IN WHICH PASSEPARTOUT DOES NOT SUCCEED IN MAKING ANYBODY LISTEN  | [Project Gutenberg](https://www.gutenberg.org/ebooks/103) | none |
| `around-the-world-in-eighty-days-t5-019` | T5 | *Around the World in Eighty Days*, Jules Verne | CHAPTER XXIX. IN WHICH CERTAIN INCIDENTS ARE NARRATED WHICH ARE ONLY TO BE MET W | [Project Gutenberg](https://www.gutenberg.org/ebooks/103) | none |
| `around-the-world-in-eighty-days-t5-021` | T5 | *Around the World in Eighty Days*, Jules Verne | CHAPTER XXX. IN WHICH PHILEAS FOGG SIMPLY DOES HIS DUTY | [Project Gutenberg](https://www.gutenberg.org/ebooks/103) | none |
| `around-the-world-in-eighty-days-t5-022` | T5 | *Around the World in Eighty Days*, Jules Verne | CHAPTER XXX. IN WHICH PHILEAS FOGG SIMPLY DOES HIS DUTY | [Project Gutenberg](https://www.gutenberg.org/ebooks/103) | none |
| `around-the-world-in-eighty-days-t5-023` | T5 | *Around the World in Eighty Days*, Jules Verne | CHAPTER XXX. IN WHICH PHILEAS FOGG SIMPLY DOES HIS DUTY | [Project Gutenberg](https://www.gutenberg.org/ebooks/103) | none |
| `around-the-world-in-eighty-days-t5-024` | T5 | *Around the World in Eighty Days*, Jules Verne | CHAPTER XXXV. IN WHICH PHILEAS FOGG DOES NOT HAVE TO REPEAT HIS ORDERS TO PASSEP | [Project Gutenberg](https://www.gutenberg.org/ebooks/103) | none |
| `around-the-world-in-eighty-days-t5-025` | T5 | *Around the World in Eighty Days*, Jules Verne | CHAPTER XXXV. IN WHICH PHILEAS FOGG DOES NOT HAVE TO REPEAT HIS ORDERS TO PASSEP | [Project Gutenberg](https://www.gutenberg.org/ebooks/103) | none |
| `fabre-insect-adventures-t5-001` | T5 | *Insect Adventures*, Jean-Henri Fabre | MY FIRST POND | [Project Gutenberg](https://www.gutenberg.org/ebooks/45812) | none |
| `fabre-insect-adventures-t5-002` | T5 | *Insect Adventures*, Jean-Henri Fabre | MY FIRST POND | [Project Gutenberg](https://www.gutenberg.org/ebooks/45812) | none |
| `fabre-insect-adventures-t5-003` | T5 | *Insect Adventures*, Jean-Henri Fabre | THE PIRATES’ ATTACK | [Project Gutenberg](https://www.gutenberg.org/ebooks/45812) | none |
| `fabre-insect-adventures-t5-004` | T5 | *Insect Adventures*, Jean-Henri Fabre | AN ENEMY OF THE MASON-BEE | [Project Gutenberg](https://www.gutenberg.org/ebooks/45812) | none |
| `fabre-insect-adventures-t5-005` | T5 | *Insect Adventures*, Jean-Henri Fabre | MY CATS | [Project Gutenberg](https://www.gutenberg.org/ebooks/45812) | none |
| `fabre-insect-adventures-t5-006` | T5 | *Insect Adventures*, Jean-Henri Fabre | THE GNAT AND THE GIANTESS | [Project Gutenberg](https://www.gutenberg.org/ebooks/45812) | none |
| `fabre-insect-adventures-t5-007` | T5 | *Insect Adventures*, Jean-Henri Fabre | THE DOORKEEPERS | [Project Gutenberg](https://www.gutenberg.org/ebooks/45812) | restored the doorkeeping Bee’s source threat before the Ant’s response |
| `fabre-insect-adventures-t5-008` | T5 | *Insect Adventures*, Jean-Henri Fabre | THE COTTON-BEES AND RESIN-BEES | [Project Gutenberg](https://www.gutenberg.org/ebooks/45812) | none |
| `fabre-insect-adventures-t5-009` | T5 | *Insect Adventures*, Jean-Henri Fabre | THE ATTACK | [Project Gutenberg](https://www.gutenberg.org/ebooks/45812) | removed paragraph-number artifacts and the reference to numbered paragraphs |
| `fabre-insect-adventures-t5-010` | T5 | *Insect Adventures*, Jean-Henri Fabre | THE FLY-HUNTING WASP | [Project Gutenberg](https://www.gutenberg.org/ebooks/45812) | none |
| `fabre-insect-adventures-t5-011` | T5 | *Insect Adventures*, Jean-Henri Fabre | THE PINE CATERPILLAR | [Project Gutenberg](https://www.gutenberg.org/ebooks/45812) | none |
| `fabre-insect-adventures-t5-012` | T5 | *Insect Adventures*, Jean-Henri Fabre | THE PINE CATERPILLAR | [Project Gutenberg](https://www.gutenberg.org/ebooks/45812) | none |
| `fabre-insect-adventures-t5-013` | T5 | *Insect Adventures*, Jean-Henri Fabre | THE PROCESSIONARIES | [Project Gutenberg](https://www.gutenberg.org/ebooks/45812) | none |
| `fabre-insect-adventures-t5-014` | T5 | *Insect Adventures*, Jean-Henri Fabre | THE PINE MOTH | [Project Gutenberg](https://www.gutenberg.org/ebooks/45812) | none |
| `fabre-insect-adventures-t5-015` | T5 | *Insect Adventures*, Jean-Henri Fabre | THE CABBAGE-CATERPILLAR | [Project Gutenberg](https://www.gutenberg.org/ebooks/45812) | none |
| `fabre-insect-adventures-t5-016` | T5 | *Insect Adventures*, Jean-Henri Fabre | THE BOY WHO LOVED INSECTS | [Project Gutenberg](https://www.gutenberg.org/ebooks/45812) | none |
| `fabre-insect-adventures-t5-017` | T5 | *Insect Adventures*, Jean-Henri Fabre | THE BOY WHO LOVED INSECTS | [Project Gutenberg](https://www.gutenberg.org/ebooks/45812) | none |
| `fabre-insect-adventures-t5-018` | T5 | *Insect Adventures*, Jean-Henri Fabre | THE NEST | [Project Gutenberg](https://www.gutenberg.org/ebooks/45812) | none |
| `fabre-insect-adventures-t5-019` | T5 | *Insect Adventures*, Jean-Henri Fabre | THE TARANTULA | [Project Gutenberg](https://www.gutenberg.org/ebooks/45812) | none |
| `fabre-insect-adventures-t5-020` | T5 | *Insect Adventures*, Jean-Henri Fabre | THE TARANTULA’S HUNTING | [Project Gutenberg](https://www.gutenberg.org/ebooks/45812) | modern spelling: to-day → today |
| `fabre-insect-adventures-t5-021` | T5 | *Insect Adventures*, Jean-Henri Fabre | A MEAL OF SUNSHINE | [Project Gutenberg](https://www.gutenberg.org/ebooks/45812) | none |
| `fabre-insect-adventures-t5-022` | T5 | *Insect Adventures*, Jean-Henri Fabre | THE CLOTHO SPIDER | [Project Gutenberg](https://www.gutenberg.org/ebooks/45812) | none |
| `fabre-insect-adventures-t5-023` | T5 | *Insect Adventures*, Jean-Henri Fabre | THE CRAB-SPIDER’S NEST | [Project Gutenberg](https://www.gutenberg.org/ebooks/45812) | none |
| `fabre-insect-adventures-t5-024` | T5 | *Insect Adventures*, Jean-Henri Fabre | THE LABYRINTH SPIDER | [Project Gutenberg](https://www.gutenberg.org/ebooks/45812) | none |
| `fabre-insect-adventures-t5-025` | T5 | *Insect Adventures*, Jean-Henri Fabre | THE BUILDING OF A SPIDER’S WEB | [Project Gutenberg](https://www.gutenberg.org/ebooks/45812) | none |
| `fabre-life-of-the-spider-t5-002` | T5 | *The Life of the Spider*, Jean-Henri Fabre | CHAPTER I: THE BLACK-BELLIED TARANTULA | [Project Gutenberg](https://www.gutenberg.org/ebooks/1887) | none |
| `fabre-life-of-the-spider-t5-003` | T5 | *The Life of the Spider*, Jean-Henri Fabre | CHAPTER II: THE BANDED EPEIRA | [Project Gutenberg](https://www.gutenberg.org/ebooks/1887) | none |
| `fabre-life-of-the-spider-t5-004` | T5 | *The Life of the Spider*, Jean-Henri Fabre | CHAPTER II: THE BANDED EPEIRA | [Project Gutenberg](https://www.gutenberg.org/ebooks/1887) | rejoined a sentence incorrectly split at the scientific-name abbreviation |
| `fabre-life-of-the-spider-t5-005` | T5 | *The Life of the Spider*, Jean-Henri Fabre | CHAPTER II: THE BANDED EPEIRA | [Project Gutenberg](https://www.gutenberg.org/ebooks/1887) | none |
| `fabre-life-of-the-spider-t5-006` | T5 | *The Life of the Spider*, Jean-Henri Fabre | CHAPTER III: THE NARBONNE LYCOSA | [Project Gutenberg](https://www.gutenberg.org/ebooks/1887) | none |
| `fabre-life-of-the-spider-t5-007` | T5 | *The Life of the Spider*, Jean-Henri Fabre | CHAPTER III: THE NARBONNE LYCOSA | [Project Gutenberg](https://www.gutenberg.org/ebooks/1887) | none |
| `fabre-life-of-the-spider-t5-008` | T5 | *The Life of the Spider*, Jean-Henri Fabre | CHAPTER IV: THE NARBONNE LYCOSA: THE BURROW | [Project Gutenberg](https://www.gutenberg.org/ebooks/1887) | none |
| `fabre-life-of-the-spider-t5-009` | T5 | *The Life of the Spider*, Jean-Henri Fabre | CHAPTER IV: THE NARBONNE LYCOSA: THE BURROW | [Project Gutenberg](https://www.gutenberg.org/ebooks/1887) | none |
| `fabre-life-of-the-spider-t5-011` | T5 | *The Life of the Spider*, Jean-Henri Fabre | CHAPTER VI: THE NARBONNE LYCOSA: THE CLIMBING-INSTINCT | [Project Gutenberg](https://www.gutenberg.org/ebooks/1887) | none |
| `fabre-life-of-the-spider-t5-012` | T5 | *The Life of the Spider*, Jean-Henri Fabre | CHAPTER VII: THE SPIDERS' EXODUS | [Project Gutenberg](https://www.gutenberg.org/ebooks/1887) | none |
| `fabre-life-of-the-spider-t5-014` | T5 | *The Life of the Spider*, Jean-Henri Fabre | CHAPTER VII: THE SPIDERS' EXODUS | [Project Gutenberg](https://www.gutenberg.org/ebooks/1887) | none |
| `fabre-life-of-the-spider-t5-015` | T5 | *The Life of the Spider*, Jean-Henri Fabre | CHAPTER IX: THE GARDEN SPIDERS: BUILDING THE WEB | [Project Gutenberg](https://www.gutenberg.org/ebooks/1887) | none |
| `fabre-life-of-the-spider-t5-017` | T5 | *The Life of the Spider*, Jean-Henri Fabre | CHAPTER X: THE GARDEN SPIDERS: MY NEIGHBOUR | [Project Gutenberg](https://www.gutenberg.org/ebooks/1887) | corrected OCR “As goon as” to “As soon as” |
| `fabre-life-of-the-spider-t5-018` | T5 | *The Life of the Spider*, Jean-Henri Fabre | CHAPTER XI: THE GARDEN SPIDERS: THE LIME-SNARE | [Project Gutenberg](https://www.gutenberg.org/ebooks/1887) | none |
| `fabre-life-of-the-spider-t5-019` | T5 | *The Life of the Spider*, Jean-Henri Fabre | CHAPTER XII: THE GARDEN SPIDERS: THE TELEGRAPH-WIRE | [Project Gutenberg](https://www.gutenberg.org/ebooks/1887) | none |
| `fabre-life-of-the-spider-t5-020` | T5 | *The Life of the Spider*, Jean-Henri Fabre | CHAPTER XIII: THE GARDEN SPIDERS: PAIRING AND HUNTING | [Project Gutenberg](https://www.gutenberg.org/ebooks/1887) | modern spelling: to-day → today |
| `fabre-life-of-the-spider-t5-021` | T5 | *The Life of the Spider*, Jean-Henri Fabre | CHAPTER XIV: THE GARDEN SPIDERS: THE QUESTION OF PROPERTY | [Project Gutenberg](https://www.gutenberg.org/ebooks/1887) | none |
| `fabre-life-of-the-spider-t5-024` | T5 | *The Life of the Spider*, Jean-Henri Fabre | CHAPTER XV: THE LABYRINTH SPIDER | [Project Gutenberg](https://www.gutenberg.org/ebooks/1887) | none |
| `fabre-life-of-the-spider-t5-025` | T5 | *The Life of the Spider*, Jean-Henri Fabre | CHAPTER XVI: THE CLOTHO SPIDER | [Project Gutenberg](https://www.gutenberg.org/ebooks/1887) | none |
| `jungle-book-t5-001` | T5 | *The Jungle Book*, Rudyard Kipling | THE JUNGLE BOOK | [Project Gutenberg](https://www.gutenberg.org/ebooks/236) | none |
| `jungle-book-t5-002` | T5 | *The Jungle Book*, Rudyard Kipling | THE JUNGLE BOOK | [Project Gutenberg](https://www.gutenberg.org/ebooks/236) | none |
| `jungle-book-t5-007` | T5 | *The Jungle Book*, Rudyard Kipling | THAT HE SANG AT THE COUNCIL ROCK WHEN HE DANCED ON SHERE KHAN’S HIDE | [Project Gutenberg](https://www.gutenberg.org/ebooks/236) | none |
| `jungle-book-t5-008` | T5 | *The Jungle Book*, Rudyard Kipling | THAT HE SANG AT THE COUNCIL ROCK WHEN HE DANCED ON SHERE KHAN’S HIDE | [Project Gutenberg](https://www.gutenberg.org/ebooks/236) | none |
| `jungle-book-t5-012` | T5 | *The Jungle Book*, Rudyard Kipling | THAT HE SANG AT THE COUNCIL ROCK WHEN HE DANCED ON SHERE KHAN’S HIDE | [Project Gutenberg](https://www.gutenberg.org/ebooks/236) | none |
| `jungle-book-t5-013` | T5 | *The Jungle Book*, Rudyard Kipling | THAT HE SANG AT THE COUNCIL ROCK WHEN HE DANCED ON SHERE KHAN’S HIDE | [Project Gutenberg](https://www.gutenberg.org/ebooks/236) | none |
| `jungle-book-t5-014` | T5 | *The Jungle Book*, Rudyard Kipling | THAT HE SANG AT THE COUNCIL ROCK WHEN HE DANCED ON SHERE KHAN’S HIDE | [Project Gutenberg](https://www.gutenberg.org/ebooks/236) | none |
| `jungle-book-t5-015` | T5 | *The Jungle Book*, Rudyard Kipling | THAT HE SANG AT THE COUNCIL ROCK WHEN HE DANCED ON SHERE KHAN’S HIDE | [Project Gutenberg](https://www.gutenberg.org/ebooks/236) | none |
| `jungle-book-t5-016` | T5 | *The Jungle Book*, Rudyard Kipling | THAT HE SANG AT THE COUNCIL ROCK WHEN HE DANCED ON SHERE KHAN’S HIDE | [Project Gutenberg](https://www.gutenberg.org/ebooks/236) | none |
| `kidnapped-t5-001` | T5 | *Kidnapped*, Robert Louis Stevenson | I MAKE ACQUAINTANCE OF MY UNCLE | [Project Gutenberg](https://www.gutenberg.org/ebooks/421) | none |
| `kidnapped-t5-002` | T5 | *Kidnapped*, Robert Louis Stevenson | I MAKE ACQUAINTANCE OF MY UNCLE | [Project Gutenberg](https://www.gutenberg.org/ebooks/421) | restored the letter context and David’s reply about the unbroken seal |
| `kidnapped-t5-003` | T5 | *Kidnapped*, Robert Louis Stevenson | I GO TO THE QUEEN’S FERRY | [Project Gutenberg](https://www.gutenberg.org/ebooks/421) | none |
| `kidnapped-t5-004` | T5 | *Kidnapped*, Robert Louis Stevenson | WHAT BEFELL AT THE QUEEN’S FERRY | [Project Gutenberg](https://www.gutenberg.org/ebooks/421) | removed a bracketed note or footnote marker |
| `kidnapped-t5-005` | T5 | *Kidnapped*, Robert Louis Stevenson | I GO TO SEA IN THE BRIG COVENANT OF DYSART | [Project Gutenberg](https://www.gutenberg.org/ebooks/421) | removed a bracketed note or footnote marker |
| `kidnapped-t5-006` | T5 | *Kidnapped*, Robert Louis Stevenson | THE MAN WITH THE BELT OF GOLD | [Project Gutenberg](https://www.gutenberg.org/ebooks/421) | removed a bracketed note or footnote marker |
| `kidnapped-t5-007` | T5 | *Kidnapped*, Robert Louis Stevenson | THE MAN WITH THE BELT OF GOLD | [Project Gutenberg](https://www.gutenberg.org/ebooks/421) | restored David’s source agreement to stand by the stranger |
| `kidnapped-t5-009` | T5 | *Kidnapped*, Robert Louis Stevenson | THE LOSS OF THE BRIG | [Project Gutenberg](https://www.gutenberg.org/ebooks/421) | none |
| `kidnapped-t5-010` | T5 | *Kidnapped*, Robert Louis Stevenson | THE LOSS OF THE BRIG | [Project Gutenberg](https://www.gutenberg.org/ebooks/421) | none |
| `kidnapped-t5-012` | T5 | *Kidnapped*, Robert Louis Stevenson | THE ISLET | [Project Gutenberg](https://www.gutenberg.org/ebooks/421) | none |
| `kidnapped-t5-013` | T5 | *Kidnapped*, Robert Louis Stevenson | THE LAD WITH THE SILVER BUTTON: THROUGH THE ISLE OF MULL | [Project Gutenberg](https://www.gutenberg.org/ebooks/421) | none |
| `kidnapped-t5-014` | T5 | *Kidnapped*, Robert Louis Stevenson | THE LAD WITH THE SILVER BUTTON: THROUGH THE ISLE OF MULL | [Project Gutenberg](https://www.gutenberg.org/ebooks/421) | none |
| `kidnapped-t5-015` | T5 | *Kidnapped*, Robert Louis Stevenson | THE DEATH OF THE RED FOX | [Project Gutenberg](https://www.gutenberg.org/ebooks/421) | none |
| `kidnapped-t5-016` | T5 | *Kidnapped*, Robert Louis Stevenson | THE DEATH OF THE RED FOX | [Project Gutenberg](https://www.gutenberg.org/ebooks/421) | removed a bracketed note or footnote marker |
| `kidnapped-t5-017` | T5 | *Kidnapped*, Robert Louis Stevenson | I TALK WITH ALAN IN THE WOOD OF LETTERMORE | [Project Gutenberg](https://www.gutenberg.org/ebooks/421) | modern spelling: any one → anyone |
| `kidnapped-t5-018` | T5 | *Kidnapped*, Robert Louis Stevenson | THE FLIGHT IN THE HEATHER: THE ROCKS | [Project Gutenberg](https://www.gutenberg.org/ebooks/421) | removed a dangling introduction to an omitted psalm |
| `kidnapped-t5-019` | T5 | *Kidnapped*, Robert Louis Stevenson | CLUNY’S CAGE | [Project Gutenberg](https://www.gutenberg.org/ebooks/421) | none |
| `kidnapped-t5-020` | T5 | *Kidnapped*, Robert Louis Stevenson | CLUNY’S CAGE | [Project Gutenberg](https://www.gutenberg.org/ebooks/421) | removed a bracketed note or footnote marker |
| `kidnapped-t5-021` | T5 | *Kidnapped*, Robert Louis Stevenson | THE FLIGHT IN THE HEATHER: THE QUARREL | [Project Gutenberg](https://www.gutenberg.org/ebooks/421) | none |
| `kidnapped-t5-023` | T5 | *Kidnapped*, Robert Louis Stevenson | END OF THE FLIGHT: WE PASS THE FORTH | [Project Gutenberg](https://www.gutenberg.org/ebooks/421) | none |
| `kidnapped-t5-024` | T5 | *Kidnapped*, Robert Louis Stevenson | I COME TO MR. RANKEILLOR | [Project Gutenberg](https://www.gutenberg.org/ebooks/421) | none |
| `lincoln-speeches-and-letters-t5-001` | T5 | *Speeches & Letters of Abraham Lincoln, 1832-1865*, Abraham Lincoln | LINCOLN'S SPEECHES AND LETTERS | [Project Gutenberg](https://www.gutenberg.org/ebooks/14721) | none |
| `lincoln-speeches-and-letters-t5-002` | T5 | *Speeches & Letters of Abraham Lincoln, 1832-1865*, Abraham Lincoln | HUMOROUS ACCOUNT OF HIS EXPERIENCES WITH A LADY HE WAS REQUESTED TO MARRY | [Project Gutenberg](https://www.gutenberg.org/ebooks/14721) | none |
| `lincoln-speeches-and-letters-t5-003` | T5 | *Speeches & Letters of Abraham Lincoln, 1832-1865*, Abraham Lincoln | HUMOROUS ACCOUNT OF HIS EXPERIENCES WITH A LADY HE WAS REQUESTED TO MARRY | [Project Gutenberg](https://www.gutenberg.org/ebooks/14721) | none |
| `lincoln-speeches-and-letters-t5-004` | T5 | *Speeches & Letters of Abraham Lincoln, 1832-1865*, Abraham Lincoln | HUMOROUS ACCOUNT OF HIS EXPERIENCES WITH A LADY HE WAS REQUESTED TO MARRY | [Project Gutenberg](https://www.gutenberg.org/ebooks/14721) | modern spelling: any one → anyone |
| `lincoln-speeches-and-letters-t5-005` | T5 | *Speeches & Letters of Abraham Lincoln, 1832-1865*, Abraham Lincoln | HUMOROUS ACCOUNT OF HIS EXPERIENCES WITH A LADY HE WAS REQUESTED TO MARRY | [Project Gutenberg](https://www.gutenberg.org/ebooks/14721) | none |
| `lincoln-speeches-and-letters-t5-006` | T5 | *Speeches & Letters of Abraham Lincoln, 1832-1865*, Abraham Lincoln | HUMOROUS ACCOUNT OF HIS EXPERIENCES WITH A LADY HE WAS REQUESTED TO MARRY | [Project Gutenberg](https://www.gutenberg.org/ebooks/14721) | modern spelling: to-day → today; modern spelling: to-morrow → tomorrow |
| `lincoln-speeches-and-letters-t5-009` | T5 | *Speeches & Letters of Abraham Lincoln, 1832-1865*, Abraham Lincoln | A. LINCOLN. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14721) | none |
| `lincoln-speeches-and-letters-t5-010` | T5 | *Speeches & Letters of Abraham Lincoln, 1832-1865*, Abraham Lincoln | A. LINCOLN. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14721) | none |
| `lincoln-speeches-and-letters-t5-011` | T5 | *Speeches & Letters of Abraham Lincoln, 1832-1865*, Abraham Lincoln | A. LINCOLN. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14721) | modern spelling: to-day → today |
| `lincoln-speeches-and-letters-t5-013` | T5 | *Speeches & Letters of Abraham Lincoln, 1832-1865*, Abraham Lincoln | A. LINCOLN. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14721) | none |
| `lincoln-speeches-and-letters-t5-014` | T5 | *Speeches & Letters of Abraham Lincoln, 1832-1865*, Abraham Lincoln | A. LINCOLN. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14721) | none |
| `lincoln-speeches-and-letters-t5-015` | T5 | *Speeches & Letters of Abraham Lincoln, 1832-1865*, Abraham Lincoln | A. LINCOLN. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14721) | none |
| `lincoln-speeches-and-letters-t5-016` | T5 | *Speeches & Letters of Abraham Lincoln, 1832-1865*, Abraham Lincoln | A. LINCOLN. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14721) | none |
| `lincoln-speeches-and-letters-t5-017` | T5 | *Speeches & Letters of Abraham Lincoln, 1832-1865*, Abraham Lincoln | A. LINCOLN. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14721) | none |
| `lincoln-speeches-and-letters-t5-018` | T5 | *Speeches & Letters of Abraham Lincoln, 1832-1865*, Abraham Lincoln | A. LINCOLN. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14721) | none |
| `lincoln-speeches-and-letters-t5-019` | T5 | *Speeches & Letters of Abraham Lincoln, 1832-1865*, Abraham Lincoln | A. LINCOLN. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14721) | none |
| `lincoln-speeches-and-letters-t5-021` | T5 | *Speeches & Letters of Abraham Lincoln, 1832-1865*, Abraham Lincoln | A. LINCOLN. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14721) | none |
| `lincoln-speeches-and-letters-t5-022` | T5 | *Speeches & Letters of Abraham Lincoln, 1832-1865*, Abraham Lincoln | A. LINCOLN. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14721) | none |
| `lincoln-speeches-and-letters-t5-023` | T5 | *Speeches & Letters of Abraham Lincoln, 1832-1865*, Abraham Lincoln | ABRAHAM LINCOLN. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14721) | none |
| `lincoln-speeches-and-letters-t5-024` | T5 | *Speeches & Letters of Abraham Lincoln, 1832-1865*, Abraham Lincoln | ABRAHAM LINCOLN. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14721) | none |
| `lincoln-speeches-and-letters-t5-025` | T5 | *Speeches & Letters of Abraham Lincoln, 1832-1865*, Abraham Lincoln | "YOU DON'T WEAR HOOPS--AND I WILL ... PARDON YOUR BROTHER" | [Project Gutenberg](https://www.gutenberg.org/ebooks/14721) | modern spelling: to-day → today |
| `little-women-t5-001` | T5 | *Little Women*, Louisa May Alcott | CHAPTER TWO A MERRY CHRISTMAS | [Project Gutenberg](https://www.gutenberg.org/ebooks/514) | none |
| `little-women-t5-002` | T5 | *Little Women*, Louisa May Alcott | CHAPTER THREE THE LAURENCE BOY | [Project Gutenberg](https://www.gutenberg.org/ebooks/514) | removed duplicated OCR word “you” |
| `little-women-t5-003` | T5 | *Little Women*, Louisa May Alcott | CHAPTER FIVE BEING NEIGHBORLY | [Project Gutenberg](https://www.gutenberg.org/ebooks/514) | none |
| `little-women-t5-004` | T5 | *Little Women*, Louisa May Alcott | CHAPTER SIX BETH FINDS THE PALACE BEAUTIFUL | [Project Gutenberg](https://www.gutenberg.org/ebooks/514) | restored Beth’s reply to complete the final dialogue turn |
| `little-women-t5-005` | T5 | *Little Women*, Louisa May Alcott | CHAPTER NINE MEG GOES TO VANITY FAIR | [Project Gutenberg](https://www.gutenberg.org/ebooks/514) | restored the questions distinguishing Mr. Laurence from Laurie |
| `little-women-t5-006` | T5 | *Little Women*, Louisa May Alcott | WEEKLY REPORT | [Project Gutenberg](https://www.gutenberg.org/ebooks/514) | none |
| `little-women-t5-007` | T5 | *Little Women*, Louisa May Alcott | CHAPTER ELEVEN EXPERIMENTS | [Project Gutenberg](https://www.gutenberg.org/ebooks/514) | none |
| `little-women-t5-009` | T5 | *Little Women*, Louisa May Alcott | CHAPTER FIFTEEN A TELEGRAM | [Project Gutenberg](https://www.gutenberg.org/ebooks/514) | none |
| `little-women-t5-010` | T5 | *Little Women*, Louisa May Alcott | CHAPTER SIXTEEN LETTERS | [Project Gutenberg](https://www.gutenberg.org/ebooks/514) | none |
| `little-women-t5-011` | T5 | *Little Women*, Louisa May Alcott | CHAPTER NINETEEN AMY’S WILL | [Project Gutenberg](https://www.gutenberg.org/ebooks/514) | none |
| `little-women-t5-012` | T5 | *Little Women*, Louisa May Alcott | CHAPTER TWENTY-ONE LAURIE MAKES MISCHIEF, AND JO MAKES PEACE | [Project Gutenberg](https://www.gutenberg.org/ebooks/514) | none |
| `little-women-t5-013` | T5 | *Little Women*, Louisa May Alcott | CHAPTER TWENTY-THREE AUNT MARCH SETTLES THE QUESTION | [Project Gutenberg](https://www.gutenberg.org/ebooks/514) | restored Mr. Brooke’s question before Meg’s reply |
| `little-women-t5-014` | T5 | *Little Women*, Louisa May Alcott | CHAPTER TWENTY-FIVE THE FIRST WEDDING | [Project Gutenberg](https://www.gutenberg.org/ebooks/514) | none |
| `little-women-t5-016` | T5 | *Little Women*, Louisa May Alcott | CHAPTER TWENTY-NINE CALLS | [Project Gutenberg](https://www.gutenberg.org/ebooks/514) | restored Jo’s question about how to behave before Amy’s answer |
| `little-women-t5-017` | T5 | *Little Women*, Louisa May Alcott | CHAPTER THIRTY CONSEQUENCES | [Project Gutenberg](https://www.gutenberg.org/ebooks/514) | none |
| `little-women-t5-021` | T5 | *Little Women*, Louisa May Alcott | CHAPTER THIRTY-NINE LAZY LAURENCE | [Project Gutenberg](https://www.gutenberg.org/ebooks/514) | restored Amy’s source answers about engagement and Laurie’s intervening question |
| `little-women-t5-024` | T5 | *Little Women*, Louisa May Alcott | CHAPTER FORTY-FOUR MY LORD AND LADY | [Project Gutenberg](https://www.gutenberg.org/ebooks/514) | none |
| `little-women-t5-025` | T5 | *Little Women*, Louisa May Alcott | IN THE GARRET | [Project Gutenberg](https://www.gutenberg.org/ebooks/514) | restored Jo’s final speech after the dangling dialogue introduction |
| `merry-adventures-of-robin-hood-t5-001` | T5 | *The Merry Adventures of Robin Hood*, Howard Pyle | PROLOGUE | [Project Gutenberg](https://www.gutenberg.org/ebooks/10148) | removed the corrupt parenthetical aside “I bow” |
| `merry-adventures-of-robin-hood-t5-003` | T5 | *The Merry Adventures of Robin Hood*, Howard Pyle | "BY WOODS AND GROVES FULL FAIR--" | [Project Gutenberg](https://www.gutenberg.org/ebooks/10148) | restored the Tinker’s question before the landlord’s reply |
| `merry-adventures-of-robin-hood-t5-004` | T5 | *The Merry Adventures of Robin Hood*, Howard Pyle | "BY WOODS AND GROVES FULL FAIR--" | [Project Gutenberg](https://www.gutenberg.org/ebooks/10148) | none |
| `merry-adventures-of-robin-hood-t5-007` | T5 | *The Merry Adventures of Robin Hood*, Howard Pyle | "BY WOODS AND GROVES FULL FAIR--" | [Project Gutenberg](https://www.gutenberg.org/ebooks/10148) | none |
| `merry-adventures-of-robin-hood-t5-008` | T5 | *The Merry Adventures of Robin Hood*, Howard Pyle | THE GOOD KNIGHT AND HIS LOVE | [Project Gutenberg](https://www.gutenberg.org/ebooks/10148) | none |
| `merry-adventures-of-robin-hood-t5-009` | T5 | *The Merry Adventures of Robin Hood*, Howard Pyle | THE GOOD KNIGHT AND HIS LOVE | [Project Gutenberg](https://www.gutenberg.org/ebooks/10148) | none |
| `merry-adventures-of-robin-hood-t5-010` | T5 | *The Merry Adventures of Robin Hood*, Howard Pyle | THE WOOING OF SIR KEITH | [Project Gutenberg](https://www.gutenberg.org/ebooks/10148) | none |
| `merry-adventures-of-robin-hood-t5-013` | T5 | *The Merry Adventures of Robin Hood*, Howard Pyle | THE WOOING OF SIR KEITH | [Project Gutenberg](https://www.gutenberg.org/ebooks/10148) | none |
| `merry-adventures-of-robin-hood-t5-014` | T5 | *The Merry Adventures of Robin Hood*, Howard Pyle | THE LOVING YOUTH AND THE SCORNFUL MAID | [Project Gutenberg](https://www.gutenberg.org/ebooks/10148) | restored Robin’s source refusal to burden the Friar before the reply |
| `merry-adventures-of-robin-hood-t5-015` | T5 | *The Merry Adventures of Robin Hood*, Howard Pyle | THE LOVING YOUTH AND THE SCORNFUL MAID | [Project Gutenberg](https://www.gutenberg.org/ebooks/10148) | none |
| `merry-adventures-of-robin-hood-t5-016` | T5 | *The Merry Adventures of Robin Hood*, Howard Pyle | THE LOVING YOUTH AND THE SCORNFUL MAID | [Project Gutenberg](https://www.gutenberg.org/ebooks/10148) | none |
| `merry-adventures-of-robin-hood-t5-017` | T5 | *The Merry Adventures of Robin Hood*, Howard Pyle | THE LOVING YOUTH AND THE SCORNFUL MAID | [Project Gutenberg](https://www.gutenberg.org/ebooks/10148) | none |
| `merry-adventures-of-robin-hood-t5-018` | T5 | *The Merry Adventures of Robin Hood*, Howard Pyle | THE LOVING YOUTH AND THE SCORNFUL MAID | [Project Gutenberg](https://www.gutenberg.org/ebooks/10148) | restored Sir Richard’s source request to the lawyer before the refusal; corrected the source typo “bounder to him” to “bound to him” |
| `merry-adventures-of-robin-hood-t5-019` | T5 | *The Merry Adventures of Robin Hood*, Howard Pyle | THE LOVING YOUTH AND THE SCORNFUL MAID | [Project Gutenberg](https://www.gutenberg.org/ebooks/10148) | none |
| `merry-adventures-of-robin-hood-t5-020` | T5 | *The Merry Adventures of Robin Hood*, Howard Pyle | THE LOVING YOUTH AND THE SCORNFUL MAID | [Project Gutenberg](https://www.gutenberg.org/ebooks/10148) | none |
| `merry-adventures-of-robin-hood-t5-021` | T5 | *The Merry Adventures of Robin Hood*, Howard Pyle | THE LOVING YOUTH AND THE SCORNFUL MAID | [Project Gutenberg](https://www.gutenberg.org/ebooks/10148) | none |
| `merry-adventures-of-robin-hood-t5-022` | T5 | *The Merry Adventures of Robin Hood*, Howard Pyle | THE LOVING YOUTH AND THE SCORNFUL MAID | [Project Gutenberg](https://www.gutenberg.org/ebooks/10148) | none |
| `merry-adventures-of-robin-hood-t5-024` | T5 | *The Merry Adventures of Robin Hood*, Howard Pyle | THE LOVING YOUTH AND THE SCORNFUL MAID | [Project Gutenberg](https://www.gutenberg.org/ebooks/10148) | none |
| `secret-garden-t5-001` | T5 | *The Secret Garden*, Frances Hodgson Burnett | CHAPTER VI. “THERE WAS SOMEONE CRYING—THERE WAS!” | [Project Gutenberg](https://www.gutenberg.org/ebooks/113) | restored the original portrait-context sentence before Mary says the girl stares at her |
| `secret-garden-t5-004` | T5 | *The Secret Garden*, Frances Hodgson Burnett | CHAPTER IX. THE STRANGEST HOUSE ANYONE EVER LIVED IN | [Project Gutenberg](https://www.gutenberg.org/ebooks/113) | none |
| `secret-garden-t5-009` | T5 | *The Secret Garden*, Frances Hodgson Burnett | CHAPTER XIII. “I AM COLIN” | [Project Gutenberg](https://www.gutenberg.org/ebooks/113) | none |
| `secret-garden-t5-010` | T5 | *The Secret Garden*, Frances Hodgson Burnett | CHAPTER XIII. “I AM COLIN” | [Project Gutenberg](https://www.gutenberg.org/ebooks/113) | none |
| `secret-garden-t5-011` | T5 | *The Secret Garden*, Frances Hodgson Burnett | CHAPTER XIV. A YOUNG RAJAH | [Project Gutenberg](https://www.gutenberg.org/ebooks/113) | none |
| `secret-garden-t5-013` | T5 | *The Secret Garden*, Frances Hodgson Burnett | CHAPTER XV. NEST BUILDING | [Project Gutenberg](https://www.gutenberg.org/ebooks/113) | none |
| `secret-garden-t5-014` | T5 | *The Secret Garden*, Frances Hodgson Burnett | CHAPTER XVI. “I WON’T!” SAID MARY | [Project Gutenberg](https://www.gutenberg.org/ebooks/113) | restored Mary’s question about Colin before Martha’s answer |
| `secret-garden-t5-015` | T5 | *The Secret Garden*, Frances Hodgson Burnett | CHAPTER XVI. “I WON’T!” SAID MARY | [Project Gutenberg](https://www.gutenberg.org/ebooks/113) | restored Martha’s identification of the parcel’s sender |
| `secret-garden-t5-016` | T5 | *The Secret Garden*, Frances Hodgson Burnett | CHAPTER XX. “I SHALL LIVE FOREVER—AND EVER—AND EVER!” | [Project Gutenberg](https://www.gutenberg.org/ebooks/113) | none |
| `secret-garden-t5-017` | T5 | *The Secret Garden*, Frances Hodgson Burnett | CHAPTER XX. “I SHALL LIVE FOREVER—AND EVER—AND EVER!” | [Project Gutenberg](https://www.gutenberg.org/ebooks/113) | none |
| `secret-garden-t5-018` | T5 | *The Secret Garden*, Frances Hodgson Burnett | CHAPTER XXII. WHEN THE SUN WENT DOWN | [Project Gutenberg](https://www.gutenberg.org/ebooks/113) | none |
| `secret-garden-t5-019` | T5 | *The Secret Garden*, Frances Hodgson Burnett | CHAPTER XXIII. MAGIC | [Project Gutenberg](https://www.gutenberg.org/ebooks/113) | restored Colin’s source question and attribution before Mary’s opening reply |
| `secret-garden-t5-020` | T5 | *The Secret Garden*, Frances Hodgson Burnett | CHAPTER XXIV. “LET THEM LAUGH” | [Project Gutenberg](https://www.gutenberg.org/ebooks/113) | none |
| `secret-garden-t5-021` | T5 | *The Secret Garden*, Frances Hodgson Burnett | CHAPTER XXIV. “LET THEM LAUGH” | [Project Gutenberg](https://www.gutenberg.org/ebooks/113) | corrected OCR punctuation and rejoined “Your appetite is improving” |
| `secret-garden-t5-025` | T5 | *The Secret Garden*, Frances Hodgson Burnett | CHAPTER XXVII. IN THE GARDEN | [Project Gutenberg](https://www.gutenberg.org/ebooks/113) | none |
| `swiss-family-robinson-t5-001` | T5 | *Swiss Family Robinson*, Johann David Wyss | Chapter 1 | [Project Gutenberg](https://www.gutenberg.org/ebooks/3836) | none |
| `swiss-family-robinson-t5-002` | T5 | *Swiss Family Robinson*, Johann David Wyss | Chapter 1 | [Project Gutenberg](https://www.gutenberg.org/ebooks/3836) | none |
| `swiss-family-robinson-t5-003` | T5 | *Swiss Family Robinson*, Johann David Wyss | Chapter 2 | [Project Gutenberg](https://www.gutenberg.org/ebooks/3836) | none |
| `swiss-family-robinson-t5-004` | T5 | *Swiss Family Robinson*, Johann David Wyss | Chapter 2 | [Project Gutenberg](https://www.gutenberg.org/ebooks/3836) | none |
| `swiss-family-robinson-t5-005` | T5 | *Swiss Family Robinson*, Johann David Wyss | Chapter 3 | [Project Gutenberg](https://www.gutenberg.org/ebooks/3836) | none |
| `swiss-family-robinson-t5-006` | T5 | *Swiss Family Robinson*, Johann David Wyss | Chapter 4 | [Project Gutenberg](https://www.gutenberg.org/ebooks/3836) | none |
| `swiss-family-robinson-t5-007` | T5 | *Swiss Family Robinson*, Johann David Wyss | Chapter 4 | [Project Gutenberg](https://www.gutenberg.org/ebooks/3836) | none |
| `swiss-family-robinson-t5-008` | T5 | *Swiss Family Robinson*, Johann David Wyss | Chapter 5 | [Project Gutenberg](https://www.gutenberg.org/ebooks/3836) | none |
| `swiss-family-robinson-t5-009` | T5 | *Swiss Family Robinson*, Johann David Wyss | Chapter 5 | [Project Gutenberg](https://www.gutenberg.org/ebooks/3836) | none |
| `swiss-family-robinson-t5-011` | T5 | *Swiss Family Robinson*, Johann David Wyss | Chapter 8 | [Project Gutenberg](https://www.gutenberg.org/ebooks/3836) | none |
| `swiss-family-robinson-t5-012` | T5 | *Swiss Family Robinson*, Johann David Wyss | Chapter 9 | [Project Gutenberg](https://www.gutenberg.org/ebooks/3836) | none |
| `swiss-family-robinson-t5-013` | T5 | *Swiss Family Robinson*, Johann David Wyss | Chapter 9 | [Project Gutenberg](https://www.gutenberg.org/ebooks/3836) | none |
| `swiss-family-robinson-t5-014` | T5 | *Swiss Family Robinson*, Johann David Wyss | Chapter 9 | [Project Gutenberg](https://www.gutenberg.org/ebooks/3836) | none |
| `swiss-family-robinson-t5-016` | T5 | *Swiss Family Robinson*, Johann David Wyss | Chapter 12 | [Project Gutenberg](https://www.gutenberg.org/ebooks/3836) | none |
| `swiss-family-robinson-t5-017` | T5 | *Swiss Family Robinson*, Johann David Wyss | Chapter 12 | [Project Gutenberg](https://www.gutenberg.org/ebooks/3836) | none |
| `swiss-family-robinson-t5-018` | T5 | *Swiss Family Robinson*, Johann David Wyss | Chapter 12 | [Project Gutenberg](https://www.gutenberg.org/ebooks/3836) | restored Franz’s guess about the animal before his father corrects him |
| `swiss-family-robinson-t5-019` | T5 | *Swiss Family Robinson*, Johann David Wyss | Chapter 13 | [Project Gutenberg](https://www.gutenberg.org/ebooks/3836) | none |
| `swiss-family-robinson-t5-020` | T5 | *Swiss Family Robinson*, Johann David Wyss | Chapter 13 | [Project Gutenberg](https://www.gutenberg.org/ebooks/3836) | none |
| `swiss-family-robinson-t5-021` | T5 | *Swiss Family Robinson*, Johann David Wyss | Chapter 13 | [Project Gutenberg](https://www.gutenberg.org/ebooks/3836) | none |
| `swiss-family-robinson-t5-022` | T5 | *Swiss Family Robinson*, Johann David Wyss | Chapter 13 | [Project Gutenberg](https://www.gutenberg.org/ebooks/3836) | none |
| `swiss-family-robinson-t5-023` | T5 | *Swiss Family Robinson*, Johann David Wyss | Chapter 16 | [Project Gutenberg](https://www.gutenberg.org/ebooks/3836) | none |
| `swiss-family-robinson-t5-024` | T5 | *Swiss Family Robinson*, Johann David Wyss | 'JUNO | [Project Gutenberg](https://www.gutenberg.org/ebooks/3836) | none |
| `swiss-family-robinson-t5-025` | T5 | *Swiss Family Robinson*, Johann David Wyss | 'JUNO | [Project Gutenberg](https://www.gutenberg.org/ebooks/3836) | none |
| `tom-sawyer-t5-001` | T5 | *The Adventures of Tom Sawyer, Complete*, Mark Twain | CHAPTER II | [Project Gutenberg](https://www.gutenberg.org/ebooks/74) | restored Jim’s source speech introduction and omitted replies; removed the duplicated source word “a” |
| `tom-sawyer-t5-003` | T5 | *The Adventures of Tom Sawyer, Complete*, Mark Twain | CHAPTER IX | [Project Gutenberg](https://www.gutenberg.org/ebooks/74) | none |
| `tom-sawyer-t5-004` | T5 | *The Adventures of Tom Sawyer, Complete*, Mark Twain | CHAPTER XII | [Project Gutenberg](https://www.gutenberg.org/ebooks/74) | restored Tom’s and Aunt Polly’s omitted source dialogue turns |
| `tom-sawyer-t5-005` | T5 | *The Adventures of Tom Sawyer, Complete*, Mark Twain | CHAPTER XIV | [Project Gutenberg](https://www.gutenberg.org/ebooks/74) | none |
| `tom-sawyer-t5-006` | T5 | *The Adventures of Tom Sawyer, Complete*, Mark Twain | CHAPTER XV | [Project Gutenberg](https://www.gutenberg.org/ebooks/74) | none |
| `tom-sawyer-t5-007` | T5 | *The Adventures of Tom Sawyer, Complete*, Mark Twain | CHAPTER XV | [Project Gutenberg](https://www.gutenberg.org/ebooks/74) | none |
| `tom-sawyer-t5-008` | T5 | *The Adventures of Tom Sawyer, Complete*, Mark Twain | CHAPTER XVI | [Project Gutenberg](https://www.gutenberg.org/ebooks/74) | none |
| `tom-sawyer-t5-009` | T5 | *The Adventures of Tom Sawyer, Complete*, Mark Twain | CHAPTER XVIII | [Project Gutenberg](https://www.gutenberg.org/ebooks/74) | none |
| `tom-sawyer-t5-010` | T5 | *The Adventures of Tom Sawyer, Complete*, Mark Twain | CHAPTER XVIII | [Project Gutenberg](https://www.gutenberg.org/ebooks/74) | none |
| `tom-sawyer-t5-012` | T5 | *The Adventures of Tom Sawyer, Complete*, Mark Twain | CHAPTER XXIX | [Project Gutenberg](https://www.gutenberg.org/ebooks/74) | none |
| `tom-sawyer-t5-013` | T5 | *The Adventures of Tom Sawyer, Complete*, Mark Twain | CHAPTER XXIX | [Project Gutenberg](https://www.gutenberg.org/ebooks/74) | none |
| `tom-sawyer-t5-014` | T5 | *The Adventures of Tom Sawyer, Complete*, Mark Twain | CHAPTER XXXI | [Project Gutenberg](https://www.gutenberg.org/ebooks/74) | none |
| `treasure-island-t5-001` | T5 | *Treasure Island*, Robert Louis Stevenson | III The Black Spot | [Project Gutenberg](https://www.gutenberg.org/ebooks/120) | restored the blind man’s source threat before the action referring to it |
| `treasure-island-t5-002` | T5 | *Treasure Island*, Robert Louis Stevenson | IV The Sea-chest | [Project Gutenberg](https://www.gutenberg.org/ebooks/120) | none |
| `treasure-island-t5-003` | T5 | *Treasure Island*, Robert Louis Stevenson | V The Last of the Blind Man | [Project Gutenberg](https://www.gutenberg.org/ebooks/120) | none |
| `treasure-island-t5-004` | T5 | *Treasure Island*, Robert Louis Stevenson | VI The Captain’s Papers | [Project Gutenberg](https://www.gutenberg.org/ebooks/120) | none |
| `treasure-island-t5-006` | T5 | *Treasure Island*, Robert Louis Stevenson | X The Voyage | [Project Gutenberg](https://www.gutenberg.org/ebooks/120) | none |
| `treasure-island-t5-007` | T5 | *Treasure Island*, Robert Louis Stevenson | X The Voyage | [Project Gutenberg](https://www.gutenberg.org/ebooks/120) | none |
| `treasure-island-t5-008` | T5 | *Treasure Island*, Robert Louis Stevenson | XII Council of War | [Project Gutenberg](https://www.gutenberg.org/ebooks/120) | restored the doctor’s and squire’s replies in the discussion of Silver |
| `treasure-island-t5-009` | T5 | *Treasure Island*, Robert Louis Stevenson | XV The Man of the Island | [Project Gutenberg](https://www.gutenberg.org/ebooks/120) | none |
| `treasure-island-t5-010` | T5 | *Treasure Island*, Robert Louis Stevenson | PART FOUR--The Stockade | [Project Gutenberg](https://www.gutenberg.org/ebooks/120) | none |
| `treasure-island-t5-011` | T5 | *Treasure Island*, Robert Louis Stevenson | PART FOUR--The Stockade | [Project Gutenberg](https://www.gutenberg.org/ebooks/120) | none |
| `treasure-island-t5-013` | T5 | *Treasure Island*, Robert Louis Stevenson | XXVII Narrative Continued by the Doctor: The Jolly-boat’s Last Trip | [Project Gutenberg](https://www.gutenberg.org/ebooks/120) | none |
| `treasure-island-t5-014` | T5 | *Treasure Island*, Robert Louis Stevenson | XX Silver’s Embassy | [Project Gutenberg](https://www.gutenberg.org/ebooks/120) | none |
| `treasure-island-t5-015` | T5 | *Treasure Island*, Robert Louis Stevenson | XXI The Attack | [Project Gutenberg](https://www.gutenberg.org/ebooks/120) | none |
| `treasure-island-t5-017` | T5 | *Treasure Island*, Robert Louis Stevenson | XXIV The Cruise of the Coracle | [Project Gutenberg](https://www.gutenberg.org/ebooks/120) | none |
| `treasure-island-t5-018` | T5 | *Treasure Island*, Robert Louis Stevenson | XXV I Strike the Jolly Roger | [Project Gutenberg](https://www.gutenberg.org/ebooks/120) | none |
| `treasure-island-t5-019` | T5 | *Treasure Island*, Robert Louis Stevenson | XXVI Israel Hands | [Project Gutenberg](https://www.gutenberg.org/ebooks/120) | none |
| `treasure-island-t5-021` | T5 | *Treasure Island*, Robert Louis Stevenson | XXVII “Pieces of Eight” | [Project Gutenberg](https://www.gutenberg.org/ebooks/120) | none |
| `treasure-island-t5-022` | T5 | *Treasure Island*, Robert Louis Stevenson | XXVIII In the Enemy’s Camp | [Project Gutenberg](https://www.gutenberg.org/ebooks/120) | none |
| `treasure-island-t5-023` | T5 | *Treasure Island*, Robert Louis Stevenson | XXX On Parole | [Project Gutenberg](https://www.gutenberg.org/ebooks/120) | none |
| `treasure-island-t5-024` | T5 | *Treasure Island*, Robert Louis Stevenson | XXXI The Treasure-hunt--Flint’s Pointer | [Project Gutenberg](https://www.gutenberg.org/ebooks/120) | none |
| `treasure-island-t5-025` | T5 | *Treasure Island*, Robert Louis Stevenson | XXXI The Treasure-hunt--Flint’s Pointer | [Project Gutenberg](https://www.gutenberg.org/ebooks/120) | none |
| `adventures-of-sherlock-holmes-t6-001` | T6 | *The Adventures of Sherlock Holmes*, Arthur Conan Doyle | II. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1661) | none |
| `adventures-of-sherlock-holmes-t6-002` | T6 | *The Adventures of Sherlock Holmes*, Arthur Conan Doyle | II. THE RED-HEADED LEAGUE | [Project Gutenberg](https://www.gutenberg.org/ebooks/1661) | none |
| `adventures-of-sherlock-holmes-t6-003` | T6 | *The Adventures of Sherlock Holmes*, Arthur Conan Doyle | “THE RED-HEADED LEAGUE IS DISSOLVED. October 9, 1890.” | [Project Gutenberg](https://www.gutenberg.org/ebooks/1661) | modern spelling: to-night → tonight |
| `adventures-of-sherlock-holmes-t6-004` | T6 | *The Adventures of Sherlock Holmes*, Arthur Conan Doyle | “THE RED-HEADED LEAGUE IS DISSOLVED. October 9, 1890.” | [Project Gutenberg](https://www.gutenberg.org/ebooks/1661) | none |
| `adventures-of-sherlock-holmes-t6-005` | T6 | *The Adventures of Sherlock Holmes*, Arthur Conan Doyle | III. A CASE OF IDENTITY | [Project Gutenberg](https://www.gutenberg.org/ebooks/1661) | none |
| `adventures-of-sherlock-holmes-t6-006` | T6 | *The Adventures of Sherlock Holmes*, Arthur Conan Doyle | III. A CASE OF IDENTITY | [Project Gutenberg](https://www.gutenberg.org/ebooks/1661) | restored source dialogue or verse omitted during extraction; no story content added |
| `adventures-of-sherlock-holmes-t6-007` | T6 | *The Adventures of Sherlock Holmes*, Arthur Conan Doyle | III. A CASE OF IDENTITY | [Project Gutenberg](https://www.gutenberg.org/ebooks/1661) | none |
| `adventures-of-sherlock-holmes-t6-008` | T6 | *The Adventures of Sherlock Holmes*, Arthur Conan Doyle | IV. THE BOSCOMBE VALLEY MYSTERY | [Project Gutenberg](https://www.gutenberg.org/ebooks/1661) | none |
| `adventures-of-sherlock-holmes-t6-009` | T6 | *The Adventures of Sherlock Holmes*, Arthur Conan Doyle | V. THE FIVE ORANGE PIPS | [Project Gutenberg](https://www.gutenberg.org/ebooks/1661) | none |
| `adventures-of-sherlock-holmes-t6-010` | T6 | *The Adventures of Sherlock Holmes*, Arthur Conan Doyle | VI. THE MAN WITH THE TWISTED LIP | [Project Gutenberg](https://www.gutenberg.org/ebooks/1661) | none |
| `adventures-of-sherlock-holmes-t6-011` | T6 | *The Adventures of Sherlock Holmes*, Arthur Conan Doyle | VI. THE MAN WITH THE TWISTED LIP | [Project Gutenberg](https://www.gutenberg.org/ebooks/1661) | none |
| `adventures-of-sherlock-holmes-t6-012` | T6 | *The Adventures of Sherlock Holmes*, Arthur Conan Doyle | VI. THE MAN WITH THE TWISTED LIP | [Project Gutenberg](https://www.gutenberg.org/ebooks/1661) | none |
| `adventures-of-sherlock-holmes-t6-013` | T6 | *The Adventures of Sherlock Holmes*, Arthur Conan Doyle | VII. THE ADVENTURE OF THE BLUE CARBUNCLE | [Project Gutenberg](https://www.gutenberg.org/ebooks/1661) | modern spelling: any one → anyone; restored source dialogue or verse omitted during extraction; no story content added; rejoined a sentence incorrectly split at the initials H. B. |
| `adventures-of-sherlock-holmes-t6-014` | T6 | *The Adventures of Sherlock Holmes*, Arthur Conan Doyle | VII. THE ADVENTURE OF THE BLUE CARBUNCLE | [Project Gutenberg](https://www.gutenberg.org/ebooks/1661) | none |
| `adventures-of-sherlock-holmes-t6-015` | T6 | *The Adventures of Sherlock Holmes*, Arthur Conan Doyle | VII. THE ADVENTURE OF THE BLUE CARBUNCLE | [Project Gutenberg](https://www.gutenberg.org/ebooks/1661) | none |
| `adventures-of-sherlock-holmes-t6-016` | T6 | *The Adventures of Sherlock Holmes*, Arthur Conan Doyle | VIII. THE ADVENTURE OF THE SPECKLED BAND | [Project Gutenberg](https://www.gutenberg.org/ebooks/1661) | none |
| `adventures-of-sherlock-holmes-t6-017` | T6 | *The Adventures of Sherlock Holmes*, Arthur Conan Doyle | VIII. THE ADVENTURE OF THE SPECKLED BAND | [Project Gutenberg](https://www.gutenberg.org/ebooks/1661) | none |
| `adventures-of-sherlock-holmes-t6-018` | T6 | *The Adventures of Sherlock Holmes*, Arthur Conan Doyle | VIII. THE ADVENTURE OF THE SPECKLED BAND | [Project Gutenberg](https://www.gutenberg.org/ebooks/1661) | none |
| `adventures-of-sherlock-holmes-t6-019` | T6 | *The Adventures of Sherlock Holmes*, Arthur Conan Doyle | IX. THE ADVENTURE OF THE ENGINEER’S THUMB | [Project Gutenberg](https://www.gutenberg.org/ebooks/1661) | none |
| `adventures-of-sherlock-holmes-t6-020` | T6 | *The Adventures of Sherlock Holmes*, Arthur Conan Doyle | “‘ROBERT ST. SIMON.’ | [Project Gutenberg](https://www.gutenberg.org/ebooks/1661) | none |
| `adventures-of-sherlock-holmes-t6-021` | T6 | *The Adventures of Sherlock Holmes*, Arthur Conan Doyle | XI. THE ADVENTURE OF THE BERYL CORONET | [Project Gutenberg](https://www.gutenberg.org/ebooks/1661) | none |
| `adventures-of-sherlock-holmes-t6-022` | T6 | *The Adventures of Sherlock Holmes*, Arthur Conan Doyle | XI. THE ADVENTURE OF THE BERYL CORONET | [Project Gutenberg](https://www.gutenberg.org/ebooks/1661) | none |
| `adventures-of-sherlock-holmes-t6-023` | T6 | *The Adventures of Sherlock Holmes*, Arthur Conan Doyle | XI. THE ADVENTURE OF THE BERYL CORONET | [Project Gutenberg](https://www.gutenberg.org/ebooks/1661) | none |
| `adventures-of-sherlock-holmes-t6-024` | T6 | *The Adventures of Sherlock Holmes*, Arthur Conan Doyle | “VIOLET HUNTER.” | [Project Gutenberg](https://www.gutenberg.org/ebooks/1661) | none |
| `adventures-of-sherlock-holmes-t6-025` | T6 | *The Adventures of Sherlock Holmes*, Arthur Conan Doyle | “HUNTER.” | [Project Gutenberg](https://www.gutenberg.org/ebooks/1661) | none |
| `autobiography-of-benjamin-franklin-t6-001` | T6 | *Autobiography of Benjamin Franklin*, Benjamin Franklin | INTRODUCTION | [Project Gutenberg](https://www.gutenberg.org/ebooks/20203) | none |
| `autobiography-of-benjamin-franklin-t6-002` | T6 | *Autobiography of Benjamin Franklin*, Benjamin Franklin | INTRODUCTION | [Project Gutenberg](https://www.gutenberg.org/ebooks/20203) | removed a bracketed note or footnote marker |
| `autobiography-of-benjamin-franklin-t6-003` | T6 | *Autobiography of Benjamin Franklin*, Benjamin Franklin | ANCESTRY AND EARLY YOUTH IN BOSTON | [Project Gutenberg](https://www.gutenberg.org/ebooks/20203) | removed a bracketed note or footnote marker; omitted a dangling reference to a poem outside this excerpt |
| `autobiography-of-benjamin-franklin-t6-004` | T6 | *Autobiography of Benjamin Franklin*, Benjamin Franklin | FIRST VISIT TO BOSTON | [Project Gutenberg](https://www.gutenberg.org/ebooks/20203) | removed a bracketed note or footnote marker; removed two editorial notes from the narrative and rejoined the sentence split at br. |
| `autobiography-of-benjamin-franklin-t6-005` | T6 | *Autobiography of Benjamin Franklin*, Benjamin Franklin | FIRST VISIT TO BOSTON | [Project Gutenberg](https://www.gutenberg.org/ebooks/20203) | none |
| `autobiography-of-benjamin-franklin-t6-006` | T6 | *Autobiography of Benjamin Franklin*, Benjamin Franklin | EARLY FRIENDS IN PHILADELPHIA | [Project Gutenberg](https://www.gutenberg.org/ebooks/20203) | none |
| `autobiography-of-benjamin-franklin-t6-007` | T6 | *Autobiography of Benjamin Franklin*, Benjamin Franklin | FIRST VISIT TO LONDON | [Project Gutenberg](https://www.gutenberg.org/ebooks/20203) | none |
| `autobiography-of-benjamin-franklin-t6-008` | T6 | *Autobiography of Benjamin Franklin*, Benjamin Franklin | BEGINNING BUSINESS IN PHILADELPHIA | [Project Gutenberg](https://www.gutenberg.org/ebooks/20203) | removed a bracketed note or footnote marker; removed an editorial marginal note from the narrative |
| `autobiography-of-benjamin-franklin-t6-009` | T6 | *Autobiography of Benjamin Franklin*, Benjamin Franklin | ALBANY PLAN OF UNION | [Project Gutenberg](https://www.gutenberg.org/ebooks/20203) | none |
| `autobiography-of-benjamin-franklin-t6-010` | T6 | *Autobiography of Benjamin Franklin*, Benjamin Franklin | FRANKLIN'S DEFENSE OF THE FRONTIER | [Project Gutenberg](https://www.gutenberg.org/ebooks/20203) | none |
| `call-of-the-wild-t6-001` | T6 | *The call of the wild*, Jack London | Chapter I. Into the Primitive | [Project Gutenberg](https://www.gutenberg.org/ebooks/215) | none |
| `call-of-the-wild-t6-003` | T6 | *The call of the wild*, Jack London | Chapter I. Into the Primitive | [Project Gutenberg](https://www.gutenberg.org/ebooks/215) | none |
| `call-of-the-wild-t6-004` | T6 | *The call of the wild*, Jack London | Chapter II. The Law of Club and Fang | [Project Gutenberg](https://www.gutenberg.org/ebooks/215) | none |
| `call-of-the-wild-t6-005` | T6 | *The call of the wild*, Jack London | Chapter II. The Law of Club and Fang | [Project Gutenberg](https://www.gutenberg.org/ebooks/215) | none |
| `call-of-the-wild-t6-006` | T6 | *The call of the wild*, Jack London | Chapter II. The Law of Club and Fang | [Project Gutenberg](https://www.gutenberg.org/ebooks/215) | none |
| `call-of-the-wild-t6-007` | T6 | *The call of the wild*, Jack London | Chapter III. The Dominant Primordial Beast | [Project Gutenberg](https://www.gutenberg.org/ebooks/215) | none |
| `call-of-the-wild-t6-008` | T6 | *The call of the wild*, Jack London | Chapter III. The Dominant Primordial Beast | [Project Gutenberg](https://www.gutenberg.org/ebooks/215) | none |
| `call-of-the-wild-t6-009` | T6 | *The call of the wild*, Jack London | Chapter III. The Dominant Primordial Beast | [Project Gutenberg](https://www.gutenberg.org/ebooks/215) | none |
| `call-of-the-wild-t6-010` | T6 | *The call of the wild*, Jack London | Chapter III. The Dominant Primordial Beast | [Project Gutenberg](https://www.gutenberg.org/ebooks/215) | none |
| `call-of-the-wild-t6-011` | T6 | *The call of the wild*, Jack London | Chapter V. The Toil of Trace and Trail | [Project Gutenberg](https://www.gutenberg.org/ebooks/215) | none |
| `call-of-the-wild-t6-012` | T6 | *The call of the wild*, Jack London | Chapter V. The Toil of Trace and Trail | [Project Gutenberg](https://www.gutenberg.org/ebooks/215) | none |
| `call-of-the-wild-t6-013` | T6 | *The call of the wild*, Jack London | Chapter V. The Toil of Trace and Trail | [Project Gutenberg](https://www.gutenberg.org/ebooks/215) | none |
| `call-of-the-wild-t6-014` | T6 | *The call of the wild*, Jack London | Chapter VI. For the Love of a Man | [Project Gutenberg](https://www.gutenberg.org/ebooks/215) | none |
| `call-of-the-wild-t6-015` | T6 | *The call of the wild*, Jack London | Chapter VI. For the Love of a Man | [Project Gutenberg](https://www.gutenberg.org/ebooks/215) | none |
| `call-of-the-wild-t6-016` | T6 | *The call of the wild*, Jack London | Chapter VI. For the Love of a Man | [Project Gutenberg](https://www.gutenberg.org/ebooks/215) | none |
| `call-of-the-wild-t6-017` | T6 | *The call of the wild*, Jack London | Chapter VI. For the Love of a Man | [Project Gutenberg](https://www.gutenberg.org/ebooks/215) | none |
| `call-of-the-wild-t6-018` | T6 | *The call of the wild*, Jack London | “Now, MUSH!” | [Project Gutenberg](https://www.gutenberg.org/ebooks/215) | none |
| `call-of-the-wild-t6-019` | T6 | *The call of the wild*, Jack London | Chapter VII. The Sounding of the Call | [Project Gutenberg](https://www.gutenberg.org/ebooks/215) | none |
| `call-of-the-wild-t6-020` | T6 | *The call of the wild*, Jack London | Chapter VII. The Sounding of the Call | [Project Gutenberg](https://www.gutenberg.org/ebooks/215) | none |
| `call-of-the-wild-t6-021` | T6 | *The call of the wild*, Jack London | Chapter VII. The Sounding of the Call | [Project Gutenberg](https://www.gutenberg.org/ebooks/215) | none |
| `call-of-the-wild-t6-022` | T6 | *The call of the wild*, Jack London | Chapter VII. The Sounding of the Call | [Project Gutenberg](https://www.gutenberg.org/ebooks/215) | none |
| `call-of-the-wild-t6-023` | T6 | *The call of the wild*, Jack London | Chapter VII. The Sounding of the Call | [Project Gutenberg](https://www.gutenberg.org/ebooks/215) | none |
| `call-of-the-wild-t6-024` | T6 | *The call of the wild*, Jack London | Chapter VII. The Sounding of the Call | [Project Gutenberg](https://www.gutenberg.org/ebooks/215) | none |
| `call-of-the-wild-t6-025` | T6 | *The call of the wild*, Jack London | Chapter VII. The Sounding of the Call | [Project Gutenberg](https://www.gutenberg.org/ebooks/215) | none |
| `chemical-history-of-a-candle-t6-001` | T6 | *The Chemical History of a Candle*, Michael Faraday | A CANDLE: BRIGHTNESS OF THE FLAME—AIR NECESSARY FOR COMBUSTION—PRODUCTION OF WAT | [Project Gutenberg](https://www.gutenberg.org/ebooks/14474) | corrected a sentence-breaking period after the dependent clause when we next meet |
| `chemical-history-of-a-candle-t6-002` | T6 | *The Chemical History of a Candle*, Michael Faraday | PRODUCTS: WATER FROM THE COMBUSTION—NATURE OF WATER—A COMPOUND—HYDROGEN. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14474) | removed a bracketed note or footnote marker; removed the broken Greek footnote fragment |
| `chemical-history-of-a-candle-t6-003` | T6 | *The Chemical History of a Candle*, Michael Faraday | PRODUCTS: WATER FROM THE COMBUSTION—NATURE OF WATER—A COMPOUND—HYDROGEN. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14474) | none |
| `chemical-history-of-a-candle-t6-004` | T6 | *The Chemical History of a Candle*, Michael Faraday | HYDROGEN IN THE CANDLE—BURNS INTO WATER—THE OTHER PART OF WATER—OXYGEN. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14474) | corrected the unit typo cubit foot to cubic foot |
| `chemical-history-of-a-candle-t6-005` | T6 | *The Chemical History of a Candle*, Michael Faraday | OXYGEN PRESENT IN THE AIR—NATURE OF THE ATMOSPHERE—ITS PROPERTIES—OTHER PRODUCTS | [Project Gutenberg](https://www.gutenberg.org/ebooks/14474) | none |
| `chemical-history-of-a-candle-t6-006` | T6 | *The Chemical History of a Candle*, Michael Faraday | OXYGEN PRESENT IN THE AIR—NATURE OF THE ATMOSPHERE—ITS PROPERTIES—OTHER PRODUCTS | [Project Gutenberg](https://www.gutenberg.org/ebooks/14474) | restored missing punctuation between two sentences |
| `chemical-history-of-a-candle-t6-007` | T6 | *The Chemical History of a Candle*, Michael Faraday | CARBON OR CHARCOAL—COAL-GAS—RESPIRATION AND ITS ANALOGY TO THE BURNING OF A CAND | [Project Gutenberg](https://www.gutenberg.org/ebooks/14474) | none |
| `chemical-history-of-a-candle-t6-008` | T6 | *The Chemical History of a Candle*, Michael Faraday | CARBON OR CHARCOAL—COAL-GAS—RESPIRATION AND ITS ANALOGY TO THE BURNING OF A CAND | [Project Gutenberg](https://www.gutenberg.org/ebooks/14474) | none |
| `chemical-history-of-a-candle-t6-009` | T6 | *The Chemical History of a Candle*, Michael Faraday | CARBON OR CHARCOAL—COAL-GAS—RESPIRATION AND ITS ANALOGY TO THE BURNING OF A CAND | [Project Gutenberg](https://www.gutenberg.org/ebooks/14474) | restored the missing of in carbonate of lime |
| `chemical-history-of-a-candle-t6-010` | T6 | *The Chemical History of a Candle*, Michael Faraday | CARBON OR CHARCOAL—COAL-GAS—RESPIRATION AND ITS ANALOGY TO THE BURNING OF A CAND | [Project Gutenberg](https://www.gutenberg.org/ebooks/14474) | restored the missing in in the description of a flame burning in air |
| `chemical-history-of-a-candle-t6-011` | T6 | *The Chemical History of a Candle*, Michael Faraday | CARBON OR CHARCOAL—COAL-GAS—RESPIRATION AND ITS ANALOGY TO THE BURNING OF A CAND | [Project Gutenberg](https://www.gutenberg.org/ebooks/14474) | none |
| `chemical-history-of-a-candle-t6-012` | T6 | *The Chemical History of a Candle*, Michael Faraday | SUGAR. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14474) | omitted the erroneous tons equivalence accompanying the unchanged pounds figure |
| `chemical-history-of-a-candle-t6-013` | T6 | *The Chemical History of a Candle*, Michael Faraday | LECTURE ON PLATINUM. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14474) | none |
| `christmas-carol-t6-001` | T6 | *A Christmas Carol in Prose; Being a Ghost Story of Christmas*, Charles Dickens | STAVE I: MARLEY'S GHOST | [Project Gutenberg](https://www.gutenberg.org/ebooks/46) | restored source dialogue or verse omitted during extraction; no story content added |
| `christmas-carol-t6-003` | T6 | *A Christmas Carol in Prose; Being a Ghost Story of Christmas*, Charles Dickens | STAVE I: MARLEY'S GHOST | [Project Gutenberg](https://www.gutenberg.org/ebooks/46) | restored source dialogue or verse omitted during extraction; no story content added |
| `christmas-carol-t6-004` | T6 | *A Christmas Carol in Prose; Being a Ghost Story of Christmas*, Charles Dickens | STAVE I: MARLEY'S GHOST | [Project Gutenberg](https://www.gutenberg.org/ebooks/46) | restored source dialogue or verse omitted during extraction; no story content added |
| `christmas-carol-t6-005` | T6 | *A Christmas Carol in Prose; Being a Ghost Story of Christmas*, Charles Dickens | STAVE II: THE FIRST OF THE THREE SPIRITS | [Project Gutenberg](https://www.gutenberg.org/ebooks/46) | restored source dialogue or verse omitted during extraction; no story content added |
| `christmas-carol-t6-006` | T6 | *A Christmas Carol in Prose; Being a Ghost Story of Christmas*, Charles Dickens | STAVE II: THE FIRST OF THE THREE SPIRITS | [Project Gutenberg](https://www.gutenberg.org/ebooks/46) | none |
| `christmas-carol-t6-007` | T6 | *A Christmas Carol in Prose; Being a Ghost Story of Christmas*, Charles Dickens | STAVE II: THE FIRST OF THE THREE SPIRITS | [Project Gutenberg](https://www.gutenberg.org/ebooks/46) | restored source dialogue or verse omitted during extraction; no story content added |
| `christmas-carol-t6-008` | T6 | *A Christmas Carol in Prose; Being a Ghost Story of Christmas*, Charles Dickens | STAVE III: THE SECOND OF THE THREE SPIRITS | [Project Gutenberg](https://www.gutenberg.org/ebooks/46) | none |
| `christmas-carol-t6-009` | T6 | *A Christmas Carol in Prose; Being a Ghost Story of Christmas*, Charles Dickens | STAVE IV: THE LAST OF THE SPIRITS | [Project Gutenberg](https://www.gutenberg.org/ebooks/46) | restored source dialogue or verse omitted during extraction; no story content added |
| `christmas-carol-t6-010` | T6 | *A Christmas Carol in Prose; Being a Ghost Story of Christmas*, Charles Dickens | STAVE IV: THE LAST OF THE SPIRITS | [Project Gutenberg](https://www.gutenberg.org/ebooks/46) | modern spelling: any one → anyone; restored source dialogue or verse omitted during extraction; no story content added |
| `christmas-carol-t6-011` | T6 | *A Christmas Carol in Prose; Being a Ghost Story of Christmas*, Charles Dickens | STAVE IV: THE LAST OF THE SPIRITS | [Project Gutenberg](https://www.gutenberg.org/ebooks/46) | modern spelling: every one → everyone; restored source dialogue or verse omitted during extraction; no story content added |
| `frankenstein-t6-001` | T6 | *Frankenstein; or, The modern Prometheus*, Mary Wollstonecraft Shelley | R.W. | [Project Gutenberg](https://www.gutenberg.org/ebooks/84) | none |
| `frankenstein-t6-002` | T6 | *Frankenstein; or, The modern Prometheus*, Mary Wollstonecraft Shelley | R.W. | [Project Gutenberg](https://www.gutenberg.org/ebooks/84) | none |
| `frankenstein-t6-003` | T6 | *Frankenstein; or, The modern Prometheus*, Mary Wollstonecraft Shelley | Chapter 2 | [Project Gutenberg](https://www.gutenberg.org/ebooks/84) | none |
| `frankenstein-t6-004` | T6 | *Frankenstein; or, The modern Prometheus*, Mary Wollstonecraft Shelley | Chapter 3 | [Project Gutenberg](https://www.gutenberg.org/ebooks/84) | none |
| `frankenstein-t6-005` | T6 | *Frankenstein; or, The modern Prometheus*, Mary Wollstonecraft Shelley | Chapter 5 | [Project Gutenberg](https://www.gutenberg.org/ebooks/84) | none |
| `frankenstein-t6-006` | T6 | *Frankenstein; or, The modern Prometheus*, Mary Wollstonecraft Shelley | Chapter 7 | [Project Gutenberg](https://www.gutenberg.org/ebooks/84) | none |
| `frankenstein-t6-007` | T6 | *Frankenstein; or, The modern Prometheus*, Mary Wollstonecraft Shelley | Chapter 7 | [Project Gutenberg](https://www.gutenberg.org/ebooks/84) | none |
| `frankenstein-t6-008` | T6 | *Frankenstein; or, The modern Prometheus*, Mary Wollstonecraft Shelley | Chapter 7 | [Project Gutenberg](https://www.gutenberg.org/ebooks/84) | none |
| `frankenstein-t6-009` | T6 | *Frankenstein; or, The modern Prometheus*, Mary Wollstonecraft Shelley | Chapter 8 | [Project Gutenberg](https://www.gutenberg.org/ebooks/84) | none |
| `frankenstein-t6-010` | T6 | *Frankenstein; or, The modern Prometheus*, Mary Wollstonecraft Shelley | Chapter 9 | [Project Gutenberg](https://www.gutenberg.org/ebooks/84) | none |
| `frankenstein-t6-011` | T6 | *Frankenstein; or, The modern Prometheus*, Mary Wollstonecraft Shelley | Chapter 10 | [Project Gutenberg](https://www.gutenberg.org/ebooks/84) | none |
| `frankenstein-t6-012` | T6 | *Frankenstein; or, The modern Prometheus*, Mary Wollstonecraft Shelley | Chapter 12 | [Project Gutenberg](https://www.gutenberg.org/ebooks/84) | none |
| `frankenstein-t6-013` | T6 | *Frankenstein; or, The modern Prometheus*, Mary Wollstonecraft Shelley | Chapter 15 | [Project Gutenberg](https://www.gutenberg.org/ebooks/84) | restored source dialogue or verse omitted during extraction; no story content added |
| `frankenstein-t6-014` | T6 | *Frankenstein; or, The modern Prometheus*, Mary Wollstonecraft Shelley | Chapter 17 | [Project Gutenberg](https://www.gutenberg.org/ebooks/84) | none |
| `frankenstein-t6-015` | T6 | *Frankenstein; or, The modern Prometheus*, Mary Wollstonecraft Shelley | I trembled violently at his exordium, and my father continued— | [Project Gutenberg](https://www.gutenberg.org/ebooks/84) | none |
| `frankenstein-t6-016` | T6 | *Frankenstein; or, The modern Prometheus*, Mary Wollstonecraft Shelley | Chapter 19 | [Project Gutenberg](https://www.gutenberg.org/ebooks/84) | none |
| `frankenstein-t6-017` | T6 | *Frankenstein; or, The modern Prometheus*, Mary Wollstonecraft Shelley | Chapter 19 | [Project Gutenberg](https://www.gutenberg.org/ebooks/84) | none |
| `frankenstein-t6-018` | T6 | *Frankenstein; or, The modern Prometheus*, Mary Wollstonecraft Shelley | Chapter 20 | [Project Gutenberg](https://www.gutenberg.org/ebooks/84) | none |
| `frankenstein-t6-019` | T6 | *Frankenstein; or, The modern Prometheus*, Mary Wollstonecraft Shelley | Chapter 21 | [Project Gutenberg](https://www.gutenberg.org/ebooks/84) | none |
| `frankenstein-t6-020` | T6 | *Frankenstein; or, The modern Prometheus*, Mary Wollstonecraft Shelley | Chapter 21 | [Project Gutenberg](https://www.gutenberg.org/ebooks/84) | none |
| `frankenstein-t6-021` | T6 | *Frankenstein; or, The modern Prometheus*, Mary Wollstonecraft Shelley | Chapter 22 | [Project Gutenberg](https://www.gutenberg.org/ebooks/84) | none |
| `frankenstein-t6-023` | T6 | *Frankenstein; or, The modern Prometheus*, Mary Wollstonecraft Shelley | Chapter 24 | [Project Gutenberg](https://www.gutenberg.org/ebooks/84) | none |
| `frankenstein-t6-024` | T6 | *Frankenstein; or, The modern Prometheus*, Mary Wollstonecraft Shelley | Chapter 24 | [Project Gutenberg](https://www.gutenberg.org/ebooks/84) | none |
| `frankenstein-t6-025` | T6 | *Frankenstein; or, The modern Prometheus*, Mary Wollstonecraft Shelley | Chapter 24 | [Project Gutenberg](https://www.gutenberg.org/ebooks/84) | none |
| `jekyll-and-hyde-t6-001` | T6 | *The strange case of Dr. Jekyll and Mr. Hyde*, Robert Louis Stevenson | SEARCH FOR MR. HYDE | [Project Gutenberg](https://www.gutenberg.org/ebooks/43) | none |
| `jekyll-and-hyde-t6-002` | T6 | *The strange case of Dr. Jekyll and Mr. Hyde*, Robert Louis Stevenson | SEARCH FOR MR. HYDE | [Project Gutenberg](https://www.gutenberg.org/ebooks/43) | none |
| `jekyll-and-hyde-t6-003` | T6 | *The strange case of Dr. Jekyll and Mr. Hyde*, Robert Louis Stevenson | THE CAREW MURDER CASE | [Project Gutenberg](https://www.gutenberg.org/ebooks/43) | none |
| `jekyll-and-hyde-t6-004` | T6 | *The strange case of Dr. Jekyll and Mr. Hyde*, Robert Louis Stevenson | INCIDENT OF THE LETTER | [Project Gutenberg](https://www.gutenberg.org/ebooks/43) | modern spelling: to-day → today |
| `jekyll-and-hyde-t6-005` | T6 | *The strange case of Dr. Jekyll and Mr. Hyde*, Robert Louis Stevenson | INCIDENT OF THE LETTER | [Project Gutenberg](https://www.gutenberg.org/ebooks/43) | none |
| `jekyll-and-hyde-t6-006` | T6 | *The strange case of Dr. Jekyll and Mr. Hyde*, Robert Louis Stevenson | THE LAST NIGHT | [Project Gutenberg](https://www.gutenberg.org/ebooks/43) | none |
| `jekyll-and-hyde-t6-007` | T6 | *The strange case of Dr. Jekyll and Mr. Hyde*, Robert Louis Stevenson | THE LAST NIGHT | [Project Gutenberg](https://www.gutenberg.org/ebooks/43) | none |
| `jekyll-and-hyde-t6-008` | T6 | *The strange case of Dr. Jekyll and Mr. Hyde*, Robert Louis Stevenson | THE LAST NIGHT | [Project Gutenberg](https://www.gutenberg.org/ebooks/43) | restored source dialogue or verse omitted during extraction; no story content added |
| `jekyll-and-hyde-t6-009` | T6 | *The strange case of Dr. Jekyll and Mr. Hyde*, Robert Louis Stevenson | THE LAST NIGHT | [Project Gutenberg](https://www.gutenberg.org/ebooks/43) | none |
| `jekyll-and-hyde-t6-010` | T6 | *The strange case of Dr. Jekyll and Mr. Hyde*, Robert Louis Stevenson | “H.J. | [Project Gutenberg](https://www.gutenberg.org/ebooks/43) | modern spelling: to-morrow → tomorrow |
| `jekyll-and-hyde-t6-011` | T6 | *The strange case of Dr. Jekyll and Mr. Hyde*, Robert Louis Stevenson | HENRY JEKYLL’S FULL STATEMENT OF THE CASE | [Project Gutenberg](https://www.gutenberg.org/ebooks/43) | none |
| `jekyll-and-hyde-t6-012` | T6 | *The strange case of Dr. Jekyll and Mr. Hyde*, Robert Louis Stevenson | HENRY JEKYLL’S FULL STATEMENT OF THE CASE | [Project Gutenberg](https://www.gutenberg.org/ebooks/43) | none |
| `narrative-of-frederick-douglass-t6-001` | T6 | *Narrative of the Life of Frederick Douglass, an American Slave*, Frederick Douglass | LETTER FROM WENDELL PHILLIPS, ESQ. | [Project Gutenberg](https://www.gutenberg.org/ebooks/23) | none |
| `narrative-of-frederick-douglass-t6-002` | T6 | *Narrative of the Life of Frederick Douglass, an American Slave*, Frederick Douglass | LETTER FROM WENDELL PHILLIPS, ESQ. | [Project Gutenberg](https://www.gutenberg.org/ebooks/23) | rejoined a sentence incorrectly split at the abbreviation MS. |
| `narrative-of-frederick-douglass-t6-003` | T6 | *Narrative of the Life of Frederick Douglass, an American Slave*, Frederick Douglass | CHAPTER I | [Project Gutenberg](https://www.gutenberg.org/ebooks/23) | none |
| `narrative-of-frederick-douglass-t6-004` | T6 | *Narrative of the Life of Frederick Douglass, an American Slave*, Frederick Douglass | CHAPTER I | [Project Gutenberg](https://www.gutenberg.org/ebooks/23) | none |
| `narrative-of-frederick-douglass-t6-005` | T6 | *Narrative of the Life of Frederick Douglass, an American Slave*, Frederick Douglass | CHAPTER II | [Project Gutenberg](https://www.gutenberg.org/ebooks/23) | none |
| `narrative-of-frederick-douglass-t6-006` | T6 | *Narrative of the Life of Frederick Douglass, an American Slave*, Frederick Douglass | CHAPTER II | [Project Gutenberg](https://www.gutenberg.org/ebooks/23) | restored source dialogue or verse omitted during extraction; no story content added |
| `narrative-of-frederick-douglass-t6-007` | T6 | *Narrative of the Life of Frederick Douglass, an American Slave*, Frederick Douglass | CHAPTER III | [Project Gutenberg](https://www.gutenberg.org/ebooks/23) | none |
| `narrative-of-frederick-douglass-t6-008` | T6 | *Narrative of the Life of Frederick Douglass, an American Slave*, Frederick Douglass | CHAPTER III | [Project Gutenberg](https://www.gutenberg.org/ebooks/23) | none |
| `narrative-of-frederick-douglass-t6-010` | T6 | *Narrative of the Life of Frederick Douglass, an American Slave*, Frederick Douglass | CHAPTER V | [Project Gutenberg](https://www.gutenberg.org/ebooks/23) | none |
| `narrative-of-frederick-douglass-t6-011` | T6 | *Narrative of the Life of Frederick Douglass, an American Slave*, Frederick Douglass | CHAPTER VI | [Project Gutenberg](https://www.gutenberg.org/ebooks/23) | none |
| `narrative-of-frederick-douglass-t6-012` | T6 | *Narrative of the Life of Frederick Douglass, an American Slave*, Frederick Douglass | CHAPTER VII | [Project Gutenberg](https://www.gutenberg.org/ebooks/23) | modern spelling: any one → anyone |
| `narrative-of-frederick-douglass-t6-013` | T6 | *Narrative of the Life of Frederick Douglass, an American Slave*, Frederick Douglass | CHAPTER VII | [Project Gutenberg](https://www.gutenberg.org/ebooks/23) | none |
| `narrative-of-frederick-douglass-t6-014` | T6 | *Narrative of the Life of Frederick Douglass, an American Slave*, Frederick Douglass | CHAPTER VII | [Project Gutenberg](https://www.gutenberg.org/ebooks/23) | modern spelling: any one → anyone |
| `narrative-of-frederick-douglass-t6-015` | T6 | *Narrative of the Life of Frederick Douglass, an American Slave*, Frederick Douglass | CHAPTER VIII | [Project Gutenberg](https://www.gutenberg.org/ebooks/23) | none |
| `narrative-of-frederick-douglass-t6-016` | T6 | *Narrative of the Life of Frederick Douglass, an American Slave*, Frederick Douglass | CHAPTER X | [Project Gutenberg](https://www.gutenberg.org/ebooks/23) | modern spelling: any one → anyone; reverted a meaning-changing spelling modernization: anyone time to any one time |
| `narrative-of-frederick-douglass-t6-017` | T6 | *Narrative of the Life of Frederick Douglass, an American Slave*, Frederick Douglass | CHAPTER X | [Project Gutenberg](https://www.gutenberg.org/ebooks/23) | none |
| `narrative-of-frederick-douglass-t6-018` | T6 | *Narrative of the Life of Frederick Douglass, an American Slave*, Frederick Douglass | CHAPTER X | [Project Gutenberg](https://www.gutenberg.org/ebooks/23) | modern spelling: to-day → today |
| `narrative-of-frederick-douglass-t6-019` | T6 | *Narrative of the Life of Frederick Douglass, an American Slave*, Frederick Douglass | CHAPTER X | [Project Gutenberg](https://www.gutenberg.org/ebooks/23) | none |
| `narrative-of-frederick-douglass-t6-020` | T6 | *Narrative of the Life of Frederick Douglass, an American Slave*, Frederick Douglass | CHAPTER X | [Project Gutenberg](https://www.gutenberg.org/ebooks/23) | none |
| `narrative-of-frederick-douglass-t6-021` | T6 | *Narrative of the Life of Frederick Douglass, an American Slave*, Frederick Douglass | CHAPTER XI | [Project Gutenberg](https://www.gutenberg.org/ebooks/23) | none |
| `narrative-of-frederick-douglass-t6-022` | T6 | *Narrative of the Life of Frederick Douglass, an American Slave*, Frederick Douglass | CHAPTER XI | [Project Gutenberg](https://www.gutenberg.org/ebooks/23) | none |
| `narrative-of-frederick-douglass-t6-023` | T6 | *Narrative of the Life of Frederick Douglass, an American Slave*, Frederick Douglass | “JAMES W. C. PENNINGTON “New York, Sept. 15, 1838” | [Project Gutenberg](https://www.gutenberg.org/ebooks/23) | modern spelling: any one → anyone |
| `narrative-of-frederick-douglass-t6-024` | T6 | *Narrative of the Life of Frederick Douglass, an American Slave*, Frederick Douglass | “JAMES W. C. PENNINGTON “New York, Sept. 15, 1838” | [Project Gutenberg](https://www.gutenberg.org/ebooks/23) | none |
| `narrative-of-frederick-douglass-t6-025` | T6 | *Narrative of the Life of Frederick Douglass, an American Slave*, Frederick Douglass | “JAMES W. C. PENNINGTON “New York, Sept. 15, 1838” | [Project Gutenberg](https://www.gutenberg.org/ebooks/23) | removed a bracketed note or footnote marker |
| `red-badge-of-courage-t6-001` | T6 | *The Red Badge of Courage: An Episode of the American Civil War*, Stephen Crane | CHAPTER I. CHAPTER II. CHAPTER III. CHAPTER IV. CHAPTER V. CHAPTER VI. CHAPTER V | [Project Gutenberg](https://www.gutenberg.org/ebooks/73) | none |
| `red-badge-of-courage-t6-002` | T6 | *The Red Badge of Courage: An Episode of the American Civil War*, Stephen Crane | CHAPTER I. CHAPTER II. CHAPTER III. CHAPTER IV. CHAPTER V. CHAPTER VI. CHAPTER V | [Project Gutenberg](https://www.gutenberg.org/ebooks/73) | none |
| `red-badge-of-courage-t6-003` | T6 | *The Red Badge of Courage: An Episode of the American Civil War*, Stephen Crane | CHAPTER I. CHAPTER II. CHAPTER III. CHAPTER IV. CHAPTER V. CHAPTER VI. CHAPTER V | [Project Gutenberg](https://www.gutenberg.org/ebooks/73) | none |
| `red-badge-of-courage-t6-004` | T6 | *The Red Badge of Courage: An Episode of the American Civil War*, Stephen Crane | CHAPTER I. CHAPTER II. CHAPTER III. CHAPTER IV. CHAPTER V. CHAPTER VI. CHAPTER V | [Project Gutenberg](https://www.gutenberg.org/ebooks/73) | none |
| `red-badge-of-courage-t6-005` | T6 | *The Red Badge of Courage: An Episode of the American Civil War*, Stephen Crane | CHAPTER I. CHAPTER II. CHAPTER III. CHAPTER IV. CHAPTER V. CHAPTER VI. CHAPTER V | [Project Gutenberg](https://www.gutenberg.org/ebooks/73) | none |
| `red-badge-of-courage-t6-006` | T6 | *The Red Badge of Courage: An Episode of the American Civil War*, Stephen Crane | CHAPTER I. CHAPTER II. CHAPTER III. CHAPTER IV. CHAPTER V. CHAPTER VI. CHAPTER V | [Project Gutenberg](https://www.gutenberg.org/ebooks/73) | none |
| `red-badge-of-courage-t6-007` | T6 | *The Red Badge of Courage: An Episode of the American Civil War*, Stephen Crane | CHAPTER I. CHAPTER II. CHAPTER III. CHAPTER IV. CHAPTER V. CHAPTER VI. CHAPTER V | [Project Gutenberg](https://www.gutenberg.org/ebooks/73) | none |
| `red-badge-of-courage-t6-008` | T6 | *The Red Badge of Courage: An Episode of the American Civil War*, Stephen Crane | CHAPTER I. CHAPTER II. CHAPTER III. CHAPTER IV. CHAPTER V. CHAPTER VI. CHAPTER V | [Project Gutenberg](https://www.gutenberg.org/ebooks/73) | omitted the opening sentence whose this refers to speech outside the excerpt |
| `red-badge-of-courage-t6-009` | T6 | *The Red Badge of Courage: An Episode of the American Civil War*, Stephen Crane | CHAPTER I. CHAPTER II. CHAPTER III. CHAPTER IV. CHAPTER V. CHAPTER VI. CHAPTER V | [Project Gutenberg](https://www.gutenberg.org/ebooks/73) | none |
| `red-badge-of-courage-t6-010` | T6 | *The Red Badge of Courage: An Episode of the American Civil War*, Stephen Crane | CHAPTER I. CHAPTER II. CHAPTER III. CHAPTER IV. CHAPTER V. CHAPTER VI. CHAPTER V | [Project Gutenberg](https://www.gutenberg.org/ebooks/73) | none |
| `red-badge-of-courage-t6-011` | T6 | *The Red Badge of Courage: An Episode of the American Civil War*, Stephen Crane | CHAPTER I. CHAPTER II. CHAPTER III. CHAPTER IV. CHAPTER V. CHAPTER VI. CHAPTER V | [Project Gutenberg](https://www.gutenberg.org/ebooks/73) | none |
| `red-badge-of-courage-t6-012` | T6 | *The Red Badge of Courage: An Episode of the American Civil War*, Stephen Crane | CHAPTER I. CHAPTER II. CHAPTER III. CHAPTER IV. CHAPTER V. CHAPTER VI. CHAPTER V | [Project Gutenberg](https://www.gutenberg.org/ebooks/73) | none |
| `red-badge-of-courage-t6-013` | T6 | *The Red Badge of Courage: An Episode of the American Civil War*, Stephen Crane | CHAPTER I. CHAPTER II. CHAPTER III. CHAPTER IV. CHAPTER V. CHAPTER VI. CHAPTER V | [Project Gutenberg](https://www.gutenberg.org/ebooks/73) | none |
| `red-badge-of-courage-t6-014` | T6 | *The Red Badge of Courage: An Episode of the American Civil War*, Stephen Crane | CHAPTER I. CHAPTER II. CHAPTER III. CHAPTER IV. CHAPTER V. CHAPTER VI. CHAPTER V | [Project Gutenberg](https://www.gutenberg.org/ebooks/73) | none |
| `red-badge-of-courage-t6-015` | T6 | *The Red Badge of Courage: An Episode of the American Civil War*, Stephen Crane | CHAPTER I. CHAPTER II. CHAPTER III. CHAPTER IV. CHAPTER V. CHAPTER VI. CHAPTER V | [Project Gutenberg](https://www.gutenberg.org/ebooks/73) | none |
| `red-badge-of-courage-t6-016` | T6 | *The Red Badge of Courage: An Episode of the American Civil War*, Stephen Crane | CHAPTER I. CHAPTER II. CHAPTER III. CHAPTER IV. CHAPTER V. CHAPTER VI. CHAPTER V | [Project Gutenberg](https://www.gutenberg.org/ebooks/73) | none |
| `red-badge-of-courage-t6-017` | T6 | *The Red Badge of Courage: An Episode of the American Civil War*, Stephen Crane | CHAPTER I. CHAPTER II. CHAPTER III. CHAPTER IV. CHAPTER V. CHAPTER VI. CHAPTER V | [Project Gutenberg](https://www.gutenberg.org/ebooks/73) | none |
| `red-badge-of-courage-t6-018` | T6 | *The Red Badge of Courage: An Episode of the American Civil War*, Stephen Crane | CHAPTER I. CHAPTER II. CHAPTER III. CHAPTER IV. CHAPTER V. CHAPTER VI. CHAPTER V | [Project Gutenberg](https://www.gutenberg.org/ebooks/73) | none |
| `red-badge-of-courage-t6-019` | T6 | *The Red Badge of Courage: An Episode of the American Civil War*, Stephen Crane | CHAPTER I. CHAPTER II. CHAPTER III. CHAPTER IV. CHAPTER V. CHAPTER VI. CHAPTER V | [Project Gutenberg](https://www.gutenberg.org/ebooks/73) | none |
| `red-badge-of-courage-t6-020` | T6 | *The Red Badge of Courage: An Episode of the American Civil War*, Stephen Crane | CHAPTER I. CHAPTER II. CHAPTER III. CHAPTER IV. CHAPTER V. CHAPTER VI. CHAPTER V | [Project Gutenberg](https://www.gutenberg.org/ebooks/73) | none |
| `red-badge-of-courage-t6-021` | T6 | *The Red Badge of Courage: An Episode of the American Civil War*, Stephen Crane | CHAPTER I. CHAPTER II. CHAPTER III. CHAPTER IV. CHAPTER V. CHAPTER VI. CHAPTER V | [Project Gutenberg](https://www.gutenberg.org/ebooks/73) | none |
| `red-badge-of-courage-t6-022` | T6 | *The Red Badge of Courage: An Episode of the American Civil War*, Stephen Crane | CHAPTER I. CHAPTER II. CHAPTER III. CHAPTER IV. CHAPTER V. CHAPTER VI. CHAPTER V | [Project Gutenberg](https://www.gutenberg.org/ebooks/73) | none |
| `red-badge-of-courage-t6-023` | T6 | *The Red Badge of Courage: An Episode of the American Civil War*, Stephen Crane | CHAPTER I. CHAPTER II. CHAPTER III. CHAPTER IV. CHAPTER V. CHAPTER VI. CHAPTER V | [Project Gutenberg](https://www.gutenberg.org/ebooks/73) | none |
| `red-badge-of-courage-t6-024` | T6 | *The Red Badge of Courage: An Episode of the American Civil War*, Stephen Crane | CHAPTER I. CHAPTER II. CHAPTER III. CHAPTER IV. CHAPTER V. CHAPTER VI. CHAPTER V | [Project Gutenberg](https://www.gutenberg.org/ebooks/73) | none |
| `time-machine-t6-001` | T6 | *The Time Machine*, H. G. Wells | I. Introduction | [Project Gutenberg](https://www.gutenberg.org/ebooks/35) | none |
| `time-machine-t6-002` | T6 | *The Time Machine*, H. G. Wells | II. The Machine | [Project Gutenberg](https://www.gutenberg.org/ebooks/35) | restored source dialogue or verse omitted during extraction; no story content added |
| `time-machine-t6-003` | T6 | *The Time Machine*, H. G. Wells | IV. Time Travelling | [Project Gutenberg](https://www.gutenberg.org/ebooks/35) | none |
| `time-machine-t6-004` | T6 | *The Time Machine*, H. G. Wells | V. In the Golden Age | [Project Gutenberg](https://www.gutenberg.org/ebooks/35) | none |
| `time-machine-t6-005` | T6 | *The Time Machine*, H. G. Wells | V. In the Golden Age | [Project Gutenberg](https://www.gutenberg.org/ebooks/35) | none |
| `time-machine-t6-006` | T6 | *The Time Machine*, H. G. Wells | VI. The Sunset of Mankind | [Project Gutenberg](https://www.gutenberg.org/ebooks/35) | none |
| `time-machine-t6-007` | T6 | *The Time Machine*, H. G. Wells | VII. A Sudden Shock | [Project Gutenberg](https://www.gutenberg.org/ebooks/35) | none |
| `time-machine-t6-008` | T6 | *The Time Machine*, H. G. Wells | VII. A Sudden Shock | [Project Gutenberg](https://www.gutenberg.org/ebooks/35) | none |
| `time-machine-t6-009` | T6 | *The Time Machine*, H. G. Wells | VII. A Sudden Shock | [Project Gutenberg](https://www.gutenberg.org/ebooks/35) | none |
| `time-machine-t6-010` | T6 | *The Time Machine*, H. G. Wells | VII. A Sudden Shock | [Project Gutenberg](https://www.gutenberg.org/ebooks/35) | none |
| `time-machine-t6-011` | T6 | *The Time Machine*, H. G. Wells | VIII. Explanation | [Project Gutenberg](https://www.gutenberg.org/ebooks/35) | none |
| `time-machine-t6-012` | T6 | *The Time Machine*, H. G. Wells | VIII. Explanation | [Project Gutenberg](https://www.gutenberg.org/ebooks/35) | none |
| `time-machine-t6-013` | T6 | *The Time Machine*, H. G. Wells | VIII. Explanation | [Project Gutenberg](https://www.gutenberg.org/ebooks/35) | none |
| `time-machine-t6-014` | T6 | *The Time Machine*, H. G. Wells | IX. The Morlocks | [Project Gutenberg](https://www.gutenberg.org/ebooks/35) | none |
| `time-machine-t6-015` | T6 | *The Time Machine*, H. G. Wells | IX. The Morlocks | [Project Gutenberg](https://www.gutenberg.org/ebooks/35) | none |
| `time-machine-t6-016` | T6 | *The Time Machine*, H. G. Wells | IX. The Morlocks | [Project Gutenberg](https://www.gutenberg.org/ebooks/35) | none |
| `time-machine-t6-017` | T6 | *The Time Machine*, H. G. Wells | X. When Night Came | [Project Gutenberg](https://www.gutenberg.org/ebooks/35) | none |
| `time-machine-t6-018` | T6 | *The Time Machine*, H. G. Wells | XI. The Palace of Green Porcelain | [Project Gutenberg](https://www.gutenberg.org/ebooks/35) | none |
| `time-machine-t6-019` | T6 | *The Time Machine*, H. G. Wells | XII. In the Darkness | [Project Gutenberg](https://www.gutenberg.org/ebooks/35) | none |
| `time-machine-t6-020` | T6 | *The Time Machine*, H. G. Wells | XII. In the Darkness | [Project Gutenberg](https://www.gutenberg.org/ebooks/35) | none |
| `time-machine-t6-021` | T6 | *The Time Machine*, H. G. Wells | XII. In the Darkness | [Project Gutenberg](https://www.gutenberg.org/ebooks/35) | none |
| `time-machine-t6-022` | T6 | *The Time Machine*, H. G. Wells | XIV. The Further Vision | [Project Gutenberg](https://www.gutenberg.org/ebooks/35) | none |
| `time-machine-t6-023` | T6 | *The Time Machine*, H. G. Wells | XIV. The Further Vision | [Project Gutenberg](https://www.gutenberg.org/ebooks/35) | none |
| `time-machine-t6-024` | T6 | *The Time Machine*, H. G. Wells | XIV. The Further Vision | [Project Gutenberg](https://www.gutenberg.org/ebooks/35) | none |
| `time-machine-t6-025` | T6 | *The Time Machine*, H. G. Wells | XIV. The Further Vision | [Project Gutenberg](https://www.gutenberg.org/ebooks/35) | none |
| `up-from-slavery-t6-001` | T6 | *Up from Slavery: An Autobiography*, Booker T. Washington | Chapter I. A Slave Among Slaves | [Project Gutenberg](https://www.gutenberg.org/ebooks/2376) | none |
| `up-from-slavery-t6-002` | T6 | *Up from Slavery: An Autobiography*, Booker T. Washington | Chapter I. A Slave Among Slaves | [Project Gutenberg](https://www.gutenberg.org/ebooks/2376) | none |
| `up-from-slavery-t6-003` | T6 | *Up from Slavery: An Autobiography*, Booker T. Washington | Chapter I. A Slave Among Slaves | [Project Gutenberg](https://www.gutenberg.org/ebooks/2376) | none |
| `up-from-slavery-t6-004` | T6 | *Up from Slavery: An Autobiography*, Booker T. Washington | Chapter II. Boyhood Days | [Project Gutenberg](https://www.gutenberg.org/ebooks/2376) | none |
| `up-from-slavery-t6-005` | T6 | *Up from Slavery: An Autobiography*, Booker T. Washington | Chapter III. The Struggle For An Education | [Project Gutenberg](https://www.gutenberg.org/ebooks/2376) | modern spelling: any one → anyone |
| `up-from-slavery-t6-006` | T6 | *Up from Slavery: An Autobiography*, Booker T. Washington | Chapter III. The Struggle For An Education | [Project Gutenberg](https://www.gutenberg.org/ebooks/2376) | none |
| `up-from-slavery-t6-007` | T6 | *Up from Slavery: An Autobiography*, Booker T. Washington | Chapter III. The Struggle For An Education | [Project Gutenberg](https://www.gutenberg.org/ebooks/2376) | none |
| `up-from-slavery-t6-008` | T6 | *Up from Slavery: An Autobiography*, Booker T. Washington | Chapter III. The Struggle For An Education | [Project Gutenberg](https://www.gutenberg.org/ebooks/2376) | none |
| `up-from-slavery-t6-009` | T6 | *Up from Slavery: An Autobiography*, Booker T. Washington | Chapter IV. Helping Others | [Project Gutenberg](https://www.gutenberg.org/ebooks/2376) | none |
| `up-from-slavery-t6-010` | T6 | *Up from Slavery: An Autobiography*, Booker T. Washington | Chapter IV. Helping Others | [Project Gutenberg](https://www.gutenberg.org/ebooks/2376) | none |
| `up-from-slavery-t6-011` | T6 | *Up from Slavery: An Autobiography*, Booker T. Washington | Chapter IV. Helping Others | [Project Gutenberg](https://www.gutenberg.org/ebooks/2376) | corrected an evident source transcription typo: my my life → my life |
| `up-from-slavery-t6-012` | T6 | *Up from Slavery: An Autobiography*, Booker T. Washington | Chapter V. The Reconstruction Period | [Project Gutenberg](https://www.gutenberg.org/ebooks/2376) | none |
| `up-from-slavery-t6-013` | T6 | *Up from Slavery: An Autobiography*, Booker T. Washington | Chapter VII. Early Days At Tuskegee | [Project Gutenberg](https://www.gutenberg.org/ebooks/2376) | none |
| `up-from-slavery-t6-014` | T6 | *Up from Slavery: An Autobiography*, Booker T. Washington | Chapter VIII. Teaching School In A Stable And A Hen-House | [Project Gutenberg](https://www.gutenberg.org/ebooks/2376) | modern spelling: any one → anyone; corrected an evident source transcription typo: a coloured women → a coloured woman |
| `up-from-slavery-t6-015` | T6 | *Up from Slavery: An Autobiography*, Booker T. Washington | Chapter IX. Anxious Days And Sleepless Nights | [Project Gutenberg](https://www.gutenberg.org/ebooks/2376) | corrected an evident source transcription typo: I notice that → I noticed that |
| `up-from-slavery-t6-016` | T6 | *Up from Slavery: An Autobiography*, Booker T. Washington | Chapter IX. Anxious Days And Sleepless Nights | [Project Gutenberg](https://www.gutenberg.org/ebooks/2376) | none |
| `up-from-slavery-t6-017` | T6 | *Up from Slavery: An Autobiography*, Booker T. Washington | Chapter X. A Harder Task Than Making Bricks Without Straw | [Project Gutenberg](https://www.gutenberg.org/ebooks/2376) | none |
| `up-from-slavery-t6-018` | T6 | *Up from Slavery: An Autobiography*, Booker T. Washington | Chapter X. A Harder Task Than Making Bricks Without Straw | [Project Gutenberg](https://www.gutenberg.org/ebooks/2376) | none |
| `up-from-slavery-t6-019` | T6 | *Up from Slavery: An Autobiography*, Booker T. Washington | Chapter X. A Harder Task Than Making Bricks Without Straw | [Project Gutenberg](https://www.gutenberg.org/ebooks/2376) | none |
| `up-from-slavery-t6-020` | T6 | *Up from Slavery: An Autobiography*, Booker T. Washington | Chapter X. A Harder Task Than Making Bricks Without Straw | [Project Gutenberg](https://www.gutenberg.org/ebooks/2376) | none |
| `up-from-slavery-t6-021` | T6 | *Up from Slavery: An Autobiography*, Booker T. Washington | Chapter X. A Harder Task Than Making Bricks Without Straw | [Project Gutenberg](https://www.gutenberg.org/ebooks/2376) | corrected an evident source transcription typo: permitted to retain → permitted to remain |
| `up-from-slavery-t6-022` | T6 | *Up from Slavery: An Autobiography*, Booker T. Washington | Chapter XII. Raising Money | [Project Gutenberg](https://www.gutenberg.org/ebooks/2376) | none |
| `up-from-slavery-t6-023` | T6 | *Up from Slavery: An Autobiography*, Booker T. Washington | Chapter XIII. Two Thousand Miles For A Five-Minute Speech | [Project Gutenberg](https://www.gutenberg.org/ebooks/2376) | modern spelling: to-morrow → tomorrow; corrected an evident source transcription typo: in my hearings → in my hearing |
| `up-from-slavery-t6-024` | T6 | *Up from Slavery: An Autobiography*, Booker T. Washington | Chapter XV. The Secret Of Success In Public Speaking | [Project Gutenberg](https://www.gutenberg.org/ebooks/2376) | none |
| `up-from-slavery-t6-025` | T6 | *Up from Slavery: An Autobiography*, Booker T. Washington | Chapter XVI. Europe | [Project Gutenberg](https://www.gutenberg.org/ebooks/2376) | none |
| `voyage-of-the-beagle-t6-001` | T6 | *The Voyage of the Beagle*, Charles Darwin | ST. JAGO--CAPE DE VERD ISLANDS | [Project Gutenberg](https://www.gutenberg.org/ebooks/944) | removed a bracketed note or footnote marker |
| `voyage-of-the-beagle-t6-002` | T6 | *The Voyage of the Beagle*, Charles Darwin | RIO DE JANEIRO | [Project Gutenberg](https://www.gutenberg.org/ebooks/944) | removed a bracketed note or footnote marker |
| `voyage-of-the-beagle-t6-003` | T6 | *The Voyage of the Beagle*, Charles Darwin | RIO DE JANEIRO | [Project Gutenberg](https://www.gutenberg.org/ebooks/944) | removed a bracketed note or footnote marker |
| `voyage-of-the-beagle-t6-004` | T6 | *The Voyage of the Beagle*, Charles Darwin | RIO NEGRO TO BAHIA BLANCA | [Project Gutenberg](https://www.gutenberg.org/ebooks/944) | none |
| `voyage-of-the-beagle-t6-005` | T6 | *The Voyage of the Beagle*, Charles Darwin | BAHIA BLANCA | [Project Gutenberg](https://www.gutenberg.org/ebooks/944) | none |
| `voyage-of-the-beagle-t6-006` | T6 | *The Voyage of the Beagle*, Charles Darwin | BAHIA BLANCA TO BUENOS AYRES | [Project Gutenberg](https://www.gutenberg.org/ebooks/944) | removed a bracketed note or footnote marker; rejoined a sentence incorrectly split at Capt. |
| `voyage-of-the-beagle-t6-007` | T6 | *The Voyage of the Beagle*, Charles Darwin | BAHIA BLANCA TO BUENOS AYRES | [Project Gutenberg](https://www.gutenberg.org/ebooks/944) | removed a bracketed note or footnote marker |
| `voyage-of-the-beagle-t6-009` | T6 | *The Voyage of the Beagle*, Charles Darwin | BANDA ORIENTAL AND PATAGONIA | [Project Gutenberg](https://www.gutenberg.org/ebooks/944) | none |
| `voyage-of-the-beagle-t6-010` | T6 | *The Voyage of the Beagle*, Charles Darwin | SANTA CRUZ, PATAGONIA, AND THE FALKLAND ISLANDS | [Project Gutenberg](https://www.gutenberg.org/ebooks/944) | modern spelling: every one → everyone |
| `voyage-of-the-beagle-t6-011` | T6 | *The Voyage of the Beagle*, Charles Darwin | SANTA CRUZ, PATAGONIA, AND THE FALKLAND ISLANDS | [Project Gutenberg](https://www.gutenberg.org/ebooks/944) | corrected the transcription typo and higher to any higher |
| `voyage-of-the-beagle-t6-012` | T6 | *The Voyage of the Beagle*, Charles Darwin | SANTA CRUZ, PATAGONIA, AND THE FALKLAND ISLANDS | [Project Gutenberg](https://www.gutenberg.org/ebooks/944) | none |
| `voyage-of-the-beagle-t6-013` | T6 | *The Voyage of the Beagle*, Charles Darwin | TIERRA DEL FUEGO | [Project Gutenberg](https://www.gutenberg.org/ebooks/944) | none |
| `voyage-of-the-beagle-t6-014` | T6 | *The Voyage of the Beagle*, Charles Darwin | CENTRAL CHILE | [Project Gutenberg](https://www.gutenberg.org/ebooks/944) | none |
| `voyage-of-the-beagle-t6-015` | T6 | *The Voyage of the Beagle*, Charles Darwin | CHILOE AND CHONOS ISLANDS | [Project Gutenberg](https://www.gutenberg.org/ebooks/944) | none |
| `voyage-of-the-beagle-t6-016` | T6 | *The Voyage of the Beagle*, Charles Darwin | CHILOE AND CONCEPCION: GREAT EARTHQUAKE | [Project Gutenberg](https://www.gutenberg.org/ebooks/944) | none |
| `voyage-of-the-beagle-t6-017` | T6 | *The Voyage of the Beagle*, Charles Darwin | CHILOE AND CONCEPCION: GREAT EARTHQUAKE | [Project Gutenberg](https://www.gutenberg.org/ebooks/944) | removed a bracketed note or footnote marker |
| `voyage-of-the-beagle-t6-018` | T6 | *The Voyage of the Beagle*, Charles Darwin | PASSAGE OF THE CORDILLERA | [Project Gutenberg](https://www.gutenberg.org/ebooks/944) | none |
| `voyage-of-the-beagle-t6-019` | T6 | *The Voyage of the Beagle*, Charles Darwin | NORTHERN CHILE AND PERU | [Project Gutenberg](https://www.gutenberg.org/ebooks/944) | rejoined the body description incorrectly split before Lying |
| `voyage-of-the-beagle-t6-020` | T6 | *The Voyage of the Beagle*, Charles Darwin | GALAPAGOS ARCHIPELAGO | [Project Gutenberg](https://www.gutenberg.org/ebooks/944) | none |
| `voyage-of-the-beagle-t6-021` | T6 | *The Voyage of the Beagle*, Charles Darwin | TAHITI AND NEW ZEALAND | [Project Gutenberg](https://www.gutenberg.org/ebooks/944) | modern spelling: every one → everyone |
| `voyage-of-the-beagle-t6-022` | T6 | *The Voyage of the Beagle*, Charles Darwin | TAHITI AND NEW ZEALAND | [Project Gutenberg](https://www.gutenberg.org/ebooks/944) | none |
| `voyage-of-the-beagle-t6-023` | T6 | *The Voyage of the Beagle*, Charles Darwin | TAHITI AND NEW ZEALAND | [Project Gutenberg](https://www.gutenberg.org/ebooks/944) | none |
| `voyage-of-the-beagle-t6-024` | T6 | *The Voyage of the Beagle*, Charles Darwin | AUSTRALIA | [Project Gutenberg](https://www.gutenberg.org/ebooks/944) | none |
| `voyage-of-the-beagle-t6-025` | T6 | *The Voyage of the Beagle*, Charles Darwin | MAURITIUS TO ENGLAND | [Project Gutenberg](https://www.gutenberg.org/ebooks/944) | none |
| `war-of-the-worlds-t6-001` | T6 | *The war of the worlds*, H. G. Wells | I. THE EVE OF THE WAR. | [Project Gutenberg](https://www.gutenberg.org/ebooks/36) | none |
| `war-of-the-worlds-t6-002` | T6 | *The war of the worlds*, H. G. Wells | IV. THE CYLINDER OPENS. | [Project Gutenberg](https://www.gutenberg.org/ebooks/36) | none |
| `war-of-the-worlds-t6-003` | T6 | *The war of the worlds*, H. G. Wells | V. THE HEAT-RAY. | [Project Gutenberg](https://www.gutenberg.org/ebooks/36) | none |
| `war-of-the-worlds-t6-004` | T6 | *The war of the worlds*, H. G. Wells | VI. THE HEAT-RAY IN THE CHOBHAM ROAD. | [Project Gutenberg](https://www.gutenberg.org/ebooks/36) | none |
| `war-of-the-worlds-t6-005` | T6 | *The war of the worlds*, H. G. Wells | IX. THE FIGHTING BEGINS. | [Project Gutenberg](https://www.gutenberg.org/ebooks/36) | none |
| `war-of-the-worlds-t6-006` | T6 | *The war of the worlds*, H. G. Wells | X. IN THE STORM. | [Project Gutenberg](https://www.gutenberg.org/ebooks/36) | none |
| `war-of-the-worlds-t6-007` | T6 | *The war of the worlds*, H. G. Wells | X. IN THE STORM. | [Project Gutenberg](https://www.gutenberg.org/ebooks/36) | rejoined a sentence incorrectly split by an exclamation inside parentheses |
| `war-of-the-worlds-t6-008` | T6 | *The war of the worlds*, H. G. Wells | XI. AT THE WINDOW. | [Project Gutenberg](https://www.gutenberg.org/ebooks/36) | none |
| `war-of-the-worlds-t6-010` | T6 | *The war of the worlds*, H. G. Wells | XII. WHAT I SAW OF THE DESTRUCTION OF WEYBRIDGE AND SHEPPERTON. | [Project Gutenberg](https://www.gutenberg.org/ebooks/36) | none |
| `war-of-the-worlds-t6-011` | T6 | *The war of the worlds*, H. G. Wells | XII. WHAT I SAW OF THE DESTRUCTION OF WEYBRIDGE AND SHEPPERTON. | [Project Gutenberg](https://www.gutenberg.org/ebooks/36) | none |
| `war-of-the-worlds-t6-012` | T6 | *The war of the worlds*, H. G. Wells | XII. WHAT I SAW OF THE DESTRUCTION OF WEYBRIDGE AND SHEPPERTON. | [Project Gutenberg](https://www.gutenberg.org/ebooks/36) | none |
| `war-of-the-worlds-t6-013` | T6 | *The war of the worlds*, H. G. Wells | XIV. IN LONDON. | [Project Gutenberg](https://www.gutenberg.org/ebooks/36) | none |
| `war-of-the-worlds-t6-014` | T6 | *The war of the worlds*, H. G. Wells | XV. WHAT HAD HAPPENED IN SURREY. | [Project Gutenberg](https://www.gutenberg.org/ebooks/36) | none |
| `war-of-the-worlds-t6-015` | T6 | *The war of the worlds*, H. G. Wells | XVI. THE EXODUS FROM LONDON. | [Project Gutenberg](https://www.gutenberg.org/ebooks/36) | none |
| `war-of-the-worlds-t6-016` | T6 | *The war of the worlds*, H. G. Wells | XVI. THE EXODUS FROM LONDON. | [Project Gutenberg](https://www.gutenberg.org/ebooks/36) | none |
| `war-of-the-worlds-t6-017` | T6 | *The war of the worlds*, H. G. Wells | I. UNDER FOOT. | [Project Gutenberg](https://www.gutenberg.org/ebooks/36) | none |
| `war-of-the-worlds-t6-018` | T6 | *The war of the worlds*, H. G. Wells | I. UNDER FOOT. | [Project Gutenberg](https://www.gutenberg.org/ebooks/36) | none |
| `war-of-the-worlds-t6-019` | T6 | *The war of the worlds*, H. G. Wells | II. WHAT WE SAW FROM THE RUINED HOUSE. | [Project Gutenberg](https://www.gutenberg.org/ebooks/36) | none |
| `war-of-the-worlds-t6-020` | T6 | *The war of the worlds*, H. G. Wells | III. THE DAYS OF IMPRISONMENT. | [Project Gutenberg](https://www.gutenberg.org/ebooks/36) | none |
| `war-of-the-worlds-t6-021` | T6 | *The war of the worlds*, H. G. Wells | III. THE DAYS OF IMPRISONMENT. | [Project Gutenberg](https://www.gutenberg.org/ebooks/36) | none |
| `war-of-the-worlds-t6-022` | T6 | *The war of the worlds*, H. G. Wells | V. THE STILLNESS. | [Project Gutenberg](https://www.gutenberg.org/ebooks/36) | none |
| `war-of-the-worlds-t6-023` | T6 | *The war of the worlds*, H. G. Wells | VI. THE WORK OF FIFTEEN DAYS. | [Project Gutenberg](https://www.gutenberg.org/ebooks/36) | none |
| `war-of-the-worlds-t6-024` | T6 | *The war of the worlds*, H. G. Wells | VII. THE MAN ON PUTNEY HILL. | [Project Gutenberg](https://www.gutenberg.org/ebooks/36) | none |
| `war-of-the-worlds-t6-025` | T6 | *The war of the worlds*, H. G. Wells | VIII. DEAD LONDON. | [Project Gutenberg](https://www.gutenberg.org/ebooks/36) | none |
| `age-of-innocence-t7-001` | T7 | *The Age of Innocence*, Edith Wharton | III. | [Project Gutenberg](https://www.gutenberg.org/ebooks/541) | none |
| `age-of-innocence-t7-002` | T7 | *The Age of Innocence*, Edith Wharton | IV. | [Project Gutenberg](https://www.gutenberg.org/ebooks/541) | none |
| `age-of-innocence-t7-003` | T7 | *The Age of Innocence*, Edith Wharton | IV. | [Project Gutenberg](https://www.gutenberg.org/ebooks/541) | none |
| `age-of-innocence-t7-004` | T7 | *The Age of Innocence*, Edith Wharton | VII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/541) | none |
| `age-of-innocence-t7-005` | T7 | *The Age of Innocence*, Edith Wharton | IX. | [Project Gutenberg](https://www.gutenberg.org/ebooks/541) | none |
| `age-of-innocence-t7-006` | T7 | *The Age of Innocence*, Edith Wharton | IX. | [Project Gutenberg](https://www.gutenberg.org/ebooks/541) | none |
| `age-of-innocence-t7-007` | T7 | *The Age of Innocence*, Edith Wharton | XI. | [Project Gutenberg](https://www.gutenberg.org/ebooks/541) | none |
| `age-of-innocence-t7-008` | T7 | *The Age of Innocence*, Edith Wharton | XII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/541) | none |
| `age-of-innocence-t7-009` | T7 | *The Age of Innocence*, Edith Wharton | XIII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/541) | none |
| `age-of-innocence-t7-010` | T7 | *The Age of Innocence*, Edith Wharton | XV. | [Project Gutenberg](https://www.gutenberg.org/ebooks/541) | none |
| `age-of-innocence-t7-011` | T7 | *The Age of Innocence*, Edith Wharton | XVI. | [Project Gutenberg](https://www.gutenberg.org/ebooks/541) | none |
| `age-of-innocence-t7-012` | T7 | *The Age of Innocence*, Edith Wharton | XVI. | [Project Gutenberg](https://www.gutenberg.org/ebooks/541) | none |
| `age-of-innocence-t7-013` | T7 | *The Age of Innocence*, Edith Wharton | XVII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/541) | none |
| `age-of-innocence-t7-015` | T7 | *The Age of Innocence*, Edith Wharton | XIX. | [Project Gutenberg](https://www.gutenberg.org/ebooks/541) | none |
| `age-of-innocence-t7-016` | T7 | *The Age of Innocence*, Edith Wharton | XX. | [Project Gutenberg](https://www.gutenberg.org/ebooks/541) | none |
| `age-of-innocence-t7-017` | T7 | *The Age of Innocence*, Edith Wharton | XXI. | [Project Gutenberg](https://www.gutenberg.org/ebooks/541) | none |
| `age-of-innocence-t7-018` | T7 | *The Age of Innocence*, Edith Wharton | XXII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/541) | none |
| `age-of-innocence-t7-019` | T7 | *The Age of Innocence*, Edith Wharton | XXIII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/541) | none |
| `age-of-innocence-t7-020` | T7 | *The Age of Innocence*, Edith Wharton | XXV. | [Project Gutenberg](https://www.gutenberg.org/ebooks/541) | none |
| `age-of-innocence-t7-021` | T7 | *The Age of Innocence*, Edith Wharton | XXV. | [Project Gutenberg](https://www.gutenberg.org/ebooks/541) | none |
| `age-of-innocence-t7-022` | T7 | *The Age of Innocence*, Edith Wharton | XXVI. | [Project Gutenberg](https://www.gutenberg.org/ebooks/541) | none |
| `age-of-innocence-t7-023` | T7 | *The Age of Innocence*, Edith Wharton | XXVI. | [Project Gutenberg](https://www.gutenberg.org/ebooks/541) | none |
| `age-of-innocence-t7-024` | T7 | *The Age of Innocence*, Edith Wharton | XXVII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/541) | none |
| `age-of-innocence-t7-025` | T7 | *The Age of Innocence*, Edith Wharton | XXIX. | [Project Gutenberg](https://www.gutenberg.org/ebooks/541) | none |
| `age-of-innocence-t7-026` | T7 | *The Age of Innocence*, Edith Wharton | XXX. | [Project Gutenberg](https://www.gutenberg.org/ebooks/541) | none |
| `age-of-innocence-t7-027` | T7 | *The Age of Innocence*, Edith Wharton | XXXII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/541) | none |
| `age-of-innocence-t7-028` | T7 | *The Age of Innocence*, Edith Wharton | XXXIII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/541) | none |
| `age-of-innocence-t7-029` | T7 | *The Age of Innocence*, Edith Wharton | XXXIII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/541) | none |
| `age-of-innocence-t7-030` | T7 | *The Age of Innocence*, Edith Wharton | XXXIV. | [Project Gutenberg](https://www.gutenberg.org/ebooks/541) | none |
| `civil-disobedience-t7-001` | T7 | *On the Duty of Civil Disobedience*, Henry David Thoreau |  | [Project Gutenberg](https://www.gutenberg.org/ebooks/71) | none |
| `civil-disobedience-t7-003` | T7 | *On the Duty of Civil Disobedience*, Henry David Thoreau |  | [Project Gutenberg](https://www.gutenberg.org/ebooks/71) | none |
| `civil-disobedience-t7-004` | T7 | *On the Duty of Civil Disobedience*, Henry David Thoreau |  | [Project Gutenberg](https://www.gutenberg.org/ebooks/71) | none |
| `civil-disobedience-t7-005` | T7 | *On the Duty of Civil Disobedience*, Henry David Thoreau |  | [Project Gutenberg](https://www.gutenberg.org/ebooks/71) | none |
| `civil-disobedience-t7-006` | T7 | *On the Duty of Civil Disobedience*, Henry David Thoreau |  | [Project Gutenberg](https://www.gutenberg.org/ebooks/71) | none |
| `civil-disobedience-t7-007` | T7 | *On the Duty of Civil Disobedience*, Henry David Thoreau |  | [Project Gutenberg](https://www.gutenberg.org/ebooks/71) | none |
| `civil-disobedience-t7-008` | T7 | *On the Duty of Civil Disobedience*, Henry David Thoreau |  | [Project Gutenberg](https://www.gutenberg.org/ebooks/71) | none |
| `civil-disobedience-t7-009` | T7 | *On the Duty of Civil Disobedience*, Henry David Thoreau |  | [Project Gutenberg](https://www.gutenberg.org/ebooks/71) | none |
| `civil-disobedience-t7-010` | T7 | *On the Duty of Civil Disobedience*, Henry David Thoreau |  | [Project Gutenberg](https://www.gutenberg.org/ebooks/71) | none |
| `civil-disobedience-t7-011` | T7 | *On the Duty of Civil Disobedience*, Henry David Thoreau |  | [Project Gutenberg](https://www.gutenberg.org/ebooks/71) | none |
| `civil-disobedience-t7-012` | T7 | *On the Duty of Civil Disobedience*, Henry David Thoreau |  | [Project Gutenberg](https://www.gutenberg.org/ebooks/71) | none |
| `declaration-of-independence-t7-001` | T7 | *The Declaration of Independence of the United States of America*, Thomas Jefferson | IN CONGRESS, July 4, 1776 | [Project Gutenberg](https://www.gutenberg.org/ebooks/1) | none |
| `declaration-of-independence-t7-002` | T7 | *The Declaration of Independence of the United States of America*, Thomas Jefferson | IN CONGRESS, July 4, 1776 | [Project Gutenberg](https://www.gutenberg.org/ebooks/1) | none |
| `declaration-of-independence-t7-003` | T7 | *The Declaration of Independence of the United States of America*, Thomas Jefferson | IN CONGRESS, July 4, 1776 | [Project Gutenberg](https://www.gutenberg.org/ebooks/1) | none |
| `declaration-of-sentiments-t7-001` | T7 | *Declaration of Sentiments (Seneca Falls, 1848)*, Elizabeth Cady Stanton et al. |  | [Project Gutenberg](https://www.gutenberg.org/ebooks/28020) | none |
| `declaration-of-sentiments-t7-002` | T7 | *Declaration of Sentiments (Seneca Falls, 1848)*, Elizabeth Cady Stanton et al. |  | [Project Gutenberg](https://www.gutenberg.org/ebooks/28020) | none |
| `declaration-of-sentiments-t7-003` | T7 | *Declaration of Sentiments (Seneca Falls, 1848)*, Elizabeth Cady Stanton et al. |  | [Project Gutenberg](https://www.gutenberg.org/ebooks/28020) | none |
| `declaration-of-sentiments-t7-004` | T7 | *Declaration of Sentiments (Seneca Falls, 1848)*, Elizabeth Cady Stanton et al. |  | [Project Gutenberg](https://www.gutenberg.org/ebooks/28020) | none |
| `declaration-of-sentiments-t7-005` | T7 | *Declaration of Sentiments (Seneca Falls, 1848)*, Elizabeth Cady Stanton et al. |  | [Project Gutenberg](https://www.gutenberg.org/ebooks/28020) | none |
| `declaration-of-sentiments-t7-006` | T7 | *Declaration of Sentiments (Seneca Falls, 1848)*, Elizabeth Cady Stanton et al. |  | [Project Gutenberg](https://www.gutenberg.org/ebooks/28020) | none |
| `declaration-of-sentiments-t7-007` | T7 | *Declaration of Sentiments (Seneca Falls, 1848)*, Elizabeth Cady Stanton et al. |  | [Project Gutenberg](https://www.gutenberg.org/ebooks/28020) | none |
| `declaration-of-sentiments-t7-008` | T7 | *Declaration of Sentiments (Seneca Falls, 1848)*, Elizabeth Cady Stanton et al. |  | [Project Gutenberg](https://www.gutenberg.org/ebooks/28020) | none |
| `declaration-of-sentiments-t7-009` | T7 | *Declaration of Sentiments (Seneca Falls, 1848)*, Elizabeth Cady Stanton et al. |  | [Project Gutenberg](https://www.gutenberg.org/ebooks/28020) | none |
| `declaration-of-sentiments-t7-010` | T7 | *Declaration of Sentiments (Seneca Falls, 1848)*, Elizabeth Cady Stanton et al. |  | [Project Gutenberg](https://www.gutenberg.org/ebooks/28020) | none |
| `declaration-of-sentiments-t7-011` | T7 | *Declaration of Sentiments (Seneca Falls, 1848)*, Elizabeth Cady Stanton et al. |  | [Project Gutenberg](https://www.gutenberg.org/ebooks/28020) | none |
| `declaration-of-sentiments-t7-012` | T7 | *Declaration of Sentiments (Seneca Falls, 1848)*, Elizabeth Cady Stanton et al. |  | [Project Gutenberg](https://www.gutenberg.org/ebooks/28020) | none |
| `emerson-essays-first-series-t7-001` | T7 | *Essays — First Series*, Ralph Waldo Emerson | HISTORY | [Project Gutenberg](https://www.gutenberg.org/ebooks/2944) | none |
| `emerson-essays-first-series-t7-002` | T7 | *Essays — First Series*, Ralph Waldo Emerson | HISTORY | [Project Gutenberg](https://www.gutenberg.org/ebooks/2944) | none |
| `emerson-essays-first-series-t7-003` | T7 | *Essays — First Series*, Ralph Waldo Emerson | HISTORY | [Project Gutenberg](https://www.gutenberg.org/ebooks/2944) | none |
| `emerson-essays-first-series-t7-004` | T7 | *Essays — First Series*, Ralph Waldo Emerson | HISTORY | [Project Gutenberg](https://www.gutenberg.org/ebooks/2944) | none |
| `emerson-essays-first-series-t7-005` | T7 | *Essays — First Series*, Ralph Waldo Emerson | HISTORY | [Project Gutenberg](https://www.gutenberg.org/ebooks/2944) | none |
| `emerson-essays-first-series-t7-006` | T7 | *Essays — First Series*, Ralph Waldo Emerson | HISTORY | [Project Gutenberg](https://www.gutenberg.org/ebooks/2944) | modern spelling: to-day → today |
| `emerson-essays-first-series-t7-007` | T7 | *Essays — First Series*, Ralph Waldo Emerson | HISTORY | [Project Gutenberg](https://www.gutenberg.org/ebooks/2944) | none |
| `emerson-essays-first-series-t7-008` | T7 | *Essays — First Series*, Ralph Waldo Emerson | SELF-RELIANCE | [Project Gutenberg](https://www.gutenberg.org/ebooks/2944) | none |
| `emerson-essays-first-series-t7-009` | T7 | *Essays — First Series*, Ralph Waldo Emerson | SELF-RELIANCE | [Project Gutenberg](https://www.gutenberg.org/ebooks/2944) | none |
| `emerson-essays-first-series-t7-010` | T7 | *Essays — First Series*, Ralph Waldo Emerson | COMPENSATION | [Project Gutenberg](https://www.gutenberg.org/ebooks/2944) | none |
| `emerson-essays-first-series-t7-011` | T7 | *Essays — First Series*, Ralph Waldo Emerson | COMPENSATION | [Project Gutenberg](https://www.gutenberg.org/ebooks/2944) | modern spelling: every one → everyone |
| `emerson-essays-first-series-t7-012` | T7 | *Essays — First Series*, Ralph Waldo Emerson | COMPENSATION | [Project Gutenberg](https://www.gutenberg.org/ebooks/2944) | none |
| `emerson-essays-first-series-t7-013` | T7 | *Essays — First Series*, Ralph Waldo Emerson | COMPENSATION | [Project Gutenberg](https://www.gutenberg.org/ebooks/2944) | none |
| `emerson-essays-first-series-t7-014` | T7 | *Essays — First Series*, Ralph Waldo Emerson | SPIRITUAL LAWS | [Project Gutenberg](https://www.gutenberg.org/ebooks/2944) | none |
| `emerson-essays-first-series-t7-015` | T7 | *Essays — First Series*, Ralph Waldo Emerson | SPIRITUAL LAWS | [Project Gutenberg](https://www.gutenberg.org/ebooks/2944) | none |
| `emerson-essays-first-series-t7-016` | T7 | *Essays — First Series*, Ralph Waldo Emerson | SPIRITUAL LAWS | [Project Gutenberg](https://www.gutenberg.org/ebooks/2944) | none |
| `emerson-essays-first-series-t7-017` | T7 | *Essays — First Series*, Ralph Waldo Emerson | SPIRITUAL LAWS | [Project Gutenberg](https://www.gutenberg.org/ebooks/2944) | none |
| `emerson-essays-first-series-t7-018` | T7 | *Essays — First Series*, Ralph Waldo Emerson | LOVE | [Project Gutenberg](https://www.gutenberg.org/ebooks/2944) | none |
| `emerson-essays-first-series-t7-019` | T7 | *Essays — First Series*, Ralph Waldo Emerson | LOVE | [Project Gutenberg](https://www.gutenberg.org/ebooks/2944) | none |
| `emerson-essays-first-series-t7-020` | T7 | *Essays — First Series*, Ralph Waldo Emerson | DEAR FRIEND, | [Project Gutenberg](https://www.gutenberg.org/ebooks/2944) | none |
| `emerson-essays-first-series-t7-021` | T7 | *Essays — First Series*, Ralph Waldo Emerson | PRUDENCE | [Project Gutenberg](https://www.gutenberg.org/ebooks/2944) | none |
| `emerson-essays-first-series-t7-022` | T7 | *Essays — First Series*, Ralph Waldo Emerson | PRUDENCE | [Project Gutenberg](https://www.gutenberg.org/ebooks/2944) | modern spelling: to-day → today |
| `emerson-essays-first-series-t7-023` | T7 | *Essays — First Series*, Ralph Waldo Emerson | HEROISM | [Project Gutenberg](https://www.gutenberg.org/ebooks/2944) | modern spelling: any one → anyone |
| `emerson-essays-first-series-t7-024` | T7 | *Essays — First Series*, Ralph Waldo Emerson | THE OVER-SOUL | [Project Gutenberg](https://www.gutenberg.org/ebooks/2944) | none |
| `emerson-essays-first-series-t7-025` | T7 | *Essays — First Series*, Ralph Waldo Emerson | THE OVER-SOUL | [Project Gutenberg](https://www.gutenberg.org/ebooks/2944) | none |
| `emerson-essays-first-series-t7-026` | T7 | *Essays — First Series*, Ralph Waldo Emerson | CIRCLES | [Project Gutenberg](https://www.gutenberg.org/ebooks/2944) | none |
| `emerson-essays-first-series-t7-027` | T7 | *Essays — First Series*, Ralph Waldo Emerson | CIRCLES | [Project Gutenberg](https://www.gutenberg.org/ebooks/2944) | none |
| `emerson-essays-first-series-t7-028` | T7 | *Essays — First Series*, Ralph Waldo Emerson | CIRCLES | [Project Gutenberg](https://www.gutenberg.org/ebooks/2944) | none |
| `emerson-essays-first-series-t7-029` | T7 | *Essays — First Series*, Ralph Waldo Emerson | INTELLECT | [Project Gutenberg](https://www.gutenberg.org/ebooks/2944) | none |
| `emerson-essays-first-series-t7-030` | T7 | *Essays — First Series*, Ralph Waldo Emerson | INTELLECT | [Project Gutenberg](https://www.gutenberg.org/ebooks/2944) | none |
| `emma-t7-001` | T7 | *Emma*, Jane Austen | CHAPTER III | [Project Gutenberg](https://www.gutenberg.org/ebooks/158) | none |
| `emma-t7-002` | T7 | *Emma*, Jane Austen | CHAPTER V | [Project Gutenberg](https://www.gutenberg.org/ebooks/158) | none |
| `emma-t7-003` | T7 | *Emma*, Jane Austen | CHAPTER VII | [Project Gutenberg](https://www.gutenberg.org/ebooks/158) | none |
| `emma-t7-004` | T7 | *Emma*, Jane Austen | CHAPTER VIII | [Project Gutenberg](https://www.gutenberg.org/ebooks/158) | none |
| `emma-t7-005` | T7 | *Emma*, Jane Austen | CHAPTER X | [Project Gutenberg](https://www.gutenberg.org/ebooks/158) | none |
| `emma-t7-006` | T7 | *Emma*, Jane Austen | CHAPTER XII | [Project Gutenberg](https://www.gutenberg.org/ebooks/158) | modern spelling: any one → anyone |
| `emma-t7-007` | T7 | *Emma*, Jane Austen | CHAPTER XIII | [Project Gutenberg](https://www.gutenberg.org/ebooks/158) | none |
| `emma-t7-008` | T7 | *Emma*, Jane Austen | CHAPTER XIV | [Project Gutenberg](https://www.gutenberg.org/ebooks/158) | modern spelling: any one → anyone; fairness review: Restore the separate determiner 'any one' before individual and family; automatic modernization had produced ungrammatical 'anyone individual' and 'anyone family'. |
| `emma-t7-009` | T7 | *Emma*, Jane Austen | CHAPTER XVI | [Project Gutenberg](https://www.gutenberg.org/ebooks/158) | none |
| `emma-t7-010` | T7 | *Emma*, Jane Austen | CHAPTER XVIII | [Project Gutenberg](https://www.gutenberg.org/ebooks/158) | none |
| `emma-t7-011` | T7 | *Emma*, Jane Austen | CHAPTER II | [Project Gutenberg](https://www.gutenberg.org/ebooks/158) | none |
| `emma-t7-012` | T7 | *Emma*, Jane Austen | CHAPTER IV | [Project Gutenberg](https://www.gutenberg.org/ebooks/158) | none |
| `emma-t7-013` | T7 | *Emma*, Jane Austen | CHAPTER V | [Project Gutenberg](https://www.gutenberg.org/ebooks/158) | none |
| `emma-t7-014` | T7 | *Emma*, Jane Austen | CHAPTER VI | [Project Gutenberg](https://www.gutenberg.org/ebooks/158) | none |
| `emma-t7-015` | T7 | *Emma*, Jane Austen | CHAPTER VIII | [Project Gutenberg](https://www.gutenberg.org/ebooks/158) | none |
| `emma-t7-016` | T7 | *Emma*, Jane Austen | CHAPTER IX | [Project Gutenberg](https://www.gutenberg.org/ebooks/158) | none |
| `emma-t7-017` | T7 | *Emma*, Jane Austen | CHAPTER XI | [Project Gutenberg](https://www.gutenberg.org/ebooks/158) | none |
| `emma-t7-018` | T7 | *Emma*, Jane Austen | CHAPTER XII | [Project Gutenberg](https://www.gutenberg.org/ebooks/158) | none |
| `emma-t7-019` | T7 | *Emma*, Jane Austen | CHAPTER XIV | [Project Gutenberg](https://www.gutenberg.org/ebooks/158) | none |
| `emma-t7-020` | T7 | *Emma*, Jane Austen | CHAPTER XVI | [Project Gutenberg](https://www.gutenberg.org/ebooks/158) | none |
| `emma-t7-021` | T7 | *Emma*, Jane Austen | CHAPTER XVII | [Project Gutenberg](https://www.gutenberg.org/ebooks/158) | none |
| `emma-t7-022` | T7 | *Emma*, Jane Austen | CHAPTER I | [Project Gutenberg](https://www.gutenberg.org/ebooks/158) | none |
| `emma-t7-023` | T7 | *Emma*, Jane Austen | CHAPTER IV | [Project Gutenberg](https://www.gutenberg.org/ebooks/158) | none |
| `emma-t7-024` | T7 | *Emma*, Jane Austen | CHAPTER VI | [Project Gutenberg](https://www.gutenberg.org/ebooks/158) | none |
| `emma-t7-025` | T7 | *Emma*, Jane Austen | CHAPTER VIII | [Project Gutenberg](https://www.gutenberg.org/ebooks/158) | none |
| `emma-t7-026` | T7 | *Emma*, Jane Austen | CHAPTER X | [Project Gutenberg](https://www.gutenberg.org/ebooks/158) | none |
| `emma-t7-027` | T7 | *Emma*, Jane Austen | CHAPTER XI | [Project Gutenberg](https://www.gutenberg.org/ebooks/158) | none |
| `emma-t7-028` | T7 | *Emma*, Jane Austen | CHAPTER XV | [Project Gutenberg](https://www.gutenberg.org/ebooks/158) | none |
| `emma-t7-029` | T7 | *Emma*, Jane Austen | CHAPTER XVI | [Project Gutenberg](https://www.gutenberg.org/ebooks/158) | none |
| `emma-t7-030` | T7 | *Emma*, Jane Austen | CHAPTER XVIII | [Project Gutenberg](https://www.gutenberg.org/ebooks/158) | none |
| `federalist-papers-t7-001` | T7 | *The Federalist Papers*, Alexander Hamilton | JAY | [Project Gutenberg](https://www.gutenberg.org/ebooks/1404) | none |
| `federalist-papers-t7-002` | T7 | *The Federalist Papers*, Alexander Hamilton | JAY | [Project Gutenberg](https://www.gutenberg.org/ebooks/1404) | none |
| `federalist-papers-t7-003` | T7 | *The Federalist Papers*, Alexander Hamilton | HAMILTON | [Project Gutenberg](https://www.gutenberg.org/ebooks/1404) | none |
| `federalist-papers-t7-004` | T7 | *The Federalist Papers*, Alexander Hamilton | HAMILTON | [Project Gutenberg](https://www.gutenberg.org/ebooks/1404) | none |
| `federalist-papers-t7-005` | T7 | *The Federalist Papers*, Alexander Hamilton | HAMILTON | [Project Gutenberg](https://www.gutenberg.org/ebooks/1404) | none |
| `federalist-papers-t7-006` | T7 | *The Federalist Papers*, Alexander Hamilton | HAMILTON | [Project Gutenberg](https://www.gutenberg.org/ebooks/1404) | none |
| `federalist-papers-t7-007` | T7 | *The Federalist Papers*, Alexander Hamilton | MADISON, with HAMILTON | [Project Gutenberg](https://www.gutenberg.org/ebooks/1404) | none |
| `federalist-papers-t7-008` | T7 | *The Federalist Papers*, Alexander Hamilton | MADISON, with HAMILTON | [Project Gutenberg](https://www.gutenberg.org/ebooks/1404) | none |
| `federalist-papers-t7-009` | T7 | *The Federalist Papers*, Alexander Hamilton | MADISON, with HAMILTON | [Project Gutenberg](https://www.gutenberg.org/ebooks/1404) | none |
| `federalist-papers-t7-010` | T7 | *The Federalist Papers*, Alexander Hamilton | HAMILTON | [Project Gutenberg](https://www.gutenberg.org/ebooks/1404) | none |
| `federalist-papers-t7-011` | T7 | *The Federalist Papers*, Alexander Hamilton | HAMILTON | [Project Gutenberg](https://www.gutenberg.org/ebooks/1404) | none |
| `federalist-papers-t7-012` | T7 | *The Federalist Papers*, Alexander Hamilton | HAMILTON | [Project Gutenberg](https://www.gutenberg.org/ebooks/1404) | none |
| `federalist-papers-t7-013` | T7 | *The Federalist Papers*, Alexander Hamilton | MADISON | [Project Gutenberg](https://www.gutenberg.org/ebooks/1404) | none |
| `federalist-papers-t7-014` | T7 | *The Federalist Papers*, Alexander Hamilton | MADISON | [Project Gutenberg](https://www.gutenberg.org/ebooks/1404) | none |
| `federalist-papers-t7-015` | T7 | *The Federalist Papers*, Alexander Hamilton | MADISON | [Project Gutenberg](https://www.gutenberg.org/ebooks/1404) | none |
| `federalist-papers-t7-016` | T7 | *The Federalist Papers*, Alexander Hamilton | MADISON | [Project Gutenberg](https://www.gutenberg.org/ebooks/1404) | none |
| `federalist-papers-t7-017` | T7 | *The Federalist Papers*, Alexander Hamilton | MADISON | [Project Gutenberg](https://www.gutenberg.org/ebooks/1404) | none |
| `federalist-papers-t7-018` | T7 | *The Federalist Papers*, Alexander Hamilton | MADISON | [Project Gutenberg](https://www.gutenberg.org/ebooks/1404) | none |
| `federalist-papers-t7-019` | T7 | *The Federalist Papers*, Alexander Hamilton | MADISON | [Project Gutenberg](https://www.gutenberg.org/ebooks/1404) | none |
| `federalist-papers-t7-020` | T7 | *The Federalist Papers*, Alexander Hamilton | MADISON | [Project Gutenberg](https://www.gutenberg.org/ebooks/1404) | none |
| `federalist-papers-t7-021` | T7 | *The Federalist Papers*, Alexander Hamilton | MADISON | [Project Gutenberg](https://www.gutenberg.org/ebooks/1404) | none |
| `federalist-papers-t7-022` | T7 | *The Federalist Papers*, Alexander Hamilton | MADISON | [Project Gutenberg](https://www.gutenberg.org/ebooks/1404) | none |
| `federalist-papers-t7-023` | T7 | *The Federalist Papers*, Alexander Hamilton | HAMILTON | [Project Gutenberg](https://www.gutenberg.org/ebooks/1404) | none |
| `federalist-papers-t7-024` | T7 | *The Federalist Papers*, Alexander Hamilton | MADISON | [Project Gutenberg](https://www.gutenberg.org/ebooks/1404) | none |
| `federalist-papers-t7-025` | T7 | *The Federalist Papers*, Alexander Hamilton | HAMILTON | [Project Gutenberg](https://www.gutenberg.org/ebooks/1404) | none |
| `federalist-papers-t7-026` | T7 | *The Federalist Papers*, Alexander Hamilton | HAMILTON | [Project Gutenberg](https://www.gutenberg.org/ebooks/1404) | none |
| `federalist-papers-t7-027` | T7 | *The Federalist Papers*, Alexander Hamilton | HAMILTON | [Project Gutenberg](https://www.gutenberg.org/ebooks/1404) | none |
| `federalist-papers-t7-028` | T7 | *The Federalist Papers*, Alexander Hamilton | HAMILTON | [Project Gutenberg](https://www.gutenberg.org/ebooks/1404) | none |
| `federalist-papers-t7-029` | T7 | *The Federalist Papers*, Alexander Hamilton | HAMILTON | [Project Gutenberg](https://www.gutenberg.org/ebooks/1404) | fairness review: Remove the orphaned parenthetical footnote marker (2). |
| `federalist-papers-t7-030` | T7 | *The Federalist Papers*, Alexander Hamilton | HAMILTON | [Project Gutenberg](https://www.gutenberg.org/ebooks/1404) | none |
| `gettysburg-address-t7-001` | T7 | *Lincoln's Gettysburg Address*, Abraham Lincoln |  | [Project Gutenberg](https://www.gutenberg.org/ebooks/4) | none |
| `great-expectations-t7-001` | T7 | *Great Expectations*, Charles Dickens | “MI DEER JO i OPE U R KRWITE WELL i OPE i SHAL SON B HABELL 4 2 TEEDGE U JO AN T | [Project Gutenberg](https://www.gutenberg.org/ebooks/1400) | none |
| `great-expectations-t7-002` | T7 | *Great Expectations*, Charles Dickens | “MI DEER JO i OPE U R KRWITE WELL i OPE i SHAL SON B HABELL 4 2 TEEDGE U JO AN T | [Project Gutenberg](https://www.gutenberg.org/ebooks/1400) | none |
| `great-expectations-t7-003` | T7 | *Great Expectations*, Charles Dickens | “MI DEER JO i OPE U R KRWITE WELL i OPE i SHAL SON B HABELL 4 2 TEEDGE U JO AN T | [Project Gutenberg](https://www.gutenberg.org/ebooks/1400) | none |
| `great-expectations-t7-004` | T7 | *Great Expectations*, Charles Dickens | “MI DEER JO i OPE U R KRWITE WELL i OPE i SHAL SON B HABELL 4 2 TEEDGE U JO AN T | [Project Gutenberg](https://www.gutenberg.org/ebooks/1400) | none |
| `great-expectations-t7-005` | T7 | *Great Expectations*, Charles Dickens | “MI DEER JO i OPE U R KRWITE WELL i OPE i SHAL SON B HABELL 4 2 TEEDGE U JO AN T | [Project Gutenberg](https://www.gutenberg.org/ebooks/1400) | none |
| `great-expectations-t7-006` | T7 | *Great Expectations*, Charles Dickens | “MI DEER JO i OPE U R KRWITE WELL i OPE i SHAL SON B HABELL 4 2 TEEDGE U JO AN T | [Project Gutenberg](https://www.gutenberg.org/ebooks/1400) | modern spelling: any one → anyone |
| `great-expectations-t7-007` | T7 | *Great Expectations*, Charles Dickens | “MI DEER JO i OPE U R KRWITE WELL i OPE i SHAL SON B HABELL 4 2 TEEDGE U JO AN T | [Project Gutenberg](https://www.gutenberg.org/ebooks/1400) | none |
| `great-expectations-t7-008` | T7 | *Great Expectations*, Charles Dickens | “MI DEER JO i OPE U R KRWITE WELL i OPE i SHAL SON B HABELL 4 2 TEEDGE U JO AN T | [Project Gutenberg](https://www.gutenberg.org/ebooks/1400) | none |
| `great-expectations-t7-009` | T7 | *Great Expectations*, Charles Dickens | “MI DEER JO i OPE U R KRWITE WELL i OPE i SHAL SON B HABELL 4 2 TEEDGE U JO AN T | [Project Gutenberg](https://www.gutenberg.org/ebooks/1400) | none |
| `great-expectations-t7-010` | T7 | *Great Expectations*, Charles Dickens | THIS IS THE END OF THE FIRST STAGE OF PIP’S EXPECTATIONS. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1400) | none |
| `great-expectations-t7-011` | T7 | *Great Expectations*, Charles Dickens | THIS IS THE END OF THE FIRST STAGE OF PIP’S EXPECTATIONS. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1400) | none |
| `great-expectations-t7-012` | T7 | *Great Expectations*, Charles Dickens | THIS IS THE END OF THE FIRST STAGE OF PIP’S EXPECTATIONS. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1400) | none |
| `great-expectations-t7-013` | T7 | *Great Expectations*, Charles Dickens | THIS IS THE END OF THE FIRST STAGE OF PIP’S EXPECTATIONS. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1400) | none |
| `great-expectations-t7-014` | T7 | *Great Expectations*, Charles Dickens | “MY DEAR MR PIP:— | [Project Gutenberg](https://www.gutenberg.org/ebooks/1400) | none |
| `great-expectations-t7-015` | T7 | *Great Expectations*, Charles Dickens | “MY DEAR MR PIP:— | [Project Gutenberg](https://www.gutenberg.org/ebooks/1400) | none |
| `great-expectations-t7-016` | T7 | *Great Expectations*, Charles Dickens | “MY DEAR MR PIP:— | [Project Gutenberg](https://www.gutenberg.org/ebooks/1400) | none |
| `great-expectations-t7-017` | T7 | *Great Expectations*, Charles Dickens | “MY DEAR MR PIP:— | [Project Gutenberg](https://www.gutenberg.org/ebooks/1400) | none |
| `great-expectations-t7-018` | T7 | *Great Expectations*, Charles Dickens | “MY DEAR MR PIP:— | [Project Gutenberg](https://www.gutenberg.org/ebooks/1400) | none |
| `great-expectations-t7-019` | T7 | *Great Expectations*, Charles Dickens | “MY DEAR MR PIP:— | [Project Gutenberg](https://www.gutenberg.org/ebooks/1400) | none |
| `great-expectations-t7-020` | T7 | *Great Expectations*, Charles Dickens | “MY DEAR MR PIP:— | [Project Gutenberg](https://www.gutenberg.org/ebooks/1400) | none |
| `great-expectations-t7-021` | T7 | *Great Expectations*, Charles Dickens | “MY DEAR MR PIP:— | [Project Gutenberg](https://www.gutenberg.org/ebooks/1400) | none |
| `great-expectations-t7-022` | T7 | *Great Expectations*, Charles Dickens | THIS IS THE END OF THE SECOND STAGE OF PIP’S EXPECTATIONS. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1400) | none |
| `great-expectations-t7-023` | T7 | *Great Expectations*, Charles Dickens | THIS IS THE END OF THE SECOND STAGE OF PIP’S EXPECTATIONS. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1400) | none |
| `great-expectations-t7-024` | T7 | *Great Expectations*, Charles Dickens | “DON’T GO HOME.” | [Project Gutenberg](https://www.gutenberg.org/ebooks/1400) | none |
| `great-expectations-t7-025` | T7 | *Great Expectations*, Charles Dickens | “DON’T GO HOME.” | [Project Gutenberg](https://www.gutenberg.org/ebooks/1400) | none |
| `great-expectations-t7-026` | T7 | *Great Expectations*, Charles Dickens | “DON’T GO HOME.” | [Project Gutenberg](https://www.gutenberg.org/ebooks/1400) | none |
| `great-expectations-t7-027` | T7 | *Great Expectations*, Charles Dickens | “DON’T GO HOME.” | [Project Gutenberg](https://www.gutenberg.org/ebooks/1400) | none |
| `great-expectations-t7-028` | T7 | *Great Expectations*, Charles Dickens | “AM I!” | [Project Gutenberg](https://www.gutenberg.org/ebooks/1400) | none |
| `great-expectations-t7-029` | T7 | *Great Expectations*, Charles Dickens | “AM I!” | [Project Gutenberg](https://www.gutenberg.org/ebooks/1400) | none |
| `great-expectations-t7-030` | T7 | *Great Expectations*, Charles Dickens | “AM I!” | [Project Gutenberg](https://www.gutenberg.org/ebooks/1400) | none |
| `jacob-s-room-t7-001` | T7 | *Jacob's Room*, Virginia Woolf | CHAPTER ONE | [Project Gutenberg](https://www.gutenberg.org/ebooks/5670) | none |
| `jacob-s-room-t7-002` | T7 | *Jacob's Room*, Virginia Woolf | CHAPTER ONE | [Project Gutenberg](https://www.gutenberg.org/ebooks/5670) | none |
| `jacob-s-room-t7-003` | T7 | *Jacob's Room*, Virginia Woolf | CHAPTER ONE | [Project Gutenberg](https://www.gutenberg.org/ebooks/5670) | none |
| `jacob-s-room-t7-004` | T7 | *Jacob's Room*, Virginia Woolf | CHAPTER TWO | [Project Gutenberg](https://www.gutenberg.org/ebooks/5670) | none |
| `jacob-s-room-t7-005` | T7 | *Jacob's Room*, Virginia Woolf | CHAPTER TWO | [Project Gutenberg](https://www.gutenberg.org/ebooks/5670) | none |
| `jacob-s-room-t7-006` | T7 | *Jacob's Room*, Virginia Woolf | CHAPTER TWO | [Project Gutenberg](https://www.gutenberg.org/ebooks/5670) | none |
| `jacob-s-room-t7-007` | T7 | *Jacob's Room*, Virginia Woolf | CHAPTER THREE | [Project Gutenberg](https://www.gutenberg.org/ebooks/5670) | none |
| `jacob-s-room-t7-008` | T7 | *Jacob's Room*, Virginia Woolf | CHAPTER THREE | [Project Gutenberg](https://www.gutenberg.org/ebooks/5670) | none |
| `jacob-s-room-t7-009` | T7 | *Jacob's Room*, Virginia Woolf | CHAPTER FOUR | [Project Gutenberg](https://www.gutenberg.org/ebooks/5670) | none |
| `jacob-s-room-t7-010` | T7 | *Jacob's Room*, Virginia Woolf | CHAPTER FOUR | [Project Gutenberg](https://www.gutenberg.org/ebooks/5670) | none |
| `jacob-s-room-t7-011` | T7 | *Jacob's Room*, Virginia Woolf | CHAPTER FOUR | [Project Gutenberg](https://www.gutenberg.org/ebooks/5670) | none |
| `jacob-s-room-t7-012` | T7 | *Jacob's Room*, Virginia Woolf | CHAPTER FIVE | [Project Gutenberg](https://www.gutenberg.org/ebooks/5670) | none |
| `jacob-s-room-t7-013` | T7 | *Jacob's Room*, Virginia Woolf | CHAPTER SIX | [Project Gutenberg](https://www.gutenberg.org/ebooks/5670) | none |
| `jacob-s-room-t7-014` | T7 | *Jacob's Room*, Virginia Woolf | CHAPTER SEVEN | [Project Gutenberg](https://www.gutenberg.org/ebooks/5670) | none |
| `jacob-s-room-t7-016` | T7 | *Jacob's Room*, Virginia Woolf | CHAPTER NINE | [Project Gutenberg](https://www.gutenberg.org/ebooks/5670) | none |
| `jacob-s-room-t7-017` | T7 | *Jacob's Room*, Virginia Woolf | CHAPTER NINE | [Project Gutenberg](https://www.gutenberg.org/ebooks/5670) | none |
| `jacob-s-room-t7-018` | T7 | *Jacob's Room*, Virginia Woolf | CHAPTER TEN | [Project Gutenberg](https://www.gutenberg.org/ebooks/5670) | none |
| `jacob-s-room-t7-019` | T7 | *Jacob's Room*, Virginia Woolf | CHAPTER ELEVEN | [Project Gutenberg](https://www.gutenberg.org/ebooks/5670) | none |
| `jacob-s-room-t7-020` | T7 | *Jacob's Room*, Virginia Woolf | CHAPTER TWELVE | [Project Gutenberg](https://www.gutenberg.org/ebooks/5670) | none |
| `jacob-s-room-t7-021` | T7 | *Jacob's Room*, Virginia Woolf | CHAPTER TWELVE | [Project Gutenberg](https://www.gutenberg.org/ebooks/5670) | modern spelling: any one → anyone |
| `jacob-s-room-t7-022` | T7 | *Jacob's Room*, Virginia Woolf | CHAPTER TWELVE | [Project Gutenberg](https://www.gutenberg.org/ebooks/5670) | none |
| `jacob-s-room-t7-023` | T7 | *Jacob's Room*, Virginia Woolf | CHAPTER TWELVE | [Project Gutenberg](https://www.gutenberg.org/ebooks/5670) | none |
| `jacob-s-room-t7-024` | T7 | *Jacob's Room*, Virginia Woolf | CHAPTER TWELVE | [Project Gutenberg](https://www.gutenberg.org/ebooks/5670) | none |
| `jacob-s-room-t7-025` | T7 | *Jacob's Room*, Virginia Woolf | CHAPTER TWELVE | [Project Gutenberg](https://www.gutenberg.org/ebooks/5670) | none |
| `jacob-s-room-t7-026` | T7 | *Jacob's Room*, Virginia Woolf | CHAPTER THIRTEEN | [Project Gutenberg](https://www.gutenberg.org/ebooks/5670) | none |
| `jacob-s-room-t7-027` | T7 | *Jacob's Room*, Virginia Woolf | CHAPTER THIRTEEN | [Project Gutenberg](https://www.gutenberg.org/ebooks/5670) | none |
| `jacob-s-room-t7-028` | T7 | *Jacob's Room*, Virginia Woolf | CHAPTER THIRTEEN | [Project Gutenberg](https://www.gutenberg.org/ebooks/5670) | none |
| `jacob-s-room-t7-029` | T7 | *Jacob's Room*, Virginia Woolf | CHAPTER THIRTEEN | [Project Gutenberg](https://www.gutenberg.org/ebooks/5670) | none |
| `jacob-s-room-t7-030` | T7 | *Jacob's Room*, Virginia Woolf | CHAPTER THIRTEEN | [Project Gutenberg](https://www.gutenberg.org/ebooks/5670) | none |
| `lincoln-second-inaugural-t7-001` | T7 | *Abraham Lincoln's Second Inaugural Address*, Abraham Lincoln |  | [Project Gutenberg](https://www.gutenberg.org/ebooks/8) | none |
| `lincoln-second-inaugural-t7-002` | T7 | *Abraham Lincoln's Second Inaugural Address*, Abraham Lincoln |  | [Project Gutenberg](https://www.gutenberg.org/ebooks/8) | none |
| `lincoln-second-inaugural-t7-003` | T7 | *Abraham Lincoln's Second Inaugural Address*, Abraham Lincoln |  | [Project Gutenberg](https://www.gutenberg.org/ebooks/8) | none |
| `middlemarch-t7-001` | T7 | *Middlemarch*, George Eliot | CHAPTER III. | [Project Gutenberg](https://www.gutenberg.org/ebooks/145) | none |
| `middlemarch-t7-002` | T7 | *Middlemarch*, George Eliot | CHAPTER VII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/145) | none |
| `middlemarch-t7-003` | T7 | *Middlemarch*, George Eliot | CHAPTER X. | [Project Gutenberg](https://www.gutenberg.org/ebooks/145) | none |
| `middlemarch-t7-004` | T7 | *Middlemarch*, George Eliot | CHAPTER XII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/145) | none |
| `middlemarch-t7-005` | T7 | *Middlemarch*, George Eliot | CHAPTER XIII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/145) | none |
| `middlemarch-t7-006` | T7 | *Middlemarch*, George Eliot | CHAPTER XVI. | [Project Gutenberg](https://www.gutenberg.org/ebooks/145) | none |
| `middlemarch-t7-007` | T7 | *Middlemarch*, George Eliot | CHAPTER XX. | [Project Gutenberg](https://www.gutenberg.org/ebooks/145) | none |
| `middlemarch-t7-008` | T7 | *Middlemarch*, George Eliot | CHAPTER XXII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/145) | none |
| `middlemarch-t7-009` | T7 | *Middlemarch*, George Eliot | CHAPTER XXIV. | [Project Gutenberg](https://www.gutenberg.org/ebooks/145) | none |
| `middlemarch-t7-010` | T7 | *Middlemarch*, George Eliot | CHAPTER XXVIII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/145) | none |
| `middlemarch-t7-011` | T7 | *Middlemarch*, George Eliot | CHAPTER XXXI. | [Project Gutenberg](https://www.gutenberg.org/ebooks/145) | none |
| `middlemarch-t7-012` | T7 | *Middlemarch*, George Eliot | CHAPTER XXXIV. | [Project Gutenberg](https://www.gutenberg.org/ebooks/145) | modern spelling: every one → everyone |
| `middlemarch-t7-013` | T7 | *Middlemarch*, George Eliot | CHAPTER XXXVI. | [Project Gutenberg](https://www.gutenberg.org/ebooks/145) | none |
| `middlemarch-t7-014` | T7 | *Middlemarch*, George Eliot | CHAPTER XXXVII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/145) | none |
| `middlemarch-t7-015` | T7 | *Middlemarch*, George Eliot | CHAPTER XXXIX. | [Project Gutenberg](https://www.gutenberg.org/ebooks/145) | none |
| `middlemarch-t7-016` | T7 | *Middlemarch*, George Eliot | CHAPTER XLII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/145) | none |
| `middlemarch-t7-017` | T7 | *Middlemarch*, George Eliot | CHAPTER XLV. | [Project Gutenberg](https://www.gutenberg.org/ebooks/145) | none |
| `middlemarch-t7-018` | T7 | *Middlemarch*, George Eliot | CHAPTER XLVIII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/145) | none |
| `middlemarch-t7-019` | T7 | *Middlemarch*, George Eliot | CHAPTER LI. | [Project Gutenberg](https://www.gutenberg.org/ebooks/145) | none |
| `middlemarch-t7-020` | T7 | *Middlemarch*, George Eliot | CHAPTER LIII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/145) | none |
| `middlemarch-t7-021` | T7 | *Middlemarch*, George Eliot | CHAPTER LV. | [Project Gutenberg](https://www.gutenberg.org/ebooks/145) | none |
| `middlemarch-t7-022` | T7 | *Middlemarch*, George Eliot | CHAPTER LVII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/145) | none |
| `middlemarch-t7-023` | T7 | *Middlemarch*, George Eliot | CHAPTER LX. | [Project Gutenberg](https://www.gutenberg.org/ebooks/145) | none |
| `middlemarch-t7-024` | T7 | *Middlemarch*, George Eliot | CHAPTER LXII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/145) | none |
| `middlemarch-t7-025` | T7 | *Middlemarch*, George Eliot | CHAPTER LXIV. | [Project Gutenberg](https://www.gutenberg.org/ebooks/145) | none |
| `middlemarch-t7-026` | T7 | *Middlemarch*, George Eliot | CHAPTER LXVII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/145) | none |
| `middlemarch-t7-027` | T7 | *Middlemarch*, George Eliot | CHAPTER LXXI. | [Project Gutenberg](https://www.gutenberg.org/ebooks/145) | none |
| `middlemarch-t7-028` | T7 | *Middlemarch*, George Eliot | CHAPTER LXXIV. | [Project Gutenberg](https://www.gutenberg.org/ebooks/145) | none |
| `middlemarch-t7-029` | T7 | *Middlemarch*, George Eliot | CHAPTER LXXX. | [Project Gutenberg](https://www.gutenberg.org/ebooks/145) | none |
| `middlemarch-t7-030` | T7 | *Middlemarch*, George Eliot | CHAPTER LXXXIII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/145) | none |
| `on-liberty-t7-001` | T7 | *On Liberty*, John Stuart Mill | III. | [Project Gutenberg](https://www.gutenberg.org/ebooks/34901) | none |
| `on-liberty-t7-002` | T7 | *On Liberty*, John Stuart Mill | APPLICATIONS 177 | [Project Gutenberg](https://www.gutenberg.org/ebooks/34901) | none |
| `on-liberty-t7-003` | T7 | *On Liberty*, John Stuart Mill | INTRODUCTORY. | [Project Gutenberg](https://www.gutenberg.org/ebooks/34901) | none |
| `on-liberty-t7-004` | T7 | *On Liberty*, John Stuart Mill | INTRODUCTORY. | [Project Gutenberg](https://www.gutenberg.org/ebooks/34901) | none |
| `on-liberty-t7-005` | T7 | *On Liberty*, John Stuart Mill | OF THE LIBERTY OF THOUGHT AND DISCUSSION. | [Project Gutenberg](https://www.gutenberg.org/ebooks/34901) | none |
| `on-liberty-t7-006` | T7 | *On Liberty*, John Stuart Mill | OF THE LIBERTY OF THOUGHT AND DISCUSSION. | [Project Gutenberg](https://www.gutenberg.org/ebooks/34901) | none |
| `on-liberty-t7-007` | T7 | *On Liberty*, John Stuart Mill | OF THE LIBERTY OF THOUGHT AND DISCUSSION. | [Project Gutenberg](https://www.gutenberg.org/ebooks/34901) | modern spelling: any one → anyone |
| `on-liberty-t7-008` | T7 | *On Liberty*, John Stuart Mill | OF THE LIBERTY OF THOUGHT AND DISCUSSION. | [Project Gutenberg](https://www.gutenberg.org/ebooks/34901) | none |
| `on-liberty-t7-009` | T7 | *On Liberty*, John Stuart Mill | OF INDIVIDUALITY, AS ONE OF THE ELEMENTS OF WELL-BEING. | [Project Gutenberg](https://www.gutenberg.org/ebooks/34901) | none |
| `on-liberty-t7-010` | T7 | *On Liberty*, John Stuart Mill | OF THE LIMITS TO THE AUTHORITY OF SOCIETY OVER THE INDIVIDUAL. | [Project Gutenberg](https://www.gutenberg.org/ebooks/34901) | none |
| `on-liberty-t7-011` | T7 | *On Liberty*, John Stuart Mill | OF THE LIMITS TO THE AUTHORITY OF SOCIETY OVER THE INDIVIDUAL. | [Project Gutenberg](https://www.gutenberg.org/ebooks/34901) | none |
| `on-liberty-t7-012` | T7 | *On Liberty*, John Stuart Mill | OF THE LIMITS TO THE AUTHORITY OF SOCIETY OVER THE INDIVIDUAL. | [Project Gutenberg](https://www.gutenberg.org/ebooks/34901) | none |
| `on-liberty-t7-013` | T7 | *On Liberty*, John Stuart Mill | APPLICATIONS. | [Project Gutenberg](https://www.gutenberg.org/ebooks/34901) | none |
| `on-liberty-t7-014` | T7 | *On Liberty*, John Stuart Mill | APPLICATIONS. | [Project Gutenberg](https://www.gutenberg.org/ebooks/34901) | none |
| `on-liberty-t7-015` | T7 | *On Liberty*, John Stuart Mill | APPLICATIONS. | [Project Gutenberg](https://www.gutenberg.org/ebooks/34901) | none |
| `origin-of-species-t7-001` | T7 | *On the Origin of Species By Means of Natural Selection*, Charles Darwin | LONDON: JOHN MURRAY, ALBEMARLE STREET. 1859. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1228) | fairness review: Remove the stranded attribution to W. Whewell, which belongs to the preceding epigraph, not the retained quotation. |
| `origin-of-species-t7-002` | T7 | *On the Origin of Species By Means of Natural Selection*, Charles Darwin | INTRODUCTION. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1228) | none |
| `origin-of-species-t7-003` | T7 | *On the Origin of Species By Means of Natural Selection*, Charles Darwin | CHAPTER I. VARIATION UNDER DOMESTICATION. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1228) | none |
| `origin-of-species-t7-004` | T7 | *On the Origin of Species By Means of Natural Selection*, Charles Darwin | CHAPTER II. VARIATION UNDER NATURE. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1228) | none |
| `origin-of-species-t7-005` | T7 | *On the Origin of Species By Means of Natural Selection*, Charles Darwin | CHAPTER III. STRUGGLE FOR EXISTENCE. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1228) | none |
| `origin-of-species-t7-006` | T7 | *On the Origin of Species By Means of Natural Selection*, Charles Darwin | CHAPTER III. STRUGGLE FOR EXISTENCE. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1228) | none |
| `origin-of-species-t7-008` | T7 | *On the Origin of Species By Means of Natural Selection*, Charles Darwin | CHAPTER IV. NATURAL SELECTION. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1228) | none |
| `origin-of-species-t7-009` | T7 | *On the Origin of Species By Means of Natural Selection*, Charles Darwin | CHAPTER V. LAWS OF VARIATION. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1228) | none |
| `origin-of-species-t7-010` | T7 | *On the Origin of Species By Means of Natural Selection*, Charles Darwin | CHAPTER V. LAWS OF VARIATION. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1228) | none |
| `origin-of-species-t7-011` | T7 | *On the Origin of Species By Means of Natural Selection*, Charles Darwin | CHAPTER VI. DIFFICULTIES ON THEORY. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1228) | none |
| `origin-of-species-t7-012` | T7 | *On the Origin of Species By Means of Natural Selection*, Charles Darwin | CHAPTER VI. DIFFICULTIES ON THEORY. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1228) | fairness review: Remove the unrelated last question of the preceding section and the embedded section heading; retain the complete explanation of transitional varieties. |
| `origin-of-species-t7-013` | T7 | *On the Origin of Species By Means of Natural Selection*, Charles Darwin | CHAPTER VI. DIFFICULTIES ON THEORY. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1228) | none |
| `origin-of-species-t7-014` | T7 | *On the Origin of Species By Means of Natural Selection*, Charles Darwin | CHAPTER VII. INSTINCT. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1228) | none |
| `origin-of-species-t7-015` | T7 | *On the Origin of Species By Means of Natural Selection*, Charles Darwin | CHAPTER VII. INSTINCT. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1228) | none |
| `origin-of-species-t7-016` | T7 | *On the Origin of Species By Means of Natural Selection*, Charles Darwin | CHAPTER VIII. HYBRIDISM. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1228) | none |
| `origin-of-species-t7-017` | T7 | *On the Origin of Species By Means of Natural Selection*, Charles Darwin | CHAPTER VIII. HYBRIDISM. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1228) | none |
| `origin-of-species-t7-018` | T7 | *On the Origin of Species By Means of Natural Selection*, Charles Darwin | CHAPTER VIII. HYBRIDISM. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1228) | none |
| `origin-of-species-t7-019` | T7 | *On the Origin of Species By Means of Natural Selection*, Charles Darwin | CHAPTER VIII. HYBRIDISM. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1228) | none |
| `origin-of-species-t7-020` | T7 | *On the Origin of Species By Means of Natural Selection*, Charles Darwin | CHAPTER IX. ON THE IMPERFECTION OF THE GEOLOGICAL RECORD. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1228) | none |
| `origin-of-species-t7-021` | T7 | *On the Origin of Species By Means of Natural Selection*, Charles Darwin | CHAPTER IX. ON THE IMPERFECTION OF THE GEOLOGICAL RECORD. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1228) | none |
| `origin-of-species-t7-022` | T7 | *On the Origin of Species By Means of Natural Selection*, Charles Darwin | CHAPTER IX. ON THE IMPERFECTION OF THE GEOLOGICAL RECORD. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1228) | none |
| `origin-of-species-t7-023` | T7 | *On the Origin of Species By Means of Natural Selection*, Charles Darwin | CHAPTER X. ON THE GEOLOGICAL SUCCESSION OF ORGANIC BEINGS. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1228) | none |
| `origin-of-species-t7-024` | T7 | *On the Origin of Species By Means of Natural Selection*, Charles Darwin | CHAPTER XI. GEOGRAPHICAL DISTRIBUTION. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1228) | none |
| `origin-of-species-t7-025` | T7 | *On the Origin of Species By Means of Natural Selection*, Charles Darwin | CHAPTER XI. GEOGRAPHICAL DISTRIBUTION. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1228) | none |
| `origin-of-species-t7-026` | T7 | *On the Origin of Species By Means of Natural Selection*, Charles Darwin | CHAPTER XII. GEOGRAPHICAL DISTRIBUTION—continued. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1228) | none |
| `origin-of-species-t7-027` | T7 | *On the Origin of Species By Means of Natural Selection*, Charles Darwin | CHAPTER XIII. MUTUAL AFFINITIES OF ORGANIC BEINGS: MORPHOLOGY: EMBRYOLOGY: RUDIM | [Project Gutenberg](https://www.gutenberg.org/ebooks/1228) | none |
| `origin-of-species-t7-028` | T7 | *On the Origin of Species By Means of Natural Selection*, Charles Darwin | CHAPTER XIII. MUTUAL AFFINITIES OF ORGANIC BEINGS: MORPHOLOGY: EMBRYOLOGY: RUDIM | [Project Gutenberg](https://www.gutenberg.org/ebooks/1228) | modern spelling: any one → anyone; fairness review: Restore the separate determiner 'any one' before part; automatic modernization had produced 'anyone part'. |
| `origin-of-species-t7-029` | T7 | *On the Origin of Species By Means of Natural Selection*, Charles Darwin | CHAPTER XIV. RECAPITULATION AND CONCLUSION. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1228) | none |
| `origin-of-species-t7-030` | T7 | *On the Origin of Species By Means of Natural Selection*, Charles Darwin | CHAPTER XIV. RECAPITULATION AND CONCLUSION. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1228) | none |
| `persuasion-t7-001` | T7 | *Persuasion*, Jane Austen | CHAPTER II. | [Project Gutenberg](https://www.gutenberg.org/ebooks/105) | none |
| `persuasion-t7-002` | T7 | *Persuasion*, Jane Austen | CHAPTER III. | [Project Gutenberg](https://www.gutenberg.org/ebooks/105) | none |
| `persuasion-t7-003` | T7 | *Persuasion*, Jane Austen | CHAPTER IV. | [Project Gutenberg](https://www.gutenberg.org/ebooks/105) | none |
| `persuasion-t7-004` | T7 | *Persuasion*, Jane Austen | CHAPTER V. | [Project Gutenberg](https://www.gutenberg.org/ebooks/105) | none |
| `persuasion-t7-005` | T7 | *Persuasion*, Jane Austen | CHAPTER VI. | [Project Gutenberg](https://www.gutenberg.org/ebooks/105) | none |
| `persuasion-t7-006` | T7 | *Persuasion*, Jane Austen | CHAPTER VII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/105) | none |
| `persuasion-t7-007` | T7 | *Persuasion*, Jane Austen | CHAPTER VIII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/105) | none |
| `persuasion-t7-008` | T7 | *Persuasion*, Jane Austen | CHAPTER IX. | [Project Gutenberg](https://www.gutenberg.org/ebooks/105) | none |
| `persuasion-t7-009` | T7 | *Persuasion*, Jane Austen | CHAPTER IX. | [Project Gutenberg](https://www.gutenberg.org/ebooks/105) | none |
| `persuasion-t7-010` | T7 | *Persuasion*, Jane Austen | CHAPTER X. | [Project Gutenberg](https://www.gutenberg.org/ebooks/105) | none |
| `persuasion-t7-011` | T7 | *Persuasion*, Jane Austen | CHAPTER X. | [Project Gutenberg](https://www.gutenberg.org/ebooks/105) | none |
| `persuasion-t7-012` | T7 | *Persuasion*, Jane Austen | CHAPTER XI. | [Project Gutenberg](https://www.gutenberg.org/ebooks/105) | none |
| `persuasion-t7-013` | T7 | *Persuasion*, Jane Austen | CHAPTER XII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/105) | none |
| `persuasion-t7-014` | T7 | *Persuasion*, Jane Austen | CHAPTER XII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/105) | none |
| `persuasion-t7-015` | T7 | *Persuasion*, Jane Austen | CHAPTER XIII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/105) | none |
| `persuasion-t7-016` | T7 | *Persuasion*, Jane Austen | CHAPTER XIV. | [Project Gutenberg](https://www.gutenberg.org/ebooks/105) | none |
| `persuasion-t7-017` | T7 | *Persuasion*, Jane Austen | CHAPTER XIV. | [Project Gutenberg](https://www.gutenberg.org/ebooks/105) | none |
| `persuasion-t7-018` | T7 | *Persuasion*, Jane Austen | CHAPTER XVI. | [Project Gutenberg](https://www.gutenberg.org/ebooks/105) | none |
| `persuasion-t7-019` | T7 | *Persuasion*, Jane Austen | CHAPTER XVII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/105) | none |
| `persuasion-t7-020` | T7 | *Persuasion*, Jane Austen | CHAPTER XVII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/105) | none |
| `persuasion-t7-021` | T7 | *Persuasion*, Jane Austen | “MARY M——. | [Project Gutenberg](https://www.gutenberg.org/ebooks/105) | none |
| `persuasion-t7-022` | T7 | *Persuasion*, Jane Austen | CHAPTER XIX. | [Project Gutenberg](https://www.gutenberg.org/ebooks/105) | none |
| `persuasion-t7-023` | T7 | *Persuasion*, Jane Austen | CHAPTER XX. | [Project Gutenberg](https://www.gutenberg.org/ebooks/105) | none |
| `persuasion-t7-024` | T7 | *Persuasion*, Jane Austen | CHAPTER XX. | [Project Gutenberg](https://www.gutenberg.org/ebooks/105) | none |
| `persuasion-t7-025` | T7 | *Persuasion*, Jane Austen | “WM. ELLIOT.” | [Project Gutenberg](https://www.gutenberg.org/ebooks/105) | none |
| `persuasion-t7-026` | T7 | *Persuasion*, Jane Austen | CHAPTER XXII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/105) | none |
| `persuasion-t7-027` | T7 | *Persuasion*, Jane Austen | CHAPTER XXII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/105) | none |
| `persuasion-t7-028` | T7 | *Persuasion*, Jane Austen | CHAPTER XXII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/105) | none |
| `persuasion-t7-029` | T7 | *Persuasion*, Jane Austen | CHAPTER XXIII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/105) | none |
| `persuasion-t7-030` | T7 | *Persuasion*, Jane Austen | F. W. | [Project Gutenberg](https://www.gutenberg.org/ebooks/105) | none |
| `pride-and-prejudice-t7-001` | T7 | *Pride and Prejudice*, Jane Austen | CHAPTER II. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1342) | none |
| `pride-and-prejudice-t7-002` | T7 | *Pride and Prejudice*, Jane Austen | CHAPTER V. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1342) | none |
| `pride-and-prejudice-t7-003` | T7 | *Pride and Prejudice*, Jane Austen | CHAPTER VII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1342) | none |
| `pride-and-prejudice-t7-004` | T7 | *Pride and Prejudice*, Jane Austen | CHAPTER VIII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1342) | none |
| `pride-and-prejudice-t7-005` | T7 | *Pride and Prejudice*, Jane Austen | CHAPTER X. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1342) | none |
| `pride-and-prejudice-t7-006` | T7 | *Pride and Prejudice*, Jane Austen | CHAPTER X. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1342) | none |
| `pride-and-prejudice-t7-007` | T7 | *Pride and Prejudice*, Jane Austen | CHAPTER XIII | [Project Gutenberg](https://www.gutenberg.org/ebooks/1342) | none |
| `pride-and-prejudice-t7-008` | T7 | *Pride and Prejudice*, Jane Austen | CHAPTER XVI. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1342) | none |
| `pride-and-prejudice-t7-009` | T7 | *Pride and Prejudice*, Jane Austen | CHAPTER XVI. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1342) | none |
| `pride-and-prejudice-t7-010` | T7 | *Pride and Prejudice*, Jane Austen | CHAPTER XVIII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1342) | none |
| `pride-and-prejudice-t7-011` | T7 | *Pride and Prejudice*, Jane Austen | CHAPTER XX. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1342) | none |
| `pride-and-prejudice-t7-012` | T7 | *Pride and Prejudice*, Jane Austen | CHAPTER XXII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1342) | none |
| `pride-and-prejudice-t7-013` | T7 | *Pride and Prejudice*, Jane Austen | CHAPTER XXIV. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1342) | none |
| `pride-and-prejudice-t7-014` | T7 | *Pride and Prejudice*, Jane Austen | CHAPTER XXVII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1342) | none |
| `pride-and-prejudice-t7-015` | T7 | *Pride and Prejudice*, Jane Austen | CHAPTER XXIX. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1342) | none |
| `pride-and-prejudice-t7-016` | T7 | *Pride and Prejudice*, Jane Austen | CHAPTER XXXI. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1342) | none |
| `pride-and-prejudice-t7-017` | T7 | *Pride and Prejudice*, Jane Austen | CHAPTER XXXIV. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1342) | none |
| `pride-and-prejudice-t7-019` | T7 | *Pride and Prejudice*, Jane Austen | CHAPTER XLI. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1342) | none |
| `pride-and-prejudice-t7-020` | T7 | *Pride and Prejudice*, Jane Austen | CHAPTER XLIII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1342) | none |
| `pride-and-prejudice-t7-021` | T7 | *Pride and Prejudice*, Jane Austen | CHAPTER XLIII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1342) | none |
| `pride-and-prejudice-t7-022` | T7 | *Pride and Prejudice*, Jane Austen | CHAPTER XLV. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1342) | none |
| `pride-and-prejudice-t7-023` | T7 | *Pride and Prejudice*, Jane Austen | CHAPTER XLVII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1342) | none |
| `pride-and-prejudice-t7-024` | T7 | *Pride and Prejudice*, Jane Austen | CHAPTER XLVIII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1342) | none |
| `pride-and-prejudice-t7-025` | T7 | *Pride and Prejudice*, Jane Austen | CHAPTER LI. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1342) | modern spelling: to-day → today |
| `pride-and-prejudice-t7-026` | T7 | *Pride and Prejudice*, Jane Austen | CHAPTER LIII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1342) | none |
| `pride-and-prejudice-t7-027` | T7 | *Pride and Prejudice*, Jane Austen | CHAPTER LIV. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1342) | none |
| `pride-and-prejudice-t7-028` | T7 | *Pride and Prejudice*, Jane Austen | CHAPTER LVI. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1342) | none |
| `pride-and-prejudice-t7-029` | T7 | *Pride and Prejudice*, Jane Austen | CHAPTER LVIII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1342) | none |
| `pride-and-prejudice-t7-030` | T7 | *Pride and Prejudice*, Jane Austen | CHAPTER LIX. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1342) | none |
| `scarlet-letter-t7-001` | T7 | *The Scarlet Letter*, Nathaniel Hawthorne | INTRODUCTORY TO “THE SCARLET LETTER.” | [Project Gutenberg](https://www.gutenberg.org/ebooks/25344) | none |
| `scarlet-letter-t7-002` | T7 | *The Scarlet Letter*, Nathaniel Hawthorne | INTRODUCTORY TO “THE SCARLET LETTER.” | [Project Gutenberg](https://www.gutenberg.org/ebooks/25344) | none |
| `scarlet-letter-t7-003` | T7 | *The Scarlet Letter*, Nathaniel Hawthorne | THE RECOGNITION. | [Project Gutenberg](https://www.gutenberg.org/ebooks/25344) | none |
| `scarlet-letter-t7-004` | T7 | *The Scarlet Letter*, Nathaniel Hawthorne | THE RECOGNITION. | [Project Gutenberg](https://www.gutenberg.org/ebooks/25344) | none |
| `scarlet-letter-t7-005` | T7 | *The Scarlet Letter*, Nathaniel Hawthorne | THE INTERVIEW. | [Project Gutenberg](https://www.gutenberg.org/ebooks/25344) | none |
| `scarlet-letter-t7-006` | T7 | *The Scarlet Letter*, Nathaniel Hawthorne | THE INTERVIEW. | [Project Gutenberg](https://www.gutenberg.org/ebooks/25344) | none |
| `scarlet-letter-t7-007` | T7 | *The Scarlet Letter*, Nathaniel Hawthorne | THE INTERVIEW. | [Project Gutenberg](https://www.gutenberg.org/ebooks/25344) | none |
| `scarlet-letter-t7-008` | T7 | *The Scarlet Letter*, Nathaniel Hawthorne | PEARL. | [Project Gutenberg](https://www.gutenberg.org/ebooks/25344) | none |
| `scarlet-letter-t7-009` | T7 | *The Scarlet Letter*, Nathaniel Hawthorne | THE GOVERNOR’S HALL. | [Project Gutenberg](https://www.gutenberg.org/ebooks/25344) | none |
| `scarlet-letter-t7-010` | T7 | *The Scarlet Letter*, Nathaniel Hawthorne | THE GOVERNOR’S HALL. | [Project Gutenberg](https://www.gutenberg.org/ebooks/25344) | none |
| `scarlet-letter-t7-011` | T7 | *The Scarlet Letter*, Nathaniel Hawthorne | THE ELF-CHILD AND THE MINISTER. | [Project Gutenberg](https://www.gutenberg.org/ebooks/25344) | none |
| `scarlet-letter-t7-012` | T7 | *The Scarlet Letter*, Nathaniel Hawthorne | THE ELF-CHILD AND THE MINISTER. | [Project Gutenberg](https://www.gutenberg.org/ebooks/25344) | none |
| `scarlet-letter-t7-013` | T7 | *The Scarlet Letter*, Nathaniel Hawthorne | THE ELF-CHILD AND THE MINISTER. | [Project Gutenberg](https://www.gutenberg.org/ebooks/25344) | none |
| `scarlet-letter-t7-014` | T7 | *The Scarlet Letter*, Nathaniel Hawthorne | THE LEECH. | [Project Gutenberg](https://www.gutenberg.org/ebooks/25344) | none |
| `scarlet-letter-t7-015` | T7 | *The Scarlet Letter*, Nathaniel Hawthorne | THE LEECH AND HIS PATIENT. | [Project Gutenberg](https://www.gutenberg.org/ebooks/25344) | none |
| `scarlet-letter-t7-016` | T7 | *The Scarlet Letter*, Nathaniel Hawthorne | THE MINISTER’S VIGIL. | [Project Gutenberg](https://www.gutenberg.org/ebooks/25344) | none |
| `scarlet-letter-t7-017` | T7 | *The Scarlet Letter*, Nathaniel Hawthorne | THE MINISTER’S VIGIL. | [Project Gutenberg](https://www.gutenberg.org/ebooks/25344) | none |
| `scarlet-letter-t7-018` | T7 | *The Scarlet Letter*, Nathaniel Hawthorne | THE MINISTER’S VIGIL. | [Project Gutenberg](https://www.gutenberg.org/ebooks/25344) | none |
| `scarlet-letter-t7-019` | T7 | *The Scarlet Letter*, Nathaniel Hawthorne | HESTER AND THE PHYSICIAN. | [Project Gutenberg](https://www.gutenberg.org/ebooks/25344) | none |
| `scarlet-letter-t7-020` | T7 | *The Scarlet Letter*, Nathaniel Hawthorne | A FOREST WALK. | [Project Gutenberg](https://www.gutenberg.org/ebooks/25344) | none |
| `scarlet-letter-t7-021` | T7 | *The Scarlet Letter*, Nathaniel Hawthorne | THE PASTOR AND HIS PARISHIONER. | [Project Gutenberg](https://www.gutenberg.org/ebooks/25344) | none |
| `scarlet-letter-t7-022` | T7 | *The Scarlet Letter*, Nathaniel Hawthorne | A FLOOD OF SUNSHINE. | [Project Gutenberg](https://www.gutenberg.org/ebooks/25344) | none |
| `scarlet-letter-t7-023` | T7 | *The Scarlet Letter*, Nathaniel Hawthorne | THE CHILD AT THE BROOK-SIDE. | [Project Gutenberg](https://www.gutenberg.org/ebooks/25344) | none |
| `scarlet-letter-t7-024` | T7 | *The Scarlet Letter*, Nathaniel Hawthorne | THE CHILD AT THE BROOK-SIDE. | [Project Gutenberg](https://www.gutenberg.org/ebooks/25344) | none |
| `scarlet-letter-t7-025` | T7 | *The Scarlet Letter*, Nathaniel Hawthorne | THE MINISTER IN A MAZE. | [Project Gutenberg](https://www.gutenberg.org/ebooks/25344) | none |
| `scarlet-letter-t7-026` | T7 | *The Scarlet Letter*, Nathaniel Hawthorne | THE NEW ENGLAND HOLIDAY. | [Project Gutenberg](https://www.gutenberg.org/ebooks/25344) | none |
| `scarlet-letter-t7-027` | T7 | *The Scarlet Letter*, Nathaniel Hawthorne | THE PROCESSION. | [Project Gutenberg](https://www.gutenberg.org/ebooks/25344) | none |
| `scarlet-letter-t7-028` | T7 | *The Scarlet Letter*, Nathaniel Hawthorne | THE PROCESSION. | [Project Gutenberg](https://www.gutenberg.org/ebooks/25344) | none |
| `scarlet-letter-t7-029` | T7 | *The Scarlet Letter*, Nathaniel Hawthorne | THE REVELATION OF THE SCARLET LETTER. | [Project Gutenberg](https://www.gutenberg.org/ebooks/25344) | none |
| `scarlet-letter-t7-030` | T7 | *The Scarlet Letter*, Nathaniel Hawthorne | CONCLUSION. | [Project Gutenberg](https://www.gutenberg.org/ebooks/25344) | none |
| `us-constitution-t7-001` | T7 | *The United States Constitution*, United States | THE CONSTITUTION OF THE UNITED STATES OF AMERICA, 1787 | [Project Gutenberg](https://www.gutenberg.org/ebooks/5) | fairness review: Remove the standalone section-number heading from the reading passage. |
| `us-constitution-t7-002` | T7 | *The United States Constitution*, United States | THE CONSTITUTION OF THE UNITED STATES OF AMERICA, 1787 | [Project Gutenberg](https://www.gutenberg.org/ebooks/5) | none |
| `us-constitution-t7-003` | T7 | *The United States Constitution*, United States | THE CONSTITUTION OF THE UNITED STATES OF AMERICA, 1787 | [Project Gutenberg](https://www.gutenberg.org/ebooks/5) | none |
| `us-constitution-t7-004` | T7 | *The United States Constitution*, United States | THE CONSTITUTION OF THE UNITED STATES OF AMERICA, 1787 | [Project Gutenberg](https://www.gutenberg.org/ebooks/5) | none |
| `us-constitution-t7-005` | T7 | *The United States Constitution*, United States | THE CONSTITUTION OF THE UNITED STATES OF AMERICA, 1787 | [Project Gutenberg](https://www.gutenberg.org/ebooks/5) | none |
| `us-constitution-t7-006` | T7 | *The United States Constitution*, United States | THE CONSTITUTION OF THE UNITED STATES OF AMERICA, 1787 | [Project Gutenberg](https://www.gutenberg.org/ebooks/5) | fairness review: Remove the standalone section-number heading from the reading passage. |
| `us-constitution-t7-007` | T7 | *The United States Constitution*, United States | THE CONSTITUTION OF THE UNITED STATES OF AMERICA, 1787 | [Project Gutenberg](https://www.gutenberg.org/ebooks/5) | none |
| `us-constitution-t7-008` | T7 | *The United States Constitution*, United States | THE CONSTITUTION OF THE UNITED STATES OF AMERICA, 1787 | [Project Gutenberg](https://www.gutenberg.org/ebooks/5) | none |
| `us-constitution-t7-009` | T7 | *The United States Constitution*, United States | ARTICLE 2 | [Project Gutenberg](https://www.gutenberg.org/ebooks/5) | none |
| `us-constitution-t7-010` | T7 | *The United States Constitution*, United States | ARTICLE 2 | [Project Gutenberg](https://www.gutenberg.org/ebooks/5) | none |
| `us-constitution-t7-011` | T7 | *The United States Constitution*, United States | ARTICLE 2 | [Project Gutenberg](https://www.gutenberg.org/ebooks/5) | none |
| `us-constitution-t7-012` | T7 | *The United States Constitution*, United States | ARTICLE THREE | [Project Gutenberg](https://www.gutenberg.org/ebooks/5) | none |
| `us-constitution-t7-013` | T7 | *The United States Constitution*, United States | ARTICLE SIX | [Project Gutenberg](https://www.gutenberg.org/ebooks/5) | none |
| `walden-t7-002` | T7 | *Walden, and On The Duty Of Civil Disobedience*, Henry David Thoreau | WALDEN | [Project Gutenberg](https://www.gutenberg.org/ebooks/205) | none |
| `walden-t7-003` | T7 | *Walden, and On The Duty Of Civil Disobedience*, Henry David Thoreau | WALDEN | [Project Gutenberg](https://www.gutenberg.org/ebooks/205) | none |
| `walden-t7-004` | T7 | *Walden, and On The Duty Of Civil Disobedience*, Henry David Thoreau | WALDEN | [Project Gutenberg](https://www.gutenberg.org/ebooks/205) | none |
| `walden-t7-005` | T7 | *Walden, and On The Duty Of Civil Disobedience*, Henry David Thoreau | WALDEN | [Project Gutenberg](https://www.gutenberg.org/ebooks/205) | none |
| `walden-t7-006` | T7 | *Walden, and On The Duty Of Civil Disobedience*, Henry David Thoreau | WALDEN | [Project Gutenberg](https://www.gutenberg.org/ebooks/205) | none |
| `walden-t7-007` | T7 | *Walden, and On The Duty Of Civil Disobedience*, Henry David Thoreau | WALDEN | [Project Gutenberg](https://www.gutenberg.org/ebooks/205) | none |
| `walden-t7-008` | T7 | *Walden, and On The Duty Of Civil Disobedience*, Henry David Thoreau | WALDEN | [Project Gutenberg](https://www.gutenberg.org/ebooks/205) | none |
| `walden-t7-009` | T7 | *Walden, and On The Duty Of Civil Disobedience*, Henry David Thoreau | WALDEN | [Project Gutenberg](https://www.gutenberg.org/ebooks/205) | none |
| `walden-t7-010` | T7 | *Walden, and On The Duty Of Civil Disobedience*, Henry David Thoreau | WALDEN | [Project Gutenberg](https://www.gutenberg.org/ebooks/205) | none |
| `walden-t7-011` | T7 | *Walden, and On The Duty Of Civil Disobedience*, Henry David Thoreau | COMPLEMENTAL VERSES | [Project Gutenberg](https://www.gutenberg.org/ebooks/205) | none |
| `walden-t7-012` | T7 | *Walden, and On The Duty Of Civil Disobedience*, Henry David Thoreau | COMPLEMENTAL VERSES | [Project Gutenberg](https://www.gutenberg.org/ebooks/205) | none |
| `walden-t7-013` | T7 | *Walden, and On The Duty Of Civil Disobedience*, Henry David Thoreau | COMPLEMENTAL VERSES | [Project Gutenberg](https://www.gutenberg.org/ebooks/205) | none |
| `walden-t7-014` | T7 | *Walden, and On The Duty Of Civil Disobedience*, Henry David Thoreau | COMPLEMENTAL VERSES | [Project Gutenberg](https://www.gutenberg.org/ebooks/205) | none |
| `walden-t7-015` | T7 | *Walden, and On The Duty Of Civil Disobedience*, Henry David Thoreau | COMPLEMENTAL VERSES | [Project Gutenberg](https://www.gutenberg.org/ebooks/205) | none |
| `walden-t7-016` | T7 | *Walden, and On The Duty Of Civil Disobedience*, Henry David Thoreau | COMPLEMENTAL VERSES | [Project Gutenberg](https://www.gutenberg.org/ebooks/205) | modern spelling: to-night → tonight |
| `walden-t7-017` | T7 | *Walden, and On The Duty Of Civil Disobedience*, Henry David Thoreau | COMPLEMENTAL VERSES | [Project Gutenberg](https://www.gutenberg.org/ebooks/205) | none |
| `walden-t7-018` | T7 | *Walden, and On The Duty Of Civil Disobedience*, Henry David Thoreau | COMPLEMENTAL VERSES | [Project Gutenberg](https://www.gutenberg.org/ebooks/205) | none |
| `walden-t7-019` | T7 | *Walden, and On The Duty Of Civil Disobedience*, Henry David Thoreau | COMPLEMENTAL VERSES | [Project Gutenberg](https://www.gutenberg.org/ebooks/205) | none |
| `walden-t7-020` | T7 | *Walden, and On The Duty Of Civil Disobedience*, Henry David Thoreau | COMPLEMENTAL VERSES | [Project Gutenberg](https://www.gutenberg.org/ebooks/205) | none |
| `walden-t7-021` | T7 | *Walden, and On The Duty Of Civil Disobedience*, Henry David Thoreau | COMPLEMENTAL VERSES | [Project Gutenberg](https://www.gutenberg.org/ebooks/205) | none |
| `walden-t7-022` | T7 | *Walden, and On The Duty Of Civil Disobedience*, Henry David Thoreau | COMPLEMENTAL VERSES | [Project Gutenberg](https://www.gutenberg.org/ebooks/205) | none |
| `walden-t7-023` | T7 | *Walden, and On The Duty Of Civil Disobedience*, Henry David Thoreau | COMPLEMENTAL VERSES | [Project Gutenberg](https://www.gutenberg.org/ebooks/205) | none |
| `walden-t7-024` | T7 | *Walden, and On The Duty Of Civil Disobedience*, Henry David Thoreau | COMPLEMENTAL VERSES | [Project Gutenberg](https://www.gutenberg.org/ebooks/205) | none |
| `walden-t7-025` | T7 | *Walden, and On The Duty Of Civil Disobedience*, Henry David Thoreau | COMPLEMENTAL VERSES | [Project Gutenberg](https://www.gutenberg.org/ebooks/205) | none |
| `walden-t7-026` | T7 | *Walden, and On The Duty Of Civil Disobedience*, Henry David Thoreau | COMPLEMENTAL VERSES | [Project Gutenberg](https://www.gutenberg.org/ebooks/205) | none |
| `us-constitution-t7-preamble` | T7 | *The United States Constitution*, United States | preamble | [Project Gutenberg](https://www.gutenberg.org/ebooks/5) | none |
| `declaration-of-sentiments-t7-001` | T7 | *Declaration of Sentiments (Seneca Falls, 1848)*, Elizabeth Cady Stanton et al. |  | [Project Gutenberg](https://www.gutenberg.org/ebooks/28020) | none |
| `declaration-of-independence-t7-002` | T7 | *The Declaration of Independence of the United States of America*, Thomas Jefferson | IN CONGRESS, July 4, 1776 | [Project Gutenberg](https://www.gutenberg.org/ebooks/1) | none |
| `declaration-of-sentiments-t7-001` | T7 | *Declaration of Sentiments (Seneca Falls, 1848)*, Elizabeth Cady Stanton et al. |  | [Project Gutenberg](https://www.gutenberg.org/ebooks/28020) | none |
| `declaration-of-independence-t7-002` | T7 | *The Declaration of Independence of the United States of America*, Thomas Jefferson | IN CONGRESS, July 4, 1776 | [Project Gutenberg](https://www.gutenberg.org/ebooks/1) | none |
| `declaration-of-sentiments-t7-001` | T7 | *Declaration of Sentiments (Seneca Falls, 1848)*, Elizabeth Cady Stanton et al. |  | [Project Gutenberg](https://www.gutenberg.org/ebooks/28020) | none |
| `declaration-of-independence-t7-002` | T7 | *The Declaration of Independence of the United States of America*, Thomas Jefferson | IN CONGRESS, July 4, 1776 | [Project Gutenberg](https://www.gutenberg.org/ebooks/1) | none |
| `civil-disobedience-t7-001` | T7 | *On the Duty of Civil Disobedience*, Henry David Thoreau |  | [Project Gutenberg](https://www.gutenberg.org/ebooks/71) | none |
| `on-liberty-t7-003` | T7 | *On Liberty*, John Stuart Mill | INTRODUCTORY. | [Project Gutenberg](https://www.gutenberg.org/ebooks/34901) | none |
| `civil-disobedience-t7-001` | T7 | *On the Duty of Civil Disobedience*, Henry David Thoreau |  | [Project Gutenberg](https://www.gutenberg.org/ebooks/71) | none |
| `on-liberty-t7-003` | T7 | *On Liberty*, John Stuart Mill | INTRODUCTORY. | [Project Gutenberg](https://www.gutenberg.org/ebooks/34901) | none |
| `civil-disobedience-t7-010` | T7 | *On the Duty of Civil Disobedience*, Henry David Thoreau |  | [Project Gutenberg](https://www.gutenberg.org/ebooks/71) | none |
| `on-liberty-t7-014` | T7 | *On Liberty*, John Stuart Mill | APPLICATIONS. | [Project Gutenberg](https://www.gutenberg.org/ebooks/34901) | none |
| `civil-disobedience-t7-010` | T7 | *On the Duty of Civil Disobedience*, Henry David Thoreau |  | [Project Gutenberg](https://www.gutenberg.org/ebooks/71) | none |
| `on-liberty-t7-014` | T7 | *On Liberty*, John Stuart Mill | APPLICATIONS. | [Project Gutenberg](https://www.gutenberg.org/ebooks/34901) | none |
| `civil-disobedience-t7-010` | T7 | *On the Duty of Civil Disobedience*, Henry David Thoreau |  | [Project Gutenberg](https://www.gutenberg.org/ebooks/71) | none |
| `on-liberty-t7-014` | T7 | *On Liberty*, John Stuart Mill | APPLICATIONS. | [Project Gutenberg](https://www.gutenberg.org/ebooks/34901) | none |
| `narrative-of-frederick-douglass-t6-015` | T6 | *Narrative of the Life of Frederick Douglass, an American Slave*, Frederick Douglass | CHAPTER VIII | [Project Gutenberg](https://www.gutenberg.org/ebooks/23) | none |
| `lincoln-second-inaugural-t7-003` | T7 | *Abraham Lincoln's Second Inaugural Address*, Abraham Lincoln |  | [Project Gutenberg](https://www.gutenberg.org/ebooks/8) | none |
| `narrative-of-frederick-douglass-t6-015` | T6 | *Narrative of the Life of Frederick Douglass, an American Slave*, Frederick Douglass | CHAPTER VIII | [Project Gutenberg](https://www.gutenberg.org/ebooks/23) | none |
| `lincoln-second-inaugural-t7-003` | T7 | *Abraham Lincoln's Second Inaugural Address*, Abraham Lincoln |  | [Project Gutenberg](https://www.gutenberg.org/ebooks/8) | none |
| `emerson-essays-first-series-t7-023` | T7 | *Essays — First Series*, Ralph Waldo Emerson | HEROISM | [Project Gutenberg](https://www.gutenberg.org/ebooks/2944) | modern spelling: any one → anyone |
| `walden-t7-026` | T7 | *Walden, and On The Duty Of Civil Disobedience*, Henry David Thoreau | COMPLEMENTAL VERSES | [Project Gutenberg](https://www.gutenberg.org/ebooks/205) | none |
| `emerson-essays-first-series-t7-023` | T7 | *Essays — First Series*, Ralph Waldo Emerson | HEROISM | [Project Gutenberg](https://www.gutenberg.org/ebooks/2944) | modern spelling: any one → anyone |
| `walden-t7-026` | T7 | *Walden, and On The Duty Of Civil Disobedience*, Henry David Thoreau | COMPLEMENTAL VERSES | [Project Gutenberg](https://www.gutenberg.org/ebooks/205) | none |
| `emerson-essays-first-series-t7-023` | T7 | *Essays — First Series*, Ralph Waldo Emerson | HEROISM | [Project Gutenberg](https://www.gutenberg.org/ebooks/2944) | modern spelling: any one → anyone |
| `walden-t7-026` | T7 | *Walden, and On The Duty Of Civil Disobedience*, Henry David Thoreau | COMPLEMENTAL VERSES | [Project Gutenberg](https://www.gutenberg.org/ebooks/205) | none |
| `voyage-of-the-beagle-t6-020` | T6 | *The Voyage of the Beagle*, Charles Darwin | GALAPAGOS ARCHIPELAGO | [Project Gutenberg](https://www.gutenberg.org/ebooks/944) | none |
| `origin-of-species-t7-009` | T7 | *On the Origin of Species By Means of Natural Selection*, Charles Darwin | CHAPTER V. LAWS OF VARIATION. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1228) | none |
| `voyage-of-the-beagle-t6-020` | T6 | *The Voyage of the Beagle*, Charles Darwin | GALAPAGOS ARCHIPELAGO | [Project Gutenberg](https://www.gutenberg.org/ebooks/944) | none |
| `origin-of-species-t7-009` | T7 | *On the Origin of Species By Means of Natural Selection*, Charles Darwin | CHAPTER V. LAWS OF VARIATION. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1228) | none |
| `voyage-of-the-beagle-t6-020` | T6 | *The Voyage of the Beagle*, Charles Darwin | GALAPAGOS ARCHIPELAGO | [Project Gutenberg](https://www.gutenberg.org/ebooks/944) | none |
| `origin-of-species-t7-009` | T7 | *On the Origin of Species By Means of Natural Selection*, Charles Darwin | CHAPTER V. LAWS OF VARIATION. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1228) | none |
| `federalist-papers-t7-012` | T7 | *The Federalist Papers*, Alexander Hamilton | HAMILTON | [Project Gutenberg](https://www.gutenberg.org/ebooks/1404) | none |
| `us-constitution-t7-006` | T7 | *The United States Constitution*, United States | THE CONSTITUTION OF THE UNITED STATES OF AMERICA, 1787 | [Project Gutenberg](https://www.gutenberg.org/ebooks/5) | fairness review: Remove the standalone section-number heading from the reading passage. |
| `federalist-papers-t7-012` | T7 | *The Federalist Papers*, Alexander Hamilton | HAMILTON | [Project Gutenberg](https://www.gutenberg.org/ebooks/1404) | none |
| `us-constitution-t7-006` | T7 | *The United States Constitution*, United States | THE CONSTITUTION OF THE UNITED STATES OF AMERICA, 1787 | [Project Gutenberg](https://www.gutenberg.org/ebooks/5) | fairness review: Remove the standalone section-number heading from the reading passage. |
| `federalist-papers-t7-012` | T7 | *The Federalist Papers*, Alexander Hamilton | HAMILTON | [Project Gutenberg](https://www.gutenberg.org/ebooks/1404) | none |
| `us-constitution-t7-006` | T7 | *The United States Constitution*, United States | THE CONSTITUTION OF THE UNITED STATES OF AMERICA, 1787 | [Project Gutenberg](https://www.gutenberg.org/ebooks/5) | fairness review: Remove the standalone section-number heading from the reading passage. |
| `federalist-papers-t7-023` | T7 | *The Federalist Papers*, Alexander Hamilton | HAMILTON | [Project Gutenberg](https://www.gutenberg.org/ebooks/1404) | none |
| `us-constitution-t7-004` | T7 | *The United States Constitution*, United States | THE CONSTITUTION OF THE UNITED STATES OF AMERICA, 1787 | [Project Gutenberg](https://www.gutenberg.org/ebooks/5) | none |
| `federalist-papers-t7-023` | T7 | *The Federalist Papers*, Alexander Hamilton | HAMILTON | [Project Gutenberg](https://www.gutenberg.org/ebooks/1404) | none |
| `us-constitution-t7-004` | T7 | *The United States Constitution*, United States | THE CONSTITUTION OF THE UNITED STATES OF AMERICA, 1787 | [Project Gutenberg](https://www.gutenberg.org/ebooks/5) | none |
| `federalist-papers-t7-023` | T7 | *The Federalist Papers*, Alexander Hamilton | HAMILTON | [Project Gutenberg](https://www.gutenberg.org/ebooks/1404) | none |
| `us-constitution-t7-004` | T7 | *The United States Constitution*, United States | THE CONSTITUTION OF THE UNITED STATES OF AMERICA, 1787 | [Project Gutenberg](https://www.gutenberg.org/ebooks/5) | none |
| `narrative-of-frederick-douglass-t6-012` | T6 | *Narrative of the Life of Frederick Douglass, an American Slave*, Frederick Douglass | CHAPTER VII | [Project Gutenberg](https://www.gutenberg.org/ebooks/23) | modern spelling: any one → anyone |
| `lincoln-speeches-and-letters-t5-008` | T5 | *Speeches & Letters of Abraham Lincoln, 1832-1865*, Abraham Lincoln | HUMOROUS ACCOUNT OF HIS EXPERIENCES WITH A LADY HE WAS REQUESTED TO MARRY | [Project Gutenberg](https://www.gutenberg.org/ebooks/14721) | none |
| `narrative-of-frederick-douglass-t6-012` | T6 | *Narrative of the Life of Frederick Douglass, an American Slave*, Frederick Douglass | CHAPTER VII | [Project Gutenberg](https://www.gutenberg.org/ebooks/23) | modern spelling: any one → anyone |
| `lincoln-speeches-and-letters-t5-008` | T5 | *Speeches & Letters of Abraham Lincoln, 1832-1865*, Abraham Lincoln | HUMOROUS ACCOUNT OF HIS EXPERIENCES WITH A LADY HE WAS REQUESTED TO MARRY | [Project Gutenberg](https://www.gutenberg.org/ebooks/14721) | none |
| `narrative-of-frederick-douglass-t6-012` | T6 | *Narrative of the Life of Frederick Douglass, an American Slave*, Frederick Douglass | CHAPTER VII | [Project Gutenberg](https://www.gutenberg.org/ebooks/23) | modern spelling: any one → anyone |
| `lincoln-speeches-and-letters-t5-008` | T5 | *Speeches & Letters of Abraham Lincoln, 1832-1865*, Abraham Lincoln | HUMOROUS ACCOUNT OF HIS EXPERIENCES WITH A LADY HE WAS REQUESTED TO MARRY | [Project Gutenberg](https://www.gutenberg.org/ebooks/14721) | none |
| `red-badge-of-courage-t6-021` | T6 | *The Red Badge of Courage: An Episode of the American Civil War*, Stephen Crane | CHAPTER I. CHAPTER II. CHAPTER III. CHAPTER IV. CHAPTER V. CHAPTER VI. CHAPTER V | [Project Gutenberg](https://www.gutenberg.org/ebooks/73) | none |
| `lincoln-speeches-and-letters-t5-024` | T5 | *Speeches & Letters of Abraham Lincoln, 1832-1865*, Abraham Lincoln | ABRAHAM LINCOLN. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14721) | none |
| `red-badge-of-courage-t6-021` | T6 | *The Red Badge of Courage: An Episode of the American Civil War*, Stephen Crane | CHAPTER I. CHAPTER II. CHAPTER III. CHAPTER IV. CHAPTER V. CHAPTER VI. CHAPTER V | [Project Gutenberg](https://www.gutenberg.org/ebooks/73) | none |
| `lincoln-speeches-and-letters-t5-024` | T5 | *Speeches & Letters of Abraham Lincoln, 1832-1865*, Abraham Lincoln | ABRAHAM LINCOLN. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14721) | none |
| `red-badge-of-courage-t6-021` | T6 | *The Red Badge of Courage: An Episode of the American Civil War*, Stephen Crane | CHAPTER I. CHAPTER II. CHAPTER III. CHAPTER IV. CHAPTER V. CHAPTER VI. CHAPTER V | [Project Gutenberg](https://www.gutenberg.org/ebooks/73) | none |
| `lincoln-speeches-and-letters-t5-024` | T5 | *Speeches & Letters of Abraham Lincoln, 1832-1865*, Abraham Lincoln | ABRAHAM LINCOLN. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14721) | none |
| `voyage-of-the-beagle-t6-009` | T6 | *The Voyage of the Beagle*, Charles Darwin | BANDA ORIENTAL AND PATAGONIA | [Project Gutenberg](https://www.gutenberg.org/ebooks/944) | none |
| `fabre-life-of-the-spider-t5-013` | T5 | *The Life of the Spider*, Jean-Henri Fabre | CHAPTER VII: THE SPIDERS' EXODUS | [Project Gutenberg](https://www.gutenberg.org/ebooks/1887) | none |
| `voyage-of-the-beagle-t6-009` | T6 | *The Voyage of the Beagle*, Charles Darwin | BANDA ORIENTAL AND PATAGONIA | [Project Gutenberg](https://www.gutenberg.org/ebooks/944) | none |
| `fabre-life-of-the-spider-t5-013` | T5 | *The Life of the Spider*, Jean-Henri Fabre | CHAPTER VII: THE SPIDERS' EXODUS | [Project Gutenberg](https://www.gutenberg.org/ebooks/1887) | none |
| `voyage-of-the-beagle-t6-009` | T6 | *The Voyage of the Beagle*, Charles Darwin | BANDA ORIENTAL AND PATAGONIA | [Project Gutenberg](https://www.gutenberg.org/ebooks/944) | none |
| `fabre-life-of-the-spider-t5-013` | T5 | *The Life of the Spider*, Jean-Henri Fabre | CHAPTER VII: THE SPIDERS' EXODUS | [Project Gutenberg](https://www.gutenberg.org/ebooks/1887) | none |
| `up-from-slavery-t6-018` | T6 | *Up from Slavery: An Autobiography*, Booker T. Washington | Chapter X. A Harder Task Than Making Bricks Without Straw | [Project Gutenberg](https://www.gutenberg.org/ebooks/2376) | none |
| `lincoln-speeches-and-letters-t5-004` | T5 | *Speeches & Letters of Abraham Lincoln, 1832-1865*, Abraham Lincoln | HUMOROUS ACCOUNT OF HIS EXPERIENCES WITH A LADY HE WAS REQUESTED TO MARRY | [Project Gutenberg](https://www.gutenberg.org/ebooks/14721) | modern spelling: any one → anyone |
| `up-from-slavery-t6-018` | T6 | *Up from Slavery: An Autobiography*, Booker T. Washington | Chapter X. A Harder Task Than Making Bricks Without Straw | [Project Gutenberg](https://www.gutenberg.org/ebooks/2376) | none |
| `lincoln-speeches-and-letters-t5-004` | T5 | *Speeches & Letters of Abraham Lincoln, 1832-1865*, Abraham Lincoln | HUMOROUS ACCOUNT OF HIS EXPERIENCES WITH A LADY HE WAS REQUESTED TO MARRY | [Project Gutenberg](https://www.gutenberg.org/ebooks/14721) | modern spelling: any one → anyone |
| `up-from-slavery-t6-018` | T6 | *Up from Slavery: An Autobiography*, Booker T. Washington | Chapter X. A Harder Task Than Making Bricks Without Straw | [Project Gutenberg](https://www.gutenberg.org/ebooks/2376) | none |
| `lincoln-speeches-and-letters-t5-004` | T5 | *Speeches & Letters of Abraham Lincoln, 1832-1865*, Abraham Lincoln | HUMOROUS ACCOUNT OF HIS EXPERIENCES WITH A LADY HE WAS REQUESTED TO MARRY | [Project Gutenberg](https://www.gutenberg.org/ebooks/14721) | modern spelling: any one → anyone |
| `mcguffey-eclectic-primer-t2-002` | T2 | *McGuffey's Eclectic Primer, Revised Edition*, William Holmes McGuffey | LESSON XXXV.--REVIEW. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14642) | none |
| `burgess-animal-book-t2-e002` | T2 | *The Burgess Animal Book for Children*, Thornton W. Burgess | CHAPTER XII A Lumberman and Engineer | [Project Gutenberg](https://www.gutenberg.org/ebooks/2441) | none |
| `mcguffey-first-reader-t2-003` | T2 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON XXXIX. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | Fairness review: Repaired syllable splits/OCR: all yon could → all you could. |
| `old-granny-fox-t2-005` | T2 | *Old Granny Fox*, Thornton W. Burgess | CHAPTER XVI Reddy Is Made Truly Happy | [Project Gutenberg](https://www.gutenberg.org/ebooks/4980) | none |
| `mcguffey-first-reader-t1-031` | T1 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON L. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `burgess-bird-book-t1-052` | T1 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `aesop-for-children-t2-025` | T2 | *The Aesop for Children*, Aesop | THE LARK AND HER YOUNG ONES | [Project Gutenberg](https://www.gutenberg.org/ebooks/19994) | none |
| `mother-west-winds-children-t1-011` | T1 | *Mother West Wind's Children*, Thornton W. Burgess | THE DISAPPOINTED BUSH | [Project Gutenberg](https://www.gutenberg.org/ebooks/20877) | none |
| `aesop-for-children-t2-003` | T2 | *The Aesop for Children*, Aesop | THE FOX AND THE GRAPES | [Project Gutenberg](https://www.gutenberg.org/ebooks/19994) | none |
| `fifty-famous-people-t2-041` | T2 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | "TRY, TRY AGAIN!" | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `aesop-for-children-t2-014` | T2 | *The Aesop for Children*, Aesop | THE PEACOCK AND THE CRANE | [Project Gutenberg](https://www.gutenberg.org/ebooks/19994) | none |
| `burgess-bird-book-t2-024` | T2 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `old-granny-fox-t2-003` | T2 | *Old Granny Fox*, Thornton W. Burgess | CHAPTER XI After The Storm | [Project Gutenberg](https://www.gutenberg.org/ebooks/4980) | none |
| `aesop-for-children-t2-007` | T2 | *The Aesop for Children*, Aesop | THE TRAVELERS AND THE PURSE | [Project Gutenberg](https://www.gutenberg.org/ebooks/19994) | none |
| `fifty-famous-people-t2-018` | T2 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | THE SHEPHERD-BOY PAINTER | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t2-020` | T2 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | OUR FIRST GREAT PAINTER | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `mcguffey-first-reader-t2-004` | T2 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON LXIII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `fifty-famous-people-t2-021` | T2 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | I | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-stories-retold-t2-021` | T2 | *Fifty Famous Stories Retold*, James Baldwin | DOCTOR GOLDSMITH. | [Project Gutenberg](https://www.gutenberg.org/ebooks/18442) | none |
| `fifty-famous-stories-retold-t2-030` | T2 | *Fifty Famous Stories Retold*, James Baldwin | II. THE KITCHEN. | [Project Gutenberg](https://www.gutenberg.org/ebooks/18442) | Fairness review: Repaired syllable splits/OCR: Fitz-war´ren → Fitzwarren. |
| `fifty-famous-people-t2-041` | T2 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | "TRY, TRY AGAIN!" | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-stories-retold-t3-006` | T3 | *Fifty Famous Stories Retold*, James Baldwin | BRUCE AND THE SPIDER. | [Project Gutenberg](https://www.gutenberg.org/ebooks/18442) | Fairness review: Repaired syllable splits/OCR: fas-tened → fastened. |
| `burgess-bird-book-t3-002` | T3 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t2-020` | T2 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t3-009` | T3 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | Fairness review: Repaired syllable splits/OCR: straight hack to our nest → straight back to our nest, with spats and streaks → with spots and streaks. |
| `burgess-bird-book-t2-007` | T2 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | Fairness review: Removed an orphan speech tag left after an omitted verse. |
| `burgess-bird-book-t2-006` | T2 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t3-024` | T3 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t3-022` | T3 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | Fairness review: Restored Peter’s omitted question from the source before Dotty answers no. |
| `burgess-bird-book-t2-028` | T2 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `fifty-famous-people-t3-002` | T3 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | WRITING A COMPOSITION | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `fifty-famous-people-t2-020` | T2 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | OUR FIRST GREAT PAINTER | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `aesop-for-children-t2-010` | T2 | *The Aesop for Children*, Aesop | THE TRAVELERS AND THE SEA | [Project Gutenberg](https://www.gutenberg.org/ebooks/19994) | none |
| `fifty-famous-people-t2-050` | T2 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | I | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `winnie-the-pooh-t3-001` | T3 | *Winnie-the-Pooh*, A. A. Milne | IN WHICH EEYORE HAS A BIRTHDAY AND GETS TWO PRESENTS | [Project Gutenberg](https://www.gutenberg.org/ebooks/67098) | Fairness review: Restored the omitted source sentence separating Piglet’s and Pooh’s journeys and naming Pooh’s jar of honey. |
| `fifty-famous-stories-retold-t2-034` | T2 | *Fifty Famous Stories Retold*, James Baldwin | MIGNON. | [Project Gutenberg](https://www.gutenberg.org/ebooks/18442) | none |
| `fifty-famous-people-t3-001` | T3 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | SPEAKING A PIECE | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `mcguffey-first-reader-t2-004` | T2 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON LXIII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `burgess-bird-book-t3-005` | T3 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t2-012` | T2 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `fifty-famous-people-t3-006` | T3 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | II | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `black-beauty-t4-004` | T4 | *Black Beauty*, Anna Sewell | Part II | [Project Gutenberg](https://www.gutenberg.org/ebooks/271) | none |
| `burgess-bird-book-t3-002` | T3 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t3-005` | T3 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t3-015` | T3 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t3-019` | T3 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t3-017` | T3 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `burgess-bird-book-t3-020` | T3 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `andersens-fairy-tales-t4-007` | T4 | *Andersen's Fairy Tales*, H. C. Andersen | THE OLD HOUSE | [Project Gutenberg](https://www.gutenberg.org/ebooks/1597) | none |
| `heidi-t3-003` | T3 | *Heidi*, Johanna Spyri | CHAPTER XV. PREPARATIONS FOR A JOURNEY | [Project Gutenberg](https://www.gutenberg.org/ebooks/1448) | none |
| `blue-fairy-book-t4-007` | T4 | *The Blue Fairy Book*, Andrew Lang | SNOW-WHITE AND ROSE-RED | [Project Gutenberg](https://www.gutenberg.org/ebooks/503) | none |
| `grimms-fairy-tales-t4-012` | T4 | *Grimms' Fairy Tales*, Jacob Grimm | SNOW-WHITE AND ROSE-RED | [Project Gutenberg](https://www.gutenberg.org/ebooks/2591) | none |
| `andersens-fairy-tales-t4-006` | T4 | *Andersen's Fairy Tales*, H. C. Andersen | THE ELDERBUSH | [Project Gutenberg](https://www.gutenberg.org/ebooks/1597) | none |
| `fifty-famous-people-t3-002` | T3 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | WRITING A COMPOSITION | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `aesop-for-children-t3-001` | T3 | *The Aesop for Children*, Aesop | THE LION AND THE MOUSE | [Project Gutenberg](https://www.gutenberg.org/ebooks/19994) | none |
| `wonderful-wizard-of-oz-t4-003` | T4 | *The Wonderful Wizard of Oz*, L. Frank Baum | Chapter IX The Queen of the Field Mice | [Project Gutenberg](https://www.gutenberg.org/ebooks/55) | none |
| `black-beauty-t4-001` | T4 | *Black Beauty*, Anna Sewell | Part I | [Project Gutenberg](https://www.gutenberg.org/ebooks/271) | none |
| `black-beauty-t4-007` | T4 | *Black Beauty*, Anna Sewell | Part II | [Project Gutenberg](https://www.gutenberg.org/ebooks/271) | none |
| `black-beauty-t4-005` | T4 | *Black Beauty*, Anna Sewell | Part II | [Project Gutenberg](https://www.gutenberg.org/ebooks/271) | restored the source introduction of the farmer and his examination of the horse’s foot |
| `wind-in-the-willows-t3-003` | T3 | *The Wind in the Willows*, Kenneth Grahame | III. THE WILD WOOD | [Project Gutenberg](https://www.gutenberg.org/ebooks/289) | modern spelling: to-day → today |
| `pinocchio-t3-006` | T3 | *The Adventures of Pinocchio*, Carlo Collodi | CHAPTER 36 | [Project Gutenberg](https://www.gutenberg.org/ebooks/500) | Fairness review: Trimmed a dangling question from a later scene after the omitted return home. |
| `fifty-famous-stories-retold-t3-008` | T3 | *Fifty Famous Stories Retold*, James Baldwin | SIR WALTER RALEIGH. | [Project Gutenberg](https://www.gutenberg.org/ebooks/18442) | none |
| `aesop-for-children-t3-001` | T3 | *The Aesop for Children*, Aesop | THE LION AND THE MOUSE | [Project Gutenberg](https://www.gutenberg.org/ebooks/19994) | none |
| `grimms-fairy-tales-t4-007` | T4 | *Grimms' Fairy Tales*, Jacob Grimm | THE GOLDEN GOOSE | [Project Gutenberg](https://www.gutenberg.org/ebooks/2591) | none |
| `grimms-fairy-tales-t4-007` | T4 | *Grimms' Fairy Tales*, Jacob Grimm | THE GOLDEN GOOSE | [Project Gutenberg](https://www.gutenberg.org/ebooks/2591) | none |
| `grimms-fairy-tales-t4-012` | T4 | *Grimms' Fairy Tales*, Jacob Grimm | SNOW-WHITE AND ROSE-RED | [Project Gutenberg](https://www.gutenberg.org/ebooks/2591) | none |
| `pinocchio-t3-004` | T3 | *The Adventures of Pinocchio*, Carlo Collodi | CHAPTER 29 | [Project Gutenberg](https://www.gutenberg.org/ebooks/500) | none |
| `red-fairy-book-t4-004` | T4 | *The Red Fairy Book*, Andrew Lang | THE THREE PRINCESSES OF WHITELAND | [Project Gutenberg](https://www.gutenberg.org/ebooks/540) | none |
| `wind-in-the-willows-t3-005` | T3 | *The Wind in the Willows*, Kenneth Grahame | X. THE FURTHER ADVENTURES OF TOAD | [Project Gutenberg](https://www.gutenberg.org/ebooks/289) | none |
| `wonderful-wizard-of-oz-t3-001` | T3 | *The Wonderful Wizard of Oz*, L. Frank Baum | Chapter XV The Discovery of Oz, the Terrible | [Project Gutenberg](https://www.gutenberg.org/ebooks/55) | none |
| `andersens-fairy-tales-t3-002` | T3 | *Andersen's Fairy Tales*, H. C. Andersen | THE FIR TREE | [Project Gutenberg](https://www.gutenberg.org/ebooks/1597) | none |
| `wind-in-the-willows-t3-001` | T3 | *The Wind in the Willows*, Kenneth Grahame | I. THE RIVER BANK | [Project Gutenberg](https://www.gutenberg.org/ebooks/289) | modern spelling: to-day → today |
| `fifty-famous-stories-retold-t3-017` | T3 | *Fifty Famous Stories Retold*, James Baldwin | DIOGENES THE WISE MAN. | [Project Gutenberg](https://www.gutenberg.org/ebooks/18442) | none |
| `fifty-famous-people-t3-010` | T3 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | I | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | removed a bracketed note or footnote marker |
| `fifty-famous-stories-retold-t3-006` | T3 | *Fifty Famous Stories Retold*, James Baldwin | BRUCE AND THE SPIDER. | [Project Gutenberg](https://www.gutenberg.org/ebooks/18442) | Fairness review: Repaired syllable splits/OCR: fas-tened → fastened. |
| `old-granny-fox-t3-003` | T3 | *Old Granny Fox*, Thornton W. Burgess | CHAPTER XXIV A Midnight Visit | [Project Gutenberg](https://www.gutenberg.org/ebooks/4980) | none |
| `burgess-animal-book-t3-002` | T3 | *The Burgess Animal Book for Children*, Thornton W. Burgess | CHAPTER XV Two Unlike Little Cousins | [Project Gutenberg](https://www.gutenberg.org/ebooks/2441) | modern spelling: to-morrow → tomorrow; Fairness review: Repaired syllable splits/OCR: paths though the tall grass → paths through the tall grass. |
| `fifty-famous-people-t3-005` | T3 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | I | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | modern spelling: To-day → Today |
| `pinocchio-t3-006` | T3 | *The Adventures of Pinocchio*, Carlo Collodi | CHAPTER 36 | [Project Gutenberg](https://www.gutenberg.org/ebooks/500) | Fairness review: Trimmed a dangling question from a later scene after the omitted return home. |
| `wind-in-the-willows-t4-009` | T4 | *The Wind in the Willows*, Kenneth Grahame | XI. “LIKE SUMMER TEMPESTS CAME HIS TEARS” | [Project Gutenberg](https://www.gutenberg.org/ebooks/289) | none |
| `heidi-t4-001` | T4 | *Heidi*, Johanna Spyri | CHAPTER III. OUT WITH THE GOATS | [Project Gutenberg](https://www.gutenberg.org/ebooks/1448) | restored the grandfather’s source instructions before Heidi obeys and his reply about mountain names |
| `anne-of-green-gables-t5-006` | T5 | *Anne of Green Gables*, L. M. Montgomery | CHAPTER VIII. Anne’s Bringing-up Is Begun | [Project Gutenberg](https://www.gutenberg.org/ebooks/45) | none |
| `tom-sawyer-t5-002` | T5 | *The Adventures of Tom Sawyer, Complete*, Mark Twain | CHAPTER VI | [Project Gutenberg](https://www.gutenberg.org/ebooks/74) | none |
| `pinocchio-t4-005` | T4 | *The Adventures of Pinocchio*, Carlo Collodi | CHAPTER 31 | [Project Gutenberg](https://www.gutenberg.org/ebooks/500) | none |
| `around-the-world-in-eighty-days-t5-002` | T5 | *Around the World in Eighty Days*, Jules Verne | CHAPTER VI. IN WHICH FIX, THE DETECTIVE, BETRAYS A VERY NATURAL IMPATIENCE | [Project Gutenberg](https://www.gutenberg.org/ebooks/103) | none |
| `merry-adventures-of-robin-hood-t5-020` | T5 | *The Merry Adventures of Robin Hood*, Howard Pyle | THE LOVING YOUTH AND THE SCORNFUL MAID | [Project Gutenberg](https://www.gutenberg.org/ebooks/10148) | none |
| `heidi-t4-004` | T4 | *Heidi*, Johanna Spyri | CHAPTER XX. NEWS FROM DISTANT FRIENDS | [Project Gutenberg](https://www.gutenberg.org/ebooks/1448) | none |
| `secret-garden-t5-016` | T5 | *The Secret Garden*, Frances Hodgson Burnett | CHAPTER XX. “I SHALL LIVE FOREVER—AND EVER—AND EVER!” | [Project Gutenberg](https://www.gutenberg.org/ebooks/113) | none |
| `a-little-princess-t5-014` | T5 | *A Little Princess*, Frances Hodgson Burnett | MISS MINCHIN, | [Project Gutenberg](https://www.gutenberg.org/ebooks/146) | restored the original lead-in establishing that Sara’s opening speech is a private thought |
| `secret-garden-t5-019` | T5 | *The Secret Garden*, Frances Hodgson Burnett | CHAPTER XXIII. MAGIC | [Project Gutenberg](https://www.gutenberg.org/ebooks/113) | restored Colin’s source question and attribution before Mary’s opening reply |
| `fabre-insect-adventures-t5-008` | T5 | *Insect Adventures*, Jean-Henri Fabre | THE COTTON-BEES AND RESIN-BEES | [Project Gutenberg](https://www.gutenberg.org/ebooks/45812) | none |
| `fabre-life-of-the-spider-t5-005` | T5 | *The Life of the Spider*, Jean-Henri Fabre | CHAPTER II: THE BANDED EPEIRA | [Project Gutenberg](https://www.gutenberg.org/ebooks/1887) | none |
| `fabre-insect-adventures-t5-018` | T5 | *Insect Adventures*, Jean-Henri Fabre | THE NEST | [Project Gutenberg](https://www.gutenberg.org/ebooks/45812) | none |
| `fabre-life-of-the-spider-t5-004` | T5 | *The Life of the Spider*, Jean-Henri Fabre | CHAPTER II: THE BANDED EPEIRA | [Project Gutenberg](https://www.gutenberg.org/ebooks/1887) | rejoined a sentence incorrectly split at the scientific-name abbreviation |
| `fabre-insect-adventures-t5-007` | T5 | *Insect Adventures*, Jean-Henri Fabre | THE DOORKEEPERS | [Project Gutenberg](https://www.gutenberg.org/ebooks/45812) | restored the doorkeeping Bee’s source threat before the Ant’s response |
| `fabre-life-of-the-spider-t5-022` | T5 | *The Life of the Spider*, Jean-Henri Fabre | CHAPTER XIV: THE GARDEN SPIDERS: THE QUESTION OF PROPERTY | [Project Gutenberg](https://www.gutenberg.org/ebooks/1887) | none |
| `kidnapped-t5-010` | T5 | *Kidnapped*, Robert Louis Stevenson | THE LOSS OF THE BRIG | [Project Gutenberg](https://www.gutenberg.org/ebooks/421) | none |
| `tom-sawyer-t5-006` | T5 | *The Adventures of Tom Sawyer, Complete*, Mark Twain | CHAPTER XV | [Project Gutenberg](https://www.gutenberg.org/ebooks/74) | none |
| `around-the-world-in-eighty-days-t5-010` | T5 | *Around the World in Eighty Days*, Jules Verne | CHAPTER XVIII. IN WHICH PHILEAS FOGG, PASSEPARTOUT, AND FIX GO EACH ABOUT HIS BU | [Project Gutenberg](https://www.gutenberg.org/ebooks/103) | none |
| `swiss-family-robinson-t5-015` | T5 | *Swiss Family Robinson*, Johann David Wyss | Chapter 10 | [Project Gutenberg](https://www.gutenberg.org/ebooks/3836) | none |
| `a-little-princess-t5-002` | T5 | *A Little Princess*, Frances Hodgson Burnett | MISS MINCHIN, | [Project Gutenberg](https://www.gutenberg.org/ebooks/146) | none |
| `black-beauty-t4-009` | T4 | *Black Beauty*, Anna Sewell | Part III | [Project Gutenberg](https://www.gutenberg.org/ebooks/271) | modern spelling: to-day → today |
| `lincoln-speeches-and-letters-t5-004` | T5 | *Speeches & Letters of Abraham Lincoln, 1832-1865*, Abraham Lincoln | HUMOROUS ACCOUNT OF HIS EXPERIENCES WITH A LADY HE WAS REQUESTED TO MARRY | [Project Gutenberg](https://www.gutenberg.org/ebooks/14721) | modern spelling: any one → anyone |
| `little-women-t5-022` | T5 | *Little Women*, Louisa May Alcott | CHAPTER THIRTY-NINE LAZY LAURENCE | [Project Gutenberg](https://www.gutenberg.org/ebooks/514) | none |
| `lincoln-speeches-and-letters-t5-007` | T5 | *Speeches & Letters of Abraham Lincoln, 1832-1865*, Abraham Lincoln | HUMOROUS ACCOUNT OF HIS EXPERIENCES WITH A LADY HE WAS REQUESTED TO MARRY | [Project Gutenberg](https://www.gutenberg.org/ebooks/14721) | modern spelling: any one → anyone |
| `merry-adventures-of-robin-hood-t5-017` | T5 | *The Merry Adventures of Robin Hood*, Howard Pyle | THE LOVING YOUTH AND THE SCORNFUL MAID | [Project Gutenberg](https://www.gutenberg.org/ebooks/10148) | none |
| `lincoln-speeches-and-letters-t5-024` | T5 | *Speeches & Letters of Abraham Lincoln, 1832-1865*, Abraham Lincoln | ABRAHAM LINCOLN. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14721) | none |
| `red-fairy-book-t4-002` | T4 | *The Red Fairy Book*, Andrew Lang | THE ENCHANTED PIG | [Project Gutenberg](https://www.gutenberg.org/ebooks/540) | none |
| `lincoln-speeches-and-letters-t5-016` | T5 | *Speeches & Letters of Abraham Lincoln, 1832-1865*, Abraham Lincoln | A. LINCOLN. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14721) | none |
| `little-women-t5-010` | T5 | *Little Women*, Louisa May Alcott | CHAPTER SIXTEEN LETTERS | [Project Gutenberg](https://www.gutenberg.org/ebooks/514) | none |
| `fabre-insect-adventures-t5-016` | T5 | *Insect Adventures*, Jean-Henri Fabre | THE BOY WHO LOVED INSECTS | [Project Gutenberg](https://www.gutenberg.org/ebooks/45812) | none |
| `secret-garden-t5-006` | T5 | *The Secret Garden*, Frances Hodgson Burnett | CHAPTER X. DICKON | [Project Gutenberg](https://www.gutenberg.org/ebooks/113) | none |
| `fabre-insect-adventures-t5-011` | T5 | *Insect Adventures*, Jean-Henri Fabre | THE PINE CATERPILLAR | [Project Gutenberg](https://www.gutenberg.org/ebooks/45812) | none |
| `secret-garden-t5-007` | T5 | *The Secret Garden*, Frances Hodgson Burnett | CHAPTER X. DICKON | [Project Gutenberg](https://www.gutenberg.org/ebooks/113) | none |
| `fabre-insect-adventures-t5-001` | T5 | *Insect Adventures*, Jean-Henri Fabre | MY FIRST POND | [Project Gutenberg](https://www.gutenberg.org/ebooks/45812) | none |
| `swiss-family-robinson-t5-022` | T5 | *Swiss Family Robinson*, Johann David Wyss | Chapter 13 | [Project Gutenberg](https://www.gutenberg.org/ebooks/3836) | none |
| `narrative-of-frederick-douglass-t6-015` | T6 | *Narrative of the Life of Frederick Douglass, an American Slave*, Frederick Douglass | CHAPTER VIII | [Project Gutenberg](https://www.gutenberg.org/ebooks/23) | none |
| `lincoln-speeches-and-letters-t5-013` | T5 | *Speeches & Letters of Abraham Lincoln, 1832-1865*, Abraham Lincoln | A. LINCOLN. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14721) | none |
| `up-from-slavery-t6-002` | T6 | *Up from Slavery: An Autobiography*, Booker T. Washington | Chapter I. A Slave Among Slaves | [Project Gutenberg](https://www.gutenberg.org/ebooks/2376) | none |
| `lincoln-speeches-and-letters-t5-024` | T5 | *Speeches & Letters of Abraham Lincoln, 1832-1865*, Abraham Lincoln | ABRAHAM LINCOLN. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14721) | none |
| `up-from-slavery-t6-003` | T6 | *Up from Slavery: An Autobiography*, Booker T. Washington | Chapter I. A Slave Among Slaves | [Project Gutenberg](https://www.gutenberg.org/ebooks/2376) | none |
| `lincoln-speeches-and-letters-t5-008` | T5 | *Speeches & Letters of Abraham Lincoln, 1832-1865*, Abraham Lincoln | HUMOROUS ACCOUNT OF HIS EXPERIENCES WITH A LADY HE WAS REQUESTED TO MARRY | [Project Gutenberg](https://www.gutenberg.org/ebooks/14721) | none |
| `up-from-slavery-t6-007` | T6 | *Up from Slavery: An Autobiography*, Booker T. Washington | Chapter III. The Struggle For An Education | [Project Gutenberg](https://www.gutenberg.org/ebooks/2376) | none |
| `lincoln-speeches-and-letters-t5-006` | T5 | *Speeches & Letters of Abraham Lincoln, 1832-1865*, Abraham Lincoln | HUMOROUS ACCOUNT OF HIS EXPERIENCES WITH A LADY HE WAS REQUESTED TO MARRY | [Project Gutenberg](https://www.gutenberg.org/ebooks/14721) | modern spelling: to-day → today; modern spelling: to-morrow → tomorrow |
| `up-from-slavery-t6-008` | T6 | *Up from Slavery: An Autobiography*, Booker T. Washington | Chapter III. The Struggle For An Education | [Project Gutenberg](https://www.gutenberg.org/ebooks/2376) | none |
| `a-little-princess-t5-018` | T5 | *A Little Princess*, Frances Hodgson Burnett | MISS MINCHIN, | [Project Gutenberg](https://www.gutenberg.org/ebooks/146) | none |
| `voyage-of-the-beagle-t6-012` | T6 | *The Voyage of the Beagle*, Charles Darwin | SANTA CRUZ, PATAGONIA, AND THE FALKLAND ISLANDS | [Project Gutenberg](https://www.gutenberg.org/ebooks/944) | none |
| `jungle-book-t5-007` | T5 | *The Jungle Book*, Rudyard Kipling | THAT HE SANG AT THE COUNCIL ROCK WHEN HE DANCED ON SHERE KHAN’S HIDE | [Project Gutenberg](https://www.gutenberg.org/ebooks/236) | none |
| `autobiography-of-benjamin-franklin-t6-007` | T6 | *Autobiography of Benjamin Franklin*, Benjamin Franklin | FIRST VISIT TO LONDON | [Project Gutenberg](https://www.gutenberg.org/ebooks/20203) | none |
| `lincoln-speeches-and-letters-t5-007` | T5 | *Speeches & Letters of Abraham Lincoln, 1832-1865*, Abraham Lincoln | HUMOROUS ACCOUNT OF HIS EXPERIENCES WITH A LADY HE WAS REQUESTED TO MARRY | [Project Gutenberg](https://www.gutenberg.org/ebooks/14721) | modern spelling: any one → anyone |
| `autobiography-of-benjamin-franklin-t6-009` | T6 | *Autobiography of Benjamin Franklin*, Benjamin Franklin | ALBANY PLAN OF UNION | [Project Gutenberg](https://www.gutenberg.org/ebooks/20203) | none |
| `lincoln-speeches-and-letters-t5-019` | T5 | *Speeches & Letters of Abraham Lincoln, 1832-1865*, Abraham Lincoln | A. LINCOLN. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14721) | none |
| `up-from-slavery-t6-015` | T6 | *Up from Slavery: An Autobiography*, Booker T. Washington | Chapter IX. Anxious Days And Sleepless Nights | [Project Gutenberg](https://www.gutenberg.org/ebooks/2376) | corrected an evident source transcription typo: I notice that → I noticed that |
| `christmas-carol-t6-008` | T6 | *A Christmas Carol in Prose; Being a Ghost Story of Christmas*, Charles Dickens | STAVE III: THE SECOND OF THE THREE SPIRITS | [Project Gutenberg](https://www.gutenberg.org/ebooks/46) | none |
| `chemical-history-of-a-candle-t6-011` | T6 | *The Chemical History of a Candle*, Michael Faraday | CARBON OR CHARCOAL—COAL-GAS—RESPIRATION AND ITS ANALOGY TO THE BURNING OF A CAND | [Project Gutenberg](https://www.gutenberg.org/ebooks/14474) | none |
| `secret-garden-t5-022` | T5 | *The Secret Garden*, Frances Hodgson Burnett | CHAPTER XXIV. “LET THEM LAUGH” | [Project Gutenberg](https://www.gutenberg.org/ebooks/113) | none |
| `narrative-of-frederick-douglass-t6-018` | T6 | *Narrative of the Life of Frederick Douglass, an American Slave*, Frederick Douglass | CHAPTER X | [Project Gutenberg](https://www.gutenberg.org/ebooks/23) | modern spelling: to-day → today |
| `a-little-princess-t5-018` | T5 | *A Little Princess*, Frances Hodgson Burnett | MISS MINCHIN, | [Project Gutenberg](https://www.gutenberg.org/ebooks/146) | none |
| `autobiography-of-benjamin-franklin-t6-008` | T6 | *Autobiography of Benjamin Franklin*, Benjamin Franklin | BEGINNING BUSINESS IN PHILADELPHIA | [Project Gutenberg](https://www.gutenberg.org/ebooks/20203) | removed a bracketed note or footnote marker; removed an editorial marginal note from the narrative |
| `merry-adventures-of-robin-hood-t5-018` | T5 | *The Merry Adventures of Robin Hood*, Howard Pyle | THE LOVING YOUTH AND THE SCORNFUL MAID | [Project Gutenberg](https://www.gutenberg.org/ebooks/10148) | restored Sir Richard’s source request to the lawyer before the refusal; corrected the source typo “bounder to him” to “bound to him” |
| `up-from-slavery-t6-018` | T6 | *Up from Slavery: An Autobiography*, Booker T. Washington | Chapter X. A Harder Task Than Making Bricks Without Straw | [Project Gutenberg](https://www.gutenberg.org/ebooks/2376) | none |
| `little-women-t5-007` | T5 | *Little Women*, Louisa May Alcott | CHAPTER ELEVEN EXPERIMENTS | [Project Gutenberg](https://www.gutenberg.org/ebooks/514) | none |
| `voyage-of-the-beagle-t6-012` | T6 | *The Voyage of the Beagle*, Charles Darwin | SANTA CRUZ, PATAGONIA, AND THE FALKLAND ISLANDS | [Project Gutenberg](https://www.gutenberg.org/ebooks/944) | none |
| `origin-of-species-t7-013` | T7 | *On the Origin of Species By Means of Natural Selection*, Charles Darwin | CHAPTER VI. DIFFICULTIES ON THEORY. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1228) | none |
| `walden-t7-023` | T7 | *Walden, and On The Duty Of Civil Disobedience*, Henry David Thoreau | COMPLEMENTAL VERSES | [Project Gutenberg](https://www.gutenberg.org/ebooks/205) | none |
| `origin-of-species-t7-005` | T7 | *On the Origin of Species By Means of Natural Selection*, Charles Darwin | CHAPTER III. STRUGGLE FOR EXISTENCE. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1228) | none |
| `autobiography-of-benjamin-franklin-t6-009` | T6 | *Autobiography of Benjamin Franklin*, Benjamin Franklin | ALBANY PLAN OF UNION | [Project Gutenberg](https://www.gutenberg.org/ebooks/20203) | none |
| `federalist-papers-t7-004` | T7 | *The Federalist Papers*, Alexander Hamilton | HAMILTON | [Project Gutenberg](https://www.gutenberg.org/ebooks/1404) | none |
| `frankenstein-t6-004` | T6 | *Frankenstein; or, The modern Prometheus*, Mary Wollstonecraft Shelley | Chapter 3 | [Project Gutenberg](https://www.gutenberg.org/ebooks/84) | none |
| `chemical-history-of-a-candle-t6-011` | T6 | *The Chemical History of a Candle*, Michael Faraday | CARBON OR CHARCOAL—COAL-GAS—RESPIRATION AND ITS ANALOGY TO THE BURNING OF A CAND | [Project Gutenberg](https://www.gutenberg.org/ebooks/14474) | none |
| `adventures-of-sherlock-holmes-t6-006` | T6 | *The Adventures of Sherlock Holmes*, Arthur Conan Doyle | III. A CASE OF IDENTITY | [Project Gutenberg](https://www.gutenberg.org/ebooks/1661) | restored source dialogue or verse omitted during extraction; no story content added |
| `emerson-essays-first-series-t7-015` | T7 | *Essays — First Series*, Ralph Waldo Emerson | SPIRITUAL LAWS | [Project Gutenberg](https://www.gutenberg.org/ebooks/2944) | none |
| `age-of-innocence-t7-002` | T7 | *The Age of Innocence*, Edith Wharton | IV. | [Project Gutenberg](https://www.gutenberg.org/ebooks/541) | none |
| `declaration-of-sentiments-t7-006` | T7 | *Declaration of Sentiments (Seneca Falls, 1848)*, Elizabeth Cady Stanton et al. |  | [Project Gutenberg](https://www.gutenberg.org/ebooks/28020) | none |
| `age-of-innocence-t7-009` | T7 | *The Age of Innocence*, Edith Wharton | XIII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/541) | none |
| `on-liberty-t7-004` | T7 | *On Liberty*, John Stuart Mill | INTRODUCTORY. | [Project Gutenberg](https://www.gutenberg.org/ebooks/34901) | none |
| `pride-and-prejudice-t7-014` | T7 | *Pride and Prejudice*, Jane Austen | CHAPTER XXVII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1342) | none |
| `emerson-essays-first-series-t7-019` | T7 | *Essays — First Series*, Ralph Waldo Emerson | LOVE | [Project Gutenberg](https://www.gutenberg.org/ebooks/2944) | none |
| `up-from-slavery-t6-012` | T6 | *Up from Slavery: An Autobiography*, Booker T. Washington | Chapter V. The Reconstruction Period | [Project Gutenberg](https://www.gutenberg.org/ebooks/2376) | none |
| `on-liberty-t7-007` | T7 | *On Liberty*, John Stuart Mill | OF THE LIBERTY OF THOUGHT AND DISCUSSION. | [Project Gutenberg](https://www.gutenberg.org/ebooks/34901) | modern spelling: any one → anyone |
| `up-from-slavery-t6-014` | T6 | *Up from Slavery: An Autobiography*, Booker T. Washington | Chapter VIII. Teaching School In A Stable And A Hen-House | [Project Gutenberg](https://www.gutenberg.org/ebooks/2376) | modern spelling: any one → anyone; corrected an evident source transcription typo: a coloured women → a coloured woman |
| `emerson-essays-first-series-t7-008` | T7 | *Essays — First Series*, Ralph Waldo Emerson | SELF-RELIANCE | [Project Gutenberg](https://www.gutenberg.org/ebooks/2944) | none |
| `walden-t7-024` | T7 | *Walden, and On The Duty Of Civil Disobedience*, Henry David Thoreau | COMPLEMENTAL VERSES | [Project Gutenberg](https://www.gutenberg.org/ebooks/205) | none |
| `origin-of-species-t7-025` | T7 | *On the Origin of Species By Means of Natural Selection*, Charles Darwin | CHAPTER XI. GEOGRAPHICAL DISTRIBUTION. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1228) | none |
| `federalist-papers-t7-009` | T7 | *The Federalist Papers*, Alexander Hamilton | MADISON, with HAMILTON | [Project Gutenberg](https://www.gutenberg.org/ebooks/1404) | none |
| `us-constitution-t7-007` | T7 | *The United States Constitution*, United States | THE CONSTITUTION OF THE UNITED STATES OF AMERICA, 1787 | [Project Gutenberg](https://www.gutenberg.org/ebooks/5) | none |
| `emerson-essays-first-series-t7-012` | T7 | *Essays — First Series*, Ralph Waldo Emerson | COMPENSATION | [Project Gutenberg](https://www.gutenberg.org/ebooks/2944) | none |
| `frankenstein-t6-014` | T6 | *Frankenstein; or, The modern Prometheus*, Mary Wollstonecraft Shelley | Chapter 17 | [Project Gutenberg](https://www.gutenberg.org/ebooks/84) | none |
| `emerson-essays-first-series-t7-017` | T7 | *Essays — First Series*, Ralph Waldo Emerson | SPIRITUAL LAWS | [Project Gutenberg](https://www.gutenberg.org/ebooks/2944) | none |
| `frankenstein-t6-012` | T6 | *Frankenstein; or, The modern Prometheus*, Mary Wollstonecraft Shelley | Chapter 12 | [Project Gutenberg](https://www.gutenberg.org/ebooks/84) | none |
| `lincoln-speeches-and-letters-t5-013` | T5 | *Speeches & Letters of Abraham Lincoln, 1832-1865*, Abraham Lincoln | A. LINCOLN. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14721) | none |
| `narrative-of-frederick-douglass-t6-021` | T6 | *Narrative of the Life of Frederick Douglass, an American Slave*, Frederick Douglass | CHAPTER XI | [Project Gutenberg](https://www.gutenberg.org/ebooks/23) | none |
| `lincoln-speeches-and-letters-t5-020` | T5 | *Speeches & Letters of Abraham Lincoln, 1832-1865*, Abraham Lincoln | A. LINCOLN. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14721) | none |
| `up-from-slavery-t6-003` | T6 | *Up from Slavery: An Autobiography*, Booker T. Washington | Chapter I. A Slave Among Slaves | [Project Gutenberg](https://www.gutenberg.org/ebooks/2376) | none |
| `lincoln-speeches-and-letters-t5-006` | T5 | *Speeches & Letters of Abraham Lincoln, 1832-1865*, Abraham Lincoln | HUMOROUS ACCOUNT OF HIS EXPERIENCES WITH A LADY HE WAS REQUESTED TO MARRY | [Project Gutenberg](https://www.gutenberg.org/ebooks/14721) | modern spelling: to-day → today; modern spelling: to-morrow → tomorrow |
| `little-women-t5-007` | T5 | *Little Women*, Louisa May Alcott | CHAPTER ELEVEN EXPERIMENTS | [Project Gutenberg](https://www.gutenberg.org/ebooks/514) | none |
| `adventures-of-sherlock-holmes-t6-008` | T6 | *The Adventures of Sherlock Holmes*, Arthur Conan Doyle | IV. THE BOSCOMBE VALLEY MYSTERY | [Project Gutenberg](https://www.gutenberg.org/ebooks/1661) | none |
| `lincoln-speeches-and-letters-t5-014` | T5 | *Speeches & Letters of Abraham Lincoln, 1832-1865*, Abraham Lincoln | A. LINCOLN. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14721) | none |
| `lincoln-speeches-and-letters-t5-007` | T5 | *Speeches & Letters of Abraham Lincoln, 1832-1865*, Abraham Lincoln | HUMOROUS ACCOUNT OF HIS EXPERIENCES WITH A LADY HE WAS REQUESTED TO MARRY | [Project Gutenberg](https://www.gutenberg.org/ebooks/14721) | modern spelling: any one → anyone |
| `little-women-t5-019` | T5 | *Little Women*, Louisa May Alcott | CHAPTER THIRTY-FOUR FRIEND | [Project Gutenberg](https://www.gutenberg.org/ebooks/514) | none |
| `narrative-of-frederick-douglass-t6-025` | T6 | *Narrative of the Life of Frederick Douglass, an American Slave*, Frederick Douglass | “JAMES W. C. PENNINGTON “New York, Sept. 15, 1838” | [Project Gutenberg](https://www.gutenberg.org/ebooks/23) | removed a bracketed note or footnote marker |
| `up-from-slavery-t6-003` | T6 | *Up from Slavery: An Autobiography*, Booker T. Washington | Chapter I. A Slave Among Slaves | [Project Gutenberg](https://www.gutenberg.org/ebooks/2376) | none |
| `chemical-history-of-a-candle-t6-007` | T6 | *The Chemical History of a Candle*, Michael Faraday | CARBON OR CHARCOAL—COAL-GAS—RESPIRATION AND ITS ANALOGY TO THE BURNING OF A CAND | [Project Gutenberg](https://www.gutenberg.org/ebooks/14474) | none |
| `chemical-history-of-a-candle-t6-008` | T6 | *The Chemical History of a Candle*, Michael Faraday | CARBON OR CHARCOAL—COAL-GAS—RESPIRATION AND ITS ANALOGY TO THE BURNING OF A CAND | [Project Gutenberg](https://www.gutenberg.org/ebooks/14474) | none |
| `emerson-essays-first-series-t7-030` | T7 | *Essays — First Series*, Ralph Waldo Emerson | INTELLECT | [Project Gutenberg](https://www.gutenberg.org/ebooks/2944) | none |
| `on-liberty-t7-005` | T7 | *On Liberty*, John Stuart Mill | OF THE LIBERTY OF THOUGHT AND DISCUSSION. | [Project Gutenberg](https://www.gutenberg.org/ebooks/34901) | none |
| `emerson-essays-first-series-t7-027` | T7 | *Essays — First Series*, Ralph Waldo Emerson | CIRCLES | [Project Gutenberg](https://www.gutenberg.org/ebooks/2944) | none |
| `on-liberty-t7-006` | T7 | *On Liberty*, John Stuart Mill | OF THE LIBERTY OF THOUGHT AND DISCUSSION. | [Project Gutenberg](https://www.gutenberg.org/ebooks/34901) | none |
| `civil-disobedience-t7-006` | T7 | *On the Duty of Civil Disobedience*, Henry David Thoreau |  | [Project Gutenberg](https://www.gutenberg.org/ebooks/71) | none |
| `declaration-of-sentiments-t7-005` | T7 | *Declaration of Sentiments (Seneca Falls, 1848)*, Elizabeth Cady Stanton et al. |  | [Project Gutenberg](https://www.gutenberg.org/ebooks/28020) | none |
| `civil-disobedience-t7-003` | T7 | *On the Duty of Civil Disobedience*, Henry David Thoreau |  | [Project Gutenberg](https://www.gutenberg.org/ebooks/71) | none |
| `declaration-of-sentiments-t7-003` | T7 | *Declaration of Sentiments (Seneca Falls, 1848)*, Elizabeth Cady Stanton et al. |  | [Project Gutenberg](https://www.gutenberg.org/ebooks/28020) | none |
| `federalist-papers-t7-003` | T7 | *The Federalist Papers*, Alexander Hamilton | HAMILTON | [Project Gutenberg](https://www.gutenberg.org/ebooks/1404) | none |
| `lincoln-second-inaugural-t7-002` | T7 | *Abraham Lincoln's Second Inaugural Address*, Abraham Lincoln |  | [Project Gutenberg](https://www.gutenberg.org/ebooks/8) | none |
| `federalist-papers-t7-019` | T7 | *The Federalist Papers*, Alexander Hamilton | MADISON | [Project Gutenberg](https://www.gutenberg.org/ebooks/1404) | none |
| `declaration-of-independence-t7-003` | T7 | *The Declaration of Independence of the United States of America*, Thomas Jefferson | IN CONGRESS, July 4, 1776 | [Project Gutenberg](https://www.gutenberg.org/ebooks/1) | none |
| `on-liberty-t7-009` | T7 | *On Liberty*, John Stuart Mill | OF INDIVIDUALITY, AS ONE OF THE ELEMENTS OF WELL-BEING. | [Project Gutenberg](https://www.gutenberg.org/ebooks/34901) | none |
| `emerson-essays-first-series-t7-009` | T7 | *Essays — First Series*, Ralph Waldo Emerson | SELF-RELIANCE | [Project Gutenberg](https://www.gutenberg.org/ebooks/2944) | none |
| `origin-of-species-t7-020` | T7 | *On the Origin of Species By Means of Natural Selection*, Charles Darwin | CHAPTER IX. ON THE IMPERFECTION OF THE GEOLOGICAL RECORD. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1228) | none |
| `origin-of-species-t7-021` | T7 | *On the Origin of Species By Means of Natural Selection*, Charles Darwin | CHAPTER IX. ON THE IMPERFECTION OF THE GEOLOGICAL RECORD. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1228) | none |
| `emerson-essays-first-series-t7-013` | T7 | *Essays — First Series*, Ralph Waldo Emerson | COMPENSATION | [Project Gutenberg](https://www.gutenberg.org/ebooks/2944) | none |
| `narrative-of-frederick-douglass-t6-013` | T6 | *Narrative of the Life of Frederick Douglass, an American Slave*, Frederick Douglass | CHAPTER VII | [Project Gutenberg](https://www.gutenberg.org/ebooks/23) | none |
| `autobiography-of-benjamin-franklin-t6-008` | T6 | *Autobiography of Benjamin Franklin*, Benjamin Franklin | BEGINNING BUSINESS IN PHILADELPHIA | [Project Gutenberg](https://www.gutenberg.org/ebooks/20203) | removed a bracketed note or footnote marker; removed an editorial marginal note from the narrative |
| `up-from-slavery-t6-016` | T6 | *Up from Slavery: An Autobiography*, Booker T. Washington | Chapter IX. Anxious Days And Sleepless Nights | [Project Gutenberg](https://www.gutenberg.org/ebooks/2376) | none |
| `narrative-of-frederick-douglass-t6-010` | T6 | *Narrative of the Life of Frederick Douglass, an American Slave*, Frederick Douglass | CHAPTER V | [Project Gutenberg](https://www.gutenberg.org/ebooks/23) | none |
| `up-from-slavery-t6-001` | T6 | *Up from Slavery: An Autobiography*, Booker T. Washington | Chapter I. A Slave Among Slaves | [Project Gutenberg](https://www.gutenberg.org/ebooks/2376) | none |
| `narrative-of-frederick-douglass-t6-018` | T6 | *Narrative of the Life of Frederick Douglass, an American Slave*, Frederick Douglass | CHAPTER X | [Project Gutenberg](https://www.gutenberg.org/ebooks/23) | modern spelling: to-day → today |
| `up-from-slavery-t6-020` | T6 | *Up from Slavery: An Autobiography*, Booker T. Washington | Chapter X. A Harder Task Than Making Bricks Without Straw | [Project Gutenberg](https://www.gutenberg.org/ebooks/2376) | none |
| `up-from-slavery-t6-007` | T6 | *Up from Slavery: An Autobiography*, Booker T. Washington | Chapter III. The Struggle For An Education | [Project Gutenberg](https://www.gutenberg.org/ebooks/2376) | none |
| `little-women-t5-007` | T5 | *Little Women*, Louisa May Alcott | CHAPTER ELEVEN EXPERIMENTS | [Project Gutenberg](https://www.gutenberg.org/ebooks/514) | none |
| `narrative-of-frederick-douglass-t6-006` | T6 | *Narrative of the Life of Frederick Douglass, an American Slave*, Frederick Douglass | CHAPTER II | [Project Gutenberg](https://www.gutenberg.org/ebooks/23) | restored source dialogue or verse omitted during extraction; no story content added |
| `christmas-carol-t6-008` | T6 | *A Christmas Carol in Prose; Being a Ghost Story of Christmas*, Charles Dickens | STAVE III: THE SECOND OF THE THREE SPIRITS | [Project Gutenberg](https://www.gutenberg.org/ebooks/46) | none |
| `chemical-history-of-a-candle-t6-003` | T6 | *The Chemical History of a Candle*, Michael Faraday | PRODUCTS: WATER FROM THE COMBUSTION—NATURE OF WATER—A COMPOUND—HYDROGEN. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14474) | none |
| `chemical-history-of-a-candle-t6-001` | T6 | *The Chemical History of a Candle*, Michael Faraday | A CANDLE: BRIGHTNESS OF THE FLAME—AIR NECESSARY FOR COMBUSTION—PRODUCTION OF WAT | [Project Gutenberg](https://www.gutenberg.org/ebooks/14474) | corrected a sentence-breaking period after the dependent clause when we next meet |
| `adventures-of-sherlock-holmes-t6-008` | T6 | *The Adventures of Sherlock Holmes*, Arthur Conan Doyle | IV. THE BOSCOMBE VALLEY MYSTERY | [Project Gutenberg](https://www.gutenberg.org/ebooks/1661) | none |
| `frankenstein-t6-020` | T6 | *Frankenstein; or, The modern Prometheus*, Mary Wollstonecraft Shelley | Chapter 21 | [Project Gutenberg](https://www.gutenberg.org/ebooks/84) | none |
| `up-from-slavery-t6-025` | T6 | *Up from Slavery: An Autobiography*, Booker T. Washington | Chapter XVI. Europe | [Project Gutenberg](https://www.gutenberg.org/ebooks/2376) | none |
| `lincoln-speeches-and-letters-t5-006` | T5 | *Speeches & Letters of Abraham Lincoln, 1832-1865*, Abraham Lincoln | HUMOROUS ACCOUNT OF HIS EXPERIENCES WITH A LADY HE WAS REQUESTED TO MARRY | [Project Gutenberg](https://www.gutenberg.org/ebooks/14721) | modern spelling: to-day → today; modern spelling: to-morrow → tomorrow |
| `chemical-history-of-a-candle-t6-010` | T6 | *The Chemical History of a Candle*, Michael Faraday | CARBON OR CHARCOAL—COAL-GAS—RESPIRATION AND ITS ANALOGY TO THE BURNING OF A CAND | [Project Gutenberg](https://www.gutenberg.org/ebooks/14474) | restored the missing in in the description of a flame burning in air |
| `chemical-history-of-a-candle-t6-012` | T6 | *The Chemical History of a Candle*, Michael Faraday | SUGAR. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14474) | omitted the erroneous tons equivalence accompanying the unchanged pounds figure |
| `up-from-slavery-t6-002` | T6 | *Up from Slavery: An Autobiography*, Booker T. Washington | Chapter I. A Slave Among Slaves | [Project Gutenberg](https://www.gutenberg.org/ebooks/2376) | none |
| `lincoln-speeches-and-letters-t5-021` | T5 | *Speeches & Letters of Abraham Lincoln, 1832-1865*, Abraham Lincoln | A. LINCOLN. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14721) | none |
| `narrative-of-frederick-douglass-t6-011` | T6 | *Narrative of the Life of Frederick Douglass, an American Slave*, Frederick Douglass | CHAPTER VI | [Project Gutenberg](https://www.gutenberg.org/ebooks/23) | none |
| `voyage-of-the-beagle-t6-016` | T6 | *The Voyage of the Beagle*, Charles Darwin | CHILOE AND CONCEPCION: GREAT EARTHQUAKE | [Project Gutenberg](https://www.gutenberg.org/ebooks/944) | none |
| `fabre-life-of-the-spider-t5-021` | T5 | *The Life of the Spider*, Jean-Henri Fabre | CHAPTER XIV: THE GARDEN SPIDERS: THE QUESTION OF PROPERTY | [Project Gutenberg](https://www.gutenberg.org/ebooks/1887) | none |
| `fabre-life-of-the-spider-t5-022` | T5 | *The Life of the Spider*, Jean-Henri Fabre | CHAPTER XIV: THE GARDEN SPIDERS: THE QUESTION OF PROPERTY | [Project Gutenberg](https://www.gutenberg.org/ebooks/1887) | none |
| `us-constitution-t7-002` | T7 | *The United States Constitution*, United States | THE CONSTITUTION OF THE UNITED STATES OF AMERICA, 1787 | [Project Gutenberg](https://www.gutenberg.org/ebooks/5) | none |
| `us-constitution-t7-003` | T7 | *The United States Constitution*, United States | THE CONSTITUTION OF THE UNITED STATES OF AMERICA, 1787 | [Project Gutenberg](https://www.gutenberg.org/ebooks/5) | none |
| `federalist-papers-t7-005` | T7 | *The Federalist Papers*, Alexander Hamilton | HAMILTON | [Project Gutenberg](https://www.gutenberg.org/ebooks/1404) | none |
| `us-constitution-t7-008` | T7 | *The United States Constitution*, United States | THE CONSTITUTION OF THE UNITED STATES OF AMERICA, 1787 | [Project Gutenberg](https://www.gutenberg.org/ebooks/5) | none |
| `declaration-of-sentiments-t7-010` | T7 | *Declaration of Sentiments (Seneca Falls, 1848)*, Elizabeth Cady Stanton et al. |  | [Project Gutenberg](https://www.gutenberg.org/ebooks/28020) | none |
| `declaration-of-sentiments-t7-008` | T7 | *Declaration of Sentiments (Seneca Falls, 1848)*, Elizabeth Cady Stanton et al. |  | [Project Gutenberg](https://www.gutenberg.org/ebooks/28020) | none |
| `declaration-of-sentiments-t7-007` | T7 | *Declaration of Sentiments (Seneca Falls, 1848)*, Elizabeth Cady Stanton et al. |  | [Project Gutenberg](https://www.gutenberg.org/ebooks/28020) | none |
| `narrative-of-frederick-douglass-t6-013` | T6 | *Narrative of the Life of Frederick Douglass, an American Slave*, Frederick Douglass | CHAPTER VII | [Project Gutenberg](https://www.gutenberg.org/ebooks/23) | none |
| `pride-and-prejudice-t7-013` | T7 | *Pride and Prejudice*, Jane Austen | CHAPTER XXIV. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1342) | none |
| `persuasion-t7-009` | T7 | *Persuasion*, Jane Austen | CHAPTER IX. | [Project Gutenberg](https://www.gutenberg.org/ebooks/105) | none |
| `pride-and-prejudice-t7-009` | T7 | *Pride and Prejudice*, Jane Austen | CHAPTER XVI. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1342) | none |
| `emma-t7-028` | T7 | *Emma*, Jane Austen | CHAPTER XV | [Project Gutenberg](https://www.gutenberg.org/ebooks/158) | none |
| `middlemarch-t7-025` | T7 | *Middlemarch*, George Eliot | CHAPTER LXIV. | [Project Gutenberg](https://www.gutenberg.org/ebooks/145) | none |
| `walden-t7-008` | T7 | *Walden, and On The Duty Of Civil Disobedience*, Henry David Thoreau | WALDEN | [Project Gutenberg](https://www.gutenberg.org/ebooks/205) | none |
| `middlemarch-t7-002` | T7 | *Middlemarch*, George Eliot | CHAPTER VII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/145) | none |
| `declaration-of-sentiments-t7-012` | T7 | *Declaration of Sentiments (Seneca Falls, 1848)*, Elizabeth Cady Stanton et al. |  | [Project Gutenberg](https://www.gutenberg.org/ebooks/28020) | none |
| `emerson-essays-first-series-t7-010` | T7 | *Essays — First Series*, Ralph Waldo Emerson | COMPENSATION | [Project Gutenberg](https://www.gutenberg.org/ebooks/2944) | none |
| `christmas-carol-t6-004` | T6 | *A Christmas Carol in Prose; Being a Ghost Story of Christmas*, Charles Dickens | STAVE I: MARLEY'S GHOST | [Project Gutenberg](https://www.gutenberg.org/ebooks/46) | restored source dialogue or verse omitted during extraction; no story content added |
| `origin-of-species-t7-003` | T7 | *On the Origin of Species By Means of Natural Selection*, Charles Darwin | CHAPTER I. VARIATION UNDER DOMESTICATION. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1228) | none |
| `origin-of-species-t7-016` | T7 | *On the Origin of Species By Means of Natural Selection*, Charles Darwin | CHAPTER VIII. HYBRIDISM. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1228) | none |
| `origin-of-species-t7-012` | T7 | *On the Origin of Species By Means of Natural Selection*, Charles Darwin | CHAPTER VI. DIFFICULTIES ON THEORY. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1228) | fairness review: Remove the unrelated last question of the preceding section and the embedded section heading; retain the complete explanation of transitional varieties. |
| `origin-of-species-t7-023` | T7 | *On the Origin of Species By Means of Natural Selection*, Charles Darwin | CHAPTER X. ON THE GEOLOGICAL SUCCESSION OF ORGANIC BEINGS. | [Project Gutenberg](https://www.gutenberg.org/ebooks/1228) | none |
| `autobiography-of-benjamin-franklin-t6-009` | T6 | *Autobiography of Benjamin Franklin*, Benjamin Franklin | ALBANY PLAN OF UNION | [Project Gutenberg](https://www.gutenberg.org/ebooks/20203) | none |
| `federalist-papers-t7-009` | T7 | *The Federalist Papers*, Alexander Hamilton | MADISON, with HAMILTON | [Project Gutenberg](https://www.gutenberg.org/ebooks/1404) | none |
| `walden-t7-015` | T7 | *Walden, and On The Duty Of Civil Disobedience*, Henry David Thoreau | COMPLEMENTAL VERSES | [Project Gutenberg](https://www.gutenberg.org/ebooks/205) | none |
| `up-from-slavery-t6-024` | T6 | *Up from Slavery: An Autobiography*, Booker T. Washington | Chapter XV. The Secret Of Success In Public Speaking | [Project Gutenberg](https://www.gutenberg.org/ebooks/2376) | none |
| `age-of-innocence-t7-005` | T7 | *The Age of Innocence*, Edith Wharton | IX. | [Project Gutenberg](https://www.gutenberg.org/ebooks/541) | none |
| `emerson-essays-first-series-t7-009` | T7 | *Essays — First Series*, Ralph Waldo Emerson | SELF-RELIANCE | [Project Gutenberg](https://www.gutenberg.org/ebooks/2944) | none |
| `adventures-of-reddy-fox-t1-007` | T1 | *The Adventures of Reddy Fox*, Thornton W. Burgess | XVIII. The Hunt for Reddy Fox | [Project Gutenberg](https://www.gutenberg.org/ebooks/1825) | none |
| `mother-west-winds-children-t1-007` | T1 | *Mother West Wind's Children*, Thornton W. Burgess | REDDY FOX, THE BOASTER | [Project Gutenberg](https://www.gutenberg.org/ebooks/20877) | none |
| `adventures-of-reddy-fox-t2-003` | T2 | *The Adventures of Reddy Fox*, Thornton W. Burgess | XXI. Reddy Fox Disobeys | [Project Gutenberg](https://www.gutenberg.org/ebooks/1825) | none |
| `aesop-for-children-t2-003` | T2 | *The Aesop for Children*, Aesop | THE FOX AND THE GRAPES | [Project Gutenberg](https://www.gutenberg.org/ebooks/19994) | none |
| `aesop-for-children-t2-004` | T2 | *The Aesop for Children*, Aesop | THE WOLF AND THE CRANE | [Project Gutenberg](https://www.gutenberg.org/ebooks/19994) | none |
| `fifty-famous-people-t2-e005` | T2 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | II | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `story-of-miss-moppet-t2-001` | T2 | *The Story of Miss Moppet*, Beatrix Potter | FREDERICK WARNE | [Project Gutenberg](https://www.gutenberg.org/ebooks/14848) | none |
| `aesop-for-children-t2-005` | T2 | *The Aesop for Children*, Aesop | THE LION AND THE MOUSE | [Project Gutenberg](https://www.gutenberg.org/ebooks/19994) | none |
| `mcguffey-first-reader-t1-003` | T1 | *McGuffey's First Eclectic Reader, Revised Edition*, William Holmes McGuffey | LESSON XIII. | [Project Gutenberg](https://www.gutenberg.org/ebooks/14640) | none |
| `aesop-for-children-t1-019` | T1 | *The Aesop for Children*, Aesop | THE DOG AND THE OYSTER | [Project Gutenberg](https://www.gutenberg.org/ebooks/19994) | none |
| `burgess-bird-book-t1-012` | T1 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `fifty-famous-people-t2-044` | T2 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | THE CALIPH AND THE GARDENER | [Project Gutenberg](https://www.gutenberg.org/ebooks/6168) | none |
| `blacky-the-crow-t2-001` | T2 | *Blacky the Crow*, Thornton W. Burgess | CHAPTER III: Blacky Finds Out Who Owns The Eggs | [Project Gutenberg](https://www.gutenberg.org/ebooks/4979) | none |
| `burgess-bird-book-t2-012` | T2 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |
| `blacky-the-crow-t2-002` | T2 | *Blacky the Crow*, Thornton W. Burgess | CHAPTER XII: A Tree-Top Battle | [Project Gutenberg](https://www.gutenberg.org/ebooks/4979) | none |
| `burgess-bird-book-t2-020` | T2 | *The Burgess Bird Book for Children*, Thornton W. Burgess | THE BURGESS BIRD BOOK FOR CHILDREN | [Project Gutenberg](https://www.gutenberg.org/ebooks/3074) | none |

<!-- end mined passages -->

## Short texts before longer T3 passages

[src/content/bridge/bank.json](src/content/bridge/bank.json) adds 100 manually written questions on 30 public-domain excerpt sets. Each demand has at least 20 questions on 10 passages (40 questions on 10 opinion pairs). The prose or combined pair is 60–109 words; headings and six small tables are editorial reading aids, with table facts transcribed from the accompanying excerpt. No passage is AI-written or retold.

The opinion pairs include verse, moral advice, and narrated viewpoints. When two views come from one work (John and Tom, for example), their sections identify the excerpts and the same source author; they are not presented as independent authors. Text A and Text B labels are editorial. Questions distinguish opinions and facts, find reasons in each text, and compare views.

The original wording was checked against the local corpus editions. Excerpts omit surrounding material, lesson numbers and printed page headers; line breaks and quotation typography are normalized. The only word correction is the evident transcription typo “Don not” → “Do not” in *Don’t Wake the Baby*. *The Little Rill* uses the contents-page title (the body heading reads “The Little Hill”). Headings and table cells are new summaries, not quotations or original tables. The chosen excerpts were screened for violence, frightening situations and unkind behavior; every question was checked for a unique supported answer, plausible text-ruled-out alternatives, and the shared choice, giveaway and length rules.

All source editions below are public domain in the USA, as recorded in the corpus manifest. The existing mined collection gates and overrides remain unchanged.

| Passage id | Excerpt / edition | Source locator |
| --- | --- | --- |
| `bridge-burgess-bird-book-t2-016` | [The Burgess Bird Book for Children, Thornton W. Burgess](https://www.gutenberg.org/ebooks/3074) | burgess-bird-book-t2-016 |
| `bridge-burgess-bird-book-t2-018` | [The Burgess Bird Book for Children, Thornton W. Burgess](https://www.gutenberg.org/ebooks/3074) | burgess-bird-book-t2-018 |
| `bridge-burgess-bird-book-t2-024` | [The Burgess Bird Book for Children, Thornton W. Burgess](https://www.gutenberg.org/ebooks/3074) | burgess-bird-book-t2-024 |
| `bridge-burgess-bird-book-t2-026` | [The Burgess Bird Book for Children, Thornton W. Burgess](https://www.gutenberg.org/ebooks/3074) | burgess-bird-book-t2-026 |
| `bridge-burgess-bird-book-t2-008` | [The Burgess Bird Book for Children, Thornton W. Burgess](https://www.gutenberg.org/ebooks/3074) | burgess-bird-book-t2-008 |
| `bridge-fifty-famous-people-t2-021` | [Fifty Famous People: A Book of Short Stories, James Baldwin](https://www.gutenberg.org/ebooks/6168) | fifty-famous-people-t2-021 |
| `bridge-fifty-famous-people-t2-017` | [Fifty Famous People: A Book of Short Stories, James Baldwin](https://www.gutenberg.org/ebooks/6168) | fifty-famous-people-t2-017 |
| `bridge-burgess-animal-book-t2-001` | [The Burgess Animal Book for Children, Thornton W. Burgess](https://www.gutenberg.org/ebooks/2441) | burgess-animal-book-t2-001 |
| `bridge-burgess-bird-book-t2-023` | [The Burgess Bird Book for Children, Thornton W. Burgess](https://www.gutenberg.org/ebooks/3074) | burgess-bird-book-t2-023 |
| `bridge-fifty-famous-people-t2-043` | [Fifty Famous People: A Book of Short Stories, James Baldwin](https://www.gutenberg.org/ebooks/6168) | fifty-famous-people-t2-043 |
| `bridge-fox-grapes` | [The Aesop for Children, Aesop](https://www.gutenberg.org/ebooks/19994) | aesop-for-children-t2-003 |
| `bridge-jenny-nest` | [The Burgess Bird Book for Children, Thornton W. Burgess](https://www.gutenberg.org/ebooks/3074) | burgess-bird-book-t2-005 |
| `bridge-star` | [The Little Star, William Holmes McGuffey (editor)](https://www.gutenberg.org/ebooks/14668) | Named lesson/poem; excerpt cuts recorded in bank |
| `bridge-clouds` | [The Clouds, William Holmes McGuffey (editor)](https://www.gutenberg.org/ebooks/14668) | Named lesson/poem; excerpt cuts recorded in bank |
| `bridge-rill` | [The Little Rill, William Holmes McGuffey (editor)](https://www.gutenberg.org/ebooks/14668) | Named lesson/poem; excerpt cuts recorded in bank |
| `bridge-leaves` | [The Wind and the Leaves, George Cooper](https://www.gutenberg.org/ebooks/14668) | Named lesson/poem; excerpt cuts recorded in bank |
| `bridge-snow` | [A Snowstorm, William Holmes McGuffey (editor)](https://www.gutenberg.org/ebooks/14668) | Named lesson/poem; excerpt cuts recorded in bank |
| `bridge-clock` | [The Kitchen Clock, William Holmes McGuffey (editor)](https://www.gutenberg.org/ebooks/14668) | Named lesson/poem; excerpt cuts recorded in bank |
| `bridge-bee` | [The Song of the Bee, Marian Douglas](https://www.gutenberg.org/ebooks/14668) | Named lesson/poem; excerpt cuts recorded in bank |
| `bridge-pair-work` | [Text A: At Work, William Holmes McGuffey (editor)](https://www.gutenberg.org/ebooks/14668); [Text B: The Song of the Bee, Marian Douglas](https://www.gutenberg.org/ebooks/14668) | Named lesson/poem; excerpt cuts recorded in bank |
| `bridge-pair-rain` | [Text A: Rain and Bread, William Holmes McGuffey (editor)](https://www.gutenberg.org/ebooks/14766); [Text B: The Clouds, William Holmes McGuffey (editor)](https://www.gutenberg.org/ebooks/14668) | Named lesson/poem; excerpt cuts recorded in bank |
| `bridge-pair-beauty` | [Text A: Beautiful Faces, William Holmes McGuffey (editor)](https://www.gutenberg.org/ebooks/14668); [Text B: Mocker’s View, Thornton W. Burgess](https://www.gutenberg.org/ebooks/3074) | Named lesson/poem; excerpt cuts recorded in bank |
| `bridge-pair-learning` | [Text A: Persevere, William Holmes McGuffey (editor)](https://www.gutenberg.org/ebooks/14766); [Text B: I Will Think of It, William Holmes McGuffey (editor)](https://www.gutenberg.org/ebooks/14766) | Named lesson/poem; excerpt cuts recorded in bank |
| `bridge-pair-toys` | [Text A: John’s Toys, William Holmes McGuffey (editor)](https://www.gutenberg.org/ebooks/14766); [Text B: Tom’s Toys, William Holmes McGuffey (editor)](https://www.gutenberg.org/ebooks/14766) | Named lesson/poem; excerpt cuts recorded in bank |
| `bridge-pair-waking` | [Text A: Don’t Wake the Baby, William Holmes McGuffey (editor)](https://www.gutenberg.org/ebooks/14668); [Text B: Birdie’s Morning Song, George Cooper](https://www.gutenberg.org/ebooks/14668) | Named lesson/poem; excerpt cuts recorded in bank |
| `bridge-pair-nests` | [Text A: A Soft Nest, Thornton W. Burgess](https://www.gutenberg.org/ebooks/3074); [Text B: A Spare Nest, Thornton W. Burgess](https://www.gutenberg.org/ebooks/3074) | Named lesson/poem; excerpt cuts recorded in bank |
| `bridge-pair-gifts` | [Text A: Flowers for Grandma, William Holmes McGuffey (editor)](https://www.gutenberg.org/ebooks/14640); [Text B: John’s Own Work, William Holmes McGuffey (editor)](https://www.gutenberg.org/ebooks/14766) | Named lesson/poem; excerpt cuts recorded in bank |
| `bridge-pair-thinking` | [Text A: The Crow’s Idea, Aesop](https://www.gutenberg.org/ebooks/19994); [Text B: I Will Think of It, William Holmes McGuffey (editor)](https://www.gutenberg.org/ebooks/14766) | Named lesson/poem; excerpt cuts recorded in bank |
| `bridge-pair-time` | [Text A: What the Minutes Say, William Holmes McGuffey (editor)](https://www.gutenberg.org/ebooks/14766); [Text B: At Work, William Holmes McGuffey (editor)](https://www.gutenberg.org/ebooks/14668) | Named lesson/poem; excerpt cuts recorded in bank |
| `bridge-longfellow-writing` | [Fifty Famous People: A Book of Short Stories, James Baldwin](https://www.gutenberg.org/ebooks/6168) | fifty-famous-people-t2-004, fifty-famous-people-t2-005 |

## Poetry, drama and word parts (hand-reviewed, November 2026)

The app loads `src/content/literature/bank.json` alongside the mined, bridge and strategy banks. All 146 questions were written and reviewed for this addition; no generated passage prose is used. Each question has four choices and passes `choiceProblems`, `giveawayProblems` and `lengthProblems`. The 72 selections were checked against the local public-domain source files, excluding Gutenberg headers and footers.

Poetry keeps the printed line and stanza divisions. Plays use bold speaker labels and italic stage directions; excerpt titles and short speaker lists are editorial reading aids, not quotations from the authors. Scene headings are repeated from the original scene (their dash typography is normalized). The complete short poems or named stanza cuts and contiguous play excerpts below were screened for a six-year-old: no violence, injury, threats, frightening transformations, or demeaning racial portrayals are included. Affix/root practice uses separate, screened, complete-sentence cuts; an original book or surrounding mined passage may contain material outside this screen.

Only one lexical correction is made: Rossetti’s transcription has “barlev,” corrected to “barley” in “What is pink?” All other changes are excerpting and presentation. Gutenberg illustration labels and print indentation are omitted. The vocabulary cuts keep the author’s words, even when a short excerpt is used at a lower band than its source book. Root meanings in question stems are instructional scaffolds, not additions to the source text.

Follow-up content screen (Codex, November 1, 2026): read all 72 passages, including the affix/root selections at every band, as excerpts for a six-year-old reading alone. No passages required exclusion for violence or cruelty to animals or children, threats, upsetting death, frightening content, slurs or demeaning ethnic depictions, or romance. The current bank contains none of “Three Blind Mice,” “Ladybird … your house is on fire,” or “whipped them all soundly.” The literature tests check served text for those rhymes and verify coverage after applying `EXCLUDED`: poetry 42 items on 20 passages, drama 40 on 20, affixes 40 on 20, and roots 24 on 12.

| Passage ID | Band | Work and author | Selection | Source | Edits |
|---|---|---|---|---|---|
| `lit-rain` | T2 | *A Child's Garden of Verses*, Robert Louis Stevenson | Rain | [Project Gutenberg 136](https://www.gutenberg.org/ebooks/136) | Gutenberg header/footer and print indentation removed; wording and line/stanza breaks retained. |
| `lit-singing` | T2 | *A Child's Garden of Verses*, Robert Louis Stevenson | Singing | [Project Gutenberg 136](https://www.gutenberg.org/ebooks/136) | Gutenberg header/footer and print indentation removed; wording and line/stanza breaks retained. |
| `lit-swing` | T2 | *A Child's Garden of Verses*, Robert Louis Stevenson | The Swing | [Project Gutenberg 136](https://www.gutenberg.org/ebooks/136) | Gutenberg header/footer and print indentation removed; wording and line/stanza breaks retained. |
| `lit-boats` | T2 | *Sing-Song*, Christina G. Rossetti | Boats sail on the rivers | [Project Gutenberg 76703](https://www.gutenberg.org/ebooks/76703) | Gutenberg header/footer and print indentation removed; wording and line/stanza breaks retained. |
| `lit-seen-wind` | T2 | *Sing-Song*, Christina G. Rossetti | Who has seen the wind? | [Project Gutenberg 76703](https://www.gutenberg.org/ebooks/76703) | Gutenberg header/footer and print indentation removed; wording and line/stanza breaks retained. |
| `lit-cow` | T3 | *A Child's Garden of Verses*, Robert Louis Stevenson | The Cow | [Project Gutenberg 136](https://www.gutenberg.org/ebooks/136) | Gutenberg header/footer and print indentation removed; wording and line/stanza breaks retained. |
| `lit-wind` | T3 | *A Child's Garden of Verses*, Robert Louis Stevenson | The Wind (whole poem) | [Project Gutenberg 136](https://www.gutenberg.org/ebooks/136) | Gutenberg header/footer and print indentation removed; wording and line/stanza breaks retained. |
| `lit-foreign-lands` | T3 | *A Child's Garden of Verses*, Robert Louis Stevenson | Foreign Lands, stanzas 1–3 | [Project Gutenberg 136](https://www.gutenberg.org/ebooks/136) | Gutenberg header/footer and print indentation removed; wording and line/stanza breaks retained. |
| `lit-shadow` | T3 | *A Child's Garden of Verses*, Robert Louis Stevenson | My Shadow, stanzas 1–2 | [Project Gutenberg 136](https://www.gutenberg.org/ebooks/136) | Gutenberg header/footer and print indentation removed; wording and line/stanza breaks retained. |
| `lit-colors` | T3 | *Sing-Song*, Christina G. Rossetti | What is pink? | [Project Gutenberg 76703](https://www.gutenberg.org/ebooks/76703) | Gutenberg header/footer and print indentation removed; wording and line/stanza breaks retained. Corrected the transcription typo “barlev” to “barley”. |
| `lit-lamplighter` | T4 | *A Child's Garden of Verses*, Robert Louis Stevenson | The Lamplighter | [Project Gutenberg 136](https://www.gutenberg.org/ebooks/136) | Gutenberg header/footer and print indentation removed; wording and line/stanza breaks retained. |
| `lit-bed-boat` | T4 | *A Child's Garden of Verses*, Robert Louis Stevenson | My Bed is a Boat | [Project Gutenberg 136](https://www.gutenberg.org/ebooks/136) | Gutenberg header/footer and print indentation removed; wording and line/stanza breaks retained. |
| `lit-ferry` | T4 | *Sing-Song*, Christina G. Rossetti | Ferry me across the water | [Project Gutenberg 76703](https://www.gutenberg.org/ebooks/76703) | Gutenberg header/footer and print indentation removed; wording and line/stanza breaks retained. |
| `lit-hayloft` | T4 | *A Child's Garden of Verses*, Robert Louis Stevenson | The Hayloft | [Project Gutenberg 136](https://www.gutenberg.org/ebooks/136) | Gutenberg header/footer and print indentation removed; wording and line/stanza breaks retained. |
| `lit-picture-books` | T4 | *A Child's Garden of Verses*, Robert Louis Stevenson | Picture-Books in Winter | [Project Gutenberg 136](https://www.gutenberg.org/ebooks/136) | Gutenberg header/footer and print indentation removed; wording and line/stanza breaks retained. |
| `lit-flowers` | T5 | *A Child's Garden of Verses*, Robert Louis Stevenson | The Flowers | [Project Gutenberg 136](https://www.gutenberg.org/ebooks/136) | Gutenberg header/footer and print indentation removed; wording and line/stanza breaks retained. |
| `lit-reader` | T5 | *A Child's Garden of Verses*, Robert Louis Stevenson | To Any Reader | [Project Gutenberg 136](https://www.gutenberg.org/ebooks/136) | Gutenberg header/footer and print indentation removed; wording and line/stanza breaks retained. |
| `lit-mill` | T5 | *A Child's Garden of Verses*, Robert Louis Stevenson | Keepsake Mill, stanzas 4–6 | [Project Gutenberg 136](https://www.gutenberg.org/ebooks/136) | Gutenberg header/footer and print indentation removed; wording and line/stanza breaks retained. |
| `lit-wynken` | T5 | *Poems of Childhood*, Eugene Field | Wynken, Blynken, and Nod | [Project Gutenberg 75578](https://www.gutenberg.org/ebooks/75578) | Gutenberg header/footer and print indentation removed; wording and line/stanza breaks retained. |
| `lit-sugar-plum` | T5 | *Poems of Childhood*, Eugene Field | The Sugar-Plum Tree | [Project Gutenberg 75578](https://www.gutenberg.org/ebooks/75578) | Gutenberg header/footer and print indentation removed; wording and line/stanza breaks retained. |
| `lit-errand` | T2 | *Dramatic Reader for Lower Grades*, Florence Holbrook | SCENE I.—Home of Mother Goose; An invitation | [Project Gutenberg 27764](https://www.gutenberg.org/ebooks/27764) | Contiguous excerpt; editorial excerpt title and short cast list added. Print wraps joined, speaker labels bolded, directions italicized; illustration omitted. Author’s words retained. |
| `lit-door` | T2 | *Dramatic Reader for Lower Grades*, Florence Holbrook | SCENE II.—House of Mother Hubbard; At the door | [Project Gutenberg 27764](https://www.gutenberg.org/ebooks/27764) | Contiguous excerpt; editorial excerpt title and short cast list added. Print wraps joined, speaker labels bolded, directions italicized; illustration omitted. Author’s words retained. |
| `lit-pumpkin` | T2 | *Dramatic Reader for Lower Grades*, Florence Holbrook | SCENE II.—Cinderella's Home; A pumpkin coach | [Project Gutenberg 27764](https://www.gutenberg.org/ebooks/27764) | Contiguous excerpt; editorial excerpt title and short cast list added. Print wraps joined, speaker labels bolded, directions italicized; illustration omitted. Author’s words retained. |
| `lit-dress` | T2 | *Dramatic Reader for Lower Grades*, Florence Holbrook | SCENE II.—Cinderella's Home; A new dress | [Project Gutenberg 27764](https://www.gutenberg.org/ebooks/27764) | Contiguous excerpt; editorial excerpt title and short cast list added. Print wraps joined, speaker labels bolded, directions italicized; illustration omitted. Author’s words retained. |
| `lit-lamb` | T2 | *Dramatic Reader for Lower Grades*, Florence Holbrook | SCENE IV.—At the Party; Mary at the party | [Project Gutenberg 27764](https://www.gutenberg.org/ebooks/27764) | Contiguous excerpt; editorial excerpt title and short cast list added. Print wraps joined, speaker labels bolded, directions italicized; illustration omitted. Author’s words retained. Sung verse keeps its original line breaks. |
| `lit-party-plan` | T3 | *Dramatic Reader for Lower Grades*, Florence Holbrook | SCENE I.—Home of Mother Goose; Planning a party | [Project Gutenberg 27764](https://www.gutenberg.org/ebooks/27764) | Contiguous excerpt; editorial excerpt title and short cast list added. Print wraps joined, speaker labels bolded, directions italicized; illustration omitted. Author’s words retained. |
| `lit-dog` | T3 | *Dramatic Reader for Lower Grades*, Florence Holbrook | SCENE II.—House of Mother Hubbard; A happy dog | [Project Gutenberg 27764](https://www.gutenberg.org/ebooks/27764) | Contiguous excerpt; editorial excerpt title and short cast list added. Print wraps joined, speaker labels bolded, directions italicized; illustration omitted. Author’s words retained. |
| `lit-garden-party` | T3 | *Dramatic Reader for Lower Grades*, Florence Holbrook | SCENE III.—Mother Goose and Mother Hubbard at the Tea Table; Choosing the party day | [Project Gutenberg 27764](https://www.gutenberg.org/ebooks/27764) | Contiguous excerpt; editorial excerpt title and short cast list added. Print wraps joined, speaker labels bolded, directions italicized; illustration omitted. Author’s words retained. |
| `lit-cornelia-welcome` | T3 | *Dramatic Reader for Lower Grades*, Florence Holbrook | SCENE.—Home of Cornelia; Welcoming Julia | [Project Gutenberg 27764](https://www.gutenberg.org/ebooks/27764) | Contiguous excerpt; editorial excerpt title and short cast list added. Print wraps joined, speaker labels bolded, directions italicized; illustration omitted. Author’s words retained. |
| `lit-spring-entry` | T3 | *Dramatic Reader for Lower Grades*, Florence Holbrook | TIME AND THE SEASONS; Spring arrives | [Project Gutenberg 27764](https://www.gutenberg.org/ebooks/27764) | Contiguous excerpt; editorial excerpt title and short cast list added. Print wraps joined, speaker labels bolded, directions italicized; illustration omitted. Author’s words retained. |
| `lit-spring-flowers` | T4 | *Dramatic Reader for Lower Grades*, Florence Holbrook | TIME AND THE SEASONS; Spring’s gifts | [Project Gutenberg 27764](https://www.gutenberg.org/ebooks/27764) | Contiguous excerpt; editorial excerpt title and short cast list added. Print wraps joined, speaker labels bolded, directions italicized; illustration omitted. Author’s words retained. |
| `lit-summer` | T4 | *Dramatic Reader for Lower Grades*, Florence Holbrook | TIME AND THE SEASONS; Summer’s turn | [Project Gutenberg 27764](https://www.gutenberg.org/ebooks/27764) | Contiguous excerpt; editorial excerpt title and short cast list added. Print wraps joined, speaker labels bolded, directions italicized; illustration omitted. Author’s words retained. |
| `lit-autumn` | T4 | *Dramatic Reader for Lower Grades*, Florence Holbrook | TIME AND THE SEASONS; Autumn’s turn | [Project Gutenberg 27764](https://www.gutenberg.org/ebooks/27764) | Contiguous excerpt; editorial excerpt title and short cast list added. Print wraps joined, speaker labels bolded, directions italicized; illustration omitted. Author’s words retained. |
| `lit-jewels` | T4 | *Dramatic Reader for Lower Grades*, Florence Holbrook | SCENE.—Home of Cornelia; Showing the jewels | [Project Gutenberg 27764](https://www.gutenberg.org/ebooks/27764) | Contiguous excerpt; editorial excerpt title and short cast list added. Print wraps joined, speaker labels bolded, directions italicized; illustration omitted. Author’s words retained. |
| `lit-hair` | T4 | *Alice in Wonderland (1915 stage adaptation)*, Alice Gerstenberg | ACT I, SCENE TWO; Helping the White Queen | [Project Gutenberg 35688](https://www.gutenberg.org/ebooks/35688) | Contiguous excerpt; editorial excerpt title and short cast list added. Print wraps joined, speaker labels bolded, directions italicized; illustration omitted. Author’s words retained. |
| `lit-winter` | T5 | *Dramatic Reader for Lower Grades*, Florence Holbrook | TIME AND THE SEASONS; Winter’s turn | [Project Gutenberg 27764](https://www.gutenberg.org/ebooks/27764) | Contiguous excerpt; editorial excerpt title and short cast list added. Print wraps joined, speaker labels bolded, directions italicized; illustration omitted. Author’s words retained. |
| `lit-monday` | T5 | *Dramatic Reader for Lower Grades*, Florence Holbrook | THE DAYS OF THE WEEK; Monday speaks | [Project Gutenberg 27764](https://www.gutenberg.org/ebooks/27764) | Contiguous excerpt; editorial excerpt title and short cast list added. Print wraps joined, speaker labels bolded, directions italicized; illustration omitted. Author’s words retained. |
| `lit-saturday` | T5 | *Dramatic Reader for Lower Grades*, Florence Holbrook | THE DAYS OF THE WEEK; Saturday speaks | [Project Gutenberg 27764](https://www.gutenberg.org/ebooks/27764) | Contiguous excerpt; editorial excerpt title and short cast list added. Print wraps joined, speaker labels bolded, directions italicized; illustration omitted. Author’s words retained. |
| `lit-mirror` | T5 | *Alice in Wonderland (1915 stage adaptation)*, Alice Gerstenberg | ACT I, SCENE ONE; Looking-glass house | [Project Gutenberg 35688](https://www.gutenberg.org/ebooks/35688) | Contiguous excerpt; editorial excerpt title and short cast list added. Print wraps joined, speaker labels bolded, directions italicized; illustration omitted. Author’s words retained. |
| `lit-jam` | T5 | *Alice in Wonderland (1915 stage adaptation)*, Alice Gerstenberg | ACT I, SCENE TWO; Jam every other day | [Project Gutenberg 35688](https://www.gutenberg.org/ebooks/35688) | Contiguous excerpt; editorial excerpt title and short cast list added. Print wraps joined, speaker labels bolded, directions italicized; illustration omitted. Author’s words retained. |
| `lit-unkind` | T1 | *McGuffey's Second Eclectic Reader*, William Holmes McGuffey | Excerpt beginning: Susie was always pleasant in her play | [Project Gutenberg 14668](https://www.gutenberg.org/ebooks/14668) | Contiguous excerpt of complete sentences; editorial title added, print wraps joined. No wording changes. |
| `lit-unlocked` | T1 | *Fifty Famous People: A Book of Short Stories*, James Baldwin | Excerpt beginning: His mother unlocked her cabinet | [Project Gutenberg 6168](https://www.gutenberg.org/ebooks/6168) | Contiguous excerpt of complete sentences; editorial title added, print wraps joined. No wording changes. |
| `lit-careful` | T1 | *McGuffey's Third Eclectic Reader*, William Holmes McGuffey | A WALK IN THE GARDEN.; excerpt beginning The gardener was much pleased | [Project Gutenberg 14766](https://www.gutenberg.org/ebooks/14766) | Complete sentences selected from the mined passage; editorial title added. No wording changes. |
| `lit-kindness` | T1 | *Fifty Famous Stories Retold*, James Baldwin | KING ALFRED AND THE BEGGAR.; excerpt beginning The beggar thanked | [Project Gutenberg 18442](https://www.gutenberg.org/ebooks/18442) | Complete sentences selected from the mined passage; editorial title added. No wording changes. |
| `lit-quietly` | T1 | *McGuffey's Third Eclectic Reader*, William Holmes McGuffey | LESSON XXV.; excerpt beginning Do not slam | [Project Gutenberg 14766](https://www.gutenberg.org/ebooks/14766) | Complete sentences selected from the mined passage; editorial title added. No wording changes. |
| `lit-helpful` | T2 | *Winnie-the-Pooh*, A. A. Milne | Excerpt beginning: Pooh felt that he ought to say something helpful | [Project Gutenberg 67098](https://www.gutenberg.org/ebooks/67098) | Contiguous excerpt of complete sentences; editorial title added, print wraps joined. No wording changes. |
| `lit-useless` | T2 | *The Aesop for Children*, Aesop | Excerpt beginning: Two Travellers, walking in the noonday sun, | [Project Gutenberg 19994](https://www.gutenberg.org/ebooks/19994) | Contiguous excerpt of complete sentences; editorial title added, print wraps joined. No wording changes. |
| `lit-unhappy` | T2 | *The Adventures of Johnny Chuck*, Thornton W. Burgess | Excerpt beginning: Johnny Chuck was unhappy. | [Project Gutenberg 5844](https://www.gutenberg.org/ebooks/5844) | Contiguous excerpt of complete sentences; editorial title added, print wraps joined. No wording changes. |
| `lit-unfastened` | T2 | *The Aesop for Children*, Aesop | Excerpt beginning: Then the Sun began to shine. | [Project Gutenberg 19994](https://www.gutenberg.org/ebooks/19994) | Contiguous excerpt of complete sentences; editorial title added, print wraps joined. No wording changes. |
| `lit-slowly` | T2 | *Winnie-the-Pooh*, A. A. Milne | IN WHICH EEYORE HAS A BIRTHDAY AND GETS TWO PRESENTS; excerpt beginning He turned and walked slowly | [Project Gutenberg 67098](https://www.gutenberg.org/ebooks/67098) | Complete sentences selected from the mined passage; editorial title added. No wording changes. |
| `lit-unusual` | T3 | *Heidi*, Johanna Spyri | CHAPTER XIV. SUNDAY BELLS; excerpt beginning Heidi was not long getting ready | [Project Gutenberg 1448](https://www.gutenberg.org/ebooks/1448) | Complete sentences selected from the mined passage; editorial title added. No wording changes. |
| `lit-reappeared` | T3 | *The Wind in the Willows*, Kenneth Grahame | Excerpt beginning: “Hold hard a minute, then!” said the Rat. | [Project Gutenberg 289](https://www.gutenberg.org/ebooks/289) | Contiguous excerpt of complete sentences; editorial title added, print wraps joined. No wording changes. |
| `lit-disappeared` | T3 | *The Wind in the Willows*, Kenneth Grahame | Excerpt beginning: The Badger trotted forward a pace or two; | [Project Gutenberg 289](https://www.gutenberg.org/ebooks/289) | Contiguous excerpt of complete sentences; editorial title added, print wraps joined. No wording changes. |
| `lit-safely` | T3 | *Fifty Famous Stories Retold*, James Baldwin | SIR WALTER RALEIGH.; excerpt beginning She walked across. | [Project Gutenberg 18442](https://www.gutenberg.org/ebooks/18442) | Complete sentences selected from the mined passage; editorial title added. No wording changes. |
| `lit-happiness` | T3 | *Old Granny Fox*, Thornton W. Burgess | CHAPTER XVI Reddy Is Made Truly Happy; excerpt beginning Reddy was happy through and through | [Project Gutenberg 4980](https://www.gutenberg.org/ebooks/4980) | Complete sentences selected from the mined passage; editorial title added. No wording changes. |
| `lit-unfolded` | T4 | *Five Children and It*, E. Nesbit | DEAR REVEREND CLERGYMAN,; excerpt beginning Everything was carried up | [Project Gutenberg 778](https://www.gutenberg.org/ebooks/778) | Complete sentences selected from the mined passage; editorial title added. No wording changes. |
| `lit-discontented` | T4 | *The Adventures of Johnny Chuck*, Thornton W. Burgess | Excerpt beginning: But now, all of a sudden, Johnny Chuck became dissatisfied | [Project Gutenberg 5844](https://www.gutenberg.org/ebooks/5844) | Contiguous excerpt of complete sentences; editorial title added, print wraps joined. No wording changes. |
| `lit-uncomfortable` | T4 | *The Wonderful Wizard of Oz*, L. Frank Baum | Excerpt beginning: “If you see any house, or any place where we can pass the night,” | [Project Gutenberg 55](https://www.gutenberg.org/ebooks/55) | Contiguous excerpt of complete sentences; editorial title added, print wraps joined. No wording changes. |
| `lit-ungratefully` | T4 | *The Aesop for Children*, Aesop | Excerpt beginning: "Ungrateful creatures!" said a voice from the Plane Tree. | [Project Gutenberg 19994](https://www.gutenberg.org/ebooks/19994) | Contiguous excerpt of complete sentences; editorial title added, print wraps joined. No wording changes. |
| `lit-unforgotten` | T4 | *A Child's Garden of Verses*, Robert Louis Stevenson | To My Mother | [Project Gutenberg 136](https://www.gutenberg.org/ebooks/136) | Gutenberg header/footer and print indentation removed; wording and line/stanza breaks retained. |
| `lit-telescope` | T3 | *Swiss Family Robinson*, Johann David Wyss | Chapter 5; excerpt beginning Presently, Fritz asked | [Project Gutenberg 3836](https://www.gutenberg.org/ebooks/3836) | Complete sentences selected from the mined passage; editorial title added. No wording changes. |
| `lit-microscope` | T3 | *The Life of the Spider*, Jean-Henri Fabre | CHAPTER XI: THE GARDEN SPIDERS: THE LIME-SNARE; excerpt beginning By passing a sheet of glass | [Project Gutenberg 1887](https://www.gutenberg.org/ebooks/1887) | Complete sentences selected from the mined passage; editorial title added. No wording changes. |
| `lit-invisible` | T3 | *The Life of the Spider*, Jean-Henri Fabre | CHAPTER VI: THE NARBONNE LYCOSA: THE CLIMBING-INSTINCT; excerpt beginning The thread is invisible | [Project Gutenberg 1887](https://www.gutenberg.org/ebooks/1887) | Complete sentences selected from the mined passage; editorial title added. No wording changes. |
| `lit-photograph` | T3 | *The war of the worlds*, H. G. Wells | I. THE EVE OF THE WAR.; excerpt beginning I remember how jubilant Markham was | [Project Gutenberg 36](https://www.gutenberg.org/ebooks/36) | Complete sentences selected from the mined passage; editorial title added. No wording changes. |
| `lit-spectacles` | T3 | *The Adventures of Pinocchio*, Carlo Collodi | CHAPTER 19; excerpt beginning A flowing white beard | [Project Gutenberg 500](https://www.gutenberg.org/ebooks/500) | Complete sentences selected from the mined passage; editorial title added. No wording changes. |
| `lit-reflection` | T3 | *Anne of Green Gables*, L. M. Montgomery | CHAPTER VIII. Anne’s Bringing-up Is Begun; excerpt beginning I can see my reflection | [Project Gutenberg 45](https://www.gutenberg.org/ebooks/45) | Complete sentences selected from the mined passage; editorial title added. No wording changes. |
| `lit-inspected` | T4 | *Up from Slavery: An Autobiography*, Booker T. Washington | Chapter III. The Struggle For An Education; excerpt beginning She went into the room and inspected | [Project Gutenberg 2376](https://www.gutenberg.org/ebooks/2376) | Complete sentences selected from the mined passage; editorial title added. No wording changes. |
| `lit-geologists` | T4 | *The Voyage of the Beagle*, Charles Darwin | PASSAGE OF THE CORDILLERA; excerpt beginning Shortly before leaving the mountains | [Project Gutenberg 944](https://www.gutenberg.org/ebooks/944) | Complete sentences selected from the mined passage; editorial title added. No wording changes. |
| `lit-telephoning` | T4 | *The Age of Innocence*, Edith Wharton | XXXIV.; excerpt beginning Dallas seemed to be speaking in the room | [Project Gutenberg 541](https://www.gutenberg.org/ebooks/541) | Complete sentences selected from the mined passage; editorial title added. No wording changes. |
| `lit-constructed` | T4 | *The Life of the Spider*, Jean-Henri Fabre | CHAPTER II: THE BANDED EPEIRA; excerpt beginning This warp, this inner framework | [Project Gutenberg 1887](https://www.gutenberg.org/ebooks/1887) | Complete sentences selected from the mined passage; editorial title added. No wording changes. |
| `lit-transport` | T4 | *Heidi*, Johanna Spyri | Excerpt beginning: So the grandfather went up and threw back the hay from Heidi's | [Project Gutenberg 1448](https://www.gutenberg.org/ebooks/1448) | Contiguous excerpt of complete sentences; editorial title added, print wraps joined. No wording changes. |
| `lit-geography` | T4 | *Alice in Wonderland (1915 stage adaptation)*, Alice Gerstenberg | ACT I, SCENE TWO; the map | [Project Gutenberg 35688](https://www.gutenberg.org/ebooks/35688) | Contiguous exchange; speaker labels bolded, print wraps joined, editorial title added. Author’s words retained. |
